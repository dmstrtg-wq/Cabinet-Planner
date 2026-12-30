/**
 * Stripe Webhook Handler
 * Netlify Function: /.netlify/functions/stripe-webhook
 *
 * Every event leads to the same step: look at the customer's subscriptions in Stripe as they are
 * now and save the matching plan (syncCustomer in ../lib/billing.js). So events that arrive late,
 * twice or out of order can't leave an account on the wrong plan. If saving fails we answer 500,
 * and Stripe sends the event again.
 *
 * Events to turn on in Stripe → Developers → Webhooks:
 *   checkout.session.completed, customer.subscription.created, customer.subscription.updated,
 *   customer.subscription.deleted, invoice.paid, invoice.payment_failed
 *
 * Environment variables (Netlify → Site → Environment Variables):
 *   STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_SILVER, STRIPE_PRICE_GOLD,
 *   SUPABASE_URL, SUPABASE_SERVICE_KEY (the service role key, not the anon key)
 */

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY, { maxNetworkRetries: 2 });
const { createClient } = require('@supabase/supabase-js');
const B = require('../lib/billing');

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

// Which account does this Stripe customer belong to?
async function userForCustomer(customerId) {
  const { data, error } = await db.from('company_profiles').select('user_id').eq('stripe_customer_id', customerId).limit(1);
  if (error) throw new Error('Customer lookup failed: ' + error.message);
  if (data && data.length) return data[0].user_id;
  const customer = await stripe.customers.retrieve(customerId);
  return customer.metadata?.supabase_uid || null;
}

// Only for a checkout that didn't start on our site (a payment link): match the account by email
async function userByEmail(email) {
  const want = String(email || '').trim().toLowerCase();
  if (!want) return null;
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error('User lookup failed: ' + error.message);
    const match = data.users.find(u => (u.email || '').toLowerCase() === want);
    if (match) return match.id;
    if (data.users.length < 1000) return null;
  }
  return null;
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };

  let stripeEvent;
  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : event.body;
    stripeEvent = stripe.webhooks.constructEvent(raw, event.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return { statusCode: 400, body: 'Webhook signature verification failed' };
  }

  const obj = stripeEvent.data.object;
  try {
    switch (stripeEvent.type) {
      case 'checkout.session.completed': {
        if (obj.mode !== 'subscription' || !obj.customer) break;
        const userId = obj.client_reference_id || obj.metadata?.supabase_uid || await userByEmail(obj.customer_details?.email);
        if (!B.UUID.test(String(userId || ''))) {
          console.error('PAID CHECKOUT WITH NO ACCOUNT. Find it in Stripe and set the plan by hand:', obj.id);
          break;
        }
        await B.syncCustomer({ stripe, db, userId, customerId: obj.customer, link: true });
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
      case 'invoice.paid':
      case 'invoice.payment_failed': {
        if (!obj.customer) break;
        const userId = await userForCustomer(obj.customer);
        if (userId) await B.syncCustomer({ stripe, db, userId, customerId: obj.customer });
        else console.log(`${stripeEvent.type}: no account for customer ${obj.customer}`);
        break;
      }

      default:
        console.log(`Unhandled event type: ${stripeEvent.type}`);
    }
  } catch (err) {
    console.error(`${stripeEvent.type} failed:`, err.message);
    return { statusCode: 500, body: 'Internal error' };
  }
  return { statusCode: 200, body: JSON.stringify({ received: true }) };
};
