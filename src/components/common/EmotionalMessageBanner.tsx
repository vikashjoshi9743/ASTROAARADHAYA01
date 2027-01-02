import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Container } from '@/src/components/common/Container';
import { SacredRangoliSvg } from '@/src/components/common/SacredRangoliSvg';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useSiteBanners } from '@/src/contexts/SiteBannersContext';
import {
  DEFAULT_EMOTIONAL_QUOTES,
  type EmotionalBannerRouteKey,
} from '@/src/data/emotionalQuotesDefault';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';

export type { EmotionalBannerRouteKey };

interface EmotionalMessageBannerProps {
  variant: EmotionalBannerRouteKey;
}

const ROTATE_INTERVAL_MS = 4500;

export function EmotionalMessageBanner({ variant }: EmotionalMessageBannerProps) {
  const { language, t } = useLanguage();
  const { emotionalQuotes } = useSiteBanners();
  const prefersReduced = usePrefersReducedMotion();
  const isHi = language === 'hi';

  const quotes =
    emotionalQuotes[variant] && emotionalQuotes[variant].length > 0
      ? emotionalQuotes[variant]
      : DEFAULT_EMOTIONAL_QUOTES[variant];

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = activeIndex % quotes.length;
  const activeQuote = quotes[safeIndex];

  useEffect(() => {
    setActiveIndex(0);
  }, [variant, quotes.length]);

  useEffect(() => {
    if (quotes.length <= 1 || prefersReduced) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % quotes.length);
    }, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [quotes.length, prefersReduced]);

  return (
    <section
      aria-label={t(activeQuote.title)}
      className="bg-[#FCF7ED] py-4 sm:py-5"
    >
      <Container>
        <m.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="festival-offer-glow festival-offer-shimmer relative w-full max-w-full overflow-hidden rounded-[22px] border border-[#C89535]/60 bg-gradient-to-br from-[#FBF0E6] via-[#FFFDF8] to-[#F4E4CE] p-1.5 shadow-[0_16px_38px_-20px_rgba(35,25,54,0.3)]"
        >
          {/* Inner Antique Gold Hairline Frame */}
          <div className="relative z-10 overflow-hidden rounded-[17px] border border-[#8F7448] bg-gradient-to-r from-[#FCF2EA]/80 via-[#FFFDF9]/90 to-[#F8EBD9]/80 px-6 py-6 sm:px-10 sm:py-7 md:min-h-[146px] flex flex-col items-center justify-center text-center">
            {/* Left & Right Symmetrical Rotating Peacock-Feather Rangoli Accents */}
            <div
              aria-hidden="true"
              className="aa-rangoli-spin pointer-events-none absolute -left-14 sm:-left-8 top-1/2 w-40 h-40 sm:w-52 sm:h-52 opacity-70 sm:opacity-85 drop-shadow-[0_2px_10px_rgba(13,148,136,0.28)]"
            >
              <SacredRangoliSvg className="w-full h-full" />
            </div>

            <div
              aria-hidden="true"
              className="aa-rangoli-spin-reverse pointer-events-none absolute -right-14 sm:-right-8 top-1/2 w-40 h-40 sm:w-52 sm:h-52 opacity-70 sm:opacity-85 drop-shadow-[0_2px_10px_rgba(13,148,136,0.28)]"
            >
              <SacredRangoliSvg className="w-full h-full" />
            </div>

            {/* Top Decorative Gold Divider with Soft Blinking Gem */}
            <div
              aria-hidden="true"
              className="relative z-10 mb-2.5 flex items-center justify-center gap-2.5"
            >
              <span className="h-px w-10 sm:w-14 bg-gradient-to-r from-transparent to-[#C89535]/75" />
              <span className="festival-offer-dot h-2 w-2 rounded-full bg-[#9E4B0F]" />
              <span className="h-px w-10 sm:w-14 bg-gradient-to-l from-transparent to-[#C89535]/75" />
            </div>

            {/* Smoothly Auto-Rotating Bilingual Quote */}
            <div className="relative z-10 w-full flex flex-col items-center min-h-[76px] sm:min-h-[82px] justify-center">
              <AnimatePresence mode="wait">
                <m.div
                  key={`${variant}-${language}-${safeIndex}`}
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center"
                >
                  <p
                    className={`emotional-headline-blink w-fit max-w-3xl title-royal-gradient leading-[1.32] tracking-[-0.015em] pb-1 px-1 ${
                      isHi
                        ? 'font-hindi text-[20px] sm:text-[24px] md:text-[27px] font-bold'
                        : 'font-editorial italic text-[21px] sm:text-[25px] md:text-[29px] font-bold'
                    }`}
                  >
                    {t(activeQuote.title)}
                  </p>
                  <p
                    className={`mt-2 max-w-2xl text-[#504257] leading-[1.5] ${
                      isHi
                        ? 'font-hindi text-[13px] sm:text-[15px] font-medium'
                        : 'text-[13px] sm:text-[15px] font-medium tracking-[0.005em]'
                    }`}
                  >
                    {t(activeQuote.subtitle)}
                  </p>
                </m.div>
              </AnimatePresence>
            </div>

            {/* Subtle Clickable Dot Indicators */}
            {quotes.length > 1 ? (
              <div
                role="tablist"
                aria-label={isHi ? 'संदेश बदलें' : 'Switch message'}
                className="relative z-10 mt-3 flex items-center justify-center gap-1.5"
              >
                {quotes.map((_, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={`quote-dot-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={
                        isHi ? `संदेश ${idx + 1} देखें` : `Show message ${idx + 1}`
                      }
                      onClick={() => setActiveIndex(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        active
                          ? 'w-6 bg-[#9E6B12]'
                          : 'w-2 bg-[#C89535]/40 hover:bg-[#9E6B12]/70'
                      }`}
                    />
                  );
                })}
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="relative z-10 mt-3 h-px w-24 bg-gradient-to-r from-transparent via-[#C89535]/70 to-transparent"
              />
            )}
          </div>
        </m.div>
      </Container>
    </section>
  );
}
