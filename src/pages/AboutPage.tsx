import { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Lock,
  MapPin,
  Medal,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { Button } from '@/src/components/common/Button';
import { ClientReviewsSection } from '@/src/components/common/ClientReviewsSection';
import { ConsultationJourneySection } from '@/src/components/common/ConsultationJourneySection';
import { Container } from '@/src/components/common/Container';
import { DynamicTopBrandBanner } from '@/src/components/common/DynamicTopBrandBanner';
import { EditorialBanner } from '@/src/components/common/EditorialBanner';
import { EmotionalMessageBanner } from '@/src/components/common/EmotionalMessageBanner';
import { FaqAccordionSection } from '@/src/components/common/FaqAccordionSection';
import { FestivalOfferBanner } from '@/src/components/common/FestivalOfferBanner';
import { SectionHeading } from '@/src/components/common/SectionHeading';
import { TypewriterText } from '@/src/components/common/TypewriterText';
import { WomenSafeSpaceSection } from '@/src/components/common/WomenSafeSpaceSection';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useSiteContent } from '@/src/contexts/SiteContentContext';
import { FOUNDER_CREDENTIALS } from '@/src/data/astrologerShowcaseData';
import { ASTROLOGY_BANNER_IMAGE, FEMALE_ASTROLOGER_PORTRAIT } from '@/src/data/sanatanPoojaData';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import {
  buildLanguagePairHreflangs,
  localizePath,
  ROUTES,
} from '@/src/lib/routes';
import { buildWhatsAppUrl } from '@/src/lib/whatsapp';

const HARIDWAR_HERITAGE_IMAGE = '/src/assets/images/haridwar_spiritual_heritage_1798455612114.jpg';
const FRAMED_GOLD_HONOUR_IMAGE = '/src/assets/images/framed_gold_honour_1798457834275.jpg';
const FRAMED_SILVER_HONOUR_IMAGE = '/src/assets/images/framed_silver_vedic_1798457856775.jpg';

const ABOUT_KEY_STATS = [
  {
    id: 'experience',
    icon: Clock,
    value: { en: '30+', hi: '30+' },
    unit: { en: 'YEARS', hi: 'वर्ष' },
    label: { en: 'Experience', hi: 'अनुभव' },
    sublabel: {
      en: 'Haridwar Vedic Tradition',
      hi: 'हरिद्वार ज्योतिष परंपरा',
    },
  },
  {
    id: 'phd',
    icon: GraduationCap,
    value: { en: 'Ph.D.', hi: 'विद्यावारिधि' },
    unit: { en: 'SANSKRIT', hi: 'संस्कृत' },
    label: { en: 'Vidyavaridhi (Sanskrit)', hi: 'डॉक्टरेट (संस्कृत)' },
    sublabel: {
      en: 'Classical Shastra Study',
      hi: 'शास्त्रीय संस्कृत अध्ययन',
    },
  },
  {
    id: 'haridwar',
    icon: MapPin,
    value: { en: 'HARIDWAR', hi: 'हरिद्वार' },
    unit: { en: 'UTTARAKHAND', hi: 'उत्तराखंड' },
    label: { en: 'Holy City Roots', hi: 'पवित्र नगरी' },
    sublabel: {
      en: 'Spiritual Heritage',
      hi: 'आध्यात्मिक परंपरा से जुड़ाव',
    },
  },
  {
    id: 'rating',
    icon: Star,
    value: { en: '4.9 / 5', hi: '4.9 / 5' },
    unit: { en: 'RATING', hi: 'रेटिंग' },
    label: { en: '3,700+ Satisfied Seekers', hi: '3,700+ संतुष्ट जातक' },
    sublabel: {
      en: 'Based on service reviews',
      hi: 'सेवा समीक्षाओं पर आधारित',
    },
  },
] as const;

const ABOUT_TRUST_BADGES = [
  {
    id: 'trust-exp',
    icon: Clock,
    text: { en: '30+ Years Experience', hi: '30+ वर्ष अनुभव' },
  },
  {
    id: 'trust-haridwar',
    icon: MapPin,
    text: { en: 'Haridwar Jyotish Tradition', hi: 'हरिद्वार ज्योतिष परंपरा' },
  },
  {
    id: 'trust-phd',
    icon: GraduationCap,
    text: { en: 'Ph.D. Sanskrit', hi: 'विद्यावारिधि (संस्कृत)' },
  },
  {
    id: 'trust-gold',
    icon: Medal,
    text: { en: 'Gold Medal Honoured', hi: 'स्वर्ण पदक सम्मानित' },
  },
  {
    id: 'trust-private',
    icon: Lock,
    text: { en: '100% Confidential', hi: '100% गोपनीय' },
  },
  {
    id: 'trust-direct',
    icon: HeartHandshake,
    text: { en: 'Direct & Personal Solution', hi: 'सीधा व व्यक्तिगत समाधान' },
  },
] as const;

