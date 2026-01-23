import { query } from '../models/db.js';
import type { SessionUser } from './auth.js';

export const upsertUser = async (user: SessionUser) => {
  const sql = `
    INSERT INTO users (id, email, display_name, avatar_url)
    VALUES (?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      email = VALUES(email),
      display_name = VALUES(display_name),
      avatar_url = VALUES(avatar_url)
  `;
  await query(sql, [user.id, user.email, user.displayName, user.avatarUrl ?? null]);
};

export const findUserById = async (id: string): Promise<SessionUser | null> => {
  const rows = await query<{
    id: string;
    email: string;
    display_name: string;
    avatar_url: string | null;
  }>(
    `SELECT id, email, display_name, avatar_url FROM users WHERE id = ?`,
    [id]
  );

  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
  };
};
