import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import { CalendarDays, MessageCircle, Sparkles, X } from 'lucide-react';
import { FestiveEffectsOverlay } from '@/src/components/common/FestiveEffectsOverlay';
import { useFestivalOffer } from '@/src/contexts/FestivalOffersContext';
import { useLanguage } from '@/src/contexts/LanguageContext';
import {
  loadSideSlideConfig,
  resolveSideSlidePageKey,
  SIDE_SLIDE_CONFIG_EVENT,
  type SideSlideInConfig,
} from '@/src/data/festivalOffersConfig';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';
import { buildWhatsAppUrl } from '@/src/lib/whatsapp';

const SESSION_DISMISS_PREFIX = 'astro_aaradhya_side_slide_closed_';

/**
 * 13th Festival Banner Placement — "Side Slide-In Card"
 *
 * Distinct diagonal triangle-corner card that slides smoothly from either
 * the Left or Right viewport edge with festival photo, offer details,
 * dedicated WhatsApp CTA, Close (X) button, and a subtle re-open corner tab.
 */
export function FestivalSideSlideCard() {
  const { pathname } = useLocation();
  const { language, t } = useLanguage();
  const isHi = language === 'hi';
  const prefersReducedMotion = usePrefersReducedMotion();
  const offer = useFestivalOffer('sideSlideIn');

  const [configVersion, setConfigVersion] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [wasDismissed, setWasDismissed] = useState(false);

  // React instantly when Admin updates Left/Right or page targeting.
  useEffect(() => {
    const onUpdate = () => setConfigVersion((v) => v + 1);
    window.addEventListener(SIDE_SLIDE_CONFIG_EVENT, onUpdate);
    window.addEventListener('storage', onUpdate);
    return () => {
      window.removeEventListener(SIDE_SLIDE_CONFIG_EVENT, onUpdate);
      window.removeEventListener('storage', onUpdate);
    };
  }, []);

  const config: SideSlideInConfig = useMemo(
    () => loadSideSlideConfig(offer),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [offer, configVersion]
  );

  // Check whether the current route is allowed by pageScope/targetPages.
  const isRouteAllowed = useMemo(() => {
    if (!offer) return false;
    if (pathname.startsWith('/admin')) return false;
    if (config.pageScope === 'all') return true;
    const currentKey = resolveSideSlidePageKey(pathname);
    if (!currentKey) return false;
    return config.targetPages.includes(currentKey);
  }, [offer, pathname, config.pageScope, config.targetPages]);

  // Reset image error when offer image changes.
  useEffect(() => {
    setImgError(false);
  }, [offer?.imageSrc]);

  // Auto-open shortly after mount when allowed and not dismissed in this session.
  useEffect(() => {
    if (!offer || !isRouteAllowed) {
      setIsOpen(false);
      return;
    }

    const storageKey = `${SESSION_DISMISS_PREFIX}${offer.id}`;
    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem(storageKey) === '1';
    } catch {
      dismissed = false;
    }

    if (dismissed) {
      setWasDismissed(true);
      setIsOpen(false);
      return;
    }

    setWasDismissed(false);
    const delayMs = prefersReducedMotion ? 150 : 900;
    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [offer, isRouteAllowed, prefersReducedMotion]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setWasDismissed(true);
    if (offer) {
      try {
        window.sessionStorage.setItem(`${SESSION_DISMISS_PREFIX}${offer.id}`, '1');
      } catch {
        // Ignore storage errors
      }
    }
  }, [offer]);

  const handleReopen = useCallback(() => {
    setIsOpen(true);
    setWasDismissed(false);
    if (offer) {
      try {
        window.sessionStorage.removeItem(`${SESSION_DISMISS_PREFIX}${offer.id}`);
      } catch {
        // Ignore storage errors
      }
    }
  }, [offer]);

  // Close gracefully with Escape key when expanded.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleClose]);

  if (!offer || !isRouteAllowed) return null;

  const isLeft = config.side === 'left';
  const waHref = buildWhatsAppUrl(t(offer.whatsappMessage));
  const slideOffset = isLeft ? '-115%' : '115%';

  // Diagonal triangle-corner polygon: sharp slanted outer corner on top.
  const cardClipPath = isLeft
    ? 'polygon(0 0, calc(100% - 58px) 0, 100% 58px, 100% 100%, 0 100%)'
    : 'polygon(58px 0, 100% 0, 100% 100%, 0 100%, 0 58px)';

  const peekClipPath = isLeft
    ? 'polygon(0 0, 100% 24px, 100% 100%, 0 100%)'
    : 'polygon(0 24px, 100% 0, 100% 100%, 0 100%)';

  const positionClass = isLeft
    ? 'left-[calc(0.75rem+env(safe-area-inset-left))] sm:left-[calc(1.25rem+env(safe-area-inset-left))] bottom-[calc(5rem+env(safe-area-inset-bottom))] sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))]'
    : 'right-[calc(0.75rem+env(safe-area-inset-right))] sm:right-[calc(1.5rem+env(safe-area-inset-right))] bottom-[calc(5rem+env(safe-area-inset-bottom))] sm:bottom-[calc(5.5rem+env(safe-area-inset-bottom))] lg:bottom-[calc(12.25rem+env(safe-area-inset-bottom))]';

  const peekPositionClass = isLeft
    ? 'left-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] sm:bottom-[calc(1.25rem+env(safe-area-inset-bottom))]'
    : 'right-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] sm:bottom-[calc(5.5rem+env(safe-area-inset-bottom))] lg:bottom-[calc(12.25rem+env(safe-area-inset-bottom))]';

  return (
    <>
      <AnimatePresence mode="wait">
        {isOpen && (
          <m.aside
            key={`side-slide-${offer.id}-${config.side}`}
            role="complementary"
            aria-label={t(offer.title)}
            data-festival-placement="sideSlideIn"
            data-slide-side={config.side}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: slideOffset }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: slideOffset }}
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.48,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={`fixed z-40 w-[min(328px,calc(100vw-1.5rem))] max-h-[calc(100dvh-10rem)] overflow-y-auto ${positionClass}`}
          >
            {/* Outer drop-shadow wrapper preserves shadow along the angled clip-path */}
            <div className="aa-festive-float relative drop-shadow-[0_18px_36px_rgba(30,20,48,0.28)]">
              {/* Close (X) button anchored cleanly at the unclipped safe corner */}
              <button
                type="button"
                onClick={handleClose}
                aria-label={isHi ? 'ऑफ़र कार्ड बंद करें' : 'Close festival offer card'}
                className={`absolute top-2.5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F3D28B]/70 bg-[#1E1430]/90 text-[#FCF7ED] hover:bg-[#241937] hover:scale-105 transition-transform shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89535] ${
                  isLeft ? 'left-2.5' : 'right-2.5'
                }`}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>

              {/* Diagonal Triangle-Cut Antique Gold Rim */}
              <div
                style={{ clipPath: cardClipPath }}
                className="bg-gradient-to-br from-[#D8A84E] via-[#C89535] to-[#7B5613] p-[1.5px]"
              >
                {/* Inner Ivory Editorial Card */}
                <div
                  style={{ clipPath: cardClipPath }}
                  className="relative bg-[#FFFDF9] overflow-hidden"
                >
                  {/* Gold Triangle Corner Accent Mark */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-0 z-10 h-14 w-14 ${
                      isLeft ? 'right-0' : 'left-0'
                    }`}
                  >
                    <div
                      className={`absolute inset-0 bg-gradient-to-br from-[#C89535]/28 to-transparent ${
                        isLeft ? 'rotate-0' : '-scale-x-100'
                      }`}
                    />
                  </div>

                  {/* Top Festival Photo or Editorial Plum Header */}
                  {offer.imageSrc && !imgError ? (
                    <div className="relative h-[138px] w-full overflow-hidden bg-[#241937]">
                      <img
                        src={offer.imageSrc}
                        alt={offer.imageAlt ? t(offer.imageAlt) : t(offer.title)}
                        width={640}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        onError={() => setImgError(true)}
                        className="h-full w-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1430]/85 via-[#1E1430]/25 to-transparent" />
                      <FestiveEffectsOverlay />
                      <div
                        className={`absolute bottom-2.5 flex items-center gap-1.5 text-[#F3D28B] ${
                          isLeft ? 'left-3.5 right-10' : 'left-10 right-3.5 justify-end'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span
                          className={`truncate text-[11px] font-semibold tracking-[0.06em] ${
                            isHi ? 'font-hindi' : 'uppercase'
                          }`}
                        >
                          {t(offer.badge)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="relative overflow-hidden px-4 pt-12 pb-3.5 bg-gradient-to-br from-[#241937] via-[#311F4E] to-[#1E1430] text-[#FCF7ED]">
                      <FestiveEffectsOverlay />
                      <div className="relative z-10 flex items-center gap-1.5 text-[#F3D28B]">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span
                          className={`text-[11px] font-semibold tracking-[0.06em] ${
                            isHi ? 'font-hindi' : 'uppercase'
                          }`}
                        >
                          {t(offer.badge)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Body Content */}
                  <div className="px-4 pt-3.5 pb-4 space-y-2.5 bg-[#FFFDF9]">
                    <div className="space-y-1">
                      <h3
                        className={`text-[1.06rem] font-semibold text-[#241937] leading-[1.28] ${
                          isHi ? 'font-hindi' : 'font-editorial'
                        }`}
                      >
                        {t(offer.title)}
                      </h3>
                      <p
                        className={`text-xs text-[#433A4B] leading-[1.55] line-clamp-3 ${
                          isHi ? 'font-hindi' : ''
                        }`}
                      >
                        {t(offer.subtitle)}
                      </p>
                    </div>

                    {offer.dateNote && (
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#7B5613]">
                        <CalendarDays className="w-3.5 h-3.5 shrink-0 text-[#9E4B0F]" aria-hidden="true" />
                        <span className={`truncate ${isHi ? 'font-hindi' : ''}`}>
                          {t(offer.dateNote)}
                        </span>
                      </div>
                    )}

                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex w-full items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-full bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89535]"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{t(offer.ctaText)}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </m.aside>
        )}
      </AnimatePresence>

      {/* Subtle Angled Triangle Re-Open Peek Tab when dismissed */}
      <AnimatePresence>
        {!isOpen && wasDismissed && (
          <m.button
            key={`side-slide-peek-${config.side}`}
            type="button"
            onClick={handleReopen}
            aria-label={isHi ? 'फ़ेस्टिवल ऑफ़र कार्ड खोलें' : 'Open festival offer card'}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: isLeft ? '-100%' : '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: isLeft ? '-100%' : '100%' }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{ clipPath: peekClipPath }}
            className={`fixed z-40 ${peekPositionClass} inline-flex items-center gap-1.5 border border-[#C89535] bg-[#241937] text-[#F3D28B] hover:bg-[#311F4E] px-3.5 pt-6 pb-2.5 text-[11px] font-semibold tracking-[0.06em] shadow-lg cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89535]`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className={isHi ? 'font-hindi' : 'uppercase'}>
              {isHi ? 'विशेष ऑफ़र' : 'Offer'}
            </span>
          </m.button>
        )}
      </AnimatePresence>
    </>
  );
}
