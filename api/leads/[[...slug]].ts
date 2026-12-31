import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAdminAsync } from '../_lib/auth.js';
import { executeStatement, queryRows } from '../_lib/db.js';
import {
  allowMethods,
  checkPublicRateLimit,
  handleApiError,
  parseJsonBody,
  requireSameOrigin,
  sendJson,
} from '../_lib/http.js';

const leadCreateSchema = z.object({
  refId: z.string().trim().max(40).optional().default(''),
  source: z.enum(['booking', 'contact', 'intro_modal']),
  name: z.string().trim().min(1, 'Name is required.').max(100),
  contact: z.string().trim().min(5, 'Contact info is required.').max(160),
  city: z.string().trim().max(120).optional().default(''),
  serviceLabel: z.string().trim().max(160).optional().default(''),
  modeLabel: z.string().trim().max(100).optional().default(''),
  preferredDate: z.string().trim().max(40).optional().default(''),
  birthDetails: z.string().trim().max(400).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
  // Optional honeypot field for bot detection (must stay empty).
  website: z.string().optional().default(''),
});

const leadPatchSchema = z.object({
  status: z.enum(['new', 'contacted', 'booked', 'closed']).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const pathname = new URL(req.url || '/api/leads', 'http://localhost').pathname.replace(/\/+$/, '');
  const id = pathname.startsWith('/api/leads/') ? decodeURIComponent(pathname.slice('/api/leads/'.length)) : '';

  if (id) {
    if (!allowMethods(req, res, ['PATCH', 'DELETE'])) return;
    if (!requireSameOrigin(req, res)) return;
    const session = await requireAdminAsync(req, res);
    if (!session) return;

    try {
      if (req.method === 'DELETE') {
        const result = await executeStatement(`DELETE FROM leads WHERE id = ?`, [id]);
        if (result.affectedRows === 0) {
          sendJson(res, 404, { error: 'Lead not found.' });
          return;
        }
        sendJson(res, 200, { ok: true, id });
        return;
      }

      const input = leadPatchSchema.parse(parseJsonBody(req));
      const existing = await queryRows<{ status: string; notes: string }[]>(
        `SELECT status, notes FROM leads WHERE id = ? LIMIT 1`,
        [id]
      );
      if (existing.length === 0) {
        sendJson(res, 404, { error: 'Lead not found.' });
        return;
      }

      const nextStatus = input.status ?? existing[0].status;
      const nextNotes = input.notes ?? existing[0].notes;

      await executeStatement(
        `UPDATE leads SET status = ?, notes = ?, updated_at = NOW() WHERE id = ?`,
        [nextStatus, nextNotes, id]
      );
      sendJson(res, 200, { ok: true, id, status: nextStatus, notes: nextNotes });
    } catch (err) {
      handleApiError(res, err);
    }
    return;
  }

  if (!allowMethods(req, res, ['GET', 'POST'])) return;
  try {
    if (req.method === 'GET') {
      const session = await requireAdminAsync(req, res);
      if (!session) return;

      const rawLimit = Number(Array.isArray(req.query.limit) ? req.query.limit[0] : req.query.limit);
      const rawOffset = Number(Array.isArray(req.query.offset) ? req.query.offset[0] : req.query.offset);
      const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(500, Math.floor(rawLimit)) : 100;
      const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? Math.floor(rawOffset) : 0;

      const [rows, countRows] = await Promise.all([
        queryRows<Record<string, unknown>[]>(
          `SELECT id, ref_id AS "refId", source, name, contact, city,
                  service_label AS "serviceLabel", mode_label AS "modeLabel",
                  preferred_date AS "preferredDate", birth_details AS "birthDetails",
                  message, status, notes, created_at AS "createdAt", updated_at AS "updatedAt"
           FROM leads ORDER BY created_at DESC LIMIT ? OFFSET ?`,
          [limit, offset]
        ),
        queryRows<{ total: string | number }[]>(`SELECT COUNT(*)::int AS total FROM leads`),
      ]);
      const total = Number(countRows[0]?.total ?? rows.length);
      sendJson(res, 200, { leads: rows, total, limit, offset });
      return;
    }

    if (!requireSameOrigin(req, res)) return;
    const allowed = await checkPublicRateLimit(req, res, 'leads', 10, 15 * 60 * 1000);
    if (!allowed) return;

    const input = leadCreateSchema.parse(parseJsonBody(req));
    // Reject automated bots filling the hidden honeypot field.
    if (input.website && input.website.trim().length > 0) {
      sendJson(res, 400, { error: 'Invalid submission.' });
      return;
    }
    const newId = `lead-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const refId = input.refId || `AA-${String(Date.now()).slice(-5)}`;

    await executeStatement(
      `INSERT INTO leads (
        id, ref_id, source, name, contact, city, service_label, mode_label,
        preferred_date, birth_details, message, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', '')`,
      [
        newId,
        refId,
        input.source,
        input.name,
        input.contact,
        input.city,
        input.serviceLabel,
        input.modeLabel,
        input.preferredDate,
        input.birthDetails,
        input.message,
      ]
    );

    sendJson(res, 201, { ok: true, id: newId, refId });
  } catch (err) {
    handleApiError(res, err);
  }
}

