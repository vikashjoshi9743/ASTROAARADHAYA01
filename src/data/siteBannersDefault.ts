import type { LocalizedText } from "@/src/types/i18n";

export type TopBannerPageKey =
  | "about"
  | "contact"
  | "booking"
  | "loveMatch"
  | "stories"
  | "services"
  | "freeKundli"
  | "panchang"
  | "guides"
  | "locations"
  | "sanatan";

export interface PageTopBannerRecord {
  pageKey: TopBannerPageKey;
  label: string;
  imageUrl: string;
  alt: LocalizedText;
  ariaLabel: LocalizedText;
  linkTarget: string; // route like "/booking", anchor like "#stories-section", or https:// URL
  linkAriaLabel: LocalizedText;
  is_active: boolean;
}

export interface HeroHeadlinePair {
  lead: string;
  accent: string;
}

export interface HomeHeroConfig {
  kicker: LocalizedText;
  headlines: {
    en: HeroHeadlinePair[];
    hi: HeroHeadlinePair[];
  };
  rotationMs: number;
  subtitleLead: LocalizedText;
  subtitleBody: LocalizedText;
  subtitleSignature: LocalizedText;
  primaryCtaLabel: LocalizedText;
  secondaryCtaLabel: LocalizedText;
  trustCaption: LocalizedText;
  desktopImageUrl: string;
  mobileImageUrl: string;
  imageAlt: LocalizedText;
}

export interface AnnouncementStripConfig {
  text: LocalizedText;
  ctaLabel: LocalizedText;
  noteEn: string;
  is_active: boolean;
}

export interface HomeSlideHighlightRecord {
  iconKey: string;
  label: LocalizedText;
}

export interface HomeCarouselSlideRecord {
  id: string;
  iconKey: string;
  tabLabel: LocalizedText;
  kicker: LocalizedText;
  headline: LocalizedText;
  subline: LocalizedText;
  highlights: HomeSlideHighlightRecord[];
  imageSrc: string;
  imageAlt: LocalizedText;
  exploreTo: string;
  exploreLabel: LocalizedText;
  waMessage: LocalizedText;
  sort_order: number;
  is_active: boolean;
}

export interface SiteBannersConfig {
  version: number;
  updated_at: string;
  announcementStrip: AnnouncementStripConfig;
  homeHero: HomeHeroConfig;
  carouselIntervalMs: number;
  pageBanners: PageTopBannerRecord[];
  homeSlides: HomeCarouselSlideRecord[];
}

export const DEFAULT_ANNOUNCEMENT_STRIP: AnnouncementStripConfig = {
  text: {
    en: "Free 10-Min First Clarity Intro · Women Only",
    hi: "आज का फ़्री 10-मिनट पहला परिचय कॉल (केवल महिलाएँ)",
  },
  ctaLabel: {
    en: "Claim Free Intro",
    hi: "अभी बुक करें",
  },
  noteEn:
    "· 100% Private Woman-to-Woman Guidance · Love, Marriage & Relationship Clarity · Worldwide Online",
  is_active: true,
};

export const DEFAULT_HOME_HERO: HomeHeroConfig = {
  kicker: {
    en: "Women-Only Sanctuary · Astro Aaradhya",
    hi: "केवल महिलाओं हेतु · एस्ट्रो आराध्या",
  },
  headlines: {
    en: [
      { lead: "Discover the", accent: "Universe Within." },
      { lead: "Your Heart", accent: "Deserves Clarity." },
      { lead: "Find Your Path to", accent: "Love & Happiness." },
      { lead: "When Life Feels Uncertain,", accent: "Find Your Direction." },
      { lead: "Understand Your Stars.", accent: "Understand Yourself." },
      { lead: "A Safe Space for", accent: "Your Heart & Soul." },
    ],
    hi: [
      { lead: "अपने भीतर छिपे", accent: "ब्रह्मांड को पहचानें।" },
      { lead: "आपके दिल को भी", accent: "सही दिशा व स्पष्टता मिले।" },
      { lead: "प्यार और खुशियों की ओर", accent: "अपना रास्ता खोजें।" },
      { lead: "जब जीवन में उलझन हो,", accent: "तब सही दिशा खोजें।" },
      { lead: "अपने सितारों को समझें,", accent: "खुद को पहचानें।" },
      { lead: "आपके दिल और आत्मा की", accent: "एक सुरक्षित जगह।" },
    ],
  },
  rotationMs: 3800,
  subtitleLead: {
    en: "Understand Love. Transform Your Life. Find Inner Peace.",
    hi: "प्यार को समझें। जीवन बदलें। मन की शांति पाएं।",
  },
  subtitleBody: {
    en: "A special and private Vedic astrology consultation service for women, offering personal, confidential and compassionate guidance to help you navigate love, marriage, relationships, career and life's important challenges.",
    hi: "महिलाओं के लिए एक विशेष और निजी वैदिक ज्योतिष परामर्श सेवा, जहाँ प्रेम, विवाह, रिश्तों, करियर और जीवन की महत्वपूर्ण चुनौतियों के लिए व्यक्तिगत, गोपनीय और संवेदनशील मार्गदर्शन मिलता है।",
  },
  subtitleSignature: {
    en: "Personally guided by Astro Aaradhya.",
    hi: "आपकी अपनी ज्योतिष मार्गदर्शक – Astro Aaradhya।",
  },
  primaryCtaLabel: {
    en: "Book a Reading",
    hi: "परामर्श बुक करें",
  },
  secondaryCtaLabel: {
    en: "View Readings",
    hi: "सेवाएँ देखें",
  },
  trustCaption: {
    en: "Private women-only Vedic guidance",
    hi: "केवल महिलाओं हेतु गोपनीय वैदिक मार्गदर्शन",
  },
  desktopImageUrl: "/images/hero-astro-aaradhya-desktop.webp",
  mobileImageUrl: "/images/hero-astro-aaradhya-mobile.webp",
  imageAlt: {
    en: "Astrologer Astro Aaradhya portrait with golden zodiac wheel, crescent moon and olive leaves",
    hi: "ज्योतिषाचार्य एस्ट्रो आराध्या — वैदिक राशि चक्र एवं अर्धचंद्र चित्र",
  },
};