const HONOUR_CARDS = [
  {
    id: 'gold-honour',
    tone: 'gold' as const,
    image: FRAMED_GOLD_HONOUR_IMAGE,
    kicker: { en: 'GOLD HONOUR', hi: 'स्वर्ण सम्मान' },
    title: {
      en: 'Gold Medal / Honour',
      hi: 'गोल्ड मेडल / सम्मान',
    },
    recipient: {
      en: 'Astro Aaradhya · Haridwar Tradition',
      hi: 'एस्ट्रो आराध्या · हरिद्वार परंपरा',
    },
    description: {
      en: 'Gold Medal / Honour received across various ceremonies and traditional gatherings in recognition of dedicated Vedic Astrology guidance.',
      hi: 'विभिन्न कार्यक्रमों और समारोहों में वैदिक ज्योतिष मार्गदर्शन व सेवा के लिए प्राप्त स्वर्ण पदक एवं सम्मान।',
    },
    alt: {
      en: 'Ornate walnut and gold wooden frame holding a ceremonial gold medallion engraved with Gold Honour and Astro Aaradhya beside a brass diya',
      hi: 'एस्ट्रो आराध्या के नाम से सजा फ्रेम किया हुआ स्वर्ण पदक सम्मान, दीपक और वैदिक ग्रंथ',
    },
  },
  {
    id: 'silver-honour',
    tone: 'silver' as const,
    image: FRAMED_SILVER_HONOUR_IMAGE,
    kicker: { en: 'SILVER HONOUR', hi: 'रजत सम्मान' },
    title: {
      en: 'Silver Medal / Honour',
      hi: 'सिल्वर मेडल / सम्मान',
    },
    recipient: {
      en: 'Astro Aaradhya · Haridwar Tradition',
      hi: 'एस्ट्रो आराध्या · हरिद्वार परंपरा',
    },
    description: {
      en: 'Silver Medal / Honour recognizing steadfast commitment to Kundli analysis, Vastu wisdom, and calm, ethical guidance rooted in Haridwar.',
      hi: 'हरिद्वार परंपरा से जुड़े कुंडली विश्लेषण, वास्तु ज्ञान और शांत, मर्यादित मार्गदर्शन हेतु प्राप्त सिल्वर मेडल व सम्मान।',
    },
    alt: {
      en: 'Ornate dark plum and antique silver frame holding a sterling silver lotus medallion engraved with Silver Honour and Astro Aaradhya beside jasmine flowers',
      hi: 'एस्ट्रो आराध्या के नाम से सजा फ्रेम किया हुआ रजत पदक सम्मान, चंदन माला और सफेद फूल',
    },
  },
] as const;

const CREDENTIAL_BADGE_LABELS: Record<string, { en: string; hi: string }> = {
  'cred-gold-honour': { en: 'GOLD HONOUR', hi: 'स्वर्ण सम्मान' },
  'cred-silver-honour': { en: 'SILVER HONOUR', hi: 'रजत सम्मान' },
  'cred-phd-sanskrit': { en: 'Ph.D.', hi: 'विद्यावारिधि' },
  'cred-experience': { en: '30+ YEARS', hi: '30+ वर्ष' },
};

const LINEAGE_PILLARS = [
  {
    id: 'parashari',
    image: ASTROLOGY_BANNER_IMAGE,
    sanskrit: 'पाराशरी ज्योतिष परंपरा',
    title: {
      en: 'Vedic Astrology',
      hi: 'वैदिक ज्योतिष',
    },
    body: {
      en: 'Classical Parashari & Nirayana guidance rooted in Brihat Parashara Hora Shastra, calm timing insights, and Ph.D. Sanskrit study.',
      hi: 'बृहत्पाराशर होरा शास्त्र और संस्कृत अध्ययन पर आधारित शुद्ध वैदिक ज्योतिष एवं सही दिशा का मार्गदर्शन।',
    },
  },
  {
    id: 'kundli-analysis',
    image: '/src/assets/images/astrology_tarot_numerology_1797829811116.webp',
    sanskrit: 'कुंडली · लग्न · दशा',
    title: {
      en: 'Kundli Analysis',
      hi: 'कुंडली विश्लेषण',
    },
    body: {
      en: 'Detailed Lagna, Chandra, Navamsha, and Vimshottari Dasha reading for love, marriage, career, and life clarity—explained calmly without fear.',
      hi: 'प्रेम, विवाह, करियर व जीवन स्पष्टता के लिए लग्न, चंद्र, नवांश और विंशोत्तरी दशा का शांत व सटीक कुंडली विश्लेषण।',
    },
  },
  {
    id: 'vastu-consultation',
    image: '/src/assets/images/sub_inlaws_family_1797851345318.webp',
    sanskrit: 'सरल वास्तु एवं गृह शांति',
    title: {
      en: 'Vastu Consultation',
      hi: 'वास्तु परामर्श',
    },
    body: {
      en: 'Practical, non-demolition Vastu consultation designed to nurture peace, harmony, and balanced energy in modern homes and workspaces.',
      hi: 'बिना तोड़-फोड़ के घर और कार्यस्थल में शांति, सद्भाव व सकारात्मक ऊर्जा संतुलन हेतु सरल और व्यावहारिक वास्तु परामर्श।',
    },
  },
] as const;

