import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAdmin } from '../_lib/auth.js';
import { executeStatement, queryRows } from '../_lib/db.js';
import { allowMethods, handleApiError, parseJsonBody, sendJson } from '../_lib/http.js';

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
});

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!allowMethods(req, res, ['GET', 'POST'])) return;

  try {
    if (req.method === 'GET') {
      const session = requireAdmin(req, res);
      if (!session) return;

      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, ref_id AS "refId", source, name, contact, city,
                service_label AS "serviceLabel", mode_label AS "modeLabel",
                preferred_date AS "preferredDate", birth_details AS "birthDetails",
                message, status, notes, created_at AS "createdAt", updated_at AS "updatedAt"
         FROM leads
         ORDER BY created_at DESC`
      );
      sendJson(res, 200, { leads: rows });
      return;
    }

    const input = leadCreateSchema.parse(parseJsonBody(req));
    const id = `lead-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const refId = input.refId || `AA-${String(Date.now()).slice(-5)}`;

    await executeStatement(
      `INSERT INTO leads (
        id, ref_id, source, name, contact, city, service_label, mode_label,
        preferred_date, birth_details, message, status, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', '')`,
      [
        id,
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

    sendJson(res, 201, { ok: true, id, refId });
  } catch (err) {
    handleApiError(res, err);
  }
}

