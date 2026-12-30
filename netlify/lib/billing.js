/**
 * Shared billing rules for the Stripe functions (checkout, plan changes, webhook).
 *
 * The one idea here: Stripe is the source of truth. Whatever happens (checkout, upgrade, failed
 * card, cancellation, a webhook that arrives late or twice), syncCustomer() reads the customer's
 * subscriptions from Stripe as they are NOW and saves the matching plan on company_profiles.
 *
 * Not a function itself: `stripe` and `db` are passed in, because the packages are installed in
 * netlify/functions and can't be loaded from this folder.
 */

// Owner accounts: always Gold, never touched by Stripe (Supabase → Authentication → Users)
const OWNER_USER_IDS = [
  'f464edfb-8f74-49b7-b366-79b89605bbb7', // Dan
  'd7620158-9fbd-44de-9770-2f00bdabe71c', // Sister
];

const RANK = { free: 0, silver: 1, gold: 2 };
const LABEL = { free: 'Free Demo', silver: 'Silver', gold: 'Gold' };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Statuses where a subscription still exists and can still bill the customer
const OPEN = ['active', 'trialing', 'past_due', 'unpaid', 'paused'];

const priceFor = plan => ({ silver: process.env.STRIPE_PRICE_SILVER, gold: process.env.STRIPE_PRICE_GOLD })[plan] || null;
function tierFromPriceId(priceId) {
  if (priceId && priceId === process.env.STRIPE_PRICE_SILVER) return 'silver';
  if (priceId && priceId === process.env.STRIPE_PRICE_GOLD) return 'gold';
  return null;   // not one of our plans
}
const subTier = sub => tierFromPriceId(sub.items?.data?.[0]?.price?.id);

// Does this subscription give access right now? While Stripe is still retrying a failed card the
// customer keeps the plan; once Stripe has given up (no next attempt) they don't.
function givesAccess(sub) {
  if (sub.status === 'active' || sub.status === 'trialing') return true;
  if (sub.status !== 'past_due') return false;
  const inv = sub.latest_invoice;
  const gaveUp = inv && typeof inv === 'object' && inv.status === 'open' && inv.attempt_count > 0 && !inv.next_payment_attempt;
  return !gaveUp;
}

async function listSubscriptions(stripe, customerId) {
  const { data } = await stripe.subscriptions.list({
    customer: customerId, status: 'all', limit: 100,
    expand: ['data.latest_invoice', 'data.default_payment_method'],
  });
  return data;
}
const openSubscriptions = subs => subs.filter(s => OPEN.includes(s.status));

async function getProfile(db, userId) {
  const { data, error } = await db.from('company_profiles')
    .select('subscription_tier, stripe_customer_id, stripe_subscription_id').eq('user_id', userId).maybeSingle();
  if (error) throw new Error('Profile lookup failed: ' + error.message);
  return data || {};
}

// The Stripe customer for an account: the one on file, else one we made at an earlier checkout.
async function findCustomer(stripe, user, profile) {
  if (profile.stripe_customer_id) {
    try {
      const c = await stripe.customers.retrieve(profile.stripe_customer_id);
      if (!c.deleted) return c;
    } catch (e) {
      if (e.code !== 'resource_missing') throw e;
    }
  }
  if (!user.email) return null;
  const { data } = await stripe.customers.list({ email: user.email, limit: 100 });
  return data.find(c => c.metadata?.supabase_uid === user.id) || null;
}

/**
 * Save the plan Stripe says this customer has.
 *   link: true after a checkout, or when the signed-in account owns this customer. Without it, an
 *         event is ignored when the account already has a different customer on file.
 * Returns the plan now saved, or null when nothing was changed.
 */
async function syncCustomer({ stripe, db, userId, customerId, link = false }) {
  if (OWNER_USER_IDS.includes(userId)) { console.log(`Owner account ${userId}: plan left alone`); return null; }
  const profile = await getProfile(db, userId);
  if (profile.stripe_customer_id && profile.stripe_customer_id !== customerId && !link) {
    console.log(`Customer ${customerId} is not the one on file for ${userId}: ignored`);
    return null;
  }

  const subs = await listSubscriptions(stripe, customerId);
  const live = subs.filter(givesAccess);
  const known = live.filter(subTier).sort((a, b) => RANK[subTier(b)] - RANK[subTier(a)]);
  if (live.length && !known.length) {
    // They are paying for something we don't recognize (a price was changed in Stripe but not in
    // Netlify). Never take a paying customer's plan away over that.
    console.error(`Customer ${customerId} has an active subscription with an unknown price. Check STRIPE_PRICE_SILVER and STRIPE_PRICE_GOLD.`);
    return null;
  }
  // Nothing active, and no subscription on file that could have ended: the plan (if any) was set
  // by hand, so leave it alone
  if (!known.length && (profile.stripe_customer_id !== customerId || !profile.stripe_subscription_id)) return null;

  const tier = known.length ? subTier(known[0]) : 'free';
  // Keep the subscription on file while it can still be paid, so the page offers "update your card"
  const sub = known[0] || openSubscriptions(subs)[0] || null;
  const { error } = await db.from('company_profiles').upsert({
    user_id: userId, subscription_tier: tier, stripe_customer_id: customerId, stripe_subscription_id: sub ? sub.id : null,
  }, { onConflict: 'user_id' });
  if (error) throw new Error(`Could not save plan for ${userId}: ${error.message}`);
  console.log(`Plan saved: user=${userId} plan=${tier}`);
  return tier;
}

const json = (statusCode, body) => ({
  statusCode, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body),
});

/**
 * Who is asking? The account comes from the verified sign-in token, never from the request body.
 * Team members can't touch billing: the plan belongs to the account owner.
 * Returns { user } or { response } to send back.
 */
async function requireOwner(db, event) {
  const h = event.headers || {};
  const auth = h.authorization || h.Authorization || '';
  if (!auth.startsWith('Bearer ')) return { response: json(401, { error: 'Please refresh the page and sign in again.' }) };
  const { data, error } = await db.auth.getUser(auth.slice(7));
  if (error || !data?.user) return { response: json(401, { error: 'Please sign in again.' }) };
  const { data: team, error: teamErr } = await db.from('team_members')
    .select('owner_id').eq('member_user_id', data.user.id).eq('status', 'active').limit(1);
  if (teamErr) throw new Error('Team lookup failed: ' + teamErr.message);
  if (team && team.length && team[0].owner_id !== data.user.id) {
    return { response: json(403, { error: 'Only the account owner can change the plan.' }) };
  }
  return { user: data.user };
}

module.exports = { OWNER_USER_IDS, RANK, LABEL, UUID, priceFor, subTier, givesAccess, listSubscriptions, openSubscriptions, getProfile, findCustomer, syncCustomer, json, requireOwner };
