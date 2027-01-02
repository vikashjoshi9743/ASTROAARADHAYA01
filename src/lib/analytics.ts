import { stripLocalePrefix } from '@/src/lib/routes';

type AnalyticsParams = Record<string, string | number | boolean | undefined>;

function getAnalyticsWindow() {
  return window as Window & {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
  };
}

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

/** Sends a custom event to both GA4 (gtag) and GTM (dataLayer). */
export function trackEvent(eventName: string, params: AnalyticsParams = {}) {
  if (typeof window === 'undefined') return;
  if (isAdminPath(window.location.pathname)) return;
  const win = getAnalyticsWindow();

  if (typeof win.gtag === 'function') {
    win.gtag('event', eventName, params);
  }
  if (Array.isArray(win.dataLayer)) {
    win.dataLayer.push({ event: eventName, ...params });
  }
}

const AI_REFERRER_SOURCES: ReadonlyArray<{ host: string; label: string }> = [
  { host: 'chatgpt.com', label: 'chatgpt' },
  { host: 'chat.openai.com', label: 'chatgpt' },
  { host: 'perplexity.ai', label: 'perplexity' },
  { host: 'claude.ai', label: 'claude' },
  { host: 'gemini.google.com', label: 'gemini' },
  { host: 'copilot.microsoft.com', label: 'copilot' },
  { host: 'you.com', label: 'you' },
];

let aiReferralTracked = false;

/** Detects and reports visits referred from AI answer engines once per page load. */
function trackAiReferralOnce(): void {
  if (aiReferralTracked || typeof document === 'undefined' || !document.referrer) return;
  if (isAdminPath(window.location.pathname)) return;
  try {
    const referrerHost = new URL(document.referrer).hostname.toLowerCase();
    const matched = AI_REFERRER_SOURCES.find(
      (entry) => referrerHost === entry.host || referrerHost.endsWith(`.${entry.host}`)
    );
    if (matched) {
      aiReferralTracked = true;
      trackEvent('ai_referral', {
        ai_source: matched.label,
        referrer_host: referrerHost,
        landing_path: window.location.pathname,
      });
    }
  } catch {
    // Ignore malformed document.referrer
  }
}

/**
 * Attaches a single delegated click listener to track key business conversions
 * across all pages: WhatsApp clicks, service category clicks, booking starts,
 * and one-time AI search referral attribution.
 */
export function initGlobalTracking(): () => void {
  if (typeof document === 'undefined') return () => {};

  trackAiReferralOnce();

  const handleClick = (e: MouseEvent) => {
    if (isAdminPath(window.location.pathname)) return;
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest('a') as HTMLAnchorElement | null;
    if (!anchor) return;

    const href = anchor.getAttribute('href') || '';
    const pagePath = window.location.pathname;
    const label = (anchor.textContent || '').trim().slice(0, 80);
    const normalizedHref = href.startsWith('/') ? stripLocalePrefix(href) : href;

    if (href.includes('wa.me/')) {
      trackEvent('whatsapp_click', {
        page_path: pagePath,
        link_text: label || 'WhatsApp',
      });
    } else if (
      normalizedHref === '/services' &&
      href.includes('category=')
    ) {
      trackEvent('service_click', {
        page_path: pagePath,
        target_path: href,
        link_text: label,
      });
    } else if (normalizedHref === '/booking') {
      trackEvent('booking_start', {
        page_path: pagePath,
        link_text: label || 'Book Appointment',
      });
    }
  };

  document.addEventListener('click', handleClick);
  return () => document.removeEventListener('click', handleClick);
}