export const DEFAULT_PAGE_BANNERS: PageTopBannerRecord[] = [
  {
    pageKey: "about",
    label: "About Page",
    imageUrl: "/images/banner-about-aaradhya.webp",
    alt: {
      en: "Astro Aaradhya — Vedic Astrology and Relationship Guidance cosmic banner",
      hi: "एस्ट्रो आराध्या — वैदिक ज्योतिष एवं संबंध मार्गदर्शन",
    },
    ariaLabel: {
      en: "Astro Aaradhya — Vedic Astrology & Relationship Guidance Banner",
      hi: "एस्ट्रो आराध्या — वैदिक ज्योतिष एवं संबंध मार्गदर्शन बैनर",
    },
    linkTarget: "/booking",
    linkAriaLabel: {
      en: "Begin Your Journey — Open Booking Page",
      hi: "अपना परामर्श शुरू करें — बुकिंग पृष्ठ खोलें",
    },
    is_active: true,
  },
  {
    pageKey: "contact",
    label: "Contact Page",
    imageUrl: "/images/banner-contact-aaradhya.webp",
    alt: {
      en: "Astro Aaradhya — Vedic Guidance in English & Hindi",
      hi: "एस्ट्रो आराध्या — अंग्रेज़ी और हिन्दी में वैदिक ज्योतिष एवं संबंध मार्गदर्शन",
    },
    ariaLabel: {
      en: "Astro Aaradhya — Vedic Guidance Banner",
      hi: "एस्ट्रो आराध्या — वैदिक मार्गदर्शन बैनर",
    },
    linkTarget: "/booking",
    linkAriaLabel: {
      en: "Begin Your Journey — Open Booking Page",
      hi: "अपना परामर्श शुरू करें — बुकिंग पृष्ठ खोलें",
    },
    is_active: true,
  },
  {
    pageKey: "booking",
    label: "Booking Page",
    imageUrl: "/images/banner-booking-aaradhya.webp",
    alt: {
      en: "Astro Aaradhya — Start Each Day With Your Sky",
      hi: "एस्ट्रो आराध्या — अपने दिन की शुरुआत अपने सितारों के मार्गदर्शन के साथ करें",
    },
    ariaLabel: {
      en: "Astro Aaradhya — Start Each Day With Your Sky Banner",
      hi: "एस्ट्रो आराध्या — दैनिक ज्योतिष मार्गदर्शन बैनर",
    },
    linkTarget: "/panchang",
    linkAriaLabel: {
      en: "See Today's Guidance — Open Daily Panchang",
      hi: "आज का मार्गदर्शन व पंचांग देखें",
    },
    is_active: true,
  },
  {
    pageKey: "loveMatch",
    label: "Love Match Page",
    imageUrl: "/images/banner-lovematch-aaradhya.webp",
    alt: {
      en: "Astro Aaradhya — Love Match: Find Your Perfect Partner with Astrology",
      hi: "एस्ट्रो आराध्या — लव मैच और वैदिक प्रेम सामंजस्य",
    },
    ariaLabel: {
      en: "Astro Aaradhya — Love Match Banner",
      hi: "एस्ट्रो आराध्या — प्रेम मिलान बैनर",
    },
    linkTarget: "#compatibility-preview",
    linkAriaLabel: {
      en: "Get Your Love Compatibility — Jump to Compatibility Tool",
      hi: "प्रेम सामंजस्य व गुण मिलान जाँचें",
    },
    is_active: true,
  },
  {
    pageKey: "freeKundli",
    label: "Free Kundli Page",
    imageUrl: "/images/banner-free-kundli-aaradhya.webp",
    alt: {
      en: "Astro Aaradhya — Free Kundli: Accurate Vedic Birth Chart & PDF",
      hi: "एस्ट्रो आराध्या — निःशुल्क जन्म कुंडली एवं PDF डाउनलोड",
    },
    ariaLabel: {
      en: "Astro Aaradhya — Free Janam Kundli Banner",
      hi: "एस्ट्रो आराध्या — निःशुल्क जन्म कुंडली बैनर",
    },
    linkTarget: "#kundli-form",
    linkAriaLabel: {
      en: "Create Free Kundli — Jump to Birth Details Form",
      hi: "निःशुल्क कुंडली बनाएँ — जन्म विवरण फ़ॉर्म पर जाएँ",
    },
    is_active: true,
  },
  {
    pageKey: "stories",
    label: "Stories Page",
    imageUrl: "/images/banner-stories-aaradhya.webp",
    alt: {
      en: "Astro Aaradhya — Real Stories, Meaningful Journeys",
      hi: "एस्ट्रो आराध्या — वास्तविक अनुभव, प्रेरणा और जीवन की सार्थक यात्राएँ",
    },
    ariaLabel: {
      en: "Astro Aaradhya — Real Stories, Meaningful Journeys Banner",
      hi: "एस्ट्रो आराध्या — वास्तविक अनुभव और सार्थक यात्राएँ बैनर",
    },
    linkTarget: "#stories-section",
    linkAriaLabel: {
      en: "Explore Stories — Jump to Guidance Experiences",
      hi: "अनुभव व मार्गदर्शन कहानियाँ देखें",
    },
    is_active: true,
  },
  {
    pageKey: "services",
    label: "Services Page (Optional)",
    imageUrl: "",
    alt: {
      en: "Astro Aaradhya — Complete Astrology Services Banner",
      hi: "एस्ट्रो आराध्या — संपूर्ण ज्योतिष सेवाएँ बैनर",
    },
    ariaLabel: {
      en: "Astro Aaradhya — Astrology Services Banner",
      hi: "एस्ट्रो आराध्या — ज्योतिष सेवाएँ बैनर",
    },
    linkTarget: "/booking",
    linkAriaLabel: {
      en: "Book a Private Reading",
      hi: "निजी परामर्श बुक करें",
    },
    is_active: false,
  },
  {
    pageKey: "panchang",
    label: "Panchang Page (Optional)",
    imageUrl: "",
    alt: {
      en: "Astro Aaradhya — Daily Panchang & Muhurta Banner",
      hi: "एस्ट्रो आराध्या — दैनिक पंचांग व मुहूर्त बैनर",
    },
    ariaLabel: {
      en: "Astro Aaradhya — Daily Panchang Banner",
      hi: "एस्ट्रो आराध्या — दैनिक पंचांग बैनर",
    },
    linkTarget: "/booking",
    linkAriaLabel: {
      en: "Book Muhurta Guidance",
      hi: "शुभ मुहूर्त परामर्श लें",
    },
    is_active: false,
  },
  {
    pageKey: "guides",
    label: "Guides Page (Optional)",
    imageUrl: "",
    alt: {
      en: "Astro Aaradhya — Vedic Guides Banner",
      hi: "एस्ट्रो आराध्या — वैदिक मार्गदर्शिका बैनर",
    },
    ariaLabel: {
      en: "Astro Aaradhya — Vedic Guides Banner",
      hi: "एस्ट्रो आराध्या — वैदिक मार्गदर्शिका बैनर",
    },
    linkTarget: "/services",
    linkAriaLabel: {
      en: "Explore Astrology Services",
      hi: "ज्योतिष सेवाएँ देखें",
    },
    is_active: false,
  },
  {
    pageKey: "locations",
    label: "Locations Page (Optional)",
    imageUrl: "",
    alt: {
      en: "Astro Aaradhya — Worldwide Online Consultations Banner",
      hi: "एस्ट्रो आराध्या — विश्वव्यापी ऑनलाइन परामर्श बैनर",
    },
    ariaLabel: {
      en: "Astro Aaradhya — Locations Banner",
      hi: "एस्ट्रो आराध्या — देश व शहर बैनर",
    },
    linkTarget: "/booking",
    linkAriaLabel: {
      en: "Book Online Reading",
      hi: "ऑनलाइन परामर्श बुक करें",
    },
    is_active: false,
  },
  {
    pageKey: "sanatan",
    label: "Sanatan Page (Optional)",
    imageUrl: "",
    alt: {
      en: "Astro Aaradhya — Sanatan Wisdom Banner",
      hi: "एस्ट्रो आराध्या — सनातन ज्ञान बैनर",
    },
    ariaLabel: {
      en: "Astro Aaradhya — Sanatan Wisdom Banner",
      hi: "एस्ट्रो आराध्या — सनातन ज्ञान बैनर",
    },
    linkTarget: "/booking",
    linkAriaLabel: {
      en: "Book Private Guidance",
      hi: "निजी मार्गदर्शन बुक करें",
    },
    is_active: false,
  },
];

