import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAdmin } from '../_lib/auth.js';
import { executeStatement } from '../_lib/db.js';
import { allowMethods, handleApiError, parseJsonBody, sendJson } from '../_lib/http.js';

const reviewPatchSchema = z.object({
  isApproved: z.boolean(),
});

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!allowMethods(req, res, ['PATCH', 'DELETE'])) return;

  const session = requireAdmin(req, res);
  if (!session) return;

  const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
  if (!id) {
    sendJson(res, 400, { error: 'Review ID is required.' });
    return;
  }

  try {
    if (req.method === 'DELETE') {
      const result = await executeStatement(`DELETE FROM reviews WHERE id = ?`, [id]);
      if (result.affectedRows === 0) {
        sendJson(res, 404, { error: 'Review not found.' });
        return;
      }
      sendJson(res, 200, { ok: true, id });
      return;
    }

    const input = reviewPatchSchema.parse(parseJsonBody(req));
    const result = await executeStatement(
      `UPDATE reviews SET is_approved = ?, updated_at = NOW() WHERE id = ?`,
      [input.isApproved, id]
    );
    if (result.affectedRows === 0) {
      sendJson(res, 404, { error: 'Review not found.' });
      return;
    }
    sendJson(res, 200, { ok: true, id, isApproved: input.isApproved });
  } catch (err) {
    handleApiError(res, err);
  }
}

