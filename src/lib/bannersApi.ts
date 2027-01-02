import type { EmotionalQuotesMap } from '@/src/data/emotionalQuotesDefault';
import type {
  AnnouncementStripConfig,
  HomeCarouselSlideRecord,
  HomeHeroConfig,
  PageTopBannerRecord,
  SiteBannersConfig,
  TopBannerPageKey,
} from '@/src/data/siteBannersDefault';

export async function saveEmotionalQuotes(payload: EmotionalQuotesMap): Promise<void> {
  const res = await fetch('/api/banners', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ emotionalQuotes: payload }),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not save emotional banner quotes.'));
  }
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

export async function fetchPublicBanners(): Promise<SiteBannersConfig | null> {
  try {
    const res = await fetch('/api/banners', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return null;
    const data = (await res.json()) as Partial<SiteBannersConfig>;
    if (!data.homeHero || !Array.isArray(data.pageBanners) || !Array.isArray(data.homeSlides)) {
      return null;
    }
    return data as SiteBannersConfig;
  } catch {
    return null;
  }
}

export async function fetchAdminBanners(): Promise<SiteBannersConfig> {
  const res = await fetch('/api/banners?scope=admin', {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not load banners config.'));
  }
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) {
    throw new Error('Dynamic banners API is only available in local development.');
  }
  return (await res.json()) as SiteBannersConfig;
}

export async function savePageTopBanner(
  pageKey: TopBannerPageKey,
  payload: Omit<PageTopBannerRecord, 'pageKey' | 'label'>
): Promise<PageTopBannerRecord> {
  const res = await fetch(`/api/banners/pages/${encodeURIComponent(pageKey)}`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not save page banner.'));
  }
  const data = (await res.json()) as { pageBanner: PageTopBannerRecord };
  return data.pageBanner;
}

export async function saveAnnouncementStrip(
  payload: AnnouncementStripConfig
): Promise<AnnouncementStripConfig> {
  const res = await fetch('/api/banners/announcement-strip', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not save announcement strip.'));
  }
  const data = (await res.json()) as { announcementStrip: AnnouncementStripConfig };
  return data.announcementStrip;
}

export async function saveHomeHero(payload: HomeHeroConfig): Promise<HomeHeroConfig> {
  const res = await fetch('/api/banners/home-hero', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not save Home hero banner.'));
  }
  const data = (await res.json()) as { homeHero: HomeHeroConfig };
  return data.homeHero;
}

export async function saveCarouselInterval(carouselIntervalMs: number): Promise<number> {
  const res = await fetch('/api/banners/carousel-interval', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ carouselIntervalMs }),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not save carousel speed.'));
  }
  const data = (await res.json()) as { carouselIntervalMs: number };
  return data.carouselIntervalMs;
}

export type HomeSlidePayload = Omit<HomeCarouselSlideRecord, 'id'> & { id?: string };

export async function createAdminSlide(
  payload: HomeSlidePayload
): Promise<HomeCarouselSlideRecord> {
  const res = await fetch('/api/banners/slides', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not create slide.'));
  }
  const data = (await res.json()) as { slide: HomeCarouselSlideRecord };
  return data.slide;
}

export async function updateAdminSlide(
  id: string,
  payload: Omit<HomeCarouselSlideRecord, 'id'>
): Promise<HomeCarouselSlideRecord> {
  const res = await fetch(`/api/banners/slides/${encodeURIComponent(id)}`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not update slide.'));
  }
  const data = (await res.json()) as { slide: HomeCarouselSlideRecord };
  return data.slide;
}

export async function toggleAdminSlideActive(
  id: string,
  is_active: boolean
): Promise<HomeCarouselSlideRecord> {
  const res = await fetch(`/api/banners/slides/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ is_active }),
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not toggle slide visibility.'));
  }
  const data = (await res.json()) as { slide: HomeCarouselSlideRecord };
  return data.slide;
}

export async function deleteAdminSlide(id: string): Promise<void> {
  const res = await fetch(`/api/banners/slides/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Could not delete slide.'));
  }
}