const PROMISE_PILLARS = [
  {
    id: 'zero-fear',
    icon: ShieldCheck,
    title: { en: 'Zero Fear-Mongering', hi: 'भय-मुक्त मार्गदर्शन' },
    desc: {
      en: 'No scary Dosha labels or costly ritual pressure—only empowering timing and honest clarity.',
      hi: 'डरावने दोष या महंगे अनुष्ठानों का दबाव नहीं—केवल स्पष्ट और सकारात्मक मार्गदर्शन।',
    },
  },
  {
    id: 'private',
    icon: HeartHandshake,
    title: { en: '100% Private & Direct', hi: '100% गोपनीय व सीधा समाधान' },
    desc: {
      en: 'Direct, confidential 1-on-1 conversations to discuss love, marriage, family, and life openly.',
      hi: 'प्रेम, विवाह, परिवार व जीवन की समस्याओं पर सीधा, गोपनीय और संवेदनशील व्यक्तिगत समाधान।',
    },
  },
  {
    id: 'bilingual',
    icon: Globe2,
    title: { en: 'Global · English & Hindi', hi: 'देश-विदेश · हिन्दी व अंग्रेज़ी' },
    desc: {
      en: 'Built for seekers in India, UK, USA, UAE, Canada & Australia in whichever language feels like home.',
      hi: 'भारत और विदेश के साधकों के लिए अपनी सहज भाषा में परामर्श।',
    },
  },
  {
    id: 'practical',
    icon: Sparkles,
    title: { en: 'Practical Daily Remedies', hi: 'सरल व व्यावहारिक उपाय' },
    desc: {
      en: 'Gentle mantras, mindful colors, Vastu balance, and habits that fit modern busy routines.',
      hi: 'आधुनिक दिनचर्या में आसानी से अपनाए जाने वाले सौम्य मंत्र, शुभ रंग और सरल वास्तु उपाय।',
    },
  },
] as const;

