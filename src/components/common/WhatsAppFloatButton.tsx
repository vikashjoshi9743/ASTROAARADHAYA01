import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronDown, ChevronUp, Heart, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { localizePath, ROUTES } from '@/src/lib/routes';
import { buildWhatsAppUrl } from '@/src/lib/whatsapp';

export function WhatsAppFloatButton() {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    const handlePointerDown = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [open]);

  const href = buildWhatsAppUrl(
    language === 'hi'
      ? 'नमस्ते आराध्या जी, मुझे एस्ट्रो आराध्या से ज्योतिष परामर्श / कुंडली मिलान की जानकारी चाहिए।'
      : 'Namaste Aaradhya Ji, I would like astrology, love match, or Kundli guidance.'
  );

  return (
    <div
      ref={wrapperRef}
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-[calc(1rem+env(safe-area-inset-right))] sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] sm:right-[calc(1.5rem+env(safe-area-inset-right))] z-40 flex flex-col items-end gap-3"
    >
      {open && (
        <div
          role="dialog"
          aria-label={language === 'hi' ? 'आराध्या से तुरंत जुड़ें' : 'Quick actions with Aaradhya'}
          className="w-[min(272px,calc(100vw-2rem))] rounded-2xl border border-[#8F7448] bg-[#FFFDF9] p-4 elevation-e3 space-y-3"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-[#C89535]/20">
            <img
              src="/images/astro-aaradhya-logo.webp"
              alt=""
              role="presentation"
              width={64}
              height={64}
              loading="lazy"
              decoding="async"
              className="w-10 h-10 rounded-full object-cover bg-[#FCF7ED] p-1 ring-1 ring-[#C89535]/40 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#241937] truncate leading-[1.2]">
                {language === 'hi' ? 'गोपनीय परामर्श सहायता' : 'Private Consultation Desk'}
              </p>
              <p className="mt-1 text-xs text-[#1B6B46] font-medium leading-[1.2]">
                {language === 'hi' ? 'व्यक्तिगत व गोपनीय · भारत व विदेश' : 'Private · India & Global'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{language === 'hi' ? 'WhatsApp पर चैट करें' : 'Chat on WhatsApp'}</span>
            </a>

            <Link
              to={localizePath(ROUTES.booking, language)}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#241937] text-[#FCF7ED] hover:bg-[#352650] text-sm font-medium transition-colors"
            >
              <Calendar className="w-4 h-4 text-[#E6C272] shrink-0" aria-hidden="true" />
              <span>{language === 'hi' ? 'परामर्श स्लॉट बुक करें' : 'Book Consultation'}</span>
            </Link>

            <Link
              to={localizePath(ROUTES.loveMatch, language)}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 w-full min-h-[44px] px-4 py-2 rounded-xl border border-[#8F7448] bg-[#FCF7ED] text-[#241937] hover:bg-[#F5EAD5] text-xs font-medium transition-colors"
            >
              <Heart className="w-4 h-4 text-[#9E4B0F] shrink-0" aria-hidden="true" />
              <span>{language === 'hi' ? 'गुण व मूलांक मिलान' : 'Love Match & Moolank'}</span>
            </Link>

            <Link
              to={localizePath(ROUTES.services, language)}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 w-full min-h-[44px] px-4 py-2 rounded-xl border border-[#8F7448] bg-[#F7EFE1] text-[#241937] hover:bg-[#EFE2C8] text-xs font-medium transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#7B5613] shrink-0" aria-hidden="true" />
              <span>{language === 'hi' ? 'सभी सेवाएँ देखें' : 'View All Readings'}</span>
            </Link>

            <Link
              to={localizePath(ROUTES.privacyFaq, language)}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 w-full min-h-[44px] px-4 py-2 rounded-xl text-[#1B6B46] hover:bg-[#F3F8F5] text-xs font-medium transition-colors"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{language === 'hi' ? 'गोपनीयता वादा व प्रश्न' : 'Privacy Promise & FAQ'}</span>
            </Link>
          </div>
        </div>
      )}

      <button
        ref={toggleBtnRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={language === 'hi' ? 'WhatsApp सहायता विकल्प खोलें' : 'Open private consultation quick menu'}
        className="inline-flex items-center justify-center min-[360px]:justify-start gap-2 max-[359px]:w-12 max-[359px]:h-12 max-[359px]:p-0 min-[360px]:min-h-[44px] sm:min-h-[48px] min-[360px]:pl-2 min-[360px]:pr-4 min-[360px]:py-2 rounded-full bg-[#241937]/95 backdrop-blur-sm text-[#FCF7ED] hover:bg-[#352650] border border-[#C89535]/55 elevation-e4 transition-colors whitespace-nowrap cursor-pointer"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 512 512"
          className="min-[360px]:hidden w-6 h-6 shrink-0"
          aria-hidden="true"
        >
          <rect width="512" height="512" rx="15%" fill="#25d366" />
          <path fill="#25d366" stroke="#ffffff" strokeWidth="26" d="M123 393l14-65a138 138 0 1150 47z" />
          <path fill="#ffffff" d="M308 273c-3-2-6-3-9 1l-12 16c-3 2-5 3-9 1-15-8-36-17-54-47-1-4 1-6 3-8l9-14c2-2 1-4 0-6l-12-29c-3-8-6-7-9-7h-8c-2 0-6 1-10 5-22 22-13 53 3 73 3 4 23 40 66 59 32 14 39 12 48 10 11-1 22-10 27-19 1-3 6-16 2-18" />
        </svg>
        <img
          src="/images/astro-aaradhya-logo.webp"
          alt=""
          role="presentation"
          width={48}
          height={48}
          loading="lazy"
          decoding="async"
          className="hidden min-[360px]:block w-8 h-8 rounded-full object-cover bg-[#FCF7ED] p-0.5 ring-1 ring-[#E6C272]"
        />
        <span className="hidden min-[360px]:block text-left leading-[1.2]">
          <span className="block text-xs font-semibold text-[#FCF7ED]">
            {language === 'hi' ? 'सीधा परामर्श' : 'Private Chat'}
          </span>
          <span className="hidden sm:block text-xs text-[#E6C272]">
            {language === 'hi' ? 'WhatsApp · कॉल' : 'WhatsApp · Call'}
          </span>
        </span>
        {open ? (
          <ChevronDown className="hidden min-[360px]:block w-4 h-4 text-[#E6C272] shrink-0" aria-hidden="true" />
        ) : (
          <ChevronUp className="hidden min-[360px]:block w-4 h-4 text-[#E6C272] shrink-0" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
