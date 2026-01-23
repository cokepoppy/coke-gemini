import { randomUUID } from 'crypto';
import { query } from '../models/db.js';

export interface ConversationRecord {
  id: string;
  title: string;
  createdAt: string;
}

export interface MessageRecord {
  id: string;
  role: 'user' | 'model';
  content: string;
  createdAt: string;
}

export const listConversations = async (userId: string): Promise<ConversationRecord[]> => {
  const rows = await query<{
    id: string;
    title: string;
    created_at: string;
  }>(
    `SELECT id, title, created_at FROM conversations WHERE user_id = ? ORDER BY created_at DESC`,
    [userId]
  );

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    createdAt: row.created_at,
  }));
};

export const createConversation = async (userId: string, title: string): Promise<ConversationRecord> => {
  const id = randomUUID();
  await query(
    `INSERT INTO conversations (id, user_id, title) VALUES (?, ?, ?)` ,
    [id, userId, title]
  );

  const [conversation] = await listConversations(userId);
  return conversation ?? { id, title, createdAt: new Date().toISOString() };
};

export const getConversation = async (userId: string, conversationId: string) => {
  const conversationRows = await query<{
    id: string;
    title: string;
    created_at: string;
  }>(
    `SELECT id, title, created_at FROM conversations WHERE id = ? AND user_id = ?`,
    [conversationId, userId]
  );

  const conversation = conversationRows[0];
  if (!conversation) return null;

  const messages = await query<{
    id: string;
    role: 'user' | 'model';
    content: string;
    created_at: string;
  }>(
    `SELECT id, role, content, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at ASC`,
    [conversationId]
  );

  return {
    conversation: {
      id: conversation.id,
      title: conversation.title,
      createdAt: conversation.created_at,
    },
    messages: messages.map((message) => ({
      id: message.id,
      role: message.role,
      content: message.content,
      createdAt: message.created_at,
    })),
  };
};

export const isConversationOwnedByUser = async (userId: string, conversationId: string) => {
  const rows = await query<{ id: string }>(
    `SELECT id FROM conversations WHERE id = ? AND user_id = ?`,
    [conversationId, userId]
  );
  return rows.length > 0;
};

export const deleteConversation = async (userId: string, conversationId: string) => {
  await query(
    `DELETE FROM conversations WHERE id = ? AND user_id = ?`,
    [conversationId, userId]
  );
};

export const addMessage = async (conversationId: string, role: 'user' | 'model', content: string) => {
  const id = randomUUID();
  await query(
    `INSERT INTO messages (id, conversation_id, role, content) VALUES (?, ?, ?, ?)` ,
    [id, conversationId, role, content]
  );

  return {
    id,
    role,
    content,
    createdAt: new Date().toISOString(),
  } as MessageRecord;
};
