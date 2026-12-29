import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import {
  ArrowRight,
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  Feather,
  Flower2,
  Gem,
  Globe,
  Heart,
  HeartCrack,
  HeartHandshake,
  Home,
  Lock,
  MessageCircle,
  MoonStar,
  Orbit,
  RefreshCw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sprout,
  Star,
  Sun,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Container } from '@/src/components/common/Container';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useSiteBanners } from '@/src/contexts/SiteBannersContext';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';
import { localizePath } from '@/src/lib/routes';
import { buildWhatsAppUrl } from '@/src/lib/whatsapp';

const BANNER_ICON_MAP: Record<string, LucideIcon> = {
  CalendarHeart,
  Clock,
  Compass,
  Eye,
  Feather,
  Flower2,
  Gem,
  Globe,
  Heart,
  HeartCrack,
  HeartHandshake,
  Home,
  Lock,
  MoonStar,
  Orbit,
  RefreshCw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sprout,
  Star,
  Sun,
  TrendingUp,
  Users,
};

function getBannerIcon(iconKey: string): LucideIcon {
  return BANNER_ICON_MAP[iconKey] ?? Sparkles;
}

export function ServiceProblemBannerCarousel() {
  const { language, t } = useLanguage();
  const { homeSlides, carouselIntervalMs } = useSiteBanners();
  const isHi = language === 'hi';
  const prefersReduced = usePrefersReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);
  const tabListRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const total = homeSlides.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const activeSlide = homeSlides[safeIndex];
  const intervalMs = Math.max(800, Number(carouselIntervalMs) || 2000);

  const centerTabHorizontally = useCallback((index: number) => {
    const list = tabListRef.current;
    const btn = tabRefs.current[index];
    if (!list || !btn) return;
    const targetLeft = btn.offsetLeft - list.clientWidth / 2 + btn.clientWidth / 2;
    list.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, []);

  const selectSlide = useCallback(
    (index: number) => {
      setActiveIndex(index);
      centerTabHorizontally(index);
    },
    [centerTabHorizontally]
  );

  const goNext = useCallback(() => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const shouldAutoPlay = total > 1 && !isHovering && !prefersReduced;

  useEffect(() => {
    if (!shouldAutoPlay) return;
    const timer = window.setInterval(goNext, intervalMs);
    return () => window.clearInterval(timer);
  }, [shouldAutoPlay, safeIndex, goNext, intervalMs]);

  useEffect(() => {
    if (activeSlide?.imageSrc) {
      setFailedImages((prev) => {
        if (!prev[activeSlide.imageSrc]) return prev;
        const copy = { ...prev };
        delete copy[activeSlide.imageSrc];
        return copy;
      });
    }
  }, [activeSlide?.imageSrc]);

  if (!activeSlide) return null;

  const ActiveIcon = getBannerIcon(activeSlide.iconKey);
  const isImageFailed = Boolean(failedImages[activeSlide.imageSrc]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const isExternalLink = /^https:\/\//i.test(activeSlide.exploreTo);

  return (
    <section
      id="service-problem-banners"
      aria-label={
        isHi
          ? 'मुख्य समस्याओं और सेवाओं के बदलते बैनर'
          : 'Featured Life Concerns & Service Banners'
      }
      className="py-7 sm:py-10 bg-[#FCF7ED] border-b border-[#C89535]/20"
    >
      <Container className="space-y-4">
        {/* Main Rotating Emotional Banner Card */}
        <div
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onFocus={() => setIsHovering(true)}
          onBlur={() => setIsHovering(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative overflow-hidden rounded-3xl border border-[#8F7448] bg-[#241937] elevation-e3"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[400px] items-stretch">
            {/* Left: Emotional Copy + Icon Highlights on Deep Plum Royal Surface */}
            <div className="relative z-10 lg:col-span-7 flex flex-col justify-between p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-[#241937] via-[#2F204B] to-[#3B2660]">
              <AnimatePresence mode="wait">
                <m.div
                  key={`${language}-${activeSlide.id}`}
                  initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-5"
                >
                  {/* Top Row: Topic Icon + Kicker */}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FCF7ED]/12 border border-[#E6C272]/45 text-[#E6C272] shrink-0">
                      <ActiveIcon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span
                      className={`text-xs font-semibold uppercase tracking-[0.1em] text-[#E6C272] truncate ${
                        isHi ? 'font-hindi tracking-[0.03em]' : ''
                      }`}
                    >
                      {t(activeSlide.kicker)}
                    </span>
                  </div>

                  {/* Heart-Touching Headline */}
                  <h2
                    className={`text-2xl sm:text-3xl lg:text-[2.1rem] font-semibold text-[#FCF7ED] leading-[1.22] text-balance max-w-xl ${
                      isHi ? 'font-hindi leading-[1.36]' : 'font-editorial'
                    }`}
                  >
                    {t(activeSlide.headline)}
                  </h2>

                  {/* Empathetic Subline */}
                  <p
                    className={`text-sm sm:text-[15.5px] text-[#EDE3F6]/90 leading-[1.58] max-w-xl ${
                      isHi ? 'font-hindi' : ''
                    }`}
                  >
                    {t(activeSlide.subline)}
                  </p>

                  {/* 3 Clean Icon-Backed Highlights */}
                  {activeSlide.highlights.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-3 border-t border-[#E6C272]/20 max-w-xl">
                      {activeSlide.highlights.map((item, idx) => {
                        const ItemIcon = getBannerIcon(item.iconKey);
                        return (
                          <div
                            key={`${item.label.en}-${idx}`}
                            className="flex items-center gap-2.5 min-w-0"
                          >
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FCF7ED]/10 border border-[#E6C272]/35 text-[#E6C272] shrink-0">
                              <ItemIcon className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                            <span
                              className={`text-xs font-medium text-[#FCF7ED]/92 leading-snug ${
                                isHi ? 'font-hindi' : ''
                              }`}
                            >
                              {t(item.label)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </m.div>
              </AnimatePresence>

              {/* CTAs + Controls */}
              <div className="mt-6 pt-5 border-t border-[#E6C272]/20 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={buildWhatsAppUrl(t(activeSlide.waMessage))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-full bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{isHi ? 'WhatsApp पर बात करें' : 'Talk on WhatsApp'}</span>
                  </a>

                  {isExternalLink ? (
                    <a
                      href={activeSlide.exploreTo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-full border border-[#E6C272]/55 bg-[#FCF7ED]/10 text-[#FCF7ED] hover:bg-[#FCF7ED] hover:text-[#241937] text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      <span>{t(activeSlide.exploreLabel)}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      to={localizePath(activeSlide.exploreTo, language)}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-full border border-[#E6C272]/55 bg-[#FCF7ED]/10 text-[#FCF7ED] hover:bg-[#FCF7ED] hover:text-[#241937] text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      <span>{t(activeSlide.exploreLabel)}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </Link>
                  )}
                </div>

                {total > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => selectSlide((safeIndex - 1 + total) % total)}
                      aria-label={isHi ? 'पिछला बैनर' : 'Previous banner'}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E6C272]/45 bg-[#FCF7ED]/10 text-[#FCF7ED] hover:bg-[#E6C272] hover:text-[#241937] transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => selectSlide((safeIndex + 1) % total)}
                      aria-label={isHi ? 'अगला बैनर' : 'Next banner'}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E6C272]/45 bg-[#FCF7ED]/10 text-[#FCF7ED] hover:bg-[#E6C272] hover:text-[#241937] transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Emotional Full-Bleed Photo Cross-Fade */}
            <div className="relative lg:col-span-5 min-h-[250px] sm:min-h-[310px] lg:min-h-full overflow-hidden bg-[#1E1430]">
              {isImageFailed ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 bg-gradient-to-br from-[#3B2660] via-[#2A1D42] to-[#1E1430] text-center">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#FCF7ED]/10 border border-[#E6C272]/45 text-[#E6C272]">
                    <ActiveIcon className="w-7 h-7" aria-hidden="true" />
                  </span>
                  <p className={`text-sm font-semibold text-[#FCF7ED] ${isHi ? 'font-hindi' : 'font-editorial'}`}>
                    {t(activeSlide.tabLabel)}
                  </p>
                </div>
              ) : (
                <AnimatePresence mode="sync">
                  <m.img
                    key={activeSlide.imageSrc}
                    src={activeSlide.imageSrc}
                    alt={t(activeSlide.imageAlt)}
                    width={1200}
                    height={896}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [activeSlide.imageSrc]: true,
                      }))
                    }
                    initial={prefersReduced ? false : { opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReduced ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 h-full w-full object-cover object-[50%_20%] select-none"
                    loading={safeIndex === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                </AnimatePresence>
              )}

              {/* Soft Royal Plum Edge Blend */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#3B2660] via-[#3B2660]/55 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none lg:hidden absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#3B2660] to-transparent"
              />

              {/* Subtle Privacy Corner Label */}
              <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#241937]/85 backdrop-blur-sm border border-[#E6C272]/35 px-3 py-1 text-[11px] font-medium text-[#FCF7ED]">
                <Lock className="w-3 h-3 text-[#E6C272] shrink-0" aria-hidden="true" />
                <span>{isHi ? '100% गोपनीय परामर्श' : '100% Private'}</span>
              </span>
            </div>
          </div>

          {/* Auto-Advance Gold Progress Hairline */}
          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-[#FCF7ED]/10" aria-hidden="true">
            {shouldAutoPlay ? (
              <m.div
                key={`progress-${safeIndex}-${intervalMs}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: intervalMs / 1000, ease: 'linear' }}
                className="h-full origin-left bg-gradient-to-r from-[#C89535] via-[#E6C272] to-[#C89535]"
              />
            ) : (
              <div
                className="h-full bg-[#E6C272]/55"
                style={{ width: `${((safeIndex + 1) / total) * 100}%` }}
              />
            )}
          </div>
        </div>

        {/* Dynamic Quick-Jump Problem Tabs */}
        <div
          ref={tabListRef}
          role="tablist"
          aria-label={isHi ? 'समस्या के अनुसार बैनर चुनें' : 'Jump to a concern banner'}
          className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          {homeSlides.map((slide, idx) => {
            const Icon = getBannerIcon(slide.iconKey);
            const active = idx === safeIndex;
            return (
              <button
                key={slide.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectSlide(idx)}
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#241937] text-[#FCF7ED] border-[#241937] elevation-e1'
                    : 'bg-[#FFFDF9] text-[#433A4B] border-[#8F7448] hover:border-[#4B2E8A] hover:text-[#4B2E8A]'
                } ${isHi ? 'font-hindi' : ''}`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    active ? 'text-[#E6C272]' : 'text-[#4B2E8A]'
                  }`}
                  aria-hidden="true"
                />
                <span>{t(slide.tabLabel)}</span>
              </button>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
