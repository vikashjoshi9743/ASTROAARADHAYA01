import { Link } from 'react-router-dom';
import { ArrowRight, Compass, FileDown, ShieldCheck, Sparkles } from 'lucide-react';
import { Container } from '@/src/components/common/Container';
import { SacredRangoliSvg } from '@/src/components/common/SacredRangoliSvg';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { localizePath, ROUTES } from '@/src/lib/routes';

export function FreeKundliCardSection() {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  return (
    <section
      aria-labelledby="free-kundli-home-heading"
      className="py-5 sm:py-7 lg:py-8 bg-[#FCF7ED] border-b border-[#C89535]/20"
    >
      <Container>
        <div className="relative overflow-hidden rounded-3xl border border-[#C89535]/45 bg-gradient-to-br from-[#241937] via-[#2F2047] to-[#241937] p-6 sm:p-10 lg:p-12 shadow-lg">
          {/* Symmetrical Rotating Peacock-Feather Sacred Rangoli on Both Sides */}
          <div
            aria-hidden="true"
            className="aa-rangoli-spin pointer-events-none absolute -left-20 sm:-left-16 lg:-left-14 top-1/2 w-56 h-56 sm:w-72 sm:h-72 lg:w-[340px] lg:h-[340px] opacity-40 sm:opacity-50"
          >
            <SacredRangoliSvg className="w-full h-full" />
          </div>
          <div
            aria-hidden="true"
            className="aa-rangoli-spin-reverse pointer-events-none absolute -right-20 sm:-right-16 lg:-right-14 top-1/2 w-56 h-56 sm:w-72 sm:h-72 lg:w-[340px] lg:h-[340px] opacity-40 sm:opacity-50 lg:opacity-55"
          >
            <SacredRangoliSvg className="w-full h-full" />
          </div>

          {/* Soft ambient royal glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-[#4B2E8A]/35 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full bg-[#C89535]/15 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div
                className={`inline-flex items-center gap-2 rounded-full border border-[#E6C272]/40 bg-[#C89535]/15 px-3.5 py-1.5 text-xs font-semibold text-[#F4D996] ${
                  isHi ? 'font-hindi' : 'tracking-[0.08em] uppercase'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isHi ? '100% निःशुल्क • हिंदी व अंग्रेज़ी' : '100% Free · Hindi & English'}</span>
              </div>

              <h2
                id="free-kundli-home-heading"
                className={`text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-[#FCF7ED] ${
                  isHi ? 'font-hindi' : 'font-editorial'
                }`}
              >
                {isHi ? 'निःशुल्क जन्म कुंडली' : 'Free Janam Kundli'}
              </h2>

              <p
                className={`text-base sm:text-lg text-[#EAE0F2] max-w-2xl leading-relaxed ${
                  isHi ? 'font-hindi' : ''
                }`}
              >
                {isHi
                  ? 'अपनी जन्म कुंडली ऑनलाइन निःशुल्क बनाएँ।'
                  : 'Generate your birth chart online for free.'}
              </p>

              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm text-[#E6C272]">
                <span className="inline-flex items-center gap-1.5">
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className={isHi ? 'font-hindi' : ''}>
                    {isHi ? 'D1 उत्तर/दक्षिण व नवांश D9' : 'D1 North/South & D9 Navamsa'}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className={isHi ? 'font-hindi' : ''}>
                    {isHi ? 'विंशोत्तरी दशा व PDF डाउनलोड' : 'Vimshottari Dasha & PDF Download'}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className={isHi ? 'font-hindi' : ''}>
                    {isHi ? 'कोई डेटा सेव नहीं होता' : 'Zero Data Saved'}
                  </span>
                </span>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4">
              <Link
                to={localizePath(ROUTES.freeKundli, language)}
                className={`inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 py-3.5 rounded-full bg-gradient-to-r from-[#C89535] to-[#DFB054] text-[#241937] hover:from-[#D7A443] hover:to-[#E9BE6A] text-sm sm:text-base font-bold shadow-md transition-all whitespace-nowrap ${
                  isHi ? 'font-hindi' : ''
                }`}
              >
                <span>{isHi ? 'निःशुल्क कुंडली बनाएँ' : 'Create Free Kundli'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
              <p className={`text-xs text-[#CFC3DC] lg:text-right ${isHi ? 'font-hindi' : ''}`}>
                {isHi
                  ? 'लाहिड़ी अयनांश • वास्तविक खगोलीय गणना'
                  : 'Lahiri Ayanamsa · Real Astronomical Engine'}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