export function AboutPage() {
  const { language, t } = useLanguage();
  const { settings } = useSiteContent();
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const isHi = language === 'hi';

  useDocumentTitle(
    isHi
      ? 'एस्ट्रो आराध्या परिचय — 30+ वर्ष अनुभव, विद्यावारिधि संस्कृत | हरिद्वार'
      : 'About Astro Aaradhya — 30+ Years Experience, Ph.D. Sanskrit | Haridwar',
    isHi
      ? 'पवित्र नगरी हरिद्वार से जुड़ी ज्योतिषाचार्य एस्ट्रो आराध्या — 30+ वर्ष अनुभव, विद्यावारिधि (संस्कृत), स्वर्ण व रजत पदक सम्मान, वैदिक ज्योतिष, कुंडली विश्लेषण व वास्तु परामर्श।'
      : 'Meet Astro Aaradhya rooted in sacred Haridwar — 30+ years experience, Ph.D. Sanskrit, Gold & Silver Honours, Vedic Astrology, Kundli Analysis & Vastu Consultation.',
    {
      lang: language,
      canonicalPath: localizePath(ROUTES.about, language),
      hreflangs: buildLanguagePairHreflangs(ROUTES.about),
    }
  );

  const whatsappHref = buildWhatsAppUrl(
    isHi
      ? 'नमस्ते एस्ट्रो आराध्या जी, मैं अपनी समस्या के बारे में व्यक्तिगत परामर्श लेना चाहती हूँ।'
      : 'Namaste Astro Aaradhya Ji, I would like to share my concern and seek personal guidance.'
  );

  return (
    <div className="bg-[#FCF7ED]">
      {/* 0. Dynamic Top Brand Banner */}
      <DynamicTopBrandBanner pageKey="about" />

      {/* 1. Compact Editorial Hero */}
      <EditorialBanner
        breadcrumbs={[
          { label: isHi ? 'मुख्य पृष्ठ' : 'Home', to: localizePath(ROUTES.home, language) },
          { label: isHi ? 'एस्ट्रो आराध्या परिचय' : 'About' },
        ]}
        kicker={
          isHi
            ? 'एस्ट्रो आराध्या · हरिद्वार, उत्तराखंड · 30+ वर्ष अनुभव'
            : 'ASTRO AARADHYA · HARIDWAR, UTTARAKHAND · 30+ YEARS'
        }
        sanskrit="श्रद्धावान् लभते ज्ञानम् · पवित्र नगरी हरिद्वार"
        title={
          isHi
            ? 'हरिद्वार की वैदिक परंपरा से जुड़ा शांत, गोपनीय और व्यक्तिगत मार्गदर्शन'
            : 'Sacred Haridwar Vedic Wisdom With Calm, Confidential Guidance'
        }
        description={
          isHi
            ? '30+ वर्षों के अनुभव और विद्यावारिधि (संस्कृत) अध्ययन के साथ एस्ट्रो आराध्या — वैदिक ज्योतिष, कुंडली विश्लेषण और वास्तु परामर्श के माध्यम से भारत व विश्व भर में सीधा, गोपनीय समाधान।'
            : 'Backed by 30+ years of experience and a Ph.D. in Sanskrit, Astro Aaradhya offers classical Vedic Astrology, Kundli Analysis, and Vastu Consultation with 100% confidentiality.'
        }
        imageSrc={FEMALE_ASTROLOGER_PORTRAIT}
        imageAlt={
          isHi
            ? 'ज्योतिषाचार्य एस्ट्रो आराध्या अपनी डेस्क पर जन्म कुंडली देखती हुई'
            : 'Vedic astrologer Astro Aaradhya reviewing a Kundli birth chart at her desk'
        }
        imageAspect="fourThree"
        imageCaption={
          isHi
            ? 'एस्ट्रो आराध्या · विद्यावारिधि संस्कृत · हरिद्वार'
            : 'Astro Aaradhya · Ph.D. Sanskrit · Haridwar'
        }
        isHindi={isHi}
        actions={
          <>
            <Button to={localizePath(ROUTES.booking, language)} variant="primary" size="lg">
              <span>{isHi ? 'परामर्श बुक करें' : 'Book Consultation'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Button>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isHi
                  ? 'WhatsApp पर पूछें · 5–10 मिनट'
                  : 'Ask on WhatsApp · 5–10 min'}
              </span>
            </a>
          </>
        }
      />

      {/* 2. Verified Credentials & Haridwar Key Stats Strip */}
      <section
        aria-label={isHi ? 'मुख्य उपलब्धियाँ और अनुभव' : 'Key Credentials and Rating'}
        className="py-10 sm:py-12 bg-[#F7EFE1] border-b border-[#C89535]/25"
      >
        <Container>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {ABOUT_KEY_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id}
                  className="editorial-card rounded-2xl px-5 py-6 text-center flex flex-col items-center justify-center gap-1.5 border-[#C89535]/30"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F5ECDA] border border-[#C89535]/35 text-[#7B5613] mb-1">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E4B0F]">
                    {t(stat.unit)}
                  </p>
                  <p
                    className={`text-2xl sm:text-3xl font-semibold tabular-nums leading-tight title-royal-gradient pb-0.5 ${
                      isHi ? 'font-hindi' : 'font-editorial'
                    }`}
                  >
                    {t(stat.value)}
                  </p>
                  <p
                    className={`text-sm font-semibold text-[#7B5613] ${
                      isHi ? 'font-hindi' : ''
                    }`}
                  >
                    {t(stat.label)}
                  </p>
                  <p className={`text-xs text-[#6E6178] ${isHi ? 'font-hindi' : ''}`}>
                    {t(stat.sublabel)}
                  </p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 3. Sacred Haridwar Spiritual Experience & Signature Quote Band */}
      <section className="py-10 sm:py-14 lg:py-16 bg-[#FCF7ED] border-b border-[#C89535]/25">
        <Container>
          <div className="editorial-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 bg-[#FFFDF9] border border-[#C89535]/35">
            {/* Haridwar Visual */}
            <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[320px] lg:min-h-full bg-[#F5ECDA]">
              {!imgErrors['haridwar-heritage'] ? (
                <img
                  src={HARIDWAR_HERITAGE_IMAGE}
                  alt={
                    isHi
                      ? 'पवित्र नगरी हरिद्वार के गंगा घाट पर प्रातःकालीन आध्यात्मिक दृश्य'
                      : 'Sacred Haridwar Ganga river ghats glowing softly at sunrise with floating diyas'
                  }
                  width={1280}
                  height={720}
                  loading="lazy"
                  decoding="async"
                  onError={() =>
                    setImgErrors((prev) => ({ ...prev, 'haridwar-heritage': true }))
                  }
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-6 text-sm font-medium text-[#7B5613]">
                  {isHi ? 'पवित्र नगरी · हरिद्वार, उत्तराखंड' : 'Holy City · Haridwar, Uttarakhand'}
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1430]/75 via-[#1E1430]/15 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#1E1430]/10 lg:to-[#1E1430]/35" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2 text-[#FCF7ED]">
                <MapPin className="w-4 h-4 text-[#F3D28B] shrink-0" aria-hidden="true" />
                <p className={`text-xs sm:text-sm font-medium tracking-wide ${isHi ? 'font-hindi' : ''}`}>
                  {isHi
                    ? 'पवित्र नगरी • हरिद्वार, उत्तराखंड'
                    : 'HOLY CITY • Haridwar, Uttarakhand'}
                </p>
              </div>
            </div>

            {/* Single-Language Quote with Typewriter + 2-Color Gradient */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-6">
              <div className="space-y-2">
                <p
                  className={`text-[11px] sm:text-xs font-semibold text-[#9E4B0F] ${
                    isHi ? 'font-hindi' : 'uppercase tracking-[0.14em]'
                  }`}
                >
                  {isHi
                    ? 'पवित्र नगरी • हरिद्वार से जुड़ा एक आध्यात्मिक अनुभव'
                    : 'HOLY CITY • A SPIRITUAL EXPERIENCE ROOTED IN HARIDWAR'}
                </p>
                <div className="h-[1px] w-16 bg-[#C89535]/60" aria-hidden="true" />
              </div>

              <blockquote>
                <h2
                  className={`w-fit max-w-full text-2xl sm:text-3xl lg:text-[2.15rem] font-semibold leading-[1.35] ${
                    isHi ? 'font-hindi' : 'font-editorial'
                  }`}
                >
                  <TypewriterText
                    text={
                      isHi
                        ? '“सही सवाल पूछना, सही दिशा की शुरुआत हो सकती है।”'
                        : '“Asking the right question can be the beginning of the right direction.”'
                    }
                    lang={language}
                    gradient
                  />
                </h2>
              </blockquote>

              {/* Concise Verified Trust Line Items */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5 pt-3 border-t border-[#C89535]/20">
                {ABOUT_TRUST_BADGES.map((badge) => {
                  const Icon = badge.icon;
                  return (
                    <div
                      key={badge.id}
                      className="flex items-center gap-2 text-xs sm:text-[13px] font-medium text-[#241937]"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#7B5613] shrink-0" aria-hidden="true" />
                      <span className={isHi ? 'font-hindi' : ''}>{t(badge.text)}</span>
                    </div>
                  );
                })}
              </div>

              {/* Direct WhatsApp Prompt */}
              <div className="pt-3 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 border-t border-[#C89535]/20">
                <div className="min-w-0">
                  <p
                    className={`text-sm font-semibold text-[#241937] ${
                      isHi ? 'font-hindi' : 'font-editorial'
                    }`}
                  >
                    {isHi ? 'अपनी समस्या बताएं' : 'Share Your Concern'}
                  </p>
                  <p className={`text-xs text-[#6E6178] ${isHi ? 'font-hindi' : ''}`}>
                    {isHi
                      ? 'सीधा व व्यक्तिगत संवाद · 100% गोपनीय'
                      : 'Direct & personal guidance · 100% confidential'}
                  </p>
                </div>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 sm:ml-auto"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isHi
                      ? 'WhatsApp पर पूछें · 5–10 मिनट में उत्तर'
                      : 'Ask on WhatsApp · 5–10 min reply'}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <EmotionalMessageBanner variant="about" />

      {/* 4. Framed Honours & Recognition Section */}
      <section
        id="honours-recognition"
        className="scroll-mt-24 py-10 sm:py-14 lg:py-20 bg-[#F7EFE1] border-b border-[#C89535]/25"
      >
        <Container className="space-y-10">
          <SectionHeading
            sanskritLabel="सम्मान एवं उपलब्धियाँ"
            kicker={isHi ? 'सम्मान एवं उपलब्धियाँ' : 'HONOURS & RECOGNITION'}
            title={
              isHi
                ? 'स्वर्ण व रजत सम्मान — हरिद्वार ज्योतिष परंपरा'
                : 'Honours & Recognition'
            }
            subtitle={
              isHi
                ? 'विभिन्न कार्यक्रमों और समारोहों में वैदिक ज्योतिष सेवा एवं अध्ययन के लिए प्राप्त सम्मान।'
                : 'Ceremonial honours and academic distinctions celebrating decades of classical Vedic service.'
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {HONOUR_CARDS.map((card) => {
              const isGold = card.tone === 'gold';
              return (
                <article
                  key={card.id}
                  className={`editorial-card rounded-2xl overflow-hidden flex flex-col bg-[#FFFDF9] p-3 sm:p-4 gap-4 transition-colors ${
                    isGold
                      ? 'border-[#C89535]/55 hover:border-[#C89535]'
                      : 'border-[#8A7D96]/50 hover:border-[#4B2E8A]/60'
                  }`}
                >
                  {/* Museum Frame Container */}
                  <div
                    className={`relative rounded-xl p-1.5 shadow-[0_14px_30px_-18px_rgba(36,25,55,0.35)] ${
                      isGold
                        ? 'bg-gradient-to-br from-[#E2BC6B] via-[#C89535] to-[#7B5613]'
                        : 'bg-gradient-to-br from-[#E4E7EC] via-[#A9B0BC] to-[#5B5566]'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#241937]">
                      {!imgErrors[card.id] ? (
                        <img
                          src={card.image}
                          alt={t(card.alt)}
                          width={1200}
                          height={900}
                          loading="lazy"
                          decoding="async"
                          onError={() =>
                            setImgErrors((prev) => ({ ...prev, [card.id]: true }))
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center p-6 text-sm font-medium text-[#F3D28B]">
                          {t(card.title)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="px-2 pb-2 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Medal
                          className={`w-4 h-4 shrink-0 ${
                            isGold ? 'text-[#B58B34]' : 'text-[#6E6178]'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={`text-[11px] font-semibold tracking-[0.14em] ${
                            isHi ? 'font-hindi' : 'uppercase'
                          } ${isGold ? 'text-[#9E4B0F]' : 'text-[#4B2E8A]'}`}
                        >
                          {t(card.kicker)}
                        </span>
                      </div>
                      <h3
                        className={`text-xl sm:text-2xl font-semibold leading-tight title-royal-gradient pb-0.5 w-fit ${
                          isHi ? 'font-hindi' : 'font-editorial'
                        }`}
                      >
                        {t(card.title)}
                      </h3>
                      <p
                        className={`text-xs font-semibold text-[#9E4B0F] ${
                          isHi ? 'font-hindi' : 'uppercase tracking-[0.08em]'
                        }`}
                      >
                        {t(card.recipient)}
                      </p>
                      <p
                        className={`text-sm text-[#433A4B] leading-[1.72] ${
                          isHi ? 'font-hindi' : ''
                        }`}
                      >
                        {t(card.description)}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#C89535]/20 flex items-center justify-between gap-3 text-xs text-[#7B5613] font-medium">
                      <span className={isHi ? 'font-hindi' : ''}>
                        {isHi
                          ? 'हरिद्वार, उत्तराखंड · एस्ट्रो आराध्या'
                          : 'Haridwar, Uttarakhand · Astro Aaradhya'}
                      </span>
                      <span className={`text-[#6E6178] ${isHi ? 'font-hindi' : ''}`}>
                        {isGold
                          ? isHi
                            ? 'स्वर्ण पदक सम्मान'
                            : 'Gold Distinction'
                          : isHi
                            ? 'रजत पदक सम्मान'
                            : 'Silver Distinction'}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Verified Credential Records Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FOUNDER_CREDENTIALS.map((cred) => {
              const badgeLabel = CREDENTIAL_BADGE_LABELS[cred.id];
              return (
                <div
                  key={cred.id}
                  className="rounded-xl border border-[#C89535]/25 bg-[#FFFDF9]/90 p-4 space-y-1"
                >
                  <p
                    className={`text-[11px] font-semibold text-[#9E4B0F] ${
                      isHi ? 'font-hindi' : 'uppercase tracking-[0.12em]'
                    }`}
                  >
                    {badgeLabel ? t(badgeLabel) : cred.year}
                  </p>
                  <p className={`text-sm font-semibold text-[#241937] ${isHi ? 'font-hindi' : ''}`}>
                    {t(cred.title)}
                  </p>
                  <p className={`text-xs text-[#6E6178] leading-[1.55] ${isHi ? 'font-hindi' : ''}`}>
                    {t(cred.institution)}
                  </p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 5. Founder Story & Philosophy Letter */}
      <section className="py-9 sm:py-12 lg:py-20 bg-[#FCF7ED] border-b border-[#C89535]/25">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="editorial-card rounded-2xl p-3 bg-[#FFFDF9]">
                <div className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#F5ECDA]">
                  <img
                    src="/src/assets/images/relationship_coach_portrait_1797591113503.webp"
                    alt={
                      language === 'hi'
                        ? 'एस्ट्रो आराध्या — वैदिक ज्योतिष एवं संबंध मार्गदर्शक'
                        : 'Astro Aaradhya portrait in soft cream editorial sanctuary lighting'
                    }
                    width={896}
                    height={1200}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <p
                  className={`text-sm font-medium text-[#9E4B0F] ${
                    language === 'hi' ? 'font-sanskrit' : 'uppercase tracking-[0.08em] text-xs'
                  }`}
                >
                  {language === 'hi' ? 'मेरा उद्देश्य एवं साधना' : 'MY PURPOSE & PRACTICE'}
                </p>
                <h2
                  className={`mt-1.5 w-fit max-w-full text-2xl sm:text-4xl font-semibold leading-tight ${
                    language === 'hi' ? 'font-hindi' : 'font-editorial'
                  }`}
                >
                  <TypewriterText
                    text={
                      language === 'hi'
                        ? 'ज्योतिष डराने के लिए नहीं, सही राह दिखाने के लिए है।'
                        : '“Astrology Should Never Scare You—It Should Light Your Next Step.”'
                    }
                    lang={language}
                    gradient
                  />
                </h2>
              </div>

              <div
                className={`space-y-4 text-sm sm:text-base text-[#433A4B] leading-[1.78] ${
                  language === 'hi' ? 'font-hindi' : ''
                }`}
              >
                <p>
                  {language === 'hi'
                    ? 'मैंने अपने अनुभव में अनेक महिलाओं और परिवारों को केवल ग्रह दोष या मांगलिक के नाम पर भ्रमित और भयभीत होते देखा है। इसी भावना ने मुझे प्रेरित किया कि मैं भारतीय ऋषि परंपरा के शुद्ध ज्योतिष शास्त्र को करुणा, स्पष्टता और आधुनिक समझ के साथ प्रस्तुत करूँ।'
                    : 'I have seen how often women and young couples walk away from astrology readings feeling more anxious than before. My mission is simple: translate classical Parashari Jyotish into warm, grounded guidance that helps you make calm decisions about love, career, family, and peace of mind.'}
                </p>
                <p>
                  {language === 'hi'
                    ? 'आज चाहे कोई हरिद्वार, मुंबई या दिल्ली से जुड़े, या लंदन, दुबई, न्यूयॉर्क और सिडनी से—मेरा प्रयास रहता है कि हर महिला कॉल के बाद हल्का, स्पष्ट और आत्मविश्वासी महसूस करे।'
                    : 'Whether you are calling from Haridwar, Mumbai, Delhi, London, Dubai, New York, or Sydney, every session blends exact chart mathematics with empathetic listening—and ends with clear timelines, simple daily habits, and remedies you can genuinely live with.'}
                </p>
              </div>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PROMISE_PILLARS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#C89535]/25 bg-[#F7EFE1]/80 p-4 flex items-start gap-3"
                    >
                      <Icon className="w-5 h-5 text-[#7B5613] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <h3 className="text-sm font-semibold text-[#241937]">{t(item.title)}</h3>
                        <p className="mt-1 text-xs text-[#433A4B] leading-[1.6]">{t(item.desc)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 4. Practice Overview & Consultation Focus */}
      <section className="py-9 sm:py-12 lg:py-20 bg-[#F7EFE1] border-b border-[#C89535]/25">
        <Container className="space-y-12">
          <SectionHeading
            sanskritLabel="अध्ययन एवं पद्धति"
            kicker={language === 'hi' ? 'मेरी ज्योतिष यात्रा' : 'JOURNEY & PRACTICE FOCUS'}
            title={
              language === 'hi'
                ? 'अध्ययन, अनुभव और निजी मार्गदर्शन का क्रम'
                : 'Practice Overview & Consultation Focus'
            }
            subtitle={
              language === 'hi'
                ? 'महिलाओं के लिए वैदिक ज्योतिष और संबंध मार्गदर्शन पर केंद्रित निजी ऑनलाइन परामर्श।'
                : 'Vedic Astrology & Relationship Guidance — Private Consultations for Women.'
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Timeline */}
            <div className="lg:col-span-7 space-y-4">
              {settings.founderTimeline.map((milestone) => (
                <article
                  key={milestone.year}
                  className="editorial-card rounded-2xl p-6 flex flex-col sm:flex-row gap-4 sm:gap-6 items-start"
                >
                  <div className="shrink-0">
                    <span className="inline-block font-editorial text-2xl sm:text-3xl font-semibold text-[#7B5613] tabular-nums leading-none">
                      {milestone.year}
                    </span>
                  </div>
                  <div className="space-y-1.5 border-l-0 sm:border-l border-[#C89535]/30 sm:pl-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#9E4B0F]">
                      {t(milestone.subtitle)}
                    </p>
                    <h3
                      className={`text-lg font-semibold text-[#241937] ${
                        language === 'hi' ? 'font-hindi' : 'font-editorial'
                      }`}
                    >
                      {t(milestone.title)}
                    </h3>
                    <p className="text-sm text-[#433A4B] leading-[1.68]">
                      {t(milestone.description)}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {/* Practice Focus Panel */}
            <aside className="lg:col-span-5 editorial-card rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2.5 pb-4 border-b border-[#C89535]/25">
                <Award className="w-6 h-6 text-[#7B5613] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9E4B0F]">
                    {isHi ? 'परामर्श के मुख्य क्षेत्र' : 'AREAS OF PRACTICE'}
                  </p>
                  <h3 className="font-editorial text-xl font-semibold text-[#241937]">
                    {isHi ? 'वैदिक पद्धति एवं मार्गदर्शन' : 'Vedic Guidance Focus'}
                  </h3>
                </div>
              </div>

              <ul className="space-y-4">
                {[
                  {
                    id: 'focus-jyotish',
                    title: { en: 'Vedic Astrology', hi: 'वैदिक ज्योतिष' },
                    detail: {
                      en: '30+ years experience rooted in Haridwar tradition & Ph.D. Sanskrit',
                      hi: 'हरिद्वार परंपरा, 30+ वर्ष अनुभव व Ph.D. संस्कृत अध्ययन',
                    },
                  },
                  {
                    id: 'focus-kundli',
                    title: { en: 'Kundli Analysis', hi: 'कुंडली विश्लेषण' },
                    detail: {
                      en: 'Lagna, Chandra, Navamsha & Vimshottari Dasha analysis',
                      hi: 'लग्न, चंद्र, नवांश व विंशोत्तरी दशा का सटीक विश्लेषण',
                    },
                  },
                  {
                    id: 'focus-vastu',
                    title: { en: 'Vastu Consultation', hi: 'वास्तु परामर्श' },
                    detail: {
                      en: 'Practical, non-demolition alignment for peace & prosperity',
                      hi: 'बिना भय व बिना तोड़-फोड़ के सरल और प्रभावी उपाय',
                    },
                  },
                  {
                    id: 'focus-direct',
                    title: {
                      en: 'Direct & Confidential Solutions',
                      hi: 'सीधा व व्यक्तिगत समाधान (100% गोपनीय)',
                    },
                    detail: {
                      en: 'Love, marriage, family & career clarity personally on WhatsApp or call',
                      hi: 'प्रेम, विवाह, परिवार व करियर पर सीधा व्यक्तिगत संवाद',
                    },
                  },
                ].map((item) => (
                  <li key={item.id} className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-4 h-4 text-[#1B6B46] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#241937]">
                        {t(item.title)}
                      </p>
                      <p className="text-xs text-[#6E6178] mt-0.5">{t(item.detail)}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-[#C89535]/20 flex flex-wrap gap-2.5">
                <Button to={localizePath(ROUTES.services, language)} variant="primary" size="md">
                  <span>{isHi ? 'सेवाएँ देखें' : 'Explore Services'}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Button>
                <Button to={localizePath(ROUTES.booking, language)} variant="secondary" size="md">
                  <span>{isHi ? 'स्लॉट बुक करें' : 'Book Now'}</span>
                </Button>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      {/* 7. Core Practice Photo Cards (Vedic Astrology, Kundli Analysis, Vastu Consultation) */}
      <section className="py-9 sm:py-11 lg:py-20 bg-[#FCF7ED] border-b border-[#C89535]/25">
        <Container className="space-y-10">
          <SectionHeading
            sanskritLabel="सत्यं शिवं सुन्दरम्"
            kicker={isHi ? 'मुख्य परामर्श क्षेत्र' : 'THREE CORE DISCIPLINES'}
            title={
              isHi
                ? 'वैदिक ज्योतिष, कुंडली विश्लेषण एवं वास्तु परामर्श'
                : 'Vedic Astrology, Kundli Analysis & Vastu Consultation'
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {LINEAGE_PILLARS.map((item) => (
              <article
                key={item.id}
                className="editorial-card rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#C89535]/70 transition-colors"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5ECDA]">
                    {!imgErrors[item.id] ? (
                      <img
                        src={item.image}
                        alt={t(item.title)}
                        width={1200}
                        height={896}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center p-4 text-sm font-medium text-[#241937]">
                        {t(item.title)}
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    {language === 'hi' && (
                      <p className="font-sanskrit text-xs font-semibold text-[#9E4B0F]">
                        {item.sanskrit}
                      </p>
                    )}
                    <h3
                      className={`mt-2 text-xl font-semibold text-[#241937] ${
                        language === 'hi' ? 'font-hindi' : 'font-editorial'
                      }`}
                    >
                      {t(item.title)}
                    </h3>
                    <p
                      className={`mt-2.5 text-sm text-[#433A4B] leading-[1.7] ${
                        language === 'hi' ? 'font-hindi' : ''
                      }`}
                    >
                      {t(item.body)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <FestivalOfferBanner
        placement="about"
        variant="banner"
        withContainer
        compact
        sectionClassName="py-8 sm:py-10 bg-[#F7EFE1] border-t border-[#C89535]/20"
      />

      {/* 6. Women Safe Space + Global Reach + Client Reviews + FAQs */}
      <WomenSafeSpaceSection />
      <ConsultationJourneySection background="cream" showGlobalRegions />
      <ClientReviewsSection limit={6} background="parchment" />
      <FaqAccordionSection background="cream" />
    </div>
  );
}
