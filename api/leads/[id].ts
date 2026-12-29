import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAdmin } from '../_lib/auth.js';
import { executeStatement, queryRows } from '../_lib/db.js';
import { allowMethods, handleApiError, parseJsonBody, sendJson } from '../_lib/http.js';

const leadPatchSchema = z.object({
  status: z.enum(['new', 'contacted', 'booked', 'closed']).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!allowMethods(req, res, ['PATCH', 'DELETE'])) return;

  const session = requireAdmin(req, res);
  if (!session) return;

  const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
  if (!id) {
    sendJson(res, 400, { error: 'Lead ID is required.' });
    return;
  }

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
}

