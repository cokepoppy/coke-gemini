import { randomUUID } from 'crypto';
import { query } from './db.js';

export type PurchaseStatus = 'created' | 'paid' | 'failed' | 'canceled' | 'refunded';

export interface PurchaseRow {
  id: string;
  user_id: string;
  provider: string;
  provider_session_id: string;
  amount_cents: number;
  currency: string;
  points_amount: number;
  status: PurchaseStatus;
  created_at: string;
  updated_at: string;
}

export const createPurchase = async (params: {
  userId: string;
  provider: string;
  providerSessionId: string;
  amountCents: number;
  currency: string;
  pointsAmount: number;
  status: PurchaseStatus;
}) => {
  const id = randomUUID();
  await query(
    `INSERT INTO points_purchases
     (id, user_id, provider, provider_session_id, amount_cents, currency, points_amount, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)` ,
    [
      id,
      params.userId,
      params.provider,
      params.providerSessionId,
      params.amountCents,
      params.currency,
      params.pointsAmount,
      params.status,
    ]
  );
  return id;
};

export const updatePurchaseStatus = async (
  providerSessionId: string,
  status: PurchaseStatus
) => {
  await query(
    `UPDATE points_purchases SET status = ? WHERE provider_session_id = ?`,
    [status, providerSessionId]
  );
};

export const getPurchaseBySession = async (providerSessionId: string) => {
  const rows = await query<PurchaseRow>(
    `SELECT id, user_id, provider, provider_session_id, amount_cents, currency, points_amount, status,
     created_at, updated_at
     FROM points_purchases WHERE provider_session_id = ?`,
    [providerSessionId]
  );
  return rows[0] ?? null;
};
