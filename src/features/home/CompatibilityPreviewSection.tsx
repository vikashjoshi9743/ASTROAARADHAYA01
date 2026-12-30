import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Download,
  Heart,
  MessageCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/src/components/common/Button';
import { Container } from '@/src/components/common/Container';
import { TypewriterText } from '@/src/components/common/TypewriterText';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { getNameMatchInsights } from '@/src/data/loveInsightsData';
import { downloadLoveMatchPdf } from '@/src/lib/loveMatchPdf';
import { localizePath, ROUTES } from '@/src/lib/routes';
import { buildWhatsAppUrl } from '@/src/lib/whatsapp';

interface MatchResult {
  nameA: string;
  nameB: string;
  gunaScore: number;
  percent: number;
  emotional: number;
  communication: number;
  trust: number;
}

function computePreviewMatch(a: string, b: string): MatchResult {
  const combined = `${a.trim().toLowerCase()}|${b.trim().toLowerCase()}`;
  const reverse = `${b.trim().toLowerCase()}|${a.trim().toLowerCase()}`;
  const canonical = combined < reverse ? combined : reverse;
  let hash = 2166136261;
  for (let i = 0; i < canonical.length; i += 1) {
    hash ^= canonical.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const positive = Math.abs(hash);
  // Realistic warm range between 19 and 34 out of 36
  const gunaScore = 19 + (positive % 16);
  const percent = Math.round((gunaScore / 36) * 100);
  const emotional = 64 + (positive % 31);
  const communication = 60 + ((positive >> 4) % 34);
  const trust = 66 + ((positive >> 8) % 29);

  return {
    nameA: a.trim(),
    nameB: b.trim(),
    gunaScore,
    percent,
    emotional,
    communication,
    trust,
  };
}

interface CompatibilityPreviewSectionProps {
  hideFullPageLink?: boolean;
}

export function CompatibilityPreviewSection({
  hideFullPageLink = false,
}: CompatibilityPreviewSectionProps = {}) {
  const { language } = useLanguage();
  const [nameA, setNameA] = useState('');
  const [nameB, setNameB] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const isHi = language === 'hi';
  const insights = result ? getNameMatchInsights(result.gunaScore) : null;

  const handleDownloadPdf = async () => {
    if (!result || !insights || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadLoveMatchPdf({
        kind: 'name',
        lang: language,
        titleA: result.nameA,
        titleB: result.nameB,
        scoreLabel: `${result.gunaScore} / 36`,
        subScoreLabel: isHi ? `${result.percent}% नाम झलक` : `${result.percent}% Fun Preview`,
        badgeText: isHi
          ? 'मनोरंजक नाम झलक (असली कुंडली मिलान नहीं)'
          : 'Fun Name Preview · Not Real Ashtakoota',
        metrics: [
          { label: isHi ? 'भावनात्मक जुड़ाव' : 'Emotional Bond', value: result.emotional },
          { label: isHi ? 'आपसी संवाद' : 'Communication', value: result.communication },
          { label: isHi ? 'विश्वास व स्थिरता' : 'Trust & Stability', value: result.trust },
        ],
        insights,
        disclaimerEn:
          'This PDF is a lighthearted name-based entertainment preview, not a real Vedic 36-Guna Ashtakoota Kundli calculation. Always verify marriage decisions with exact birth date, time, and place.',
        disclaimerHi:
          'यह PDF केवल मनोरंजक नाम-आधारित झलक है, वास्तविक वैदिक 36-गुण अष्टकूट कुंडली मिलान नहीं। विवाह से पूर्व सही जन्म तिथि, समय व स्थान से मिलान अवश्य कराएँ।',
        fileNameSlug: `${result.nameA}-${result.nameB}`,
      });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!nameA.trim() || !nameB.trim()) {
      setError(
        language === 'hi'
          ? 'कृपया दोनों नाम लिखें ताकि त्वरित मिलान दिखाया जा सके।'
          : 'Please enter both names to preview your harmony score.'
      );
      return;
    }
    setError(null);
    setResult(computePreviewMatch(nameA, nameB));
  };

  const whatsappMatchUrl = buildWhatsAppUrl(
    result
      ? `Namaste Aaradhya Ji, I tried the fun name harmony preview for ${result.nameA} & ${result.nameB} (Fun preview: ${result.gunaScore}/36 — not a real Kundli match). I would like a real birth-chart 36-Guna Kundli matching.`
      : 'Namaste Aaradhya Ji, I would like a real 36-Guna Kundli matching session using birth details.'
  );

  return (
    <section
      id="compatibility-preview"
      aria-labelledby="compat-heading"
      className="py-8 sm:py-10 bg-[#FCF7ED] border-b border-[#C89535]/25"
    >
      <Container>
        <div className="editorial-card rounded-2xl p-6 sm:p-8 lg:p-10 bg-[#FFFDF9] border-[#8F7448]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Heading */}
            <div className="lg:col-span-5 space-y-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#7B5613]">
                <Heart className="w-3.5 h-3.5 text-[#9E4B0F] fill-[#9E4B0F]/20" aria-hidden="true" />
                <span>
                  {language === 'hi'
                    ? 'मनोरंजक नाम झलक · वास्तविक कुंडली मिलान नहीं'
                    : 'Fun Name Preview · Not a Real Kundli Match'}
                </span>
              </p>
              <h2
                id="compat-heading"
                className={`w-fit max-w-full text-2xl sm:text-3xl font-semibold leading-tight ${
                  language === 'hi' ? 'font-hindi' : 'font-editorial'
                }`}
              >
                <TypewriterText
                  text={
                    language === 'hi'
                      ? 'केवल नाम से एक मनोरंजक प्रेम झलक देखें'
                      : 'Try a Fun Name Harmony Preview'
                  }
                  lang={language}
                  gradient
                />
              </h2>
              <p className="text-sm text-[#433A4B] leading-[1.68]">
                {language === 'hi'
                  ? 'यह केवल मनोरंजन के लिए नाम-आधारित मज़ेदार झलक है—यह वास्तविक वैदिक ३६ गुण अष्टकूट मिलान नहीं है। सच्चे कुंडली मिलान के लिए दोनों की सही जन्म तिथि, समय व स्थान आवश्यक होता है।'
                  : 'This is a lighthearted, fun name-based preview for entertainment only—not a genuine Vedic 36-Guna Ashtakoota Kundli calculation. Real birth-chart matching requires exact date, time, and place of birth.'}
              </p>
              {!hideFullPageLink && (
                <Link
                  to={localizePath(ROUTES.loveMatch, language)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] py-1.5 text-xs sm:text-sm font-semibold text-[#7B5613] hover:text-[#241937] underline-offset-4 hover:underline"
                >
                  <span>
                    {language === 'hi'
                      ? 'जन्म तिथि मूलांक मिलान व प्रेम मार्गदर्शिका देखें'
                      : 'Open Full Love Match & Moolank Tool'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </Link>
              )}
            </div>

            {/* Right Interactive Card */}
            <div className="lg:col-span-7">
              {result ? (
                <div className="rounded-2xl border border-[#8F7448] bg-[#F7EFE1] p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#C89535]/25">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#9E4B0F]">
                        {language === 'hi'
                          ? 'मनोरंजक नाम झलक (असली कुंडली मिलान नहीं)'
                          : 'Fun Preview Only · Not Real Ashtakoota'}
                      </p>
                      <h3 className="mt-1 font-editorial text-xl sm:text-2xl font-semibold text-[#241937]">
                        {result.nameA}{' '}
                        <span className="text-[#9E4B0F]">&amp;</span>{' '}
                        {result.nameB}
                      </h3>
                    </div>

                    <div className="text-right">
                      <p className="font-editorial text-3xl sm:text-4xl font-semibold text-[#241937] leading-none tabular-nums">
                        {result.gunaScore}
                        <span className="text-lg text-[#7B5613]"> / 36</span>
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#1B6B46] tabular-nums">
                        {result.percent}% {language === 'hi' ? 'नाम झलक' : 'Fun Preview'}
                      </p>
                    </div>
                  </div>

                  {insights && (
                    <>
                      <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#4B2E8A]">
                        {isHi ? insights.tierTitle.hi : insights.tierTitle.en}
                      </p>
                      <p className="text-sm text-[#352C40] leading-[1.65] -mt-2">
                        {isHi ? insights.summary.hi : insights.summary.en}
                      </p>
                    </>
                  )}

                  {/* Mini Progress Bars */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      {
                        label: language === 'hi' ? 'भावनात्मक जुड़ाव' : 'Emotional Bond',
                        val: result.emotional,
                      },
                      {
                        label: language === 'hi' ? 'आपसी संवाद' : 'Communication',
                        val: result.communication,
                      },
                      {
                        label: language === 'hi' ? 'विश्वास व स्थिरता' : 'Trust & Stability',
                        val: result.trust,
                      },
                    ].map((metric) => (
                      <div key={metric.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-medium text-[#241937]">
                          <span>{metric.label}</span>
                          <span className="tabular-nums text-[#7B5613]">{metric.val}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#E8DCC5] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#C89535]"
                            style={{ width: `${metric.val}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Positive Strengths & Negative Watch-Outs */}
                  {insights && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                      <div className="rounded-xl border border-[#1B6B46]/30 bg-[#F2FAF5] p-3.5 space-y-2">
                        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B6B46]">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{isHi ? 'सकारात्मक पक्ष (ताकत)' : 'Positive Strengths'}</span>
                        </p>
                        <ul className="space-y-1.5 text-xs text-[#241937] leading-[1.5]">
                          {insights.positives.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-[#1B6B46] font-bold shrink-0">✓</span>
                              <span>{isHi ? item.hi : item.en}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-[#9E4B0F]/30 bg-[#FFF6F0] p-3.5 space-y-2">
                        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9E4B0F]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{isHi ? 'सावधानी व चुनौतियाँ' : 'Challenges & Watch-Outs'}</span>
                        </p>
                        <ul className="space-y-1.5 text-xs text-[#241937] leading-[1.5]">
                          {insights.challenges.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-[#9E4B0F] font-bold shrink-0">!</span>
                              <span>{isHi ? item.hi : item.en}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {insights && (
                    <div className="rounded-xl border border-[#4B2E8A]/25 bg-[#F4EEF9] p-3.5 space-y-1.5">
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4B2E8A]">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{isHi ? 'एस्ट्रो आराध्या की सलाह' : 'Guidance & Next Steps'}</span>
                      </p>
                      <ul className="space-y-1 text-xs text-[#241937] leading-[1.5]">
                        {insights.advice.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-[#4B2E8A] font-bold shrink-0">✦</span>
                            <span>{isHi ? item.hi : item.en}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      disabled={downloadingPdf}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-full border border-[#8F7448] bg-[#FFFDF9] text-[#241937] hover:bg-[#F5EAD5] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Download className="w-4 h-4 shrink-0 text-[#7B5613]" aria-hidden="true" />
                      <span>
                        {downloadingPdf
                          ? isHi
                            ? 'PDF बन रहा है…'
                            : 'Generating PDF…'
                          : isHi
                            ? 'Love Match PDF डाउनलोड करें'
                            : 'Download Love Match PDF'}
                      </span>
                    </button>

                    <a
                      href={whatsappMatchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {language === 'hi' ? 'सटीक मिलान WhatsApp पर पाएँ' : 'Get Real Match on WhatsApp'}
                      </span>
                    </a>

                    <Button
                      to={localizePath(`${ROUTES.booking}?service=vivah-milan`, language)}
                      variant="primary"
                      size="md"
                    >
                      <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{language === 'hi' ? 'मिलान बुक करें' : 'Book Matching'}</span>
                    </Button>

                    <button
                      type="button"
                      onClick={() => {
                        setResult(null);
                        setNameA('');
                        setNameB('');
                      }}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 text-xs font-semibold text-[#433A4B] hover:text-[#241937] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{language === 'hi' ? 'फिर से जाँचें' : 'Check Again'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="rounded-2xl border border-[#C89535]/30 bg-[#F7EFE1] p-6 space-y-4"
                >
                  {error && (
                    <p
                      role="alert"
                      className="rounded-lg border border-[#9E4B0F]/40 bg-[#FFFDF9] px-3.5 py-2 text-xs font-medium text-[#241937]"
                    >
                      {error}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="compat-name-a"
                        className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7B5613] mb-1.5"
                      >
                        {language === 'hi' ? 'आपका नाम' : 'Your Name'}
                      </label>
                      <input
                        id="compat-name-a"
                        type="text"
                        value={nameA}
                        onChange={(e) => setNameA(e.target.value)}
                        placeholder={language === 'hi' ? 'उदा. प्रिया' : 'e.g., Priya'}
                        className="w-full min-h-[46px] rounded-xl border border-[#8F7448] bg-[#FFFDF9] px-4 text-base sm:text-sm text-[#241937] placeholder:text-[#6E6178]/70 focus:border-[#241937] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="compat-name-b"
                        className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7B5613] mb-1.5"
                      >
                        {language === 'hi' ? 'साथी का नाम' : 'Partner’s Name'}
                      </label>
                      <input
                        id="compat-name-b"
                        type="text"
                        value={nameB}
                        onChange={(e) => setNameB(e.target.value)}
                        placeholder={language === 'hi' ? 'उदा. आरव' : 'e.g., Aarav'}
                        className="w-full min-h-[46px] rounded-xl border border-[#8F7448] bg-[#FFFDF9] px-4 text-base sm:text-sm text-[#241937] placeholder:text-[#6E6178]/70 focus:border-[#241937] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 min-h-[46px] max-w-full px-4 sm:px-6 py-2.5 rounded-full bg-[#241937] text-[#FCF7ED] hover:bg-[#352650] text-sm font-medium text-center shadow-[0_10px_24px_-12px_rgba(36,25,55,0.45)] transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap"
                    >
                      <Sparkles className="w-4 h-4 text-[#E8C988] shrink-0" aria-hidden="true" />
                      <span>
                        {language === 'hi' ? 'मनोरंजक झलक देखें' : 'See Fun Preview'}
                      </span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>

                    <p className="text-[11px] text-[#6E6178]">
                      {language === 'hi'
                        ? '* केवल मनोरंजक नाम झलक। यह वास्तविक वैदिक ३६ गुण मिलान नहीं है—सच्चे मिलान के लिए जन्म तिथि व समय आवश्यक है।'
                        : '* Entertainment preview only—not a genuine 36-Guna Kundli calculation. Real matching requires birth date, time & place.'}
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
