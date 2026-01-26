import { Router } from 'express';
import { requireAuth, AuthedRequest } from '../middleware/require-auth.js';
import { getBalance, getTransactions } from '../services/points.js';
import {
  createCheckoutSession,
  handleStripeEvent,
  verifyStripeEvent,
} from '../services/payments.js';

export const pointsRouter = Router();

pointsRouter.post('/webhook', async (req, res, next) => {
  try {
    const signature = req.headers['stripe-signature'];
    if (typeof signature !== 'string') {
      res.status(400).json({ message: 'Missing signature.' });
      return;
    }
    const payload = req.body as Buffer;
    console.info('[payments] webhook received', {
      signaturePresent: Boolean(signature),
      payloadLength: payload?.length ?? 0,
    });
    const event = verifyStripeEvent(payload, signature);
    console.info('[payments] webhook event verified', { type: event.type });
    await handleStripeEvent(event);
    res.json({ received: true });
  } catch (error) {
    next(error as Error);
  }
});

pointsRouter.use(requireAuth);

pointsRouter.get('/balance', async (req: AuthedRequest, res, next) => {
  try {
    const balance = await getBalance(req.user!.id);
    res.json(balance);
  } catch (error) {
    next(error as Error);
  }
});

pointsRouter.get('/transactions', async (req: AuthedRequest, res, next) => {
  try {
    const limit = Number(req.query.limit ?? 10);
    const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.min(limit, 50) : 10;
    const transactions = await getTransactions(req.user!.id, safeLimit);
    res.json(transactions);
  } catch (error) {
    next(error as Error);
  }
});

pointsRouter.post('/purchase', async (req: AuthedRequest, res, next) => {
  try {
    const packageId = typeof req.body?.packageId === 'string' ? req.body.packageId : '';
    if (!packageId) {
      res.status(400).json({ message: 'Package selection is required.' });
      return;
    }
    const purchase = await createCheckoutSession({
      userId: req.user!.id,
      packageId,
    });
    res.status(201).json(purchase);
  } catch (error) {
    next(error as Error);
  }
});
