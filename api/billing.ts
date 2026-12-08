import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'node:crypto';
import { connectToDatabase } from './lib/mongodb';
import { User } from './models/User';
import { UserProgress } from './models/UserProgress';
import { verifySessionToken } from './lib/crypto';

function getBillingConfig() {
  const stripeSecret = process.env.STRIPE_SECRET_KEY || '';
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
  const priceMonthlyId = process.env.STRIPE_PRICE_MONTHLY || '';
  const priceAnnualId = process.env.STRIPE_PRICE_ANNUAL || '';

  const currency = (process.env.BILLING_CURRENCY || 'EUR').toUpperCase();
  const taxRatePercent = Number(process.env.BILLING_TAX_PERCENT || '0') || 0;
  const monthlyPrice = process.env.BILLING_MONTHLY_PRICE ? Number(process.env.BILLING_MONTHLY_PRICE) : null;
  const annualPrice = process.env.BILLING_ANNUAL_PRICE ? Number(process.env.BILLING_ANNUAL_PRICE) : null;

  const missingEnvVars: string[] = [];
  if (!stripeSecret) missingEnvVars.push('STRIPE_SECRET_KEY');
  if (!priceMonthlyId) missingEnvVars.push('STRIPE_PRICE_MONTHLY');
  if (!priceAnnualId) missingEnvVars.push('STRIPE_PRICE_ANNUAL');
  if (!webhookSecret) missingEnvVars.push('STRIPE_WEBHOOK_SECRET');

  return {
    configured: Boolean(stripeSecret && (priceMonthlyId || priceAnnualId)),
    provider: stripeSecret ? ('stripe' as const) : ('unconfigured' as const),
    stripeSecret,
    webhookSecret,
    priceMonthlyId,
    priceAnnualId,
    currency,
    taxRatePercent,
    monthlyPrice,
    annualPrice,
    missingEnvVars
  };
}

function getSessionUserId(req: VercelRequest): string | null {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return null;
  const payload = verifySessionToken(auth.slice(7).trim());
  return payload?.userId || null;
}

