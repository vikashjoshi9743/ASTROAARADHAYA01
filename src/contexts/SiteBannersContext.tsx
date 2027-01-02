import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_EMOTIONAL_QUOTES,
  normalizeEmotionalQuotes,
  type EmotionalQuotesMap,
} from '@/src/data/emotionalQuotesDefault';
import {
  DEFAULT_SITE_BANNERS,
  type AnnouncementStripConfig,
  type HomeCarouselSlideRecord,
  type HomeHeroConfig,
  type PageTopBannerRecord,
  type SiteBannersConfig,
  type TopBannerPageKey,
} from '@/src/data/siteBannersDefault';
import { fetchPublicBanners } from '@/src/lib/bannersApi';

interface SiteBannersContextValue {
  config: SiteBannersConfig;
  announcementStrip: AnnouncementStripConfig;
  homeHero: HomeHeroConfig;
  carouselIntervalMs: number;
  homeSlides: HomeCarouselSlideRecord[];
  emotionalQuotes: EmotionalQuotesMap;
  getPageBanner: (pageKey: TopBannerPageKey) => PageTopBannerRecord | null;
  source: 'api' | 'static';
  refresh: () => Promise<void>;
}

const SiteBannersContext = createContext<SiteBannersContextValue>({
  config: DEFAULT_SITE_BANNERS,
  announcementStrip: DEFAULT_SITE_BANNERS.announcementStrip,
  homeHero: DEFAULT_SITE_BANNERS.homeHero,
  carouselIntervalMs: DEFAULT_SITE_BANNERS.carouselIntervalMs,
  homeSlides: DEFAULT_SITE_BANNERS.homeSlides,
  emotionalQuotes: DEFAULT_EMOTIONAL_QUOTES,
  getPageBanner: (pageKey) =>
    DEFAULT_SITE_BANNERS.pageBanners.find(
      (b) => b.pageKey === pageKey && b.is_active && b.imageUrl.trim().length > 0
    ) ?? null,
  source: 'static',
  refresh: async () => undefined,
});

export function SiteBannersProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteBannersConfig>(DEFAULT_SITE_BANNERS);
  const [emotionalQuotes, setEmotionalQuotes] = useState<EmotionalQuotesMap>(
    DEFAULT_EMOTIONAL_QUOTES
  );
  const [source, setSource] = useState<'api' | 'static'>('static');

  const refresh = useCallback(async () => {
    const data = await fetchPublicBanners();
    if (!data) return;
    setConfig(data);
    const maybeQuotes = (data as unknown as { emotionalQuotes?: unknown }).emotionalQuotes;
    setEmotionalQuotes(normalizeEmotionalQuotes(maybeQuotes));
    setSource('api');
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const getPageBanner = useCallback(
    (pageKey: TopBannerPageKey): PageTopBannerRecord | null => {
      const match = config.pageBanners.find((b) => b.pageKey === pageKey);
      if (!match || !match.is_active || !match.imageUrl.trim()) return null;
      return match;
    },
    [config.pageBanners]
  );

  const value = useMemo<SiteBannersContextValue>(
    () => ({
      config,
      announcementStrip: config.announcementStrip,
      homeHero: config.homeHero,
      carouselIntervalMs: config.carouselIntervalMs,
      homeSlides: config.homeSlides,
      emotionalQuotes,
      getPageBanner,
      source,
      refresh,
    }),
    [config, emotionalQuotes, getPageBanner, source, refresh]
  );

  return (
    <SiteBannersContext.Provider value={value}>
      {children}
    </SiteBannersContext.Provider>
  );
}

export function useSiteBanners(): SiteBannersContextValue {
  return useContext(SiteBannersContext);
}