const RAW_DEFAULT_SLIDES = [
  {
    id: 'love',
    iconKey: "Heart",
    tabLabel: { en: 'Love', hi: 'प्रेम' },
    kicker: {
      en: 'Love & Heart Guidance',
      hi: 'प्रेम और दिल का मार्गदर्शन',
    },
    headline: {
      en: 'When Your Heart Carries Questions No One Hears, Come Rest Here.',
      hi: 'जब दिल में वो बातें हों जो किसी से कह न सकें — यहाँ सुकून से बात करें।',
    },
    subline: {
      en: 'Honest, gentle Vedic insight for love, closeness, and emotional peace — spoken woman-to-woman without judgment.',
      hi: 'प्रेम, अपनापन और भावनात्मक शांति के लिए शांत, सच्ची और पूरी तरह गोपनीय वैदिक सलाह।',
    },
    highlights: [
      { iconKey: "Orbit", label: { en: 'Venus & 5th House', hi: 'शुक्र व पंचम भाव' } },
      { iconKey: "Lock", label: { en: '100% Private Space', hi: '100% गोपनीय संवाद' } },
      { iconKey: "Sun", label: { en: 'Warm, Fear-Free Advice', hi: 'भय-मुक्त व सरल सलाह' } },
    ],
    imageSrc: '/src/assets/images/banner_love_soulful_1798446061941.jpg',
    imageAlt: {
      en: 'Indian woman holding jasmine near a golden-hour balcony window with warm hope in her eyes',
      hi: 'सुनहरी धूप में खिड़की के पास चमेली के फूल थामे आशा भरी भारतीय महिला',
    },
    exploreTo: `/services?category=love-relationship`,
    exploreLabel: { en: 'Explore Love Guidance', hi: 'प्रेम सेवाएँ देखें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I would like gentle private guidance about my love life.',
      hi: 'नमस्ते आराध्या जी, मुझे अपने प्रेम जीवन के बारे में गोपनीय मार्गदर्शन चाहिए।',
    },
  },
  {
    id: 'love-problems',
    iconKey: "MoonStar",
    tabLabel: { en: 'Love Problems', hi: 'प्रेम समस्याएँ' },
    kicker: {
      en: 'Love Problems · Relationship Clarity',
      hi: 'प्रेम समस्याएँ · रिश्ते में स्पष्टता',
    },
    headline: {
      en: 'Love Shouldn’t Leave You Waiting by the Window in Silent Tears.',
      hi: 'जिस रिश्ते से खुशी मिलनी चाहिए, अगर वही दर्द दे रहा हो — हम साथ हैं।',
    },
    subline: {
      en: 'Fights, mood shifts, family pressure, or sudden coldness — understand what is truly happening and what step brings peace.',
      hi: 'रोज़ की अनबन, बदलता व्यवहार या अचानक दूरी — शांत मन से सही कारण और आगे का रास्ता जानें।',
    },
    highlights: [
      { iconKey: "Eye", label: { en: 'Root Cause Insight', hi: 'असली कारण की समझ' } },
      { iconKey: "Clock", label: { en: 'Clear Turning Window', hi: 'बदलाव का सही समय' } },
      { iconKey: "ShieldCheck", label: { en: 'Zero Judgment Ever', hi: 'बिना जज किए सुना जाएगा' } },
    ],
    imageSrc: '/src/assets/images/banner_love_problems_1798446062240.jpg',
    imageAlt: {
      en: 'Thoughtful Indian woman by a rain-streaked window at dusk holding a teacup in candlelight',
      hi: 'बारिश भरी शाम में खिड़की के पास दीपक की रोशनी में बैठी भावुक महिला',
    },
    exploreTo: `/booking?topic=love-problems`,
    exploreLabel: { en: 'Book Love Reading', hi: 'प्रेम परामर्श बुक करें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I am facing recurring love problems and need calm private guidance.',
      hi: 'नमस्ते आराध्या जी, मेरे प्रेम रिश्ते में लगातार परेशानियाँ चल रही हैं, मुझे गोपनीय सलाह चाहिए।',
    },
  },
  {
    id: 'breakup-separation',
    iconKey: "HeartCrack",
    tabLabel: { en: 'Breakup & Separation', hi: 'ब्रेकअप व बिछड़ना' },
    kicker: {
      en: 'Breakup & Separation Healing',
      hi: 'ब्रेकअप और बिछड़ने का दर्द',
    },
    headline: {
      en: 'It Hurts Deeply When Someone You Loved Becomes a Silent Memory.',
      hi: 'जिसे दिल से चाहा हो, उससे दूर जाना सबसे मुश्किल होता है — खुद को संभालिए।',
    },
    subline: {
      en: 'Whether you are hoping for reconciliation or seeking closure to breathe again, we look honestly at timing and healing.',
      hi: 'चाहे फिर से जुड़ने की उम्मीद हो या आगे बढ़ने की हिम्मत — आपको सच्ची, कोमल और स्पष्ट दिशा मिलेगी।',
    },
    highlights: [
      { iconKey: "Flower2", label: { en: 'Emotional Healing First', hi: 'मन को हल्का करने पर ज़ोर' } },
      { iconKey: "CalendarHeart", label: { en: 'Reunion vs Closure', hi: 'पुनर्मिलन या नई शुरुआत' } },
      { iconKey: "Lock", label: { en: 'Completely Confidential', hi: 'पूर्णतः गुप्त संवाद' } },
    ],
    imageSrc: '/src/assets/images/banner_breakup_fresh_1798446302636.jpg',
    imageAlt: {
      en: 'Emotional moment of quiet breakup healing and inner strength for a young woman',
      hi: 'ब्रेकअप के बाद शांत संवेदना और आत्मबल को दर्शाती तस्वीर',
    },
    exploreTo: `/booking?topic=breakup-separation`,
    exploreLabel: { en: 'Get Breakup Clarity', hi: 'ब्रेकअप मार्गदर्शन लें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I am going through a breakup/separation and need honest, gentle guidance.',
      hi: 'नमस्ते आराध्या जी, मैं ब्रेकअप के कठिन दौर से गुज़र रही हूँ और मुझे सच्चा व शांत मार्गदर्शन चाहिए।',
    },
  },
  {
    id: 'ex-partner-reading',
    iconKey: "RefreshCw",
    tabLabel: { en: 'Ex-Partner Reading', hi: 'एक्स-पार्टनर रीडिंग' },
    kicker: {
      en: 'Ex-Partner & Reconciliation Reading',
      hi: 'पुराना प्यार · पुनर्मिलन संकेत',
    },
    headline: {
      en: 'Still Holding Old Memories, Wondering If Your Story Truly Ended?',
      hi: 'पुरानी यादों के बीच आज भी यही सवाल है — क्या वो लौटकर आएंगे?',
    },
    subline: {
      en: 'No false promises to keep you stuck — only truthful timing on reunion chances, intentions, and protecting your heart.',
      hi: 'झूठी उम्मीदें नहीं, बल्कि आपकी कुंडली व प्रश्न अनुसार ईमानदार समय और दिल की हिफ़ाज़त का रास्ता।',
    },
    highlights: [
      { iconKey: "RefreshCw", label: { en: 'Reunion Possibility', hi: 'लौटने के योग की जाँच' } },
      { iconKey: "ShieldCheck", label: { en: 'Honest, No False Hope', hi: 'ईमानदार व स्पष्ट जवाब' } },
      { iconKey: "Sprout", label: { en: 'Peaceful Next Step', hi: 'सही अगला कदम जानें' } },
    ],
    imageSrc: '/src/assets/images/banner_ex_partner_1798446062502.jpg',
    imageAlt: {
      en: 'Indian woman gently holding an old letter and keepsake bracelet beside a glowing brass diya',
      hi: 'दीपक की रोशनी में पुराना ख़त और यादें थामे शांत भारतीय महिला',
    },
    exploreTo: `/booking?topic=ex-partner-reading`,
    exploreLabel: { en: 'Book Ex-Partner Reading', hi: 'एक्स-पार्टनर रीडिंग लें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I would like an honest ex-partner / reconciliation reading.',
      hi: 'नमस्ते आराध्या जी, मुझे अपने एक्स-पार्टनर और पुनर्मिलन की संभावना पर ईमानदार रीडिंग चाहिए।',
    },
  },
  {
    id: 'one-sided-love',
    iconKey: "Feather",
    tabLabel: { en: 'One-Sided Love', hi: 'एकतरफ़ा प्यार' },
    kicker: {
      en: 'One-Sided Love · Quiet Longing',
      hi: 'एकतरफ़ा प्यार · अनकही भावनाएँ',
    },
    headline: {
      en: 'Loving Quietly From Afar Takes Courage — Know If Your Wait Has Grace.',
      hi: 'चुपचाप किसी को चाहना आसान नहीं — जानिए क्या आपका इंतज़ार सही दिशा में है।',
    },
    subline: {
      en: 'Understand mutual emotional potential gently, protect your self-worth, and discover whether love is meant to bloom ahead.',
      hi: 'सामने वाले की भावनाओं की संभावना, आपका आत्म-सम्मान और आगे मिलने वाले सच्चे प्रेम की स्पष्टता।',
    },
    highlights: [
      { iconKey: "Feather", label: { en: 'Gentle Mutual Check', hi: 'भावनाओं की गहरी समझ' } },
      { iconKey: "Star", label: { en: 'Self-Worth Protected', hi: 'आत्म-सम्मान की रक्षा' } },
      { iconKey: "Sun", label: { en: 'Future Love Window', hi: 'सच्चे प्रेम का समय' } },
    ],
    imageSrc: '/src/assets/images/banner_one_sided_love_1798446062269.jpg',
    imageAlt: {
      en: 'Indian woman standing on a quiet blue-hour terrace holding her phone gently near her heart',
      hi: 'शाम की हवा में छत पर चुपचाप शहर की रोशनी देखती भावुक भारतीय महिला',
    },
    exploreTo: `/booking?topic=one-sided-love`,
    exploreLabel: { en: 'Read Your Heart Path', hi: 'मन की स्पष्टता लें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I am in a one-sided love situation and want gentle, truthful clarity.',
      hi: 'नमस्ते आराध्या जी, मैं एकतरफ़ा प्यार की उलझन में हूँ और शांत, सच्ची सलाह लेना चाहती हूँ।',
    },
  },
  {
    id: 'cheating-trust-issues',
    iconKey: "ShieldAlert",
    tabLabel: { en: 'Cheating & Trust Issues', hi: 'धोखा व भरोसा' },
    kicker: {
      en: 'Trust Issues & Emotional Safety',
      hi: 'भरोसे की कमी और दिल की बेचैनी',
    },
    headline: {
      en: 'When Doubt Keeps You Awake at Night, You Deserve Truth With Dignity.',
      hi: 'जब शक और बेचैनी रातों की नींद छीन ले — सच्चाई और सम्मान आपका हक़ है।',
    },
    subline: {
      en: 'Mixed signals, hidden messages, or broken promises — we look calmly at loyalty cycles and guide your safest decision.',
      hi: 'बदलते इशारे, छुपाव या टूटा भरोसा — शांत व निजी विश्लेषण से तय करें कि आपके लिए क्या सुरक्षित है।',
    },
    highlights: [
      { iconKey: "ShieldAlert", label: { en: 'Loyalty Pattern Check', hi: 'वफ़ादारी व विश्वास संकेत' } },
      { iconKey: "Lock", label: { en: 'Strictly Woman-Only', hi: 'पूरी तरह सुरक्षित व गुप्त' } },
      { iconKey: "HeartHandshake", label: { en: 'Rebuild or Step Away', hi: 'सही फ़ैसले की हिम्मत' } },
    ],
    imageSrc: '/src/assets/images/banner_trust_issues_fresh_1798446302912.jpg',
    imageAlt: {
      en: 'Emotional scene reflecting trust concerns and quiet seeking for truth',
      hi: 'रिश्ते में विश्वास की चिंता और सच की तलाश को दर्शाती भावनात्मक तस्वीर',
    },
    exploreTo: `/booking?topic=cheating-trust-issues`,
    exploreLabel: { en: 'Speak Privately Now', hi: 'गोपनीय परामर्श लें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I am dealing with trust issues / doubts in my relationship and need confidential guidance.',
      hi: 'नमस्ते आराध्या जी, मुझे रिश्ते में भरोसे और शक की समस्या पर पूरी तरह गोपनीय सलाह चाहिए।',
    },
  },
  {
    id: 'relationship-compatibility',
    iconKey: "HeartHandshake",
    tabLabel: { en: 'Compatibility', hi: 'रिश्ते की अनुकूलता' },
    kicker: {
      en: 'Relationship Compatibility Check',
      hi: 'प्रेम व मानसिक अनुकूलता मिलान',
    },
    headline: {
      en: 'Deep Love Feels Effortless When Two Souls Truly Speak the Same Language.',
      hi: 'रिश्ता तभी निभता है जब दो दिल एक-दूसरे की खामोशी भी समझ लें।',
    },
    subline: {
      en: 'Beyond surface attraction — compare emotional needs, communication, care, and long-term harmony before giving your whole heart.',
      hi: 'सिर्फ़ आकर्षण नहीं — भावनात्मक समझ, संवाद, भरोसा और लंबे साथ की असली अनुकूलता जानिए।',
    },
    highlights: [
      { iconKey: "HeartHandshake", label: { en: 'Emotional Wavelength', hi: 'दिल और मन का तालमेल' } },
      { iconKey: "Orbit", label: { en: 'Moon & Venus Match', hi: 'चंद्र व शुक्र मिलान' } },
      { iconKey: "Star", label: { en: 'Long-Term Harmony', hi: 'लंबे साथ की गहराई' } },
    ],
    imageSrc: '/src/assets/images/banner_relationship_compat_1798446063131.jpg',
    imageAlt: {
      en: 'Indian couple smiling warmly with foreheads nearly touching on a golden-hour veranda',
      hi: 'सुनहरी शाम में हाथों में हाथ डाले मुस्कुराता समझदार भारतीय जोड़ा',
    },
    exploreTo: `/booking?topic=relationship-compatibility`,
    exploreLabel: { en: 'Check Compatibility', hi: 'अनुकूलता जाँच बुक करें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I would like a detailed emotional compatibility reading for us.',
      hi: 'नमस्ते आराध्या जी, मैं हमारे रिश्ते की गहरी भावनात्मक अनुकूलता की जाँच करवाना चाहती हूँ।',
    },
  },
  {
    id: 'long-distance-relationship',
    iconKey: "Globe",
    tabLabel: { en: 'Long Distance', hi: 'लॉन्ग डिस्टेंस' },
    kicker: {
      en: 'Long Distance Relationship Guidance',
      hi: 'लॉन्ग डिस्टेंस · दूरी और अपनापन',
    },
    headline: {
      en: 'Miles Between Two Cities Can Ache — Keep Your Hearts Close and Certain.',
      hi: 'शहरों और देशों की दूरी खलती है — पर सच्चा रिश्ता सही दिशा में जुड़ता है।',
    },
    subline: {
      en: 'Time zones, slow replies, and waiting for reunion — find clarity on emotional endurance and when distance closes.',
      hi: 'अलग टाइम-ज़ोन, अधूरी बातें और मिलने का इंतज़ार — जानिए दूरी कब खत्म होगी और रिश्ता कैसे मज़बूत रहे।',
    },
    highlights: [
      { iconKey: "Globe", label: { en: 'Global Time-Zone Sync', hi: 'देश-विदेश टाइम-ज़ोन अनुकूल' } },
      { iconKey: "CalendarHeart", label: { en: 'Reunion Timing', hi: 'मिलने का शुभ समय' } },
      { iconKey: "ShieldCheck", label: { en: 'Steady Trust Care', hi: 'भरोसा बनाए रखने की राह' } },
    ],
    imageSrc: '/src/assets/images/banner_long_distance_fresh_1798446304431.jpg',
    imageAlt: {
      en: 'Long-distance couple feeling connected across cities at twilight',
      hi: 'दूरी के बावजूद जुड़े दिलों को दर्शाती भावनात्मक लॉन्ग डिस्टेंस तस्वीर',
    },
    exploreTo: `/booking?topic=long-distance-relationship`,
    exploreLabel: { en: 'Explore Long Distance Help', hi: 'दूरी परामर्श बुक करें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I am in a long-distance relationship and would like guidance on our future.',
      hi: 'नमस्ते आराध्या जी, मेरा रिश्ता लॉन्ग डिस्टेंस है और मुझे इसके भविष्य पर मार्गदर्शन चाहिए।',
    },
  },
  {
    id: 'marriage-delay',
    iconKey: "Clock",
    tabLabel: { en: 'Marriage Delay', hi: 'विवाह में देरी' },
    kicker: {
      en: 'Marriage Delay · Calm Timing',
      hi: 'विवाह में देरी · आशा और योग',
    },
    headline: {
      en: 'Delay Doesn’t Mean Denial — Your Right Chapter Will Bloom Right on Time.',
      hi: 'शादी में देरी का मतलब इनकार नहीं — आपका सही रिश्ता सही समय पर खिलेगा।',
    },
    subline: {
      en: 'Tired of endless questions and near-misses? Discover your true marriage window gently without scary Dosha fear.',
      hi: 'परिवार की चिंता और रिश्ते टूटते देख थक गईं? बिना किसी डरावने दोष के अपना सही विवाह योग जानें।',
    },
    highlights: [
      { iconKey: "Clock", label: { en: 'Real Marriage Window', hi: 'विवाह का सटीक समय' } },
      { iconKey: "Sun", label: { en: 'No Scary Dosha Fear', hi: 'डर नहीं, सच्चा भरोसा' } },
      { iconKey: "Flower2", label: { en: 'Simple Sattvik Steps', hi: 'सरल व सात्विक उपाय' } },
    ],
    imageSrc: '/src/assets/images/banner_marriage_delay_fresh_1798446304491.jpg',
    imageAlt: {
      en: 'Hopeful woman waiting patiently for her auspicious marriage chapter',
      hi: 'विवाह के शुभ समय की आशा और शांति दर्शाती भावनात्मक तस्वीर',
    },
    exploreTo: `/booking?topic=marriage-delay`,
    exploreLabel: { en: 'Check Marriage Timing', hi: 'विवाह योग जानें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, my marriage is getting delayed and I would like calm timing guidance.',
      hi: 'नमस्ते आराध्या जी, मेरे विवाह में देरी हो रही है—मुझे शांत और स्पष्ट समय मार्गदर्शन चाहिए।',
    },
  },
  {
    id: 'love-marriage',
    iconKey: "CalendarHeart",
    tabLabel: { en: 'Love Marriage', hi: 'प्रेम विवाह' },
    kicker: {
      en: 'Love Marriage & Family Consent',
      hi: 'प्रेम विवाह और परिवार की सहमति',
    },
    headline: {
      en: 'When Your Heart Has Chosen Someone, Hope for Both Love and Blessings.',
      hi: 'जब दिल ने अपना साथी चुन लिया हो — तो प्यार और परिवार का आशीर्वाद दोनों मिलें।',
    },
    subline: {
      en: 'Inter-caste talks, hesitant parents, or timing anxiety — explore harmony windows and respectful ways forward.',
      hi: 'अंतरजातीय विवाह, माता-पिता की सहमति या समय की चिंता — शांत व सकारात्मक राह जानिए।',
    },
    highlights: [
      { iconKey: "CalendarHeart", label: { en: 'Love Marriage Yogas', hi: 'प्रेम विवाह योग जाँच' } },
      { iconKey: "Users", label: { en: 'Family Approval Window', hi: 'परिवार सहमति का समय' } },
      { iconKey: "Heart", label: { en: 'Gentle Conversation Plan', hi: 'सम्मानजनक संवाद सुझाव' } },
    ],
    imageSrc: '/src/assets/images/banner_love_marriage_fresh_1798446304509.jpg',
    imageAlt: {
      en: 'Warm emotional Indian couple representing love marriage and blessings',
      hi: 'प्रेम विवाह और आपसी आशीर्वाद को दर्शाती भावनात्मक तस्वीर',
    },
    exploreTo: `/booking?topic=love-marriage`,
    exploreLabel: { en: 'Plan Love Marriage Reading', hi: 'प्रेम विवाह सलाह लें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I need private guidance on love marriage and family approval.',
      hi: 'नमस्ते आराध्या जी, मुझे प्रेम विवाह और परिवार की सहमति के बारे में परामर्श चाहिए।',
    },
  },
  {
    id: 'arranged-marriage',
    iconKey: "Gem",
    tabLabel: { en: 'Arranged Marriage', hi: 'अरेंज्ड मैरिज' },
    kicker: {
      en: 'Arranged Marriage & Kundli Milan',
      hi: 'अरेंज्ड मैरिज और कुंडली मिलान',
    },
    headline: {
      en: 'Choosing a Life Partner Shouldn’t Feel Like a Blind Leap of Faith.',
      hi: 'जीवनसाथी चुनना सबसे बड़ा फ़ैसला है — हर रिश्ता शांत समझ से परखिए।',
    },
    subline: {
      en: 'Go deeper than Guna scores — evaluate temperament, emotional warmth, family comfort, and true lifelong compatibility.',
      hi: 'सिर्फ़ गुण अंक नहीं — स्वभाव, संवेदनशीलता, परिवार के तालमेल और आजीवन सुख की गहरी जाँच।',
    },
    highlights: [
      { iconKey: "Gem", label: { en: 'Beyond Just Gunas', hi: 'गुणों से गहरी परख' } },
      { iconKey: "Users", label: { en: 'Family Value Harmony', hi: 'परिवारिक तालमेल जाँच' } },
      { iconKey: "ShieldCheck", label: { en: 'Clear Yes / Caution', hi: 'स्पष्ट व ईमानदार सलाह' } },
    ],
    imageSrc: '/src/assets/images/banner_arranged_marriage_fresh_1798446306501.jpg',
    imageAlt: {
      en: 'Traditional Indian bridal hands symbolizing auspicious arranged marriage blessings',
      hi: 'शुभ अरेंज्ड मैरिज और मंगल कुंडली मिलान को दर्शाती तस्वीर',
    },
    exploreTo: `/booking?topic=arranged-marriage`,
    exploreLabel: { en: 'Book Kundli Milan', hi: 'कुंडली मिलान बुक करें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I would like deep Kundli matching and arranged marriage guidance.',
      hi: 'नमस्ते आराध्या जी, मुझे अरेंज्ड मैरिज और गहरे कुंडली मिलान के लिए परामर्श लेना है।',
    },
  },
  {
    id: 'future-life-partner',
    iconKey: "Sparkles",
    tabLabel: { en: 'Future Partner', hi: 'भावी जीवनसाथी' },
    kicker: {
      en: 'Future Life Partner Reading',
      hi: 'भावी जीवनसाथी · प्रकृति और समय',
    },
    headline: {
      en: 'Someone Gentle Is Meant to Walk Beside You — Meet the Clues With Hope.',
      hi: 'कोई अपना आपके साथ चलने के लिए बना है — उसके स्वभाव व समय की झलक जानिए।',
    },
    subline: {
      en: 'Understand the nature, emotional style, meeting direction, and supportive timing of the partner written in your chart.',
      hi: 'कुंडली से जानें आपके भावी जीवनसाथी का स्वभाव, सोच, मिलन की दिशा और सही समय।',
    },
    highlights: [
      { iconKey: "Sparkles", label: { en: 'Nature & Temperament', hi: 'स्वभाव व संवेदनशीलता' } },
      { iconKey: "Compass", label: { en: 'Meeting Direction', hi: 'मिलन की दिशा व माध्यम' } },
      { iconKey: "CalendarHeart", label: { en: 'Arrival Timeframe', hi: 'मुलाक़ात का शुभ समय' } },
    ],
    imageSrc: '/src/assets/images/banner_future_partner_1798446060815.jpg',
    imageAlt: {
      en: 'Graceful Indian woman in cream silk smiling softly toward sunrise in a peaceful courtyard',
      hi: 'शांत सुबह की रोशनी में भावी जीवन की ओर मुस्कुराकर देखती भारतीय महिला',
    },
    exploreTo: `/booking?topic=future-life-partner`,
    exploreLabel: { en: 'Future Partner Reading', hi: 'भावी जीवनसाथी जानें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I would love a reading about my future life partner and meeting timing.',
      hi: 'नमस्ते आराध्या जी, मुझे अपने भावी जीवनसाथी के स्वभाव और मिलने के समय के बारे में जानना है।',
    },
  },
  {
    id: 'husband-wife-problems',
    iconKey: "Scale",
    tabLabel: { en: 'Husband-Wife', hi: 'पति-पत्नी समस्याएँ' },
    kicker: {
      en: 'Husband-Wife Peace & Harmony',
      hi: 'पति-पत्नी रिश्ते और आपसी समझ',
    },
    headline: {
      en: 'When Silence Grows Inside Your Own Home, You Deserve a Safe Voice.',
      hi: 'जब अपने ही घर में खामोशी बढ़ने लगे — दिल की बात सुरक्षित कहिए।',
    },
    subline: {
      en: 'Recurring arguments, cold distance, or feeling unheard — gentle woman-to-woman guidance to restore warmth and respect.',
      hi: 'बार-बार की अनबन, बातचीत बंद होना या अकेलापन — आपसी सम्मान और अपनापन लौटाने का शांत मार्गदर्शन।',
    },
    highlights: [
      { iconKey: "Scale", label: { en: 'Conflict Root Insight', hi: 'अनबन के कारणों की समझ' } },
      { iconKey: "Lock", label: { en: 'Safe Woman-Only Call', hi: '100% सुरक्षित महिला संवाद' } },
      { iconKey: "HeartHandshake", label: { en: 'Calm Peace Steps', hi: 'घर में मिठास लाने के उपाय' } },
    ],
    imageSrc: '/src/assets/images/banner_husband_wife_fresh_1798446547789.jpg',
    imageAlt: {
      en: 'Calm married couple moment representing renewed warmth and understanding',
      hi: 'पति-पत्नी के बीच आपसी समझ और दांपत्य शांति को दर्शाती तस्वीर',
    },
    exploreTo: `/booking?topic=husband-wife-problems`,
    exploreLabel: { en: 'Book Married Life Help', hi: 'दांपत्य परामर्श लें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I would like private guidance to bring peace between me and my husband.',
      hi: 'नमस्ते आराध्या जी, मुझे अपने और पति के बीच शांति और समझ के लिए गोपनीय बात करनी है।',
    },
  },
  {
    id: 'career-prediction',
    iconKey: "Compass",
    tabLabel: { en: 'Career Prediction', hi: 'करियर भविष्य' },
    kicker: {
      en: 'Career Direction & Purpose',
      hi: 'करियर दिशा और आत्मनिर्भरता',
    },
    headline: {
      en: 'Your Dreams Were Never Too Big — You Just Deserve the Right Map.',
      hi: 'आपके सपने बड़े नहीं, बस उन्हें सही दिशा और सही समय का साथ चाहिए।',
    },
    subline: {
      en: 'Feeling stuck, returning after a break, or choosing a new path? Align your gifts with your strongest career periods.',
      hi: 'करियर में उलझन, ब्रेक के बाद वापसी या नई दिशा — अपनी योग्यता को सही समय से जोड़िए।',
    },
    highlights: [
      { iconKey: "Compass", label: { en: '10th House Strength', hi: 'दशम भाव व कर्मयोग' } },
      { iconKey: "Sun", label: { en: 'Financial Independence', hi: 'आर्थिक आत्मनिर्भरता' } },
      { iconKey: "Sprout", label: { en: 'Break-to-Rise Timing', hi: 'सही बदलाव का समय' } },
    ],
    imageSrc: '/src/assets/images/banner_career_pred_fresh_1798446548203.jpg',
    imageAlt: {
      en: 'Confident Indian woman planning her career growth and personal independence',
      hi: 'आत्मनिर्भर करियर और भविष्य की योजना बनाती आत्मविश्वासी महिला',
    },
    exploreTo: `/booking?topic=career-prediction`,
    exploreLabel: { en: 'Book Career Reading', hi: 'करियर रीडिंग बुक करें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I would like clear Vedic guidance on my career direction and growth.',
      hi: 'नमस्ते आराध्या जी, मुझे अपने करियर की दिशा और भविष्य के बारे में स्पष्ट मार्गदर्शन चाहिए।',
    },
  },
  {
    id: 'job-promotion',
    iconKey: "TrendingUp",
    tabLabel: { en: 'Job & Promotion', hi: 'नौकरी व प्रमोशन' },
    kicker: {
      en: 'Job Change, Stability & Promotion',
      hi: 'नौकरी बदलाव, स्थिरता व प्रमोशन',
    },
    headline: {
      en: 'Your Quiet Hard Work Deserves Recognition, Respect & Higher Growth.',
      hi: 'आपकी खामोश मेहनत अब सम्मान, तरक्की और सही पहचान की हक़दार है।',
    },
    subline: {
      en: 'Timing job offers, salary hikes, promotions, or office stress — move forward when planetary support is on your side.',
      hi: 'नई नौकरी, सैलरी ग्रोथ, प्रमोशन या ऑफिस तनाव — सही समय जानकर आत्मविश्वास से कदम बढ़ाएँ।',
    },
    highlights: [
      { iconKey: "TrendingUp", label: { en: 'Promotion Window', hi: 'प्रमोशन व तरक्की का योग' } },
      { iconKey: "Clock", label: { en: 'Best Switch Timing', hi: 'नौकरी बदलने का सही समय' } },
      { iconKey: "ShieldCheck", label: { en: 'Stability Guidance', hi: 'स्थिरता व शांति के उपाय' } },
    ],
    imageSrc: '/src/assets/images/banner_job_promo_fresh_1798446549269.jpg',
    imageAlt: {
      en: 'Successful woman celebrating a career milestone and workplace recognition',
      hi: 'नौकरी में सफलता और प्रमोशन की खुशी दर्शाती तस्वीर',
    },
    exploreTo: `/booking?topic=job-promotion`,
    exploreLabel: { en: 'Check Job & Promotion', hi: 'प्रमोशन योग जानें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I would like guidance on my job change / promotion timing.',
      hi: 'नमस्ते आराध्या जी, मुझे अपनी नौकरी बदलाव या प्रमोशन के समय पर परामर्श चाहिए।',
    },
  },
  {
    id: 'family-problems',
    iconKey: "Home",
    tabLabel: { en: 'Family Problems', hi: 'पारिवारिक समस्याएँ' },
    kicker: {
      en: 'Family Peace & In-Law Harmony',
      hi: 'पारिवारिक तनाव और घर की शांति',
    },
    headline: {
      en: 'Caring for Everyone Else Is Exhausting — Let Peace Return to Your Home.',
      hi: 'सबका ख्याल रखते-रखते आप थक गईं — अब आपके घर और मन में सुकून लौटे।',
    },
    subline: {
      en: 'In-law friction, misunderstandings, or emotional burden at home — gentle, practical guidance that protects your calm.',
      hi: 'ससुराल की अनबन, घर का तनाव या अनसुनी जिम्मेदारियाँ — सरल और व्यावहारिक मार्गदर्शन से संतुलन पाएँ।',
    },
    highlights: [
      { iconKey: "Home", label: { en: 'Home Peace Balance', hi: 'घर में शांति व संतुलन' } },
      { iconKey: "Users", label: { en: 'Family Dynamics Care', hi: 'रिश्तों में मधुरता' } },
      { iconKey: "Flower2", label: { en: 'Simple Daily Remedies', hi: 'सरल, शांत दैनिक उपाय' } },
    ],
    imageSrc: '/src/assets/images/banner_family_prob_fresh_1798446548461.jpg',
    imageAlt: {
      en: 'Reflective woman seeking warmth, respect, and emotional peace inside her family home',
      hi: 'परिवार में आपसी समझ, सम्मान और शांति की कामना दर्शाती भावनात्मक तस्वीर',
    },
    exploreTo: `/booking?topic=family-problems`,
    exploreLabel: { en: 'Book Family Guidance', hi: 'पारिवारिक सलाह लें' },
    waMessage: {
      en: 'Namaste Aaradhya Ji, I am facing family/in-law stress and would like calm, private guidance.',
      hi: 'नमस्ते आराध्या जी, मुझे परिवार या ससुराल की परेशानियों पर शांत और गोपनीय मार्गदर्शन चाहिए।',
    },
  },

];

export const DEFAULT_HOME_SLIDES: HomeCarouselSlideRecord[] = RAW_DEFAULT_SLIDES.map(
  (slide, idx) => ({
    id: slide.id,
    iconKey: slide.iconKey,
    tabLabel: slide.tabLabel,
    kicker: slide.kicker,
    headline: slide.headline,
    subline: slide.subline,
    highlights: slide.highlights.map((h) => ({
      iconKey: h.iconKey,
      label: h.label,
    })),
    imageSrc: slide.imageSrc,
    imageAlt: slide.imageAlt,
    exploreTo: slide.exploreTo,
    exploreLabel: slide.exploreLabel,
    waMessage: slide.waMessage,
    sort_order: idx,
    is_active: true,
  })
);

export const DEFAULT_SITE_BANNERS: SiteBannersConfig = {
  version: 1,
  updated_at: "2026-12-28T00:00:00.000Z",
  announcementStrip: DEFAULT_ANNOUNCEMENT_STRIP,
  homeHero: DEFAULT_HOME_HERO,
  carouselIntervalMs: 1500,
  pageBanners: DEFAULT_PAGE_BANNERS,
  homeSlides: DEFAULT_HOME_SLIDES,
};
