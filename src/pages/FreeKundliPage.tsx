import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  FileDown,
  Globe,
  Loader2,
  MapPin,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { Container } from '@/src/components/common/Container';
import { DynamicTopBrandBanner } from '@/src/components/common/DynamicTopBrandBanner';
import { FestivalOfferBanner } from '@/src/components/common/FestivalOfferBanner';
import { NorthIndianChart, SouthIndianChart } from '@/src/components/kundli/KundliCharts';
import { useLanguage } from '@/src/contexts/LanguageContext';
import {
  KUNDLI_CITIES,
  KUNDLI_TIMEZONE_OPTIONS,
  searchKundliCities,
  type KundliCityRecord,
} from '@/src/data/kundliCitiesData';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import {
  calculateKundli,
  formatChartDate,
  PLANET_META,
  type KundliResult,
} from '@/src/lib/kundliEngine';
import { downloadKundliPdf } from '@/src/lib/kundliPdf';
import { buildLanguagePairHreflangs, localizePath, ROUTES } from '@/src/lib/routes';
import { buildWhatsAppUrl } from '@/src/lib/whatsapp';

const DEFAULT_CITY = KUNDLI_CITIES[0]; // Haridwar
const QUICK_CITY_IDS = [
  'IN-haridwar',
  'IN-new-delhi',
  'IN-mumbai',
  'IN-jaipur',
  'IN-bengaluru',
  'GB-london',
  'CA-toronto',
];

const QUICK_CITIES: KundliCityRecord[] = QUICK_CITY_IDS.map((id) =>
  KUNDLI_CITIES.find((c) => c.id === id)
).filter((c): c is KundliCityRecord => Boolean(c));

