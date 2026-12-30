/**
 * Starts a Stripe Checkout for a NEW subscription.
 *
 * POST /.netlify/functions/create-checkout-session
 * Headers: Authorization: Bearer <supabase-access-token>
 * Body:    { plan: "silver" | "gold" }
 * Returns: { url }                    → send the browser there
 *          { change: true }           → already subscribed: use stripe-plan (upgrade) instead, so
 *                                       nobody ever ends up paying for two plans
 *          { already: true, error }   → the account already has this plan
 *
 * Env vars: STRIPE_SECRET_KEY, STRIPE_PRICE_SILVER, STRIPE_PRICE_GOLD, SUPABASE_URL, SUPABASE_SERVICE_KEY
 */

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY, { maxNetworkRetries: 2 });
const { createClient } = require('@supabase/supabase-js');
const B = require('../lib/billing');

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const { json } = B;

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'POST only' });
  let body;
  try { body = JSON.parse(event.body || '{}') || {}; } catch { return json(400, { error: 'Invalid request.' }); }

  try {
    const who = await B.requireOwner(db, event);
    if (who.response) return who.response;
    const { user } = who;

    const plan = body.plan;
    if (plan !== 'silver' && plan !== 'gold') return json(400, { error: 'Please refresh the page and choose a plan again.' });
    const price = B.priceFor(plan);
    if (!price) throw new Error(`No Stripe price is set for ${plan}`);

    const has = tier => json(409, { already: true, error: `Your account already includes ${B.LABEL[tier]}, so there is nothing to pay.` });
    if (B.OWNER_USER_IDS.includes(user.id)) return has('gold');

    const profile = await B.getProfile(db, user.id);
    let customer = await B.findCustomer(stripe, user, profile);

    if (customer) {
      const open = B.openSubscriptions(await B.listSubscriptions(stripe, customer.id));
      if (open.length) {
        // Already subscribed. Bring the saved plan up to date (in case a webhook was missed) and
        // let the page change the existing subscription.
        const tier = await B.syncCustomer({ stripe, db, userId: user.id, customerId: customer.id, link: true });
        if (tier && B.RANK[tier] >= B.RANK[plan]) return has(tier);
        return json(409, { change: true, error: 'You already have a subscription. Please change your plan under Subscription in your profile.' });
      }
    }
    // A plan that was set up by hand (no subscription in Stripe) and is already this good.
    // After a cancellation the saved plan is out of date only if a webhook was missed: fix it, then go on.
    let tier = profile.subscription_tier || 'free';
    if (customer && profile.stripe_customer_id === customer.id && profile.stripe_subscription_id) {
      tier = (await B.syncCustomer({ stripe, db, userId: user.id, customerId: customer.id })) || tier;
    }
    if ((B.RANK[tier] || 0) >= B.RANK[plan]) return has(tier);

    if (!customer) {
      customer = await stripe.customers.create(
        { email: user.email || undefined, metadata: { supabase_uid: user.id } },
        { idempotencyKey: `customer-${user.id}-${user.email || ''}` },   // two tabs at once still make one customer
      );
    } else {
      if (customer.metadata?.supabase_uid !== user.id) {
        await stripe.customers.update(customer.id, { metadata: { supabase_uid: user.id } });
      }
      // Close checkouts left open in other tabs, so only one of them can ever be paid
      const { data: sessions } = await stripe.checkout.sessions.list({ customer: customer.id, limit: 100 });
      await Promise.all(sessions.filter(s => s.status === 'open').map(s =>
        stripe.checkout.sessions.expire(s.id).catch(e => console.warn('Could not close checkout', s.id, e.message))));
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: customer.id,
      line_items: [{ price, quantity: 1 }],
      client_reference_id: user.id,
      metadata: { supabase_uid: user.id },
      subscription_data: { metadata: { supabase_uid: user.id } },
      allow_promotion_codes: true,            // Founding Dealer codes (made in the Stripe dashboard)
      success_url: 'https://mycabinetplanner.com/profile?subscribed=1',
      cancel_url:  'https://mycabinetplanner.com/profile?checkout_canceled=1',
    });
    return json(200, { url: session.url });
  } catch (err) {
    console.error('Checkout could not start:', err.message);
    return json(500, { error: 'We could not open the checkout page, and nothing was charged. Please try again in a minute.' });
  }
};
