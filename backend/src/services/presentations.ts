import { randomUUID } from 'crypto';
import { query } from '../models/db.js';
import { deductForPresentation } from './points.js';
import { POINTS_PER_PRESENTATION } from '../config/points.js';

export interface PresentationRecord {
  id: string;
  title: string;
  templateId: string;
  contentHtml: string;
  source: 'generated' | 'uploaded';
  createdAt: string;
}

export const listPresentations = async (userId: string): Promise<PresentationRecord[]> => {
  const rows = await query<{
    id: string;
    title: string;
    template_id: string;
    content_html: string;
    source: 'generated' | 'uploaded';
    created_at: string;
  }>(
    `SELECT id, title, template_id, content_html, source, created_at
     FROM presentations WHERE user_id = ? ORDER BY created_at DESC`,
    [userId]
  );

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    templateId: row.template_id,
    contentHtml: row.content_html,
    source: row.source,
    createdAt: row.created_at,
  }));
};

export const createPresentation = async (params: {
  userId: string;
  title: string;
  templateId: string;
  contentHtml: string;
  source: 'generated' | 'uploaded';
}): Promise<PresentationRecord> => {
  const id = randomUUID();
  await query(
    `INSERT INTO presentations (id, user_id, title, template_id, content_html, source)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, params.userId, params.title, params.templateId, params.contentHtml, params.source]
  );

  return {
    id,
    title: params.title,
    templateId: params.templateId,
    contentHtml: params.contentHtml,
    source: params.source,
    createdAt: new Date().toISOString(),
  };
};

export const createGeneratedPresentation = async (params: {
  userId: string;
  title: string;
  templateId: string;
  contentHtml: string;
  promptSummary: string;
}) => {
  const requestId = randomUUID();
  await deductForPresentation({
    userId: params.userId,
    requestId,
    promptSummary: params.promptSummary,
    templateId: params.templateId,
    cost: POINTS_PER_PRESENTATION,
  });

  return createPresentation({
    userId: params.userId,
    title: params.title,
    templateId: params.templateId,
    contentHtml: params.contentHtml,
    source: 'generated',
  });
};

export const getPresentation = async (userId: string, presentationId: string) => {
  const rows = await query<{
    id: string;
    title: string;
    template_id: string;
    content_html: string;
    source: 'generated' | 'uploaded';
    created_at: string;
  }>(
    `SELECT id, title, template_id, content_html, source, created_at
     FROM presentations WHERE id = ? AND user_id = ?`,
    [presentationId, userId]
  );

  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    templateId: row.template_id,
    contentHtml: row.content_html,
    source: row.source,
    createdAt: row.created_at,
  } as PresentationRecord;
};

export const deletePresentation = async (userId: string, presentationId: string) => {
  await query(
    `DELETE FROM presentations WHERE id = ? AND user_id = ?`,
    [presentationId, userId]
  );
};
