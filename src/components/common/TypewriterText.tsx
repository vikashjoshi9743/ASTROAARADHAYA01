import { useEffect, useMemo, useRef, useState } from 'react';

interface TypewriterTextProps {
  text: string;
  /** BCP-47 language tag (e.g. 'en' or 'hi') used for grapheme-safe segmentation. */
  lang?: 'en' | 'hi';
  /** Apply the royal violet-mauve-gold gradient directly on the animated visible layer. */
  gradient?: boolean;
  /** Optional class forwarded to both spacer and visible layers (e.g. pb-1 for descenders). */
  className?: string;
}

function splitGraphemes(text: string, lang: 'en' | 'hi'): string[] {
  if (!text) return [];
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const segmenter = new Intl.Segmenter(lang === 'hi' ? 'hi-IN' : 'en-IN', {
        granularity: 'grapheme',
      });
      return Array.from(segmenter.segment(text), (part) => part.segment);
    } catch {
      // Fall through to code-point split
    }
  }
  return Array.from(text);
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Accessible, scroll-triggered, once-only typewriter animation for headings.
 * - Uses Intl.Segmenter so Hindi/Devanagari conjuncts & matras never break mid-typing.
 * - Reserves exact width & wrapped height with an invisible spacer (zero layout shift).
 * - Exposes full text to screen readers & crawlers at all times.
 * - Respects prefers-reduced-motion and switches language cleanly without glitching.
 */
export function TypewriterText({
  text,
  lang = 'en',
  gradient = false,
  className = '',
}: TypewriterTextProps) {
  const graphemes = useMemo(() => splitGraphemes(text, lang), [text, lang]);
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const hasStartedRef = useRef(false);
  const prevTextRef = useRef(text);

  const [visibleCount, setVisibleCount] = useState<number>(() =>
    prefersReducedMotion() ? graphemes.length : 0
  );
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    const clearTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const reduced = prefersReducedMotion();
    const textChanged = prevTextRef.current !== text;
    prevTextRef.current = text;

    // If reduced motion is preferred, always show complete text immediately.
    if (reduced || graphemes.length === 0) {
      clearTimer();
      hasStartedRef.current = true;
      setVisibleCount(graphemes.length);
      setIsTyping(false);
      return clearTimer;
    }

    // If language/text changed after the animation already played (or started),
    // show the new language's full text immediately so switching stays crisp.
    if (textChanged && hasStartedRef.current) {
      clearTimer();
      setVisibleCount(graphemes.length);
      setIsTyping(false);
      return clearTimer;
    }

    // Already finished playing for this exact text — never replay on scroll.
    if (hasStartedRef.current) {
      return clearTimer;
    }

    const startTyping = () => {
      if (hasStartedRef.current) return;
      hasStartedRef.current = true;

      // Smooth total duration ~1.1s–1.4s regardless of heading length
      const stepMs = Math.min(36, Math.max(18, Math.round(1350 / Math.max(1, graphemes.length))));
      let index = 0;

      setIsTyping(true);
      setVisibleCount(0);

      const tick = () => {
        index += 1;
        setVisibleCount(index);
        if (index >= graphemes.length) {
          setIsTyping(false);
          timerRef.current = null;
          return;
        }
        timerRef.current = window.setTimeout(tick, stepMs);
      };

      timerRef.current = window.setTimeout(tick, 60);
    };

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      startTyping();
      return clearTimer;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          startTyping();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      clearTimer();
    };
  }, [text, graphemes]);

  const displayText =
    visibleCount >= graphemes.length ? text : graphemes.slice(0, visibleCount).join('');

  return (
    <span ref={containerRef} className={`relative block w-fit max-w-full ${className}`}>
      {/* Invisible full text reserves exact final width & line wraps (zero CLS) */}
      <span aria-hidden="true" className="invisible select-none pointer-events-none block pb-1">
        {text}
      </span>
      {/* Accessible full heading text for screen readers & SEO */}
      <span className="sr-only">{text}</span>
      {/* Visible typed text layer */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 block pb-1 ${gradient ? 'title-royal-gradient' : ''}`}
      >
        {displayText}
        {isTyping && (
          <span
            aria-hidden="true"
            className="inline-block w-[2px] h-[0.86em] ml-[2px] align-[-0.08em] rounded-full bg-[#B58B34] animate-pulse"
          />
        )}
      </span>
    </span>
  );
}
