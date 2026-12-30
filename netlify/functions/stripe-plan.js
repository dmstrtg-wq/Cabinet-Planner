/**
 * The account's current subscription, and upgrading it in place (one subscription, one bill).
 *
 * POST /.netlify/functions/stripe-plan
 * Headers: Authorization: Bearer <supabase-access-token>
 * Body: { action: "status" }
 *         → { plan, subscription: null | { status, periodEnd, ending, endsOn, paymentProblem } }
 *       { action: "preview", plan: "gold" }
 *         → { amountToday (cents), currency, prorationDate, nextDate, card, discounted, resumes }
 *       { action: "upgrade", plan: "gold", prorationDate, amountToday }   (both from the preview)
 *         → { plan }
 *
 * The upgrade charges exactly what the preview showed: Stripe prices both at the same prorationDate.
 * If the card is declined, Stripe leaves the subscription as it was and nothing changes.
 *
 * Env vars: STRIPE_SECRET_KEY, STRIPE_PRICE_SILVER, STRIPE_PRICE_GOLD, SUPABASE_URL, SUPABASE_SERVICE_KEY
 */

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY, { maxNetworkRetries: 2 });
const { createClient } = require('@supabase/supabase-js');
const B = require('../lib/billing');

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const { json } = B;
const PREVIEW_GOOD_FOR = 15 * 60;   // seconds

const cardOf = (sub, customer) => {
  const pm = sub.default_payment_method || customer.invoice_settings?.default_payment_method;
  return pm && pm.card ? { brand: pm.card.brand, last4: pm.card.last4 } : null;
};

// A subscription that was set to end keeps going once it's upgraded
const isEnding = sub => !!(sub.cancel_at_period_end || sub.cancel_at);
const keepGoing = sub => sub.cancel_at_period_end ? { cancel_at_period_end: false } : sub.cancel_at ? { cancel_at: '' } : {};

