import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { executeStatement, queryRows } from '../_lib/db.js';
import { allowMethods, handleApiError, parseJsonBody, sendJson } from '../_lib/http.js';

interface SettingsRow {
  payload: Record<string, unknown>;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!allowMethods(req, res, ['GET', 'PUT'])) return;

  try {
    if (req.method === 'GET') {
      const rows = await queryRows<SettingsRow[]>(
        `SELECT payload FROM site_settings WHERE id = 'default' LIMIT 1`
      );
      if (rows.length === 0) {
        sendJson(res, 200, { settings: null });
        return;
      }
      sendJson(res, 200, { settings: rows[0].payload }, 'public, s-maxage=60, stale-while-revalidate=300');
      return;
    }

    const session = requireAdmin(req, res);
    if (!session) return;

    const body = parseJsonBody(req);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      sendJson(res, 400, { error: 'Invalid site settings payload.' });
      return;
    }

    await executeStatement(
      `INSERT INTO site_settings (id, payload, updated_at)
       VALUES ('default', ?::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
      [JSON.stringify(body)]
    );

    sendJson(res, 200, { settings: body });
  } catch (err) {
    handleApiError(res, err);
  }
}

