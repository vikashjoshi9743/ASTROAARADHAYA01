import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { executeStatement, queryRows } from '../_lib/db.js';
import { allowMethods, handleApiError, parseJsonBody, sendJson } from '../_lib/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!allowMethods(req, res, ['GET', 'POST'])) return;

  try {
    if (req.method === 'GET') {
      const scope = typeof req.query.scope === 'string' ? req.query.scope.trim().toLowerCase() : 'public';
      if (scope === 'admin') {
        const session = requireAdmin(req, res);
        if (!session) return;
      }

      const where = scope === 'admin' ? '' : 'WHERE is_published = TRUE';
      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, faq_type AS "faqType", category, question, answer, sort_order AS "sortOrder", is_published AS "isPublished"
         FROM faqs ${where} ORDER BY sort_order ASC, id ASC`
      );

      const serviceFaqs = rows.filter((r) => r.faqType === 'service');
      const categorizedFaqs = rows.filter((r) => r.faqType !== 'service');

      sendJson(
        res,
        200,
        { serviceFaqs, categorizedFaqs },
        scope === 'admin' ? undefined : 'public, s-maxage=60, stale-while-revalidate=300'
      );
      return;
    }

    const session = requireAdmin(req, res);
    if (!session) return;

    const body = parseJsonBody(req) as Record<string, unknown>;
    const id = `faq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    await executeStatement(
      `INSERT INTO faqs (id, faq_type, category, question, answer, sort_order, is_published)
       VALUES (?, ?, ?, ?::jsonb, ?::jsonb, ?, ?)`,
      [
        id,
        String(body.faqType || 'service'),
        String(body.category || 'general'),
        JSON.stringify(body.question || { en: '', hi: '' }),
        JSON.stringify(body.answer || { en: '', hi: '' }),
        Number(body.sortOrder || 0),
        body.isPublished !== false,
      ]
    );
    sendJson(res, 201, { ok: true, id });
  } catch (err) {
    handleApiError(res, err);
  }
}

