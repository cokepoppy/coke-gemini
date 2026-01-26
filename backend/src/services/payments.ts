import Stripe from 'stripe';
import { loadEnv } from '../config/env.js';
import { findPointsPackage } from '../config/points.js';
import { createPurchase, getPurchaseBySession, updatePurchaseStatus } from '../models/purchases.js';
import { creditPurchase } from './points.js';

const env = loadEnv();

const stripe = new Stripe(env.stripeSecretKey, {
  apiVersion: '2024-06-20',
});

export class InvalidPackageError extends Error {
  status = 400;

  constructor(message = 'Unknown points package.') {
    super(message);
  }
}

export const createCheckoutSession = async (params: {
  userId: string;
  packageId: string;
}) => {
  const pkg = findPointsPackage(params.packageId);
  if (!pkg) {
    throw new InvalidPackageError();
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    success_url: env.stripeSuccessUrl,
    cancel_url: env.stripeCancelUrl,
    line_items: [
      {
        price_data: {
          currency: pkg.currency.toLowerCase(),
          unit_amount: pkg.priceCents,
          product_data: {
            name: pkg.name,
            description: `${pkg.points} points`,
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      userId: params.userId,
      packageId: pkg.id,
      points: String(pkg.points),
    },
  });

  const purchaseId = await createPurchase({
    userId: params.userId,
    provider: 'stripe',
    providerSessionId: session.id,
    amountCents: pkg.priceCents,
    currency: pkg.currency,
    pointsAmount: pkg.points,
    status: 'created',
  });

  console.info('[payments] checkout session created', {
    sessionId: session.id,
    purchaseId,
    userId: params.userId,
    packageId: pkg.id,
    points: pkg.points,
  });

  return {
    purchaseId,
    checkoutUrl: session.url ?? '',
  };
};

export const verifyStripeEvent = (payload: Buffer, signature: string) => {
  return stripe.webhooks.constructEvent(payload, signature, env.stripeWebhookSecret);
};

export const handleStripeEvent = async (event: Stripe.Event) => {
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    console.info('[payments] webhook session completed', { sessionId: session.id });
    const purchase = await getPurchaseBySession(session.id);
    console.info('[payments] purchase lookup', {
      sessionId: session.id,
      found: Boolean(purchase),
      status: purchase?.status,
    });
    if (!purchase) return;
    if (purchase.status === 'paid') return;

    await updatePurchaseStatus(session.id, 'paid');
    await creditPurchase({
      userId: purchase.user_id,
      purchaseId: purchase.id,
      points: purchase.points_amount,
    });
    console.info('[payments] purchase credited', {
      purchaseId: purchase.id,
      userId: purchase.user_id,
      points: purchase.points_amount,
    });
    return;
  }

  if (event.type === 'checkout.session.expired') {
    const session = event.data.object as Stripe.Checkout.Session;
    await updatePurchaseStatus(session.id, 'canceled');
    console.info('[payments] webhook session expired', { sessionId: session.id });
  }
};
