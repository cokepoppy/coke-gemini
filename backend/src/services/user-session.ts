import { query } from '../models/db.js';

export const createSession = async (sessionId: string, userId: string, expiresAt: Date) => {
  await query(
    `INSERT INTO sessions (id, user_id, expires_at)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE
       user_id = VALUES(user_id),
       expires_at = VALUES(expires_at),
       revoked_at = NULL`,
    [sessionId, userId, expiresAt]
  );
};

export const revokeSession = async (sessionId: string) => {
  await query(
    `UPDATE sessions SET revoked_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [sessionId]
  );
};
