import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdminAsync } from '../_lib/auth.js';
import { executeStatement, queryRows } from '../_lib/db.js';
import {
  allowMethods,
  handleApiError,
  parseJsonBody,
  requireSameOrigin,
  sendJson,
} from '../_lib/http.js';
import { siteSettingsSchema } from '../_lib/validation.js';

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
      sendJson(res, 200, { settings: rows[0].payload }, 'no-store, max-age=0');
      return;
    }

    if (!requireSameOrigin(req, res)) return;
    const session = await requireAdminAsync(req, res);
    if (!session) return;

    const validated = siteSettingsSchema.parse(parseJsonBody(req));

    await executeStatement(
      `INSERT INTO site_settings (id, payload, updated_at)
       VALUES ('default', ?::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
      [JSON.stringify(validated)]
    );

    sendJson(res, 200, { settings: validated });
  } catch (err) {
    handleApiError(res, err);
  }
}

