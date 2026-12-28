import type { LocalizedText } from '@/src/types/i18n';

export interface ApiSubServiceRecord {
  id: string;
  category_id: string;
  title: LocalizedText;
  summary: LocalizedText;
  chartFocus: LocalizedText;
  photo: string;
  bookingServiceId: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApiServiceCategoryRecord {
  id: string;
  title: LocalizedText;
  shortTab: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  photo: string;
  photoAlt: LocalizedText;
  idealFor: LocalizedText;
  bookingServiceId: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApiServiceCategoryWithItems extends ApiServiceCategoryRecord {
  services: ApiSubServiceRecord[];
}

export interface CategoryPayload {
  id?: string;
  title: LocalizedText;
  shortTab?: LocalizedText;
  tagline?: LocalizedText;
  description?: LocalizedText;
  photo: string;
  photoAlt?: LocalizedText;
  idealFor?: LocalizedText;
  bookingServiceId?: string;
  sort_order?: number;
  is_active?: boolean;
}

export interface SubServicePayload {
  id?: string;
  category_id: string;
  title: LocalizedText;
  summary?: LocalizedText;
  chartFocus?: LocalizedText;
  photo: string;
  bookingServiceId?: string;
  sort_order?: number;
  is_active?: boolean;
}

export interface ServicesCatalogResponse {
  categories: ApiServiceCategoryWithItems[];
  totalCategories: number;
  totalServices: number;
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string; details?: Array<{ message?: string }> };
    if (data.details && data.details.length > 0 && data.details[0]?.message) {
      return `${data.error || fallback} ${data.details[0].message}`;
    }
    return data.error || fallback;
  } catch {
    return fallback;
  }
}

export async function fetchPublicServices(): Promise<ServicesCatalogResponse | null> {
  try {
    const res = await fetch('/api/services', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return null;
    const data = (await res.json()) as Partial<ServicesCatalogResponse>;
    if (!Array.isArray(data.categories)) return null;
    return {
      categories: data.categories,
      totalCategories: Number(data.totalCategories ?? data.categories.length),
      totalServices: Number(
        data.totalServices ??
          data.categories.reduce((sum, c) => sum + (Array.isArray(c.services) ? c.services.length : 0), 0)
      ),
    };
  } catch {
    return null;
  }
}

export async function fetchAdminServices(): Promise<ServicesCatalogResponse> {
  const res = await fetch('/api/services?scope=admin', {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not load services catalog.'));
  }
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) {
    throw new Error('Dynamic services API is only available in local development.');
  }
  return (await res.json()) as ServicesCatalogResponse;
}

export async function createAdminCategory(
  payload: CategoryPayload
): Promise<ApiServiceCategoryRecord> {
  const res = await fetch('/api/services/categories', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not create category.'));
  }
  const data = (await res.json()) as { category: ApiServiceCategoryRecord };
  return data.category;
}

export async function updateAdminCategory(
  id: string,
  payload: CategoryPayload
): Promise<ApiServiceCategoryRecord> {
  const res = await fetch(`/api/services/categories/${encodeURIComponent(id)}`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not update category.'));
  }
  const data = (await res.json()) as { category: ApiServiceCategoryRecord };
  return data.category;
}

export async function toggleAdminCategoryActive(
  id: string,
  is_active: boolean
): Promise<ApiServiceCategoryRecord> {
  const res = await fetch(`/api/services/categories/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ is_active }),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not update category visibility.'));
  }
  const data = (await res.json()) as { category: ApiServiceCategoryRecord };
  return data.category;
}

export async function deleteAdminCategory(
  id: string,
  cascade = false
): Promise<{ ok: boolean; deletedServicesCount: number }> {
  const query = cascade ? '?cascade=true' : '';
  const res = await fetch(`/api/services/categories/${encodeURIComponent(id)}${query}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (res.status === 409) {
    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      conflictCount?: number;
    };
    const err = new Error(data.error || 'Category is not empty.') as Error & {
      conflictCount?: number;
    };
    err.conflictCount = data.conflictCount;
    throw err;
  }
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not delete category.'));
  }
  return (await res.json()) as { ok: boolean; deletedServicesCount: number };
}

export async function createAdminService(
  payload: SubServicePayload
): Promise<ApiSubServiceRecord> {
  const res = await fetch('/api/services/items', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not create service.'));
  }
  const data = (await res.json()) as { service: ApiSubServiceRecord };
  return data.service;
}

export async function updateAdminService(
  id: string,
  payload: SubServicePayload
): Promise<ApiSubServiceRecord> {
  const res = await fetch(`/api/services/items/${encodeURIComponent(id)}`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not update service.'));
  }
  const data = (await res.json()) as { service: ApiSubServiceRecord };
  return data.service;
}

export async function toggleAdminServiceActive(
  id: string,
  is_active: boolean
): Promise<ApiSubServiceRecord> {
  const res = await fetch(`/api/services/items/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ is_active }),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not update service visibility.'));
  }
  const data = (await res.json()) as { service: ApiSubServiceRecord };
  return data.service;
}

export async function deleteAdminService(id: string): Promise<void> {
  const res = await fetch(`/api/services/items/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not delete service.'));
  }
}
