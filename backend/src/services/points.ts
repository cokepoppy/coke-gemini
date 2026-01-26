import { randomUUID } from 'crypto';
import { POINTS_PER_PRESENTATION } from '../config/points.js';
import {
  ensureBalanceRow,
  listTransactions,
  runBalanceTransaction,
} from '../models/points.js';

export class InsufficientPointsError extends Error {
  status = 402;

  constructor(message = 'Insufficient points.') {
    super(message);
  }
}

export const getBalance = async (userId: string) => {
  const row = await ensureBalanceRow(userId);
  return {
    userId: row.user_id,
    balance: row.balance,
    updatedAt: row.updated_at,
  };
};

export const getTransactions = async (userId: string, limit = 10) => {
  const rows = await listTransactions(userId, limit);
  return rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    delta: row.delta,
    reason: row.reason,
    referenceType: row.reference_type,
    referenceId: row.reference_id,
    createdAt: row.created_at,
  }));
};

export const deductForPresentation = async (params: {
  userId: string;
  requestId: string;
  promptSummary: string;
  templateId: string;
  cost?: number;
}) => {
  const cost = params.cost ?? POINTS_PER_PRESENTATION;
  const result = await runBalanceTransaction(async (connection) => {
    const [existingRequest] = await connection.execute<
      Array<{ id: string }>
    >(
      `SELECT id FROM ppt_generation_requests WHERE id = ?`,
      [params.requestId]
    );
    if (existingRequest.length > 0) {
      const [balanceRows] = await connection.execute<
        Array<{ balance: number }>
      >(
        `SELECT balance FROM points_balances WHERE user_id = ?`,
        [params.userId]
      );
      return balanceRows[0]?.balance ?? 0;
    }

    const [balanceRows] = await connection.execute<
      Array<{ id: string; balance: number }>
    >(
      `SELECT id, balance FROM points_balances WHERE user_id = ? FOR UPDATE`,
      [params.userId]
    );

    if (balanceRows.length === 0) {
      await connection.execute(
        `INSERT INTO points_balances (id, user_id, balance) VALUES (?, ?, 0)`,
        [randomUUID(), params.userId]
      );
      if (cost > 0) {
        throw new InsufficientPointsError('Points balance is insufficient.');
      }
    } else if (balanceRows[0].balance < cost) {
      throw new InsufficientPointsError('Points balance is insufficient.');
    }

    await connection.execute(
      `INSERT INTO ppt_generation_requests
       (id, user_id, prompt_summary, template_id, status)
       VALUES (?, ?, ?, ?, ?)` ,
      [params.requestId, params.userId, params.promptSummary, params.templateId, 'accepted']
    );

    if (cost > 0) {
      await connection.execute(
        `UPDATE points_balances SET balance = balance - ? WHERE user_id = ?`,
        [cost, params.userId]
      );

      await connection.execute(
        `INSERT INTO points_transactions
         (id, user_id, delta, reason, reference_type, reference_id)
         VALUES (?, ?, ?, ?, ?, ?)` ,
        [
          randomUUID(),
          params.userId,
          -cost,
          'presentation',
          'ppt',
          params.requestId,
        ]
      );
    }

    const [finalRows] = await connection.execute<
      Array<{ balance: number }>
    >(
      `SELECT balance FROM points_balances WHERE user_id = ?`,
      [params.userId]
    );
    return finalRows[0]?.balance ?? 0;
  });

  return result;
};

export const creditPurchase = async (params: {
  userId: string;
  purchaseId: string;
  points: number;
}) => {
  console.info('[points] credit purchase', {
    userId: params.userId,
    purchaseId: params.purchaseId,
    points: params.points,
  });
  await runBalanceTransaction(async (connection) => {
    const [existing] = await connection.execute<
      Array<{ id: string }>
    >(
      `SELECT id FROM points_transactions WHERE reference_type = ? AND reference_id = ?`,
      ['purchase', params.purchaseId]
    );
    if (existing.length > 0) {
      console.info('[points] credit skipped (already credited)', {
        purchaseId: params.purchaseId,
      });
      return;
    }

    const [balanceRows] = await connection.execute<
      Array<{ id: string }>
    >(
      `SELECT id FROM points_balances WHERE user_id = ? FOR UPDATE`,
      [params.userId]
    );

    if (balanceRows.length === 0) {
      await connection.execute(
        `INSERT INTO points_balances (id, user_id, balance) VALUES (?, ?, 0)`,
        [randomUUID(), params.userId]
      );
    }

    await connection.execute(
      `UPDATE points_balances SET balance = balance + ? WHERE user_id = ?`,
      [params.points, params.userId]
    );

    await connection.execute(
      `INSERT INTO points_transactions
       (id, user_id, delta, reason, reference_type, reference_id)
       VALUES (?, ?, ?, ?, ?, ?)` ,
      [
        randomUUID(),
        params.userId,
        params.points,
        'purchase',
        'purchase',
        params.purchaseId,
      ]
    );
    console.info('[points] credit applied', {
      purchaseId: params.purchaseId,
      points: params.points,
    });
  });
};