export function FreeKundliPage() {
  const { language, setLanguage } = useLanguage();
  const navigate = useNavigate();

  const [kundliLang, setKundliLang] = useState<'en' | 'hi'>(language);
  const isHi = kundliLang === 'hi';

  useEffect(() => {
    setKundliLang(language);
  }, [language]);

  useDocumentTitle(
    isHi
      ? 'निःशुल्क जन्म कुंडली जनरेटर — एस्ट्रो आराध्या'
      : 'Free Janam Kundli Generator — Astro Aaradhya',
    isHi
      ? 'अपनी सटीक जन्म कुंडली (लग्न, राशि, नक्षत्र, D1, D9 नवांश और विंशोत्तरी दशा) ऑनलाइन निःशुल्क बनाएँ और हिंदी या अंग्रेज़ी में PDF डाउनलोड करें।'
      : 'Generate your accurate Vedic Janam Kundli online for free with D1 North/South charts, D9 Navamsa, planet positions, 12 houses, Vimshottari Dasha, and PDF download.',
    {
      lang: language,
      hreflangs: buildLanguagePairHreflangs(ROUTES.freeKundli),
      canonicalPath: localizePath(ROUTES.freeKundli, language),
    }
  );

  // Strictly in-memory form state (NEVER persisted or sent to any server)
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<KundliCityRecord | null>(null);
  const [stateName, setStateName] = useState('');
  const [countryName, setCountryName] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [useCustomCoords, setUseCustomCoords] = useState(false);
  const [customLat, setCustomLat] = useState('');
  const [customLon, setCustomLon] = useState('');
  const [customTz, setCustomTz] = useState('Asia/Kolkata');

  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<KundliResult | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [expandedMahaIdx, setExpandedMahaIdx] = useState<number | null>(null);
  const [d9Style, setD9Style] = useState<'north' | 'south'>('north');

  const cityWrapperRef = useRef<HTMLDivElement>(null);
  const resultSectionRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => searchKundliCities(cityQuery, 10), [cityQuery]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (cityWrapperRef.current && !cityWrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleLangSelect = (next: 'en' | 'hi') => {
    setKundliLang(next);
    setLanguage(next);
    if (selectedCity) {
      setCityQuery(next === 'hi' ? selectedCity.cityHi : selectedCity.city);
      setStateName(next === 'hi' ? selectedCity.stateHi : selectedCity.state);
      setCountryName(next === 'hi' ? selectedCity.countryHi : selectedCity.country);
    }
    navigate(localizePath(ROUTES.freeKundli, next), { replace: true });
  };

  const handleSelectCity = (city: KundliCityRecord) => {
    setSelectedCity(city);
    setCityQuery(kundliLang === 'hi' ? city.cityHi : city.city);
    setStateName(kundliLang === 'hi' ? city.stateHi : city.state);
    setCountryName(kundliLang === 'hi' ? city.countryHi : city.country);
    setCustomLat(String(city.lat));
    setCustomLon(String(city.lon));
    setCustomTz(city.timezone);
    setUseCustomCoords(false);
    setShowSuggestions(false);
    setFormError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setPdfError(null);

    const trimmedName = fullName.trim();
    if (!trimmedName || trimmedName.length < 2) {
      setFormError(isHi ? 'कृपया अपना पूरा नाम दर्ज करें।' : 'Please enter your full name.');
      return;
    }

    if (!dateOfBirth || !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
      setFormError(isHi ? 'कृपया सही जन्म तिथि चुनें।' : 'Please enter a valid date of birth.');
      return;
    }
    const birthYear = Number(dateOfBirth.slice(0, 4));
    if (birthYear < 1900 || birthYear > 2100) {
      setFormError(
        isHi
          ? 'कृपया वर्ष 1900 से 2100 के बीच की जन्म तिथि दर्ज करें।'
          : 'Please enter a birth year between 1900 and 2100.'
      );
      return;
    }

    if (!birthTime || !/^\d{2}:\d{2}/.test(birthTime)) {
      setFormError(isHi ? 'कृपया सही जन्म समय दर्ज करें।' : 'Please enter a valid birth time.');
      return;
    }

    let lat: number;
    let lon: number;
    let tz: string;
    const finalCity = cityQuery.trim();
    const finalState = stateName.trim();
    const finalCountry = countryName.trim();

    if (!finalCity) {
      setFormError(
        isHi ? 'कृपया अपना जन्म शहर खोजें और चुनें।' : 'Please search and select your birth city.'
      );
      return;
    }

    if (useCustomCoords) {
      lat = Number(customLat);
      lon = Number(customLon);
      tz = customTz;
      if (
        customLat.trim() === '' ||
        customLon.trim() === '' ||
        Number.isNaN(lat) ||
        Number.isNaN(lon) ||
        lat < -66 ||
        lat > 66 ||
        lon < -180 ||
        lon > 180
      ) {
        setFormError(
          isHi
            ? 'कृपया सही अक्षांश (-66 से 66) और देशांतर (-180 से 180) दर्ज करें।'
            : 'Please enter valid latitude (-66 to 66) and longitude (-180 to 180).'
        );
        return;
      }
    } else if (selectedCity) {
      lat = selectedCity.lat;
      lon = selectedCity.lon;
      tz = selectedCity.timezone;
    } else {
      const exact = searchKundliCities(finalCity, 1)[0];
      if (
        exact &&
        (exact.city.toLowerCase() === finalCity.toLowerCase() ||
          exact.cityHi.toLowerCase() === finalCity.toLowerCase())
      ) {
        setSelectedCity(exact);
        lat = exact.lat;
        lon = exact.lon;
        tz = exact.timezone;
      } else {
        setFormError(
          isHi
            ? 'सही अक्षांश व टाइमज़ोन के लिए कृपया सुझाव सूची से अपना जन्म शहर चुनें या नीचे "कस्टम अक्षांश/देशांतर" खोलें।'
            : 'Please pick a city from the dropdown suggestions for accurate coordinates & timezone, or enable custom coordinates below.'
        );
        return;
      }
    }

    try {
      const computed = calculateKundli({
        fullName: trimmedName,
        dateOfBirth,
        birthTime: birthTime.slice(0, 5),
        city: finalCity,
        state:
          finalState || (selectedCity ? (isHi ? selectedCity.stateHi : selectedCity.state) : ''),
        country:
          finalCountry ||
          (selectedCity ? (isHi ? selectedCity.countryHi : selectedCity.country) : ''),
        latitude: lat,
        longitude: lon,
        timezone: tz,
      });

      setResult(computed);
      const currentIdx = computed.mahadashas.findIndex((m) => m.isCurrent);
      setExpandedMahaIdx(currentIdx >= 0 ? currentIdx : 0);

      window.setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : isHi
            ? 'कुंडली गणना में त्रुटि आई। कृपया विवरण जांचें।'
            : 'Could not calculate chart. Please double-check your birth details.'
      );
    }
  };

  const handleReset = () => {
    setResult(null);
    setFormError(null);
    setPdfError(null);
    setFullName('');
    setDateOfBirth('');
    setBirthTime('');
    setCityQuery('');
    setSelectedCity(null);
    setStateName('');
    setCountryName('');
    setUseCustomCoords(false);
  };

  const handleDownloadPdf = async () => {
    if (!result || pdfLoading) return;
    setPdfLoading(true);
    setPdfError(null);
    try {
      await downloadKundliPdf(result, kundliLang);
    } catch {
      setPdfError(
        isHi
          ? 'PDF तैयार करने में समस्या आई। कृपया पुनः प्रयास करें।'
          : 'Could not generate PDF. Please try again.'
      );
    } finally {
      setPdfLoading(false);
    }
  };

  const waHref = buildWhatsAppUrl(
    isHi
      ? 'नमस्ते आराध्या जी, मैंने वेबसाइट पर अपनी निःशुल्क जन्म कुंडली बनाई है। मुझे अपनी कुंडली का व्यक्तिगत मार्गदर्शन चाहिए।'
      : 'Namaste Aaradhya Ji, I generated my Free Janam Kundli on your website and would love a private consultation.'
  );

  const includedFeatures = [
    {
      en: 'North & South Indian D1 Birth Charts',
      hi: 'उत्तर व दक्षिण भारतीय लग्न चक्र (D1)',
    },
    {
      en: 'Navamsa (D9) Marriage & Dharma Chart',
      hi: 'नवांश कुंडली (D9 — विवाह व धर्म चक्र)',
    },
    {
      en: 'Exact Lagna, Rashi, Nakshatra & Pada',
      hi: 'सटीक लग्न, चन्द्र राशि, नक्षत्र व पाद',
    },
    {
      en: 'All 9 Planets, Degrees & Retrograde Status',
      hi: 'नवग्रह स्पष्ट अंश, राशि व वक्री स्थिति',
    },
    {
      en: '12 Houses (Whole-Sign Vedic Bhavas)',
      hi: 'द्वादश भाव विवरण (भावेश व स्थित ग्रह)',
    },
    {
      en: '120-Year Vimshottari Mahadasha & Antardasha',
      hi: '120 वर्षीय विंशोत्तरी महादशा व अंतर्दशा',
    },
    {
      en: 'Downloadable Branded Hindi / English PDF',
      hi: 'हिंदी या अंग्रेज़ी में प्रिंटेबल PDF डाउनलोड',
    },
  ];

  return (
    <div className="bg-[#FCF7ED] min-h-screen">
      {/* 0. Dynamic Top Brand Banner (editable from Admin → Top Banners → Free Kundli Page) */}
      <DynamicTopBrandBanner pageKey="freeKundli" />

      {/* 1. Compact Editorial Heading & Breadcrumb Strip */}
      <section className="relative border-b border-[#C89535]/20 bg-gradient-to-b from-[#FFFDF9] to-[#FCF7ED] py-5 sm:py-6">
        <Container className="text-center max-w-3xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center justify-center gap-1.5 text-xs text-[#7B5613]"
          >
            <Link
              to={localizePath(ROUTES.home, language)}
              className="hover:text-[#241937] transition-colors"
            >
              {isHi ? 'मुख्य पृष्ठ' : 'Home'}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
            <span className="font-semibold text-[#241937]">
              {isHi ? 'निःशुल्क कुंडली' : 'Free Kundli'}
            </span>
          </nav>

          <p
            className={`inline-flex items-center gap-2 text-xs font-semibold text-[#7B5613] mb-2.5 ${
              isHi ? 'font-hindi' : 'uppercase tracking-[0.14em]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C89535]" aria-hidden="true" />
            <span>
              {isHi
                ? 'वैदिक ज्योतिष · लाहिड़ी अयनांश · 100% निःशुल्क'
                : 'Vedic Astrology · Lahiri Ayanamsa · 100% Free'}
            </span>
          </p>

          <h1
            className={`text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#241937] leading-tight ${
              isHi ? 'font-hindi' : 'font-editorial'
            }`}
          >
            {isHi ? 'निःशुल्क जन्म कुंडली जनरेटर' : 'Free Janam Kundli Generator'}
          </h1>

          <p
            className={`mt-3 text-sm sm:text-base text-[#52465D] max-w-2xl mx-auto leading-relaxed ${
              isHi ? 'font-hindi' : ''
            }`}
          >
            {isHi
              ? 'अपनी सटीक जन्म कुंडली ऑनलाइन निःशुल्क बनाएँ और अपनी कुंडली PDF डाउनलोड करें।'
              : 'Generate your accurate birth chart online for free and download your Kundli PDF.'}
          </p>
        </Container>
      </section>

      {/* 2. Luxury Split Sanctuary Kundli Form */}
      <section id="kundli-form" className="py-5 sm:py-7 lg:py-8 scroll-mt-20">
        <Container className="max-w-6xl">
          <div className="overflow-hidden rounded-[28px] border border-[#C89535]/45 bg-[#FFFDF9] shadow-[0_20px_60px_-24px_rgba(36,25,55,0.22)] grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT: Royal Plum Sacred Kundli Showcase Panel */}
            <aside className="relative lg:col-span-5 bg-gradient-to-br from-[#241937] via-[#2E1F47] to-[#1D132D] p-7 sm:p-9 text-[#FCF7ED] flex flex-col justify-between overflow-hidden">
              {/* Subtle North-Indian Diamond Mandala Watermark */}
              <svg
                aria-hidden="true"
                viewBox="0 0 320 320"
                className="pointer-events-none absolute -right-14 -bottom-14 h-72 w-72 text-[#E6C272] opacity-[0.10]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <rect x="20" y="20" width="280" height="280" />
                <line x1="20" y1="20" x2="300" y2="300" />
                <line x1="300" y1="20" x2="20" y2="300" />
                <polygon points="160,20 300,160 160,300 20,160" />
                <circle cx="160" cy="160" r="95" strokeDasharray="4 6" />
              </svg>

              {/* Soft ambient warm glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -left-16 h-60 w-60 rounded-full bg-[#C89535]/20 blur-3xl"
              />

              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E6C272]/45 bg-[#FCF7ED] p-1.5 shadow-md shrink-0">
                    <img
                      src="/images/astro-aaradhya-logo.png"
                      alt="ASTRO AARADHYA"
                      width={40}
                      height={40}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E6C272]">
                      ASTRO AARADHYA
                    </div>
                    <div
                      className={`text-sm font-medium text-[#EFE6F7] ${isHi ? 'font-hindi' : ''}`}
                    >
                      {isHi ? 'पारंपरिक वैदिक गणना कक्ष' : 'Sacred Vedic Chart Studio'}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 border-t border-[#E6C272]/20 pt-5">
                  <h2
                    className={`text-2xl sm:text-[26px] font-bold leading-snug text-[#FCF7ED] ${
                      isHi ? 'font-hindi' : 'font-editorial'
                    }`}
                  >
                    {isHi
                      ? 'आपकी निःशुल्क कुंडली में क्या-क्या शामिल है'
                      : 'Included in Your Free Kundli'}
                  </h2>
                  <p
                    className={`text-xs sm:text-sm text-[#D8CBE6] leading-relaxed ${
                      isHi ? 'font-hindi' : ''
                    }`}
                  >
                    {isHi
                      ? 'सटीक अक्षांश, देशांतर और DST-सक्षम टाइमज़ोन के साथ तुरंत तैयार — बिल्कुल निःशुल्क।'
                      : 'Calculated instantly with exact birth coordinates, DST-aware timezones, and classical Lahiri Ayanamsa.'}
                  </p>
                </div>

                <ul className="space-y-3">
                  {includedFeatures.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#F4ECFA]">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C89535]/25 border border-[#E6C272]/50 text-[#F4D996]"
                      >
                        <Check className="w-3 h-3 stroke-[2.5]" />
                      </span>
                      <span className={isHi ? 'font-hindi' : ''}>{isHi ? feat.hi : feat.en}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bottom Privacy & Engine Card */}
              <div className="relative z-10 mt-8 rounded-2xl border border-[#E6C272]/30 bg-[#FCF7ED]/[0.07] p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F4D996]">
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className={isHi ? 'font-hindi' : ''}>
                    {isHi ? '100% गोपनीय • कोई डेटा सेव नहीं' : '100% Private · Zero Data Saved'}
                  </span>
                </div>
                <p
                  className={`text-xs leading-relaxed text-[#D8CBE6] ${isHi ? 'font-hindi' : ''}`}
                >
                  {isHi
                    ? 'आपका नाम, जन्म तिथि या समय किसी भी सर्वर पर सेव नहीं होता। सारी गणना सीधे आपके डिवाइस पर होती है।'
                    : 'Your name, date, and birth time never leave your device. Everything is computed privately in your browser.'}
                </p>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-[#E6C272]/90">
                  <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Astronomy Engine v2.1 (MIT) · Chitrapaksha / Lahiri</span>
                </div>
              </div>
            </aside>

            {/* RIGHT: Warm Ivory Luxury Form Panel */}
            <div className="lg:col-span-7 relative bg-[#FFFDF9] p-6 sm:p-8 lg:p-10">
              {/* Top gold hairline bar */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#C89535] via-[#E8C572] to-[#C89535]"
              />

              {/* Form Header + Language Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 mb-6 border-b border-[#C89535]/20">
                <div>
                  <h2
                    className={`text-xl sm:text-2xl font-bold text-[#241937] ${
                      isHi ? 'font-hindi' : 'font-editorial'
                    }`}
                  >
                    {isHi ? 'अपना जन्म विवरण भरें' : 'Enter Birth Details'}
                  </h2>
                  <p className={`mt-1 text-xs sm:text-sm text-[#6E6178] ${isHi ? 'font-hindi' : ''}`}>
                    {isHi
                      ? 'नीचे 3 सरल चरण पूरे करें और तुरंत अपनी कुंडली पाएँ।'
                      : 'Complete 3 quick steps below to generate your chart instantly.'}
                  </p>
                </div>

                {/* Segmented Language Toggle */}
                <div className="shrink-0">
                  <span
                    className={`block text-[11px] font-semibold text-[#7B5613] mb-1.5 ${
                      isHi ? 'font-hindi' : ''
                    }`}
                  >
                    {isHi ? 'कुंडली व PDF भाषा' : 'Chart & PDF Language'}
                  </span>
                  <div
                    role="group"
                    aria-label="Kundli Language"
                    className="inline-flex rounded-full border border-[#8F7448]/80 bg-[#F5ECDA] p-1 shadow-inner"
                  >
                    <button
                      type="button"
                      onClick={() => handleLangSelect('en')}
                      aria-pressed={kundliLang === 'en'}
                      className={`min-h-[38px] px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        kundliLang === 'en'
                          ? 'bg-[#241937] text-[#FCF7ED] shadow-sm'
                          : 'text-[#433A4B] hover:text-[#241937]'
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLangSelect('hi')}
                      aria-pressed={kundliLang === 'hi'}
                      className={`min-h-[38px] px-4 rounded-full text-xs font-semibold font-hindi transition-all cursor-pointer ${
                        kundliLang === 'hi'
                          ? 'bg-[#241937] text-[#FCF7ED] shadow-sm'
                          : 'text-[#433A4B] hover:text-[#241937]'
                      }`}
                    >
                      हिन्दी
                    </button>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* STEP 01: Personal Details */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#241937] text-[#E6C272] text-[11px] font-bold">
                      01
                    </span>
                    <span
                      className={`text-xs font-bold uppercase tracking-[0.1em] text-[#7B5613] ${
                        isHi ? 'font-hindi tracking-normal text-[13px]' : ''
                      }`}
                    >
                      {isHi ? 'व्यक्तिगत विवरण' : 'Personal Details'}
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="kundli-full-name"
                      className={`flex items-center gap-1.5 text-sm font-semibold text-[#241937] mb-1.5 ${
                        isHi ? 'font-hindi' : ''
                      }`}
                    >
                      <User className="w-4 h-4 text-[#C89535]" aria-hidden="true" />
                      <span>{isHi ? 'पूरा नाम' : 'Full Name'}</span>
                      <span className="text-[#991B1B]">*</span>
                    </label>
                    <input
                      id="kundli-full-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={isHi ? 'उदा. प्रिया शर्मा' : 'e.g. Priya Sharma'}
                      autoComplete="name"
                      className={`w-full min-h-[50px] rounded-xl border border-[#C89535]/45 bg-[#FCF7ED] px-4 text-sm font-medium text-[#241937] placeholder:text-[#8E8296] shadow-inner/50 transition-all hover:border-[#8F7448] focus:border-[#4B2E8A] focus:bg-[#FFFDF9] focus:outline-none focus:ring-2 focus:ring-[#4B2E8A]/18 ${
                        isHi ? 'font-hindi' : ''
                      }`}
                    />
                  </div>
                </div>

                {/* STEP 02: Date & Time */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#241937] text-[#E6C272] text-[11px] font-bold">
                      02
                    </span>
                    <span
                      className={`text-xs font-bold uppercase tracking-[0.1em] text-[#7B5613] ${
                        isHi ? 'font-hindi tracking-normal text-[13px]' : ''
                      }`}
                    >
                      {isHi ? 'जन्म तिथि एवं समय' : 'Date & Time of Birth'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="kundli-dob"
                        className={`flex items-center gap-1.5 text-sm font-semibold text-[#241937] mb-1.5 ${
                          isHi ? 'font-hindi' : ''
                        }`}
                      >
                        <Calendar className="w-4 h-4 text-[#C89535]" aria-hidden="true" />
                        <span>{isHi ? 'जन्म तिथि' : 'Date of Birth'}</span>
                        <span className="text-[#991B1B]">*</span>
                      </label>
                      <input
                        id="kundli-dob"
                        type="date"
                        min="1900-01-01"
                        max="2100-12-31"
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className="w-full min-h-[50px] rounded-xl border border-[#C89535]/45 bg-[#FCF7ED] px-4 text-sm font-medium text-[#241937] transition-all hover:border-[#8F7448] focus:border-[#4B2E8A] focus:bg-[#FFFDF9] focus:outline-none focus:ring-2 focus:ring-[#4B2E8A]/18"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="kundli-time"
                        className={`flex items-center gap-1.5 text-sm font-semibold text-[#241937] mb-1.5 ${
                          isHi ? 'font-hindi' : ''
                        }`}
                      >
                        <Clock className="w-4 h-4 text-[#C89535]" aria-hidden="true" />
                        <span>{isHi ? 'जन्म समय (स्थानीय)' : 'Birth Time (Local)'}</span>
                        <span className="text-[#991B1B]">*</span>
                      </label>
                      <input
                        id="kundli-time"
                        type="time"
                        value={birthTime}
                        onChange={(e) => setBirthTime(e.target.value)}
                        className="w-full min-h-[50px] rounded-xl border border-[#C89535]/45 bg-[#FCF7ED] px-4 text-sm font-medium text-[#241937] transition-all hover:border-[#8F7448] focus:border-[#4B2E8A] focus:bg-[#FFFDF9] focus:outline-none focus:ring-2 focus:ring-[#4B2E8A]/18"
                      />
                    </div>
                  </div>
                </div>

                {/* STEP 03: Birth Place */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#241937] text-[#E6C272] text-[11px] font-bold">
                      03
                    </span>
                    <span
                      className={`text-xs font-bold uppercase tracking-[0.1em] text-[#7B5613] ${
                        isHi ? 'font-hindi tracking-normal text-[13px]' : ''
                      }`}
                    >
                      {isHi ? 'जन्म स्थान एवं टाइमज़ोन' : 'Birth Place & Timezone'}
                    </span>
                  </div>

                  {/* City Autocomplete */}
                  <div ref={cityWrapperRef} className="relative">
                    <label
                      htmlFor="kundli-city"
                      className={`flex items-center gap-1.5 text-sm font-semibold text-[#241937] mb-1.5 ${
                        isHi ? 'font-hindi' : ''
                      }`}
                    >
                      <MapPin className="w-4 h-4 text-[#C89535]" aria-hidden="true" />
                      <span>{isHi ? 'जन्म शहर (खोजें व चुनें)' : 'Birth City'}</span>
                      <span className="text-[#991B1B]">*</span>
                    </label>
                    <input
                      id="kundli-city"
                      type="text"
                      value={cityQuery}
                      onFocus={() => setShowSuggestions(true)}
                      onChange={(e) => {
                        setCityQuery(e.target.value);
                        setSelectedCity(null);
                        setShowSuggestions(true);
                      }}
                      placeholder={
                        isHi
                          ? 'उदा. हरिद्वार, दिल्ली, मुंबई, लंदन, टोरंटो…'
                          : 'Search e.g. Haridwar, Delhi, Mumbai, London, Toronto…'
                      }
                      autoComplete="off"
                      role="combobox"
                      aria-expanded={showSuggestions}
                      aria-controls="kundli-city-listbox"
                      className={`w-full min-h-[50px] rounded-xl border border-[#C89535]/45 bg-[#FCF7ED] px-4 text-sm font-medium text-[#241937] placeholder:text-[#8E8296] transition-all hover:border-[#8F7448] focus:border-[#4B2E8A] focus:bg-[#FFFDF9] focus:outline-none focus:ring-2 focus:ring-[#4B2E8A]/18 ${
                        isHi ? 'font-hindi' : ''
                      }`}
                    />

                    {showSuggestions && (
                      <ul
                        id="kundli-city-listbox"
                        role="listbox"
                        className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-64 overflow-y-auto rounded-2xl border border-[#C89535]/55 bg-[#FFFDF9] shadow-2xl py-1.5"
                      >
                        {suggestions.length > 0 ? (
                          suggestions.map((city) => (
                            <li key={city.id}>
                              <button
                                type="button"
                                role="option"
                                aria-selected={selectedCity?.id === city.id}
                                onClick={() => handleSelectCity(city)}
                                className="w-full px-4 py-2.5 text-left hover:bg-[#F5ECDA] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <MapPin
                                    className="w-3.5 h-3.5 shrink-0 text-[#C89535]"
                                    aria-hidden="true"
                                  />
                                  <div className="truncate">
                                    <span
                                      className={`text-sm font-semibold text-[#241937] ${
                                        isHi ? 'font-hindi' : ''
                                      }`}
                                    >
                                      {isHi ? city.cityHi : city.city}
                                    </span>
                                    <span
                                      className={`ml-2 text-xs text-[#6E6178] ${
                                        isHi ? 'font-hindi' : ''
                                      }`}
                                    >
                                      {isHi
                                        ? `${city.stateHi}, ${city.countryHi}`
                                        : `${city.state}, ${city.country}`}
                                    </span>
                                  </div>
                                </div>
                                <span className="rounded-md bg-[#F4EEF9] px-2 py-0.5 text-[10px] font-semibold text-[#4B2E8A] whitespace-nowrap shrink-0">
                                  {city.timezone}
                                </span>
                              </button>
                            </li>
                          ))
                        ) : (
                          <li className="px-4 py-3 text-xs text-[#6E6178]">
                            {isHi
                              ? 'यह शहर सूची में नहीं मिला। नीचे "कस्टम अक्षांश/देशांतर" खोलकर अपना शहर दर्ज करें।'
                              : 'City not in built-in list. Use "Custom coordinates & timezone" below.'}
                          </li>
                        )}
                      </ul>
                    )}

                    {/* Quick Popular Cities Row */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[11px] font-medium text-[#7B5613] mr-0.5 ${
                          isHi ? 'font-hindi' : ''
                        }`}
                      >
                        {isHi ? 'लोकप्रिय:' : 'Quick:'}
                      </span>
                      {QUICK_CITIES.map((c) => {
                        const active = selectedCity?.id === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => handleSelectCity(c)}
                            className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                              active
                                ? 'border-[#241937] bg-[#241937] text-[#FCF7ED]'
                                : 'border-[#C89535]/35 bg-[#FCF7ED] text-[#433A4B] hover:border-[#8F7448] hover:bg-[#F5ECDA]'
                            } ${isHi ? 'font-hindi' : ''}`}
                          >
                            {isHi ? c.cityHi : c.city}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* State & Country */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="kundli-state"
                        className={`block text-xs font-semibold text-[#52465D] mb-1 ${
                          isHi ? 'font-hindi' : ''
                        }`}
                      >
                        {isHi ? 'राज्य / प्रांत' : 'State / Province'}
                      </label>
                      <input
                        id="kundli-state"
                        type="text"
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        placeholder={
                          isHi ? 'शहर चुनने पर स्वतः भर जाएगा' : 'Auto-filled on selection'
                        }
                        className={`w-full min-h-[44px] rounded-xl border border-[#C89535]/35 bg-[#FCF7ED] px-3.5 text-sm text-[#241937] placeholder:text-[#8E8296] focus:border-[#4B2E8A] focus:bg-[#FFFDF9] focus:outline-none ${
                          isHi ? 'font-hindi' : ''
                        }`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="kundli-country"
                        className={`flex items-center gap-1 text-xs font-semibold text-[#52465D] mb-1 ${
                          isHi ? 'font-hindi' : ''
                        }`}
                      >
                        <Globe className="w-3.5 h-3.5 text-[#C89535]" aria-hidden="true" />
                        <span>{isHi ? 'देश' : 'Country'}</span>
                      </label>
                      <input
                        id="kundli-country"
                        type="text"
                        value={countryName}
                        onChange={(e) => setCountryName(e.target.value)}
                        placeholder={
                          isHi ? 'शहर चुनने पर स्वतः भर जाएगा' : 'Auto-filled on selection'
                        }
                        className={`w-full min-h-[44px] rounded-xl border border-[#C89535]/35 bg-[#FCF7ED] px-3.5 text-sm text-[#241937] placeholder:text-[#8E8296] focus:border-[#4B2E8A] focus:bg-[#FFFDF9] focus:outline-none ${
                          isHi ? 'font-hindi' : ''
                        }`}
                      />
                    </div>
                  </div>

                  {/* Resolved Location & Optional Custom Override */}
                  <div className="rounded-2xl border border-[#C89535]/30 bg-[#FBF6EB] px-4 py-3 text-xs text-[#433A4B]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className={isHi ? 'font-hindi' : ''}>
                        {selectedCity && !useCustomCoords ? (
                          <span className="inline-flex flex-wrap items-center gap-1.5">
                            <span className="inline-block h-2 w-2 rounded-full bg-[#1B6B46]" />
                            <strong className="text-[#1B6B46]">
                              {isHi ? 'स्थान सत्यापित:' : 'Resolved:'}
                            </strong>
                            <span>
                              {selectedCity.lat.toFixed(4)}°, {selectedCity.lon.toFixed(4)}°
                            </span>
                            <span className="text-[#8F7448]">·</span>
                            <span className="font-semibold text-[#4B2E8A]">
                              {selectedCity.timezone}
                            </span>
                          </span>
                        ) : (
                          <span>
                            {isHi
                              ? `${KUNDLI_CITIES.length}+ प्रमुख भारतीय व वैश्विक शहर ऑफ़लाइन उपलब्ध।`
                              : `${KUNDLI_CITIES.length}+ Indian & global cities with DST timezones built-in.`}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!useCustomCoords && !customLat && selectedCity) {
                            setCustomLat(String(selectedCity.lat));
                            setCustomLon(String(selectedCity.lon));
                            setCustomTz(selectedCity.timezone);
                          } else if (!useCustomCoords && !customLat) {
                            setCustomLat(String(DEFAULT_CITY.lat));
                            setCustomLon(String(DEFAULT_CITY.lon));
                          }
                          setUseCustomCoords((prev) => !prev);
                        }}
                        className="font-semibold text-[#4B2E8A] underline underline-offset-2 hover:text-[#241937] cursor-pointer"
                      >
                        {useCustomCoords
                          ? isHi
                            ? 'सूची शहर चुनें'
                            : 'Use catalog city'
                          : isHi
                            ? 'कस्टम अक्षांश/देशांतर'
                            : 'Custom coordinates'}
                      </button>
                    </div>

                    {useCustomCoords && (
                      <div className="mt-3 pt-3 border-t border-[#C89535]/25 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label
                            htmlFor="custom-lat"
                            className="block font-semibold text-[#241937] mb-1"
                          >
                            {isHi ? 'अक्षांश (Lat)' : 'Latitude (-66 to 66)'}
                          </label>
                          <input
                            id="custom-lat"
                            type="number"
                            step="0.0001"
                            min="-66"
                            max="66"
                            value={customLat}
                            onChange={(e) => setCustomLat(e.target.value)}
                            placeholder="29.9457"
                            className="w-full min-h-[42px] rounded-lg border border-[#8F7448]/60 bg-[#FFFDF9] px-3 text-xs text-[#241937]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="custom-lon"
                            className="block font-semibold text-[#241937] mb-1"
                          >
                            {isHi ? 'देशांतर (Lon)' : 'Longitude (-180 to 180)'}
                          </label>
                          <input
                            id="custom-lon"
                            type="number"
                            step="0.0001"
                            min="-180"
                            max="180"
                            value={customLon}
                            onChange={(e) => setCustomLon(e.target.value)}
                            placeholder="78.1642"
                            className="w-full min-h-[42px] rounded-lg border border-[#8F7448]/60 bg-[#FFFDF9] px-3 text-xs text-[#241937]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="custom-tz"
                            className="block font-semibold text-[#241937] mb-1"
                          >
                            {isHi ? 'टाइमज़ोन (IANA)' : 'Timezone (IANA)'}
                          </label>
                          <select
                            id="custom-tz"
                            value={customTz}
                            onChange={(e) => setCustomTz(e.target.value)}
                            className="w-full min-h-[42px] rounded-lg border border-[#8F7448]/60 bg-[#FFFDF9] px-3 text-xs text-[#241937]"
                          >
                            {KUNDLI_TIMEZONE_OPTIONS.map((tz) => (
                              <option key={tz.value} value={tz.value}>
                                {tz.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className={`rounded-xl border border-[#991B1B]/35 bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#991B1B] ${
                      isHi ? 'font-hindi' : ''
                    }`}
                  >
                    {formError}
                  </div>
                )}

                {/* Primary CTA Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className={`flex-1 inline-flex items-center justify-center gap-2.5 min-h-[54px] px-8 py-3.5 rounded-full bg-gradient-to-r from-[#241937] via-[#3A275A] to-[#241937] text-[#FCF7ED] hover:from-[#32224C] hover:to-[#32224C] text-sm sm:text-base font-bold shadow-[0_12px_28px_-12px_rgba(36,25,55,0.65)] ring-1 ring-[#C89535]/60 transition-all cursor-pointer ${
                      isHi ? 'font-hindi' : ''
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-[#F4D996] shrink-0" aria-hidden="true" />
                    <span>{isHi ? 'निःशुल्क कुंडली बनाएँ' : 'Generate Free Kundli'}</span>
                  </button>

                  {result && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className={`inline-flex items-center justify-center gap-2 min-h-[54px] px-6 py-3 rounded-full border border-[#8F7448] bg-[#FCF7ED] text-[#241937] hover:bg-[#F5ECDA] text-sm font-semibold transition-colors cursor-pointer ${
                        isHi ? 'font-hindi' : ''
                      }`}
                    >
                      <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{isHi ? 'रीसेट' : 'Reset'}</span>
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. GENERATED KUNDLI RESULT */}
      {result && (
        <section
          ref={resultSectionRef}
          aria-live="polite"
          className="pb-6 sm:pb-8 scroll-mt-24"
        >
          <Container className="space-y-8">
            <div className="rounded-3xl border border-[#C89535]/45 bg-[#FFFDF9] p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                <div className="space-y-1.5">
                  <div
                    className={`text-xs font-semibold text-[#7B5613] ${
                      isHi ? 'font-hindi' : 'uppercase tracking-[0.12em]'
                    }`}
                  >
                    {isHi ? 'जन्म कुंडली विश्लेषण तैयार' : 'Janam Kundli Ready'}
                  </div>
                  <h2
                    className={`text-2xl sm:text-3xl font-bold text-[#241937] ${
                      isHi ? 'font-hindi' : 'font-editorial'
                    }`}
                  >
                    {result.input.fullName}
                  </h2>
                  <p className={`text-sm text-[#433A4B] ${isHi ? 'font-hindi' : ''}`}>
                    {(() => {
                      const [y, m, d] = result.input.dateOfBirth.split('-').map(Number);
                      return formatChartDate(new Date(Date.UTC(y, m - 1, d, 12, 0, 0)), kundliLang);
                    })()}{' '}
                    • {result.input.birthTime} ({result.timezoneLabel}) •{' '}
                    {[result.input.city, result.input.state, result.input.country]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                  <p className="text-xs text-[#6E6178]">
                    {result.engineLabel} · {isHi ? 'अयनांश:' : 'Ayanamsa:'} {result.ayanamsaDms} ·{' '}
                    {result.input.latitude.toFixed(4)}°, {result.input.longitude.toFixed(4)}°
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={pdfLoading}
                    className={`inline-flex items-center justify-center gap-2 min-h-[50px] px-7 py-3 rounded-full bg-gradient-to-r from-[#C89535] to-[#DFB054] text-[#241937] hover:from-[#D7A443] hover:to-[#E9BE6A] disabled:opacity-60 text-sm font-bold shadow-md transition-all cursor-pointer whitespace-nowrap ${
                      isHi ? 'font-hindi' : ''
                    }`}
                  >
                    {pdfLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                    ) : (
                      <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {pdfLoading
                        ? isHi
                          ? 'PDF तैयार हो रही है…'
                          : 'Preparing PDF…'
                        : isHi
                          ? 'कुंडली PDF डाउनलोड करें'
                          : 'Download Kundli PDF'}
                    </span>
                  </button>
                </div>
              </div>

              {pdfError && (
                <p role="alert" className="mt-3 text-xs font-medium text-[#991B1B]">
                  {pdfError}
                </p>
              )}

              {/* Lagna, Rashi, Nakshatra Cards */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-[#4B2E8A]/25 bg-[#F4EEF9] p-4 text-center">
                  <div
                    className={`text-xs font-bold text-[#4B2E8A] ${
                      isHi ? 'font-hindi' : 'uppercase tracking-[0.08em]'
                    }`}
                  >
                    {isHi ? 'लग्न (Ascendant)' : 'Lagna (Ascendant)'}
                  </div>
                  <div
                    className={`mt-1 text-2xl font-bold text-[#241937] ${
                      isHi ? 'font-hindi' : 'font-editorial'
                    }`}
                  >
                    {isHi ? result.lagna.rashi.hi : result.lagna.rashi.en}
                  </div>
                  <div className="mt-1 text-xs text-[#6E6178]">
                    {result.lagna.degreeDms} ·{' '}
                    {isHi
                      ? `स्वामी: ${PLANET_META[result.lagna.rashi.lord].hi}`
                      : `Lord: ${PLANET_META[result.lagna.rashi.lord].en}`}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#C89535]/40 bg-[#FCF7ED] p-4 text-center">
                  <div
                    className={`text-xs font-bold text-[#7B5613] ${
                      isHi ? 'font-hindi' : 'uppercase tracking-[0.08em]'
                    }`}
                  >
                    {isHi ? 'चन्द्र राशि (Rashi)' : 'Moon Sign (Rashi)'}
                  </div>
                  <div
                    className={`mt-1 text-2xl font-bold text-[#241937] ${
                      isHi ? 'font-hindi' : 'font-editorial'
                    }`}
                  >
                    {isHi ? result.rashi.hi : result.rashi.en}
                  </div>
                  <div className="mt-1 text-xs text-[#6E6178]">
                    {isHi
                      ? `स्वामी: ${PLANET_META[result.rashi.lord].hi}`
                      : `Lord: ${PLANET_META[result.rashi.lord].en}`}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#1B6B46]/30 bg-[#EDF7F1] p-4 text-center">
                  <div
                    className={`text-xs font-bold text-[#1B6B46] ${
                      isHi ? 'font-hindi' : 'uppercase tracking-[0.08em]'
                    }`}
                  >
                    {isHi ? 'जन्म नक्षत्र' : 'Nakshatra'}
                  </div>
                  <div
                    className={`mt-1 text-2xl font-bold text-[#241937] ${
                      isHi ? 'font-hindi' : 'font-editorial'
                    }`}
                  >
                    {isHi ? result.moonNakshatra.nakshatra.hi : result.moonNakshatra.nakshatra.en}
                  </div>
                  <div className="mt-1 text-xs text-[#6E6178]">
                    {isHi
                      ? `पाद ${result.moonNakshatra.pada} · स्वामी: ${PLANET_META[result.moonNakshatra.nakshatra.lord].hi}`
                      : `Pada ${result.moonNakshatra.pada} · Lord: ${PLANET_META[result.moonNakshatra.nakshatra.lord].en}`}
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Vedic Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <NorthIndianChart
                id="chart-d1-north"
                title={isHi ? 'उत्तर भारतीय चक्र (D1)' : 'North Indian Birth Chart (D1)'}
                subtitle={isHi ? 'लग्न कुंडली' : 'Rashi / Lagna'}
                lang={kundliLang}
                lagnaRashi={result.lagna.rashi}
                houses={result.d1Houses}
                planets={result.planets}
                chartType="d1"
              />
              <SouthIndianChart
                id="chart-d1-south"
                title={isHi ? 'दक्षिण भारतीय चक्र (D1)' : 'South Indian Birth Chart (D1)'}
                subtitle={isHi ? 'स्थिर राशि क्रम' : 'Fixed Rashi Grid'}
                lang={kundliLang}
                lagnaRashi={result.lagna.rashi}
                houses={result.d1Houses}
                planets={result.planets}
                chartType="d1"
              />
              <div className="flex flex-col items-center md:col-span-2 xl:col-span-1">
                {d9Style === 'north' ? (
                  <NorthIndianChart
                    id="chart-d9"
                    title={isHi ? 'नवांश कुंडली (D9)' : 'Navamsa Chart (D9)'}
                    subtitle={isHi ? 'विवाह व धर्म चक्र' : 'Marriage & Dharma'}
                    lang={kundliLang}
                    lagnaRashi={result.lagna.d9Rashi}
                    houses={result.d9Houses}
                    planets={result.planets}
                    chartType="d9"
                    className="w-full"
                  />
                ) : (
                  <SouthIndianChart
                    id="chart-d9"
                    title={isHi ? 'नवांश कुंडली (D9)' : 'Navamsa Chart (D9)'}
                    subtitle={isHi ? 'विवाह व धर्म चक्र' : 'Marriage & Dharma'}
                    lang={kundliLang}
                    lagnaRashi={result.lagna.d9Rashi}
                    houses={result.d9Houses}
                    planets={result.planets}
                    chartType="d9"
                    className="w-full"
                  />
                )}
                <div className="mt-2 inline-flex rounded-full border border-[#C89535]/40 bg-[#FFFDF9] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setD9Style('north')}
                    className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${
                      d9Style === 'north' ? 'bg-[#241937] text-[#FCF7ED]' : 'text-[#433A4B]'
                    }`}
                  >
                    {isHi ? 'उत्तर शैली' : 'North'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setD9Style('south')}
                    className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${
                      d9Style === 'south' ? 'bg-[#241937] text-[#FCF7ED]' : 'text-[#433A4B]'
                    }`}
                  >
                    {isHi ? 'दक्षिण शैली' : 'South'}
                  </button>
                </div>
              </div>
            </div>

            {/* Planet Positions Table */}
            <div className="rounded-3xl border border-[#C89535]/40 bg-[#FFFDF9] overflow-hidden shadow-sm">
              <div className="px-6 py-4 bg-[#FCF7ED] border-b border-[#C89535]/25">
                <h3
                  className={`text-lg sm:text-xl font-bold text-[#241937] ${
                    isHi ? 'font-hindi' : 'font-editorial'
                  }`}
                >
                  {isHi ? 'ग्रह स्पष्ट स्थिति (Planet Positions)' : 'Planet Positions'}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left min-w-[660px]">
                  <thead>
                    <tr className="bg-[#241937] text-[#FCF7ED]">
                      <th className="px-4 py-3 font-semibold">{isHi ? 'ग्रह' : 'Planet'}</th>
                      <th className="px-4 py-3 font-semibold">{isHi ? 'राशि (D1)' : 'Rashi (D1)'}</th>
                      <th className="px-4 py-3 font-semibold">{isHi ? 'अंश' : 'Degree'}</th>
                      <th className="px-4 py-3 font-semibold">{isHi ? 'नक्षत्र (पाद)' : 'Nakshatra (Pada)'}</th>
                      <th className="px-4 py-3 font-semibold text-center">{isHi ? 'भाव' : 'House'}</th>
                      <th className="px-4 py-3 font-semibold">{isHi ? 'नवांश (D9)' : 'Navamsa (D9)'}</th>
                      <th className="px-4 py-3 font-semibold">{isHi ? 'स्थिति' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE4CE]">
                    <tr className="bg-[#F4EEF9]/65">
                      <td className="px-4 py-3 font-bold text-[#4B2E8A]">
                        {isHi ? 'लग्न (Asc)' : 'Lagna (Asc)'}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#241937]">
                        {isHi ? result.lagna.rashi.hi : result.lagna.rashi.en} ({result.lagna.rashi.number})
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#433A4B]">{result.lagna.degreeDms}</td>
                      <td className="px-4 py-3 text-[#241937]">
                        {isHi ? result.lagna.nakshatra.hi : result.lagna.nakshatra.en} ({result.lagna.pada})
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-[#4B2E8A]">1</td>
                      <td className="px-4 py-3 text-[#241937]">
                        {isHi ? result.lagna.d9Rashi.hi : result.lagna.d9Rashi.en}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#4B2E8A]">
                        {isHi ? 'उदय लग्न' : 'Rising'}
                      </td>
                    </tr>
                    {result.planets.map((p) => {
                      const meta = PLANET_META[p.key];
                      const isNode = p.key === 'Rahu' || p.key === 'Ketu';
                      return (
                        <tr key={p.key} className="hover:bg-[#FCF7ED]/80 transition-colors">
                          <td className="px-4 py-3 font-bold text-[#241937]">
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-full mr-2 align-middle"
                              style={{ backgroundColor: meta.color }}
                              aria-hidden="true"
                            />
                            {isHi ? meta.hi : meta.en}
                          </td>
                          <td className="px-4 py-3 text-[#241937]">
                            {isHi ? p.rashi.hi : p.rashi.en} ({p.rashi.number})
                          </td>
                          <td className="px-4 py-3 tabular-nums text-[#433A4B]">{p.degreeDms}</td>
                          <td className="px-4 py-3 text-[#241937]">
                            {isHi ? p.nakshatra.hi : p.nakshatra.en} ({p.pada})
                          </td>
                          <td className="px-4 py-3 text-center font-semibold text-[#4B2E8A]">
                            {p.d1House}
                          </td>
                          <td className="px-4 py-3 text-[#241937]">
                            {isHi ? p.d9Rashi.hi : p.d9Rashi.en}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-[#7B5613]">
                            {isNode
                              ? isHi
                                ? 'वक्री (छाया)'
                                : 'Retrograde (Node)'
                              : p.isRetrograde
                                ? isHi
                                  ? 'वक्री (R)'
                                  : 'Retrograde'
                                : isHi
                                  ? 'मार्गी'
                                  : 'Direct'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 12 Houses Table */}
            <div className="rounded-3xl border border-[#C89535]/40 bg-[#FFFDF9] overflow-hidden shadow-sm">
              <div className="px-6 py-4 bg-[#FCF7ED] border-b border-[#C89535]/25">
                <h3
                  className={`text-lg sm:text-xl font-bold text-[#241937] ${
                    isHi ? 'font-hindi' : 'font-editorial'
                  }`}
                >
                  {isHi ? 'द्वादश भाव विवरण (12 Houses)' : '12 Houses (Whole-Sign Vedic)'}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left min-w-[600px]">
                  <thead>
                    <tr className="bg-[#241937] text-[#FCF7ED]">
                      <th className="px-4 py-3 font-semibold text-center w-20">
                        {isHi ? 'भाव' : 'House'}
                      </th>
                      <th className="px-4 py-3 font-semibold">{isHi ? 'राशि' : 'Sign'}</th>
                      <th className="px-4 py-3 font-semibold">{isHi ? 'भावेश' : 'Lord'}</th>
                      <th className="px-4 py-3 font-semibold">{isHi ? 'स्थित ग्रह' : 'Planets'}</th>
                      <th className="px-4 py-3 font-semibold">{isHi ? 'मुख्य जीवन विषय' : 'Life Area'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE4CE]">
                    {result.d1Houses.map((h) => (
                      <tr key={h.houseNumber} className="hover:bg-[#FCF7ED]/80 transition-colors">
                        <td className="px-4 py-3 text-center font-bold text-[#4B2E8A]">
                          {h.houseNumber}
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#241937]">
                          {isHi ? h.rashi.hi : h.rashi.en} ({h.rashi.number})
                        </td>
                        <td className="px-4 py-3 text-[#7B5613] font-medium">
                          {isHi ? PLANET_META[h.lord].hi : PLANET_META[h.lord].en}
                        </td>
                        <td className="px-4 py-3 text-[#241937]">
                          {h.planets.length > 0
                            ? h.planets
                                .map((k) => (isHi ? PLANET_META[k].hi : PLANET_META[k].en))
                                .join(', ')
                            : '—'}
                        </td>
                        <td
                          className={`px-4 py-3 text-xs sm:text-sm text-[#433A4B] ${
                            isHi ? 'font-hindi' : ''
                          }`}
                        >
                          {isHi ? h.signification.hi : h.signification.en}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Vimshottari Mahadasha & Antardasha Accordion */}
            <div className="rounded-3xl border border-[#C89535]/40 bg-[#FFFDF9] overflow-hidden shadow-sm">
              <div className="px-6 py-4 bg-[#FCF7ED] border-b border-[#C89535]/25 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h3
                    className={`text-lg sm:text-xl font-bold text-[#241937] ${
                      isHi ? 'font-hindi' : 'font-editorial'
                    }`}
                  >
                    {isHi ? 'विंशोत्तरी महादशा एवं अंतर्दशा' : 'Vimshottari Mahadasha & Antardasha'}
                  </h3>
                  <p className={`text-xs text-[#6E6178] mt-0.5 ${isHi ? 'font-hindi' : ''}`}>
                    {isHi
                      ? 'किसी भी महादशा पर क्लिक करके उसकी सभी 9 अंतर्दशाएँ देखें।'
                      : 'Click any Mahadasha to expand all 9 Antardasha sub-periods.'}
                  </p>
                </div>
                {result.currentMahadasha && result.currentAntardasha && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#4B2E8A] text-[#FCF7ED] px-4 py-1.5 text-xs font-semibold">
                    <span>
                      {isHi ? 'वर्तमान:' : 'Running:'}{' '}
                      {isHi
                        ? `${PLANET_META[result.currentMahadasha.planet].hi} – ${PLANET_META[result.currentAntardasha.planet].hi}`
                        : `${PLANET_META[result.currentMahadasha.planet].en} – ${PLANET_META[result.currentAntardasha.planet].en}`}
                    </span>
                  </div>
                )}
              </div>

              <div className="divide-y divide-[#EFE4CE]">
                {result.mahadashas.map((md, idx) => {
                  const isOpen = expandedMahaIdx === idx;
                  const lordMeta = PLANET_META[md.planet];
                  return (
                    <div key={`${md.planet}-${idx}`}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setExpandedMahaIdx(isOpen ? null : idx)}
                        className={`w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                          md.isCurrent ? 'bg-[#F5ECDA]/75' : 'hover:bg-[#FCF7ED]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="font-bold text-[#241937]">
                            {isHi ? `${lordMeta.hi} महादशा` : `${lordMeta.en} Mahadasha`}
                          </span>
                          <span className="text-xs text-[#7B5613] font-semibold">
                            ({md.years} {isHi ? 'वर्ष' : 'yrs'})
                          </span>
                          {md.isCurrent && (
                            <span className="rounded-full bg-[#1B6B46] text-[#FCF7ED] px-2.5 py-0.5 text-[11px] font-semibold">
                              {isHi ? 'वर्तमान' : 'Active'}
                            </span>
                          )}
                          {md.isBirthDasha && (
                            <span className="rounded-full bg-[#F4EEF9] text-[#4B2E8A] border border-[#4B2E8A]/20 px-2.5 py-0.5 text-[11px] font-semibold">
                              {isHi ? 'जन्म दशा' : 'Birth Dasha'}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs sm:text-sm text-[#433A4B] tabular-nums">
                            {formatChartDate(md.startDate, kundliLang)} –{' '}
                            {formatChartDate(md.endDate, kundliLang)}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#7B5613] transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="bg-[#FCF7ED] px-5 sm:px-6 pb-4 pt-2 border-t border-[#EFE4CE]">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                            {md.antardashas.map((ad) => {
                              const adMeta = PLANET_META[ad.planet];
                              return (
                                <div
                                  key={`${md.planet}-${ad.planet}`}
                                  className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                                    ad.isCurrent
                                      ? 'border-[#4B2E8A] bg-[#F4EEF9] text-[#241937]'
                                      : 'border-[#E2D2B5] bg-[#FFFDF9] text-[#433A4B]'
                                  }`}
                                >
                                  <div className="font-bold text-[#241937] flex items-center justify-between gap-2">
                                    <span>
                                      {isHi
                                        ? `${lordMeta.hi} – ${adMeta.hi}`
                                        : `${lordMeta.en} – ${adMeta.en}`}
                                    </span>
                                    {ad.isCurrent && (
                                      <span className="text-[10px] font-bold text-[#4B2E8A]">
                                        {isHi ? '★ अभी' : '★ NOW'}
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-1 tabular-nums text-[#6E6178]">
                                    {formatChartDate(ad.startDate, kundliLang)} →{' '}
                                    {formatChartDate(ad.endDate, kundliLang)}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* 4. Dynamic Festival Offer Banner (controlled from Admin → Festivals → "Free Kundli" placement) */}
      <FestivalOfferBanner
        placement="freeKundli"
        withContainer
        sectionClassName="py-5 sm:py-6 bg-[#FCF7ED] border-t border-[#C89535]/20"
      />

      {/* 5. Soft Private Consultation CTA */}
      <section className="py-5 sm:py-7 lg:py-8 bg-[#FCF7ED]">
        <Container className="max-w-6xl">
          <div className="rounded-3xl border border-[#C89535]/40 bg-[#241937] p-6 sm:p-9 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
            <div className="space-y-1.5">
              <h3
                className={`text-xl sm:text-2xl font-bold text-[#FCF7ED] ${
                  isHi ? 'font-hindi' : 'font-editorial'
                }`}
              >
                {isHi
                  ? 'अपनी कुंडली का गहराई से निजी विश्लेषण चाहती हैं?'
                  : 'Want a personal, calm reading of your chart?'}
              </h3>
              <p className={`text-sm text-[#E0D5EC] ${isHi ? 'font-hindi' : ''}`}>
                {isHi
                  ? 'विवाह, प्रेम संबंध, करियर व दशा के सटीक मार्गदर्शन हेतु एस्ट्रो आराध्या से गोपनीय परामर्श बुक करें।'
                  : 'Speak privately woman-to-woman with ASTRO AARADHYA about love marriage, career timing, and dasha clarity.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <Link
                to={localizePath(ROUTES.booking, language)}
                className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-full bg-[#C89535] hover:bg-[#D7A443] text-[#241937] text-sm font-bold whitespace-nowrap transition-colors ${
                  isHi ? 'font-hindi' : ''
                }`}
              >
                <span>{isHi ? 'परामर्श बुक करें' : 'Book Consultation'}</span>
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-full bg-[#1B6B46] hover:bg-[#155739] text-[#FCF7ED] text-sm font-semibold whitespace-nowrap transition-colors ${
                  isHi ? 'font-hindi' : ''
                }`}
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
