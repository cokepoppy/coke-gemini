import { randomUUID } from 'crypto';
import type { PoolConnection } from 'mysql2/promise';
import { pool, query } from './db.js';

export interface PointsBalanceRow {
  id: string;
  user_id: string;
  balance: number;
  updated_at: string;
}

export interface PointsTransactionRow {
  id: string;
  user_id: string;
  delta: number;
  reason: string;
  reference_type: string | null;
  reference_id: string | null;
  created_at: string;
}

export const getBalanceRow = async (userId: string): Promise<PointsBalanceRow | null> => {
  const rows = await query<PointsBalanceRow>(
    `SELECT id, user_id, balance, updated_at FROM points_balances WHERE user_id = ?`,
    [userId]
  );
  return rows[0] ?? null;
};

export const ensureBalanceRow = async (userId: string) => {
  const existing = await getBalanceRow(userId);
  if (existing) return existing;

  const id = randomUUID();
  await query(
    `INSERT INTO points_balances (id, user_id, balance) VALUES (?, ?, 0)`,
    [id, userId]
  );
  return {
    id,
    user_id: userId,
    balance: 0,
    updated_at: new Date().toISOString(),
  } as PointsBalanceRow;
};

export const listTransactions = async (userId: string, limit: number) => {
  const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(Math.floor(limit), 1), 50) : 10;
  const rows = await query<PointsTransactionRow>(
    `SELECT id, user_id, delta, reason, reference_type, reference_id, created_at
     FROM points_transactions
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT ${safeLimit}`,
    [userId]
  );
  return rows;
};

export const insertTransaction = async (params: {
  userId: string;
  delta: number;
  reason: string;
  referenceType?: string | null;
  referenceId?: string | null;
}) => {
  const id = randomUUID();
  await query(
    `INSERT INTO points_transactions
     (id, user_id, delta, reason, reference_type, reference_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      id,
      params.userId,
      params.delta,
      params.reason,
      params.referenceType ?? null,
      params.referenceId ?? null,
    ]
  );
  return id;
};

export const runBalanceTransaction = async <T>(
  handler: (connection: PoolConnection) => Promise<T>
): Promise<T> => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await handler(connection as typeof connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};