function verifyStripeSignature(rawBody: string, signatureHeader: string, secret: string): boolean {
  try {
    const parts = signatureHeader.split(',').reduce<Record<string, string>>((acc, item) => {
      const [k, v] = item.split('=');
      if (k && v) acc[k.trim()] = v.trim();
      return acc;
    }, {});
    const timestamp = parts.t;
    const v1 = parts.v1;
    if (!timestamp || !v1) return false;
    const signedPayload = `${timestamp}.${rawBody}`;
    const expected = crypto.createHmac('sha256', secret).update(signedPayload).digest('hex');
    const a = Buffer.from(v1, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Stripe-Signature');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const config = getBillingConfig();
  const action = (req.query.action as string) || (req.body?.action as string) || 'status';

  // 1. Audit status endpoint
  if (req.method === 'GET' && action === 'status') {
    return res.status(200).json({
      configured: config.configured,
      provider: config.provider,
      currency: config.currency,
      taxRatePercent: config.taxRatePercent,
      monthlyPrice: config.monthlyPrice,
      annualPrice: config.annualPrice,
      missingEnvVars: config.missingEnvVars,
      message: config.configured
        ? 'Gateway Stripe configurado e operacional.'
        : 'Nenhuma credencial Stripe configurada no ambiente. Configure as variáveis necessárias para ativar pagamentos reais.'
    });
  }

  // 2. Stripe Webhook handler
  if (req.method === 'POST' && action === 'webhook') {
    if (!config.stripeSecret || !config.webhookSecret) {
      return res.status(501).json({ error: 'Stripe webhook não configurado.' });
    }
    const sig = String(req.headers['stripe-signature'] || '');
    const rawBody = (req as unknown as { rawBody?: string }).rawBody || JSON.stringify(req.body || {});
    if (!verifyStripeSignature(rawBody, sig, config.webhookSecret)) {
      return res.status(400).json({ error: 'Assinatura Stripe inválida.' });
    }

    await connectToDatabase();
    const event = req.body as {
      type?: string;
      data?: {
        object?: {
          client_reference_id?: string;
          customer?: string;
          subscription?: string;
          amount_total?: number;
          currency?: string;
          metadata?: { userId?: string; billingCycle?: 'monthly' | 'annual' };
        };
      };
    };

    const obj = event?.data?.object;
    const userId = obj?.metadata?.userId || obj?.client_reference_id;

    if (event.type === 'checkout.session.completed' && userId) {
      await User.findOneAndUpdate(
        { userId },
        {
          $set: {
            plan: 'premium',
            subscriptionStatus: 'active',
            billingCycle: obj?.metadata?.billingCycle || 'monthly',
            stripeCustomerId: obj?.customer,
            stripeSubscriptionId: obj?.subscription
          }
        }
      );
    } else if (event.type === 'invoice.payment_failed' && obj?.customer) {
      await User.findOneAndUpdate(
        { stripeCustomerId: obj.customer },
        { $set: { subscriptionStatus: 'past_due' } }
      );
    } else if (event.type === 'customer.subscription.deleted' && obj?.customer) {
      await User.findOneAndUpdate(
        { stripeCustomerId: obj.customer },
        { $set: { plan: 'free', subscriptionStatus: 'canceled', billingCycle: null } }
      );
    }

    return res.status(200).json({ received: true });
  }

  // 3. Create Stripe Checkout Session
  if (req.method === 'POST' && action === 'checkout') {
    const userId = getSessionUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'Inicie sessão na sua conta antes de subscrever um plano.' });
    }

    if (!config.configured) {
      return res.status(501).json({
        configured: false,
        missingEnvVars: config.missingEnvVars,
        error: 'Gateway de pagamento (Stripe) não está configurado no servidor. Não é possível processar pagamentos sem credenciais válidas.'
      });
    }

    const billingCycle = req.body?.billingCycle === 'annual' ? 'annual' : 'monthly';
    const priceId = billingCycle === 'annual' ? config.priceAnnualId : config.priceMonthlyId;
    if (!priceId) {
      return res.status(400).json({ error: `Preço Stripe não configurado para o ciclo ${billingCycle}.` });
    }

    const origin = String(req.headers.origin || 'http://localhost:5173');
    const params = new URLSearchParams();
    params.append('mode', 'subscription');
    params.append('line_items[0][price]', priceId);
    params.append('line_items[0][quantity]', '1');
    params.append('success_url', `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`);
    params.append('cancel_url', `${origin}/?checkout=canceled`);
    params.append('client_reference_id', userId);
    params.append('metadata[userId]', userId);
    params.append('metadata[billingCycle]', billingCycle);

    const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.stripeSecret}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params.toString()
    });

    const data = (await stripeRes.json()) as { url?: string; id?: string; error?: { message?: string } };
    if (!stripeRes.ok || !data.url) {
      return res.status(502).json({ error: data.error?.message || 'Erro ao criar sessão de checkout Stripe.' });
    }

    return res.status(200).json({ checkoutUrl: data.url, sessionId: data.id });
  }

  // 4. Cancel Subscription via Stripe API
  if (req.method === 'POST' && action === 'cancel') {
    const userId = getSessionUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'Sessão inválida.' });
    }

    await connectToDatabase();
    const user = await User.findOne({ userId });
    if (!user) {
      return res.status(404).json({ error: 'Utilizador não encontrado.' });
    }

    if (!user.stripeSubscriptionId) {
      return res.status(400).json({ error: 'Nenhuma subscrição Stripe ativa associada a esta conta.' });
    }
    if (!config.stripeSecret) {
      return res.status(501).json({ error: 'STRIPE_SECRET_KEY não configurada no servidor.' });
    }

    const stripeRes = await fetch(`https://api.stripe.com/v1/subscriptions/${user.stripeSubscriptionId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${config.stripeSecret}`
      }
    });

    if (!stripeRes.ok) {
      const errData = (await stripeRes.json()) as { error?: { message?: string } };
      return res.status(502).json({ error: errData.error?.message || 'Erro ao cancelar subscrição no Stripe.' });
    }

    user.plan = 'free';
    user.subscriptionStatus = 'canceled';
    user.billingCycle = null;
    await user.save();

    await UserProgress.findOneAndUpdate(
      { userId },
      { $set: { updatedAt: new Date() } }
    );

    return res.status(200).json({ canceled: true, plan: 'free', subscriptionStatus: 'canceled' });
  }

  return res.status(400).json({ error: 'Ação de faturação inválida.' });
}
