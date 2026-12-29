import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { executeStatement } from '../_lib/db.js';
import { allowMethods, handleApiError, parseJsonBody, sendJson } from '../_lib/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!allowMethods(req, res, ['PATCH', 'DELETE'])) return;

  const session = requireAdmin(req, res);
  if (!session) return;

  const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
  if (!id) {
    sendJson(res, 400, { error: 'Guide ID is required.' });
    return;
  }

  try {
    if (req.method === 'DELETE') {
      const result = await executeStatement(`DELETE FROM guides WHERE id = ?`, [id]);
      if (result.affectedRows === 0) {
        sendJson(res, 404, { error: 'Guide not found.' });
        return;
      }
      sendJson(res, 200, { ok: true, id });
      return;
    }

    const body = parseJsonBody(req) as Record<string, unknown>;
    await executeStatement(
      `UPDATE guides SET is_published = COALESCE(?, is_published), updated_at = NOW() WHERE id = ?`,
      [typeof body.isPublished === 'boolean' ? body.isPublished : null, id]
    );
    sendJson(res, 200, { ok: true, id });
  } catch (err) {
    handleApiError(res, err);
  }
}