// What the upgrade costs today, in cents, exactly as Stripe will bill it
async function priceUpgrade(sub, price, prorationDate) {
  const inv = await stripe.invoices.retrieveUpcoming({
    customer: sub.customer, subscription: sub.id,
    subscription_items: [{ id: sub.items.data[0].id, price }],
    subscription_proration_behavior: 'always_invoice',
    subscription_proration_date: prorationDate,
    ...Object.fromEntries(Object.entries(keepGoing(sub)).map(([k, v]) => ['subscription_' + k, v])),
  });
  // Today's invoice holds only the prorated difference. If the preview ever lists the next full
  // month as well, count just the prorated lines: that part isn't due today.
  const lines = inv.lines?.data || [];
  const today = lines.every(l => l.proration) ? inv.amount_due
    : lines.filter(l => l.proration).reduce((t, l) => t + l.amount - (l.discount_amounts || []).reduce((d, x) => d + x.amount, 0), 0);
  return { amountToday: Math.max(0, today), currency: inv.currency };
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'POST only' });
  let body;
  try { body = JSON.parse(event.body || '{}') || {}; } catch { return json(400, { error: 'Invalid request.' }); }
  const { action } = body;
  if (!['status', 'preview', 'upgrade'].includes(action)) return json(400, { error: 'Invalid request.' });

  try {
    const who = await B.requireOwner(db, event);
    if (who.response) return who.response;
    const { user } = who;
    const profile = await B.getProfile(db, user.id);
    if (B.OWNER_USER_IDS.includes(user.id)) {
      return action === 'status' ? json(200, { plan: profile.subscription_tier || 'free', subscription: null })
        : json(409, { already: true, error: 'Your account already includes Gold, so there is nothing to pay.' });
    }

    const customer = await B.findCustomer(stripe, user, profile);
    const open = customer ? B.openSubscriptions(await B.listSubscriptions(stripe, customer.id)) : [];

    if (action === 'status') {
      const saved = customer ? await B.syncCustomer({ stripe, db, userId: user.id, customerId: customer.id, link: true }) : null;
      const sub = open.filter(B.subTier).sort((a, b) => B.RANK[B.subTier(b)] - B.RANK[B.subTier(a)])[0];
      return json(200, {
        plan: saved || profile.subscription_tier || 'free',
        subscription: sub ? {
          status: sub.status,
          periodEnd: sub.current_period_end,
          ending: isEnding(sub),
          endsOn: sub.cancel_at || sub.current_period_end,
          paymentProblem: sub.status === 'past_due' || sub.status === 'unpaid',
        } : null,
      });
    }

    // ── preview / upgrade ──
    if (body.plan !== 'gold') return json(400, { error: 'Please refresh the page and choose a plan again.' });
    const price = B.priceFor('gold');
    if (!price) throw new Error('No Stripe price is set for gold');
    if (!open.length) return json(409, { checkout: true, error: 'There is no active subscription on this account. Please refresh the page and try again.' });
    if (open.length > 1) {
      return json(409, { error: 'This account has more than one subscription. Please contact us and we will fix it before anything else is charged.' });
    }
    const sub = open[0];
    const now = B.subTier(sub);
    if (now === 'gold') {
      await B.syncCustomer({ stripe, db, userId: user.id, customerId: customer.id, link: true });
      return json(409, { already: true, error: 'You are already on Gold.' });
    }
    if (now !== 'silver' || sub.items.data.length !== 1) throw new Error(`Subscription ${sub.id} is not a plain Silver plan`);
    if (sub.status !== 'active' && sub.status !== 'trialing') {
      return json(409, { fixCard: true, error: "Your last payment didn't go through. Please update your card first, and then you can upgrade." });
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (action === 'preview') {
      const prorationDate = Math.max(nowSec, sub.current_period_start);
      const cost = await priceUpgrade(sub, price, prorationDate);
      return json(200, {
        ...cost, prorationDate, nextDate: sub.current_period_end, card: cardOf(sub, customer),
        discounted: !!(sub.discount || (sub.discounts && sub.discounts.length) || customer.discount),
        resumes: isEnding(sub),
      });
    }

    const prorationDate = Number(body.prorationDate);
    const stale = () => json(409, { stale: true, error: 'The price for today has changed. Please check the new amount.' });
    if (!Number.isInteger(prorationDate) || prorationDate > nowSec + 60 || prorationDate < nowSec - PREVIEW_GOOD_FOR || prorationDate < sub.current_period_start) return stale();
    // Never charge a different amount than the one the customer agreed to
    const cost = await priceUpgrade(sub, price, prorationDate);
    if (cost.amountToday !== body.amountToday) return stale();

    try {
      await stripe.subscriptions.update(sub.id, {
        items: [{ id: sub.items.data[0].id, price }],
        proration_behavior: 'always_invoice',
        proration_date: prorationDate,
        payment_behavior: 'error_if_incomplete',   // declined card → no change at all
        ...keepGoing(sub),
      }, { idempotencyKey: `upgrade-${sub.id}-gold-${prorationDate}` });   // a double click charges once
    } catch (e) {
      if (e.type === 'StripeCardError' || e.statusCode === 402) {
        console.warn('Upgrade payment failed:', e.code, e.decline_code || '');
        return json(402, { fixCard: true, error: "Your card was declined, so you're still on Silver and nothing was charged. Please update your card and try again." });
      }
      throw e;
    }
    // The upgrade is paid. If saving the plan here fails, the webhook saves it.
    try { await B.syncCustomer({ stripe, db, userId: user.id, customerId: customer.id, link: true }); }
    catch (e) { console.error('Upgrade paid, plan not saved yet:', e.message); }
    return json(200, { plan: 'gold' });
  } catch (err) {
    console.error(`stripe-plan ${action} failed:`, err.message);
    return json(500, {
      error: action === 'upgrade'
        ? 'We could not confirm the upgrade. Please refresh this page to see your plan before you try again.'
        : 'We could not reach the payment service. Nothing was charged. Please try again in a minute.',
    });
  }
};
