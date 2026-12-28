import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  getAuthenticatedAdmin,
  handleError,
  isSameOrigin,
  readJsonBody,
  sendJson,
} from './localFestivalApi.js';
import { assertDevelopmentOnly } from './localFestivalStore.js';
import {
  categoryCreateSchema,
  categoryUpdateSchema,
  createCategory,
  createServiceItem,
  deleteCategory,
  deleteServiceItem,
  listServicesForAdmin,
  listServicesForPublic,
  patchActiveSchema,
  serviceCreateSchema,
  serviceUpdateSchema,
  slugParamSchema,
  toggleCategoryActive,
  toggleServiceItemActive,
  updateCategory,
  updateServiceItem,
} from './localServicesStore.js';

const MAX_PAYLOAD_BYTES = 256_000;

/**
 * Handles all `/api/services*` requests for local JSON development.
 * Returns `true` if handled, `false` to fall through.
 */
export async function handleLocalServicesApi(
  req: IncomingMessage,
  res: ServerResponse
): Promise<boolean> {
  assertDevelopmentOnly();

  const rawUrl = req.url || '/';
  const parsedUrl = new URL(rawUrl, 'http://localhost');
  const pathname = parsedUrl.pathname;
  const method = (req.method || 'GET').toUpperCase();

  if (pathname !== '/api/services' && !pathname.startsWith('/api/services/')) {
    return false;
  }

  // CSRF same-origin protection for cookie-authenticated mutations.
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && !isSameOrigin(req)) {
    sendJson(res, 403, { error: 'Cross-origin request blocked.' });
    return true;
  }

  try {
    // 1. GET /api/services (public active catalog, or ?scope=admin for full catalog)
    if (pathname === '/api/services') {
      if (method !== 'GET') {
        res.setHeader('Allow', 'GET');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }

      const scope = (parsedUrl.searchParams.get('scope') || 'public').trim().toLowerCase();
      if (scope === 'admin') {
        const admin = getAuthenticatedAdmin(req);
        if (!admin) {
          sendJson(res, 401, { error: 'Authentication required.' });
          return true;
        }
        sendJson(res, 200, listServicesForAdmin());
        return true;
      }

      const categories = listServicesForPublic();
      const totalServices = categories.reduce((sum, c) => sum + c.services.length, 0);
      sendJson(res, 200, {
        categories,
        totalCategories: categories.length,
        totalServices,
      });
      return true;
    }

    // All remaining routes require an authenticated admin session.
    const admin = getAuthenticatedAdmin(req);
    if (!admin) {
      sendJson(res, 401, { error: 'Authentication required.' });
      return true;
    }

    // 2. POST /api/services/categories
    if (pathname === '/api/services/categories') {
      if (method !== 'POST') {
        res.setHeader('Allow', 'POST');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      const input = categoryCreateSchema.parse(await readJsonBody(req, MAX_PAYLOAD_BYTES));
      try {
        const category = createCategory(input);
        sendJson(res, 201, { category });
      } catch (err) {
        if (err instanceof Error && err.message === 'INVALID_SLUG') {
          sendJson(res, 400, { error: 'Category slug must use lowercase letters, numbers, and hyphens only.' });
          return true;
        }
        if (err instanceof Error && err.message === 'DUPLICATE_ID') {
          sendJson(res, 409, { error: 'A category with this ID already exists.' });
          return true;
        }
        throw err;
      }
      return true;
    }

    // 3. PUT / PATCH / DELETE /api/services/categories/:id
    if (pathname.startsWith('/api/services/categories/')) {
      const idRaw = pathname.slice('/api/services/categories/'.length);
      if (!idRaw || idRaw.includes('/')) {
        sendJson(res, 404, { error: 'API route not found.' });
        return true;
      }
      const id = slugParamSchema.parse(idRaw);

      if (method === 'PUT') {
        const input = categoryUpdateSchema.parse(await readJsonBody(req, MAX_PAYLOAD_BYTES));
        const updated = updateCategory(id, input);
        if (!updated) {
          sendJson(res, 404, { error: 'Category not found.' });
          return true;
        }
        sendJson(res, 200, { category: updated });
        return true;
      }

      if (method === 'PATCH') {
        const { is_active } = patchActiveSchema.parse(await readJsonBody(req, 64_000));
        const updated = toggleCategoryActive(id, is_active);
        if (!updated) {
          sendJson(res, 404, { error: 'Category not found.' });
          return true;
        }
        sendJson(res, 200, { category: updated });
        return true;
      }

      if (method === 'DELETE') {
        const cascade = parsedUrl.searchParams.get('cascade') === 'true';
        const result = deleteCategory(id, cascade);
        if (!result.deleted && result.conflictCount) {
          sendJson(res, 409, {
            error: `This category still has ${result.conflictCount} service(s). Confirm cascade delete to remove them all.`,
            conflictCount: result.conflictCount,
          });
          return true;
        }
        if (!result.deleted) {
          sendJson(res, 404, { error: 'Category not found.' });
          return true;
        }
        sendJson(res, 200, {
          ok: true,
          id,
          deletedServicesCount: result.deletedServicesCount ?? 0,
        });
        return true;
      }

      res.setHeader('Allow', 'PUT, PATCH, DELETE');
      sendJson(res, 405, { error: `Method ${method} not allowed.` });
      return true;
    }

    // 4. POST /api/services/items
    if (pathname === '/api/services/items') {
      if (method !== 'POST') {
        res.setHeader('Allow', 'POST');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      const input = serviceCreateSchema.parse(await readJsonBody(req, MAX_PAYLOAD_BYTES));
      try {
        const service = createServiceItem(input);
        sendJson(res, 201, { service });
      } catch (err) {
        if (err instanceof Error && err.message === 'CATEGORY_NOT_FOUND') {
          sendJson(res, 404, { error: 'Selected category does not exist.' });
          return true;
        }
        if (err instanceof Error && err.message === 'INVALID_SLUG') {
          sendJson(res, 400, { error: 'Service slug must use lowercase letters, numbers, and hyphens only.' });
          return true;
        }
        if (err instanceof Error && err.message === 'DUPLICATE_ID') {
          sendJson(res, 409, { error: 'A service with this ID already exists.' });
          return true;
        }
        throw err;
      }
      return true;
    }

    // 5. PUT / PATCH / DELETE /api/services/items/:id
    if (pathname.startsWith('/api/services/items/')) {
      const idRaw = pathname.slice('/api/services/items/'.length);
      if (!idRaw || idRaw.includes('/')) {
        sendJson(res, 404, { error: 'API route not found.' });
        return true;
      }
      const id = slugParamSchema.parse(idRaw);

      if (method === 'PUT') {
        const input = serviceUpdateSchema.parse(await readJsonBody(req, MAX_PAYLOAD_BYTES));
        try {
          const updated = updateServiceItem(id, input);
          if (!updated) {
            sendJson(res, 404, { error: 'Service not found.' });
            return true;
          }
          sendJson(res, 200, { service: updated });
        } catch (err) {
          if (err instanceof Error && err.message === 'CATEGORY_NOT_FOUND') {
            sendJson(res, 404, { error: 'Selected target category does not exist.' });
            return true;
          }
          throw err;
        }
        return true;
      }

      if (method === 'PATCH') {
        const { is_active } = patchActiveSchema.parse(await readJsonBody(req, 64_000));
        const updated = toggleServiceItemActive(id, is_active);
        if (!updated) {
          sendJson(res, 404, { error: 'Service not found.' });
          return true;
        }
        sendJson(res, 200, { service: updated });
        return true;
      }

      if (method === 'DELETE') {
        const deleted = deleteServiceItem(id);
        if (!deleted) {
          sendJson(res, 404, { error: 'Service not found.' });
          return true;
        }
        sendJson(res, 200, { ok: true, id });
        return true;
      }

      res.setHeader('Allow', 'PUT, PATCH, DELETE');
      sendJson(res, 405, { error: `Method ${method} not allowed.` });
      return true;
    }

    sendJson(res, 404, { error: 'API route not found.' });
    return true;
  } catch (error) {
    handleError(res, error);
    return true;
  }
}
