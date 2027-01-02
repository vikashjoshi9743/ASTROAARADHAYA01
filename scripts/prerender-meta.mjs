import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('prerender-meta: dist/index.html not found, skipping.');
  process.exit(0);
}

const SITE_URL = (process.env.VITE_SITE_URL || 'https://astroaaradhaya-01.vercel.app').replace(/\/+$/, '');
const template = fs.readFileSync(templatePath, 'utf8');

function escapeAttr(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

const ROUTES_META = [
  {
    route: '/about',
    title: 'About Astro Aaradhya — Women-Only Vedic Astrologer',
    description: 'Meet Astro Aaradhya from Haridwar—calm, confidential Parashari Jyotish, Tarot, Numerology & Vastu guidance exclusively for women across 28 countries.',
  },
  {
    route: '/services',
    title: 'Women’s Astrology Services: 7 Categories & 46 Readings',
    description: 'Explore 7 categories and 46 private readings for women: love, marriage astrology, married life, career, family & children, personal growth, Tarot & Vedic.',
  },
  {
    route: '/free-kundli',
    title: 'Free Vedic Kundli & Birth Chart (PDF) | Astro Aaradhya',
    description: 'Generate your free Vedic Janam Kundli, Lagna & Navamsha charts, Nakshatra, and Vimshottari Dasha online with instant PDF download.',
  },
  {
    route: '/hi/free-kundli',
    title: 'मुफ़्त वैदिक कुंडली और जन्म पत्रिका (PDF) | एस्ट्रो आराध्या',
    description: 'अपनी मुफ़्त वैदिक जन्म कुंडली, लग्न व नवमांश चार्ट, नक्षत्र और विंशोत्तरी दशा ऑनलाइन बनाएं और तुरंत PDF डाउनलोड करें।',
  },
  {
    route: '/love-compatibility',
    title: 'Love Match & 36-Guna Compatibility Tool | Astro Aaradhya',
    description: 'Check quick relationship harmony preview and book deep 36-Guna Ashtakoota & Navamsha Kundli matching privately with Astro Aaradhya.',
  },
  {
    route: '/stories',
    title: 'Women’s Guidance Topics & Journeys | Astro Aaradhya',
    description: 'Explore how women across India and 28 countries seek calm, private clarity on love marriage, breakup healing, career growth & family harmony.',
  },
  {
    route: '/booking',
    title: 'Book Private Astrology Reading | Astro Aaradhya',
    description: 'Reserve a confidential 1-on-1 Vedic astrology, Kundli matching, Tarot, or Vastu consultation directly with Astro Aaradhya over phone or WhatsApp.',
  },
  {
    route: '/contact',
    title: 'Contact Astro Aaradhya — Haridwar & Worldwide Online',
    description: 'Reach Astro Aaradhya directly on WhatsApp (+91 79868 77465) or submit a private inquiry for love, marriage, Kundli & career guidance.',
  },
  {
    route: '/locations',
    title: 'Global Cities & Countries Served | Astro Aaradhya',
    description: 'Private online Vedic astrology for women across 28 countries and 113 cities including India, UK, Canada, USA, Australia, UAE, Singapore & Europe.',
  },
  {
    route: '/india',
    title: 'Vedic Astrologer for Women in India | Astro Aaradhya',
    description: 'Confidential woman-to-woman Vedic astrology across Delhi NCR, Mumbai, Jaipur, Bengaluru, Pune & Haridwar. Love marriage, Kundli & career guidance.',
  },
  {
    route: '/uk',
    title: 'Indian Lady Astrologer in UK & London | Astro Aaradhya',
    description: 'Private Vedic astrology for Indian & NRI women across London, Southall, Wembley, Birmingham & Manchester. GMT/BST friendly WhatsApp consultations.',
  },
  {
    route: '/canada',
    title: 'Indian Lady Astrologer in Canada | Astro Aaradhya',
    description: 'Confidential Vedic astrology for women in Toronto, Brampton, Mississauga, Surrey, Calgary & Vancouver. Love marriage, career & Kundli matching online.',
  },
  {
    route: '/australia',
    title: 'Indian Lady Astrologer in Australia | Astro Aaradhya',
    description: 'Private Vedic astrology for Indian & NRI women in Sydney, Melbourne, Brisbane, Adelaide & Perth. Calm love, marriage & career guidance in AEST/AEDT.',
  },
  {
    route: '/usa',
    title: 'Indian Lady Astrologer in USA | Astro Aaradhya',
    description: 'Private woman-to-woman Vedic astrology for women in New York, Edison NJ, Bay Area, Dallas, Chicago & Seattle. EST/PST friendly sessions.',
  },
  {
    route: '/uae',
    title: 'Indian Lady Astrologer in UAE & Dubai | Astro Aaradhya',
    description: 'Confidential Vedic astrology for women in Dubai, Sharjah & Abu Dhabi. Love marriage, Kundli matching, career clarity & non-demolition Vastu.',
  },
  {
    route: '/astrologer-in-haridwar',
    title: 'Lady Astrologer in Haridwar — Women-Only | Astro Aaradhya',
    description: 'Private woman-to-woman Vedic astrology from Haridwar by Astro Aaradhya. Love marriage, Kundli matching, career & family clarity—100% confidential.',
  },
  {
    route: '/astrologer-in-delhi',
    title: 'Lady Astrologer in Delhi NCR — Women Only | Astro Aaradhya',
    description: 'Confidential woman-to-woman Vedic astrology for Delhi, Noida & Gurugram women. Love marriage, breakup healing, Kundli match & career timing online.',
  },
  {
    route: '/astrologer-in-mumbai',
    title: 'Lady Astrologer in Mumbai — Women Only | Astro Aaradhya',
    description: 'Private woman-to-woman Vedic astrology for Mumbai, Navi Mumbai & Pune women. Love clarity, Kundli matching, Tarot & career timing online.',
  },
  {
    route: '/astrologer-in-london',
    title: 'Indian Lady Astrologer in London UK | Astro Aaradhya',
    description: 'Private Vedic astrology for Indian & NRI women in London, Southall, Wembley & across the UK. Love marriage, Kundli matching & career clarity on WhatsApp.',
  },
  {
    route: '/astrologer-in-dubai',
    title: 'Indian Lady Astrologer in Dubai UAE | Astro Aaradhya',
    description: 'Confidential woman-to-woman Vedic astrology for Indian & NRI women in Dubai, Sharjah & Abu Dhabi. Love, marriage, career & Vastu harmony online.',
  },
  {
    route: '/astrologer-in-toronto',
    title: 'Lady Astrologer in Toronto & Brampton | Astro Aaradhya',
    description: 'Private woman-to-woman Vedic astrology for women in Toronto, Brampton, Mississauga & Surrey. Love marriage, PR/career timing & Kundli match online.',
  },
  {
    route: '/astrologer-in-sydney',
    title: 'Lady Astrologer in Sydney & Melbourne | Astro Aaradhya',
    description: 'Confidential Vedic astrology for Indian & NRI women in Sydney, Melbourne, Brisbane & Perth. Love clarity, Kundli match & career timing in AEST/AEDT.',
  },
  {
    route: '/astrologer-in-new-york',
    title: 'Indian Lady Astrologer in New York & NJ | Astro Aaradhya',
    description: 'Private woman-to-woman Vedic astrology for women in New York, Edison NJ, Bay Area & USA. Love marriage, Kundli matching, Tarot & career timing online.',
  },
  {
    route: '/guides',
    title: 'Vedic Astrology Guides for Women | Astro Aaradhya',
    description: 'Original, calm Vedic astrology guides for women on Manglik myths, 36-Guna matching, love marriage approval, career timing, abroad yoga & healing.',
  },
  {
    route: '/guides/manglik-myth-vs-reality-for-women',
    title: 'Manglik Dosha Myth vs Reality for Women | Astro Aaradhya',
    description: 'Understand Manglik Dosha calmly without fear. Learn how classical Navamsha checks and cancellation rules protect good relationships for women.',
  },
  {
    route: '/guides/love-marriage-delay-vedic-perspective',
    title: 'Love Marriage Delay — Vedic Perspective | Astro Aaradhya',
    description: 'Calm Vedic astrology insight into love marriage delays, Saturn-Jupiter timing, and practical steps toward family understanding.',
  },
  {
    route: '/guides/abroad-settlement-career-yoga-women',
    title: 'Abroad Settlement & Career Yoga for Women | Astro Aaradhya',
    description: 'Learn how 9th and 12th house placements, Rahu periods, and Dasha timing reflect foreign study, relocation & career opportunities.',
  },
  {
    route: '/guides/healing-after-breakup-dignity-clarity',
    title: 'Healing After Breakup With Dignity | Astro Aaradhya',
    description: 'Gentle emotional perspective and Venus-Moon timing reflections to help women navigate breakup pain, closure, and peace calmly.',
  },
  {
    route: '/guides/36-guna-kundli-matching-guide-women',
    title: '36-Guna Kundli Matching Guide for Women | Astro Aaradhya',
    description: 'Learn what Ashtakoota 36-Guna matching measures—and why Navamsha, Venus, Moon emotional harmony, and real communication matter far more than one number.',
  },
  {
    route: '/guides/career-job-change-timing-vedic-astrology',
    title: 'Career & Job Change Timing Astrology | Astro Aaradhya',
    description: 'Explore how Vimshottari Dasha, Saturn transits, and Jupiter support clarify job switches, promotions, business starts, and financial independence.',
  },
  {
    route: '/guides/married-life-emotional-distance-clarity',
    title: 'Married Life Emotional Distance Guide | Astro Aaradhya',
    description: 'A gentle, non-judgmental guide for women facing silence, misunderstandings, or emotional distance in marriage—blending calm timing with healthy boundaries.',
  },
  {
    route: '/guides/love-marriage-family-approval-astrology',
    title: 'Love Marriage Family Approval Astrology | Astro Aaradhya',
    description: 'Learn how 4th, 5th, and 7th house periods help women choose calmer, more receptive windows to discuss love marriage respectfully with parents.',
  },
  {
    route: '/privacy-faq',
    title: 'Privacy Promise & FAQ for Women | Astro Aaradhya',
    description: 'Read our strict woman-to-woman confidentiality promise, data deletion policy, and answers to common questions before booking a reading.',
  },
  {
    route: '/privacy-policy',
    title: 'Privacy Policy | Astro Aaradhya',
    description: 'Learn how Astro Aaradhya protects personal birth details, phone numbers, and confidential consultation messages.',
  },
  {
    route: '/terms',
    title: 'Terms & Spiritual Disclaimer | Astro Aaradhya',
    description: 'Read consultation terms and spiritual guidance disclaimers for Astro Aaradhya Vedic astrology and Tarot sessions.',
  },
  {
    route: '/navagraha',
    title: 'Navagraha — Nine Planets in Vedic Astrology | Astro Aaradhya',
    description: 'Explore calm, classical explanations of Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu & Ketu and their gentle influence in life.',
  },
  {
    route: '/rashis',
    title: '12 Zodiac Signs (Rashis) in Vedic Astrology | Astro Aaradhya',
    description: 'Discover the 12 sidereal Vedic Rashis from Mesha to Meena—strengths, emotional nature, and relationship harmony insights.',
  },
  {
    route: '/nakshatra',
    title: '27 Nakshatras — Lunar Mansions Guide | Astro Aaradhya',
    description: 'Explore the 27 Vedic Nakshatras shaping emotional intuition, compatibility, and personal strengths in classical Jyotisha.',
  },
  {
    route: '/panchang',
    title: 'Daily Panchang & Shubh Guidance | Astro Aaradhya',
    description: 'Understand Tithi, Nakshatra, Vara, Yoga, Karana, and calm daily Vedic rhythms to align important conversations and routines.',
  },
  {
    route: '/sanatan',
    title: 'Calm Remedies & Vedic Wisdom | Astro Aaradhya',
    description: 'Gentle, practical Vedic habits, mantras, and non-fearful spiritual practices designed calmly for modern women and families.',
  },
  {
    route: '/universe',
    title: 'Explore Vedic Cosmic Pathways | Astro Aaradhya',
    description: 'Browse Navagraha, 12 Rashis, 27 Nakshatras, Panchang, and gentle remedies in one calm, easy-to-read Vedic knowledge hub.',
  },
];

const INTERNATIONAL_HREFLANGS = [
  { hreflang: 'x-default', path: '/' },
  { hreflang: 'en-IN', path: '/india' },
  { hreflang: 'en-GB', path: '/uk' },
  { hreflang: 'en-CA', path: '/canada' },
  { hreflang: 'en-AU', path: '/australia' },
  { hreflang: 'en-US', path: '/usa' },
  { hreflang: 'en-AE', path: '/uae' },
  { hreflang: 'hi', path: '/hi' },
];

const HREFLANG_CLUSTER_ROUTES = new Set([
  '/india',
  '/uk',
  '/canada',
  '/australia',
  '/usa',
  '/uae',
]);

// Verified verbatim from Phase 2 page components and src/data/seoGuidesData.ts.
const HINDI_ROUTES_META = [
  {
    route: '/hi',
    enRoute: '/',
    title: 'एस्ट्रो आराध्या — महिलाओं हेतु वैदिक ज्योतिष',
    description: 'केवल महिलाओं व युवतियों के लिए गोपनीय जन्म कुंडली, प्रेम विवाह, ब्रेकअप स्पष्टता, करियर व विदेश मार्गदर्शन — एस्ट्रो आराध्या द्वारा।',
  },
  {
    route: '/hi/about',
    enRoute: '/about',
    title: 'एस्ट्रो आराध्या परिचय — महिला वैदिक ज्योतिषी व टैरो गाइड',
    description: 'ज्योतिषाचार्य एस्ट्रो आराध्या के बारे में जानें—भारत एवं विदेश की महिलाओं हेतु सुरक्षित, बिना डराने वाला वैदिक ज्योतिष व टैरो मार्गदर्शन।',
  },
  {
    route: '/hi/services',
    enRoute: '/services',
    title: 'महिला ज्योतिष सेवाएँ: 7 श्रेणियाँ व 46 निजी परामर्श',
    description: 'प्रेम व रिश्ते, विवाह ज्योतिष, पति व वैवाहिक जीवन, करियर व वित्त, परिवार व संतान, आध्यात्मिक विकास और विशेष टैरो व वैदिक परामर्श।',
  },
  {
    route: '/hi/booking',
    enRoute: '/booking',
    title: 'निजी ज्योतिष परामर्श बुक करें — एस्ट्रो आराध्या',
    description: 'प्रेम विवाह, ब्रेकअप स्पष्टता, कुंडली मिलान, करियर व विदेश मार्गदर्शन हेतु एस्ट्रो आराध्या से गोपनीय कॉल या WhatsApp परामर्श बुक करें।',
  },
  {
    route: '/hi/contact',
    enRoute: '/contact',
    title: 'संपर्क करें — एस्ट्रो आराध्या | गोपनीय महिला ज्योतिष',
    description: 'प्रेम विवाह, ब्रेकअप, कुंडली मिलान या करियर परामर्श के लिए WhatsApp या निजी संपर्क फ़ॉर्म द्वारा एस्ट्रो आराध्या से जुड़ें।',
  },
  {
    route: '/hi/love-compatibility',
    enRoute: '/love-compatibility',
    title: 'गुण मिलान, प्रेम सामंजस्य व मूलांक जांच — एस्ट्रो आराध्या',
    description: 'भय-मुक्त वैदिक गुण मिलान और मूलांक प्रेम सामंजस्य जांचें। जानें क्यों सिर्फ मांगलिक लेबल अच्छे रिश्ते को नहीं रोकता।',
  },
  {
    route: '/hi/stories',
    enRoute: '/stories',
    title: 'महिलाओं का विश्वास व अनुभव | भारत व विदेश — एस्ट्रो आराध्या',
    description: 'भारत व 28 देशों के 113 शहरों की महिलाओं हेतु एस्ट्रो आराध्या का शांत, गोपनीय व भय-मुक्त वैदिक मार्गदर्शन।',
  },
  {
    route: '/hi/guides',
    enRoute: '/guides',
    title: 'महिला ज्योतिष गाइड व उपयोगी लेख | एस्ट्रो आराध्या',
    description: 'मांगलिक दोष की सच्चाई, प्रेम विवाह में देरी, विदेश योग और ब्रेकअप के बाद शांति—महिलाओं के लिए शांत व प्रामाणिक मार्गदर्शिकाएँ।',
  },
  {
    route: '/hi/guides/manglik-myth-vs-reality-for-women',
    enRoute: '/guides/manglik-myth-vs-reality-for-women',
    title: 'मांगलिक दोष: भ्रम बनाम सच्चाई | एस्ट्रो आराध्या',
    description: 'मांगलिक दोष से डरें नहीं—सटीक नवांश जांच व परिहार नियमों को सरल भाषा में समझें जिससे कोई अच्छा रिश्ता अधूरा न छूटे।',
  },
  {
    route: '/hi/guides/love-marriage-delay-vedic-perspective',
    enRoute: '/guides/love-marriage-delay-vedic-perspective',
    title: 'प्रेम विवाह में देरी व परिवार सहमति का समय | गाइड',
    description: 'जानें प्रेम विवाह में देरी और पारिवारिक हिचकिचाहट के पीछे दशा-गोचर की क्या भूमिका होती है—सरल और व्यावहारिक मार्गदर्शिका।',
  },
  {
    route: '/hi/guides/abroad-settlement-career-yoga-women',
    enRoute: '/guides/abroad-settlement-career-yoga-women',
    title: 'विदेश योग व करियर मार्गदर्शन | भारतीय महिलाएँ',
    description: 'UK, कनाडा, USA, ऑस्ट्रेलिया व UAE में पढ़ाई, नौकरी व विदेश बसने के संकेतों को वैदिक ज्योतिष के 9वें, 10वें व 12वें भाव से समझें।',
  },
  {
    route: '/hi/guides/healing-after-breakup-dignity-clarity',
    enRoute: '/guides/healing-after-breakup-dignity-clarity',
    title: 'ब्रेकअप के बाद मन की शांति व स्पष्टता | गाइड',
    description: 'ब्रेकअप, दूरी या अचानक चुप्पी से गुज़र रही महिलाओं के लिए एक संवेदनशील मार्गदर्शिका—सच्ची स्पष्टता और आत्म-सम्मान क्यों ज़रूरी है।',
  },
  {
    route: '/hi/guides/36-guna-kundli-matching-guide-women',
    enRoute: '/guides/36-guna-kundli-matching-guide-women',
    title: '36 गुण मिलान गाइड | एस्ट्रो आराध्या',
    description: 'अष्टकूट 36 गुण मिलान क्या बताता है और केवल नंबर से अधिक नवांश, शुक्र, चंद्र सामंजस्य व आपसी संवाद क्यों मायने रखते हैं—सरल भाषा में समझें।',
  },
  {
    route: '/hi/guides/career-job-change-timing-vedic-astrology',
    enRoute: '/guides/career-job-change-timing-vedic-astrology',
    title: 'करियर व जॉब बदलने का सही समय | एस्ट्रो आराध्या',
    description: 'विंशोत्तरी दशा, शनि गोचर और गुरु की शुभ स्थिति से जॉब स्विच, प्रमोशन, बिजनेस शुरुआत और आर्थिक आत्मनिर्भरता का समय समझें।',
  },
  {
    route: '/hi/guides/married-life-emotional-distance-clarity',
    enRoute: '/guides/married-life-emotional-distance-clarity',
    title: 'वैवाहिक जीवन में भावनात्मक दूरी गाइड | एस्ट्रो आराध्या',
    description: 'शादी में खामोशी, गलतफहमी या भावनात्मक दूरी झेल रही महिलाओं के लिए शांत, भय-मुक्त वैदिक दृष्टिकोण और सम्मानजनक संवाद मार्गदर्शन।',
  },
  {
    route: '/hi/guides/love-marriage-family-approval-astrology',
    enRoute: '/guides/love-marriage-family-approval-astrology',
    title: 'प्रेम विवाह व परिवार सहमति गाइड | एस्ट्रो आराध्या',
    description: 'चतुर्थ, पंचम व सप्तम भाव के समय से जानें कि माता-पिता के सामने प्रेम विवाह की बात शांति और सम्मान के साथ रखने का अनुकूल दौर कब है।',
  },
  {
    route: '/hi/privacy-faq',
    enRoute: '/privacy-faq',
    title: 'महिला सुरक्षा, गोपनीयता व सामान्य प्रश्न | ASTRO AARADHYA',
    description: 'जानें एस्ट्रो आराध्या महिलाओं की चैट, फ़ोन नंबर व प्रेम कहानी कैसे सुरक्षित रखती हैं—गोपनीयता, समय क्षेत्र और सरल उपायों के सभी उत्तर।',
  },
  {
    route: '/hi/privacy-policy',
    enRoute: '/privacy-policy',
    title: 'गोपनीयता नीति | ASTRO AARADHYA — एस्ट्रो आराध्या',
    description: 'ASTRO AARADHYA की औपचारिक गोपनीयता नीति: डेटा सुरक्षा, कुकीज़, WhatsApp गोपनीयता और डेटा हटाने के आपके अधिकार।',
  },
];

const PHASE_1_EN_TO_HI = new Map(
  HINDI_ROUTES_META.filter((entry) => entry.enRoute !== '/').map((entry) => [
    entry.enRoute,
    entry.route,
  ])
);

const BRAND_NAME = 'ASTRO AARADHYA';
const SCHEMA_IDS = {
  website: `${SITE_URL}/#website`,
  person: `${SITE_URL}/#person`,
  service: `${SITE_URL}/#service`,
};

const SERVED_COUNTRY_CODES = [
  'IN', 'CA', 'US', 'GB', 'DE', 'IE', 'NL', 'CH', 'FR', 'SE',
  'AE', 'SA', 'QA', 'OM', 'KW', 'BH',
  'AU', 'NZ', 'NP', 'MU', 'SG', 'MY', 'HK', 'JP', 'TH', 'FJ',
  'ZA', 'KE',
];

// Verbatim Hindi data from src/data/serviceCategoriesData.ts for /hi/services ItemList schema.
const HINDI_SERVICE_CATEGORIES = [
  {
    name: 'प्रेम और रिश्ते',
    description: 'ब्रेकअप, विश्वास की चिंता, रिश्ते के समय और भावनात्मक तालमेल पर महिला से महिला का संवेदनशील व सुरक्षित परामर्श।',
  },
  {
    name: 'विवाह ज्योतिष',
    description: 'गहन नवांश, दशा व गुण मिलान अध्ययन—अनावश्यक मांगलिक डर हटाकर परिवार के शांत व सुखद निर्णय में सहायक।',
  },
  {
    name: 'पति और वैवाहिक जीवन',
    description: 'विवाहित महिलाओं के लिए एक सुरक्षित मंच, जहाँ दांपत्य तनाव, भावनात्मक दूरी या ससुराल की चिंताओं पर खुलकर बात की जा सके।',
  },
  {
    name: 'करियर और वित्त',
    description: 'नौकरीपेशा महिलाओं, छात्राओं और महिला उद्यमियों हेतु सही समय व दिशा पर स्पष्ट वैदिक मार्गदर्शन।',
  },
  {
    name: 'परिवार और बच्चे',
    description: 'माताओं व परिवारों हेतु घर की शांति, बच्चों के स्वभाव और पढ़ाई की सही दिशा पर शांत व सरल सलाह।',
  },
  {
    name: 'व्यक्तिगत और आध्यात्मिक विकास',
    description: 'स्वयं को गहराई से समझने, मानसिक स्पष्टता और जीवन के अगले सकारात्मक अध्याय के लिए शांत मार्गदर्शन।',
  },
  {
    name: 'विशेष ज्योतिष परामर्श',
    description: 'चाहे आपको सही जन्म समय पता हो या न हो—नाम, जन्म तिथि और टैरो के माध्यम से स्पष्ट मार्गदर्शन पाएँ।',
  },
];

// Verbatim Hindi data from src/data/womenSanctuaryData.ts for /hi/privacy-faq FAQPage schema.
const HINDI_PRIVACY_FAQS = [
  {
    q: 'क्या मेरे परिवार को पता चल सकता है कि मैंने ज्योतिष परामर्श लिया?',
    a: 'बिल्कुल नहीं। हम कोई डाक, अनावश्यक SMS या अचानक कॉल नहीं करते। आप अपनी सुविधा से संदेश भेज सकती हैं और चाहें तो शुरुआत में केवल पहला नाम लिख सकती हैं।',
  },
  {
    q: 'क्या वास्तव में केवल आराध्या जी ही कॉल उठाती हैं? कोई पुरुष तो नहीं?',
    a: 'जी हाँ—१००% महिला-संचालित। प्रत्येक कुंडली, WhatsApp संदेश और कॉल स्वयं एस्ट्रो आराध्या द्वारा लिया जाता है।',
  },
  {
    q: 'क्या वीडियो के बजाय केवल ऑडियो कॉल या वॉइस नोट पर बात हो सकती है?',
    a: 'बिल्कुल! परिवार या हॉस्टल में रहने वाली कई युवतियाँ वॉइस नोट या ऑडियो कॉल पसंद करती हैं। बुकिंग के समय अपनी सुविधा चुनें।',
  },
  {
    q: 'क्या आप मेरे ब्रेकअप के बारे में सच्ची बात बताएँगी, चाहे पुनर्मिलन का योग न हो?',
    a: 'हमेशा। झूठी उम्मीद से कहीं बेहतर सच्ची स्पष्टता है। यदि मिलन का योग है तो समय बताएँगे, और यदि आगे बढ़ना हितकर है तो शांति से संभलने की राह।',
  },
  {
    q: 'मुझे साथी का सही जन्म समय नहीं पता, फिर भी क्या मिलान संभव है?',
    a: 'जी हाँ! जन्म तिथि (अंकज्योतिष), चंद्र भाव और टैरो कार्ड की सहायता से बिना सही समय के भी स्पष्ट मार्गदर्शन मिलता है।',
  },
  {
    q: 'ब्रिटेन, अमेरिका, दुबई, कनाडा या ऑस्ट्रेलिया से परामर्श कैसे होता है?',
    a: 'बहुत सरल है। अपने शहर के समय के साथ WhatsApp पर संदेश भेजें—सुबह व देर शाम के स्लॉट विदेश के समय से आसानी से मेल खाते हैं।',
  },
  {
    q: 'वेबसाइट पर परामर्श राशि क्यों नहीं दिखाई गई है?',
    a: 'हर महिला की स्थिति अलग होती है—कभी केवल एक टैरो प्रश्न तो कभी संपूर्ण कुंडली व विवाह मार्गदर्शन। इसलिए परामर्श की सभी बातें शुरू करने से पहले कॉल या WhatsApp पर निजी रूप से तय की जाती हैं।',
  },
  {
    q: 'क्या हॉस्टल, पीजी या विदेश के फ्लैट में रहकर भी उपाय किए जा सकते हैं?',
    a: 'जी हाँ! हर उपाय सरल व शांत होता है—जैसे छोटा मंत्र, शुभ रंग, ध्यान और सकारात्मक दिनचर्या जिसे आप कहीं भी चुपचाप अपना सकती हैं।',
  },
  {
    q: 'क्या आप महंगे रत्न या पूजा खरीदने के लिए कहती हैं?',
    a: 'कभी नहीं। हम किसी पर महंगे रत्न या अनुष्ठान का दबाव नहीं डालते। सभी सुझाव आपकी सुविधा व बजट के अनुकूल होते हैं।',
  },
];

// Verbatim Hindi guide metadata from src/data/seoGuidesData.ts for /hi/guides and /hi/guides/*.
const HINDI_GUIDES_SCHEMA_DATA = [
  {
    slug: 'manglik-myth-vs-reality-for-women',
    titleHi: 'मांगलिक दोष: भ्रम बनाम सच्चाई — बेटियों व परिवारों के लिए सरल मार्गदर्शन',
    seoDescHi: 'मांगलिक दोष से डरें नहीं—सटीक नवांश जांच व परिहार नियमों को सरल भाषा में समझें जिससे कोई अच्छा रिश्ता अधूरा न छूटे।',
    image: '/src/assets/images/vivah_milan_emotional_1797834508556.webp',
    clusterLabelHi: 'विवाह व गुण मिलान',
    faqQHi: 'क्या केवल मांगलिक लेबल की वजह से एक खुशहाल रिश्ता तोड़ देना चाहिए?',
    faqAHi: 'नहीं। किसी शांत और अनुभवी ज्योतिषी से लग्न, चंद्र और नवांश दोनों का पूर्ण विश्लेषण अवश्य करवाएँ।',
  },
  {
    slug: 'love-marriage-delay-vedic-perspective',
    titleHi: 'प्रेम विवाह में देरी और परिवार की सहमति: शांत वैदिक दृष्टिकोण',
    seoDescHi: 'जानें प्रेम विवाह में देरी और पारिवारिक हिचकिचाहट के पीछे दशा-गोचर की क्या भूमिका होती है—सरल और व्यावहारिक मार्गदर्शिका।',
    image: '/src/assets/images/love_marriage_emotional_1797834508760.webp',
    clusterLabelHi: 'प्रेम विवाह व सहमति',
    faqQHi: 'क्या महँगे उपायों से परिवार की सहमति पक्की हो जाती है?',
    faqAHi: 'नहीं। कोई भी सच्चा ज्योतिषी किसी व्यक्ति की इच्छा की गारंटी नहीं दे सकता। ज्योतिष केवल सही समय और धैर्य समझने में सहायता करता है।',
  },
  {
    slug: 'abroad-settlement-career-yoga-women',
    titleHi: 'महिलाओं हेतु विदेश यात्रा, पढ़ाई व करियर योग की सरल समझ',
    seoDescHi: 'UK, कनाडा, USA, ऑस्ट्रेलिया व UAE में पढ़ाई, नौकरी व विदेश बसने के संकेतों को वैदिक ज्योतिष के 9वें, 10वें व 12वें भाव से समझें।',
    image: '/src/assets/images/abroad_career_woman_1797834509747.webp',
    clusterLabelHi: 'करियर व विदेश योग',
    faqQHi: 'क्या द्वादश भाव में राहु होने से हर व्यक्ति विदेश जाता है?',
    faqAHi: 'नहीं। इसके साथ दशा, लग्न-चंद्र की स्थिति और आपके व्यक्तिगत प्रयासों का मेल आवश्यक होता है।',
  },
  {
    slug: 'healing-after-breakup-dignity-clarity',
    titleHi: 'ब्रेकअप के बाद संभलना: बिना झूठी उम्मीद के सच्ची स्पष्टता',
    seoDescHi: 'ब्रेकअप, दूरी या अचानक चुप्पी से गुज़र रही महिलाओं के लिए एक संवेदनशील मार्गदर्शिका—सच्ची स्पष्टता और आत्म-सम्मान क्यों ज़रूरी है।',
    image: '/src/assets/images/breakup_healing_emotional_1797834507977.webp',
    clusterLabelHi: 'मन की शांति व स्पष्टता',
    faqQHi: 'क्या गहरा तनाव होने पर ज्योतिष मानसिक स्वास्थ्य सहायता का विकल्प है?',
    faqAHi: 'बिल्कुल नहीं। गहरा तनाव या अवसाद महसूस होने पर सदैव योग्य चिकित्सक या काउंसलर से सहायता लें।',
  },
  {
    slug: '36-guna-kundli-matching-guide-women',
    titleHi: '36 गुण मिलान: स्कोर के अलावा किन बातों पर ध्यान देना ज़रूरी है',
    seoDescHi: 'अष्टकूट 36 गुण मिलान क्या बताता है और केवल नंबर से अधिक नवांश, शुक्र, चंद्र सामंजस्य व आपसी संवाद क्यों मायने रखते हैं—सरल भाषा में समझें।',
    image: '/src/assets/images/vivah_milan_emotional_1797834508556.webp',
    clusterLabelHi: 'विवाह व गुण मिलान',
    faqQHi: 'क्या 17 या 19 जैसे कम गुण हमेशा विवाह के लिए अशुभ होते हैं?',
    faqAHi: 'नहीं। अनेक सुखद और स्थिर विवाह मध्यम गुणों के साथ भी मजबूत नवांश, अनुकूल दशा और आपसी समझ के कारण अत्यंत सफल रहते हैं।',
  },
  {
    slug: 'career-job-change-timing-vedic-astrology',
    titleHi: 'करियर उन्नति व जॉब बदलने का सही समय: दशम भाव को सरल भाषा में समझें',
    seoDescHi: 'विंशोत्तरी दशा, शनि गोचर और गुरु की शुभ स्थिति से जॉब स्विच, प्रमोशन, बिजनेस शुरुआत और आर्थिक आत्मनिर्भरता का समय समझें।',
    image: '/src/assets/images/career_varshphal_woman_1797834508147.webp',
    clusterLabelHi: 'करियर व वित्त स्पष्टता',
    faqQHi: 'क्या ज्योतिष बताता है कि मुझे अभी तुरंत नौकरी छोड़ देनी चाहिए?',
    faqAHi: 'ज्योतिष समय के रुझान दिखाता है; नौकरी छोड़ने का अंतिम निर्णय हमेशा बचत, नए ऑफर और व्यक्तिगत सुरक्षा को देखकर ही लेना चाहिए।',
  },
  {
    slug: 'married-life-emotional-distance-clarity',
    titleHi: 'वैवाहिक जीवन में बढ़ती दूरी? प्रतिक्रिया से पहले शांत वैदिक दृष्टिकोण',
    seoDescHi: 'शादी में खामोशी, गलतफहमी या भावनात्मक दूरी झेल रही महिलाओं के लिए शांत, भय-मुक्त वैदिक दृष्टिकोण और सम्मानजनक संवाद मार्गदर्शन।',
    image: '/src/assets/images/sub_emotional_distance_trust_1797851344974.webp',
    clusterLabelHi: 'वैवाहिक जीवन सामंजस्य',
    faqQHi: 'क्या मेरा वैवाहिक परामर्श परिवार से पूरी तरह गोपनीय रहता है?',
    faqAHi: 'हाँ। प्रत्येक परामर्श पूरी तरह गोपनीय रूप से केवल एस्ट्रो आराध्या के साथ महिला-से-महिला संवाद में होता है।',
  },
  {
    slug: 'love-marriage-family-approval-astrology',
    titleHi: 'प्रेम विवाह और परिवार की सहमति: सही समय पर शांत संवाद कैसे करें',
    seoDescHi: 'चतुर्थ, पंचम व सप्तम भाव के समय से जानें कि माता-पिता के सामने प्रेम विवाह की बात शांति और सम्मान के साथ रखने का अनुकूल दौर कब है।',
    image: '/src/assets/images/love_marriage_emotional_1797834508760.webp',
    clusterLabelHi: 'प्रेम विवाह व सहमति',
    faqQHi: 'क्या ज्योतिष माता-पिता की सहमति की गारंटी दे सकता है?',
    faqAHi: 'कोई भी ईमानदार ज्योतिषी गारंटी नहीं देता। ज्योतिष आपको सही समय और धैर्य की समझ देता है जिससे पारिवारिक संवाद अधिक शांत व संतुलित रहे।',
  },
];

const HINDI_GUIDES_BY_ROUTE = new Map(
  HINDI_GUIDES_SCHEMA_DATA.map((g) => [`/hi/guides/${g.slug}`, g])
);

const HINDI_WEBPAGE_TYPE_MAP = {
  '/hi': { type: 'WebPage', relationKey: 'about', relationId: SCHEMA_IDS.service },
  '/hi/about': { type: 'AboutPage', relationKey: 'mainEntity', relationId: SCHEMA_IDS.person },
  '/hi/booking': { type: 'WebPage', relationKey: 'about', relationId: SCHEMA_IDS.service },
  '/hi/contact': { type: 'ContactPage', relationKey: 'mainEntity', relationId: SCHEMA_IDS.service },
  '/hi/love-compatibility': { type: 'WebPage', relationKey: 'about', relationId: SCHEMA_IDS.service },
  '/hi/stories': { type: 'CollectionPage', relationKey: 'about', relationId: SCHEMA_IDS.service },
  '/hi/privacy-policy': { type: 'WebPage', relationKey: 'publisher', relationId: SCHEMA_IDS.person },
};

function serializeJsonLd(data) {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

function renderJsonLdScript(id, data, extraAttrs = '') {
  return `    <script id="${id}" type="application/ld+json"${extraAttrs}>${serializeJsonLd(data)}</script>`;
}

function buildHindiSiteGraphSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': SCHEMA_IDS.website,
        url: `${SITE_URL}/`,
        name: BRAND_NAME,
        alternateName: 'एस्ट्रो आराध्या',
        description: 'वैदिक ज्योतिष एवं संबंध मार्गदर्शन — महिलाओं हेतु गोपनीय परामर्श।',
        inLanguage: ['hi', 'en'],
        publisher: {
          '@id': SCHEMA_IDS.person,
        },
      },
      {
        '@type': 'Person',
        '@id': SCHEMA_IDS.person,
        name: BRAND_NAME,
        alternateName: 'ज्योतिषाचार्य एस्ट्रो आराध्या',
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/images/og-astro-aaradhya.jpg`,
        telephone: '+91-79868-77465',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Haridwar',
          addressRegion: 'Uttarakhand',
          addressCountry: 'IN',
        },
        jobTitle: 'वैदिक ज्योतिष एवं संबंध मार्गदर्शन',
        knowsAbout: [
          'वैदिक ज्योतिष',
          'संबंध मार्गदर्शन',
          'प्रेम विवाह सामंजस्य',
          'कुंडली मिलान',
          'टैरो मार्गदर्शन',
          'अंकज्योतिष',
          'वास्तु संतुलन',
        ],
        knowsLanguage: ['hi', 'en'],
      },
      {
        '@type': 'ProfessionalService',
        '@id': SCHEMA_IDS.service,
        name: BRAND_NAME,
        alternateName: 'एस्ट्रो आराध्या',
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/images/og-astro-aaradhya.jpg`,
        logo: `${SITE_URL}/images/astro-aaradhya-logo.png`,
        telephone: '+91-79868-77465',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Haridwar',
          addressRegion: 'Uttarakhand',
          addressCountry: 'IN',
        },
        description: 'वैदिक ज्योतिष एवं संबंध मार्गदर्शन — भारत एवं 28 देशों की महिलाओं हेतु हिंदी व अंग्रेज़ी में गोपनीय परामर्श।',
        provider: {
          '@id': SCHEMA_IDS.person,
        },
        areaServed: [...SERVED_COUNTRY_CODES],
        availableLanguage: ['Hindi', 'English'],
        serviceType: 'महिलाओं हेतु गोपनीय वैदिक ज्योतिष एवं संबंध परामर्श',
      },
    ],
  };
}

function buildHindiJsonLdScripts(entry) {
  const pageUrl = `${SITE_URL}${entry.route}`;
  const scripts = [renderJsonLdScript('jsonld-site-graph-hi', buildHindiSiteGraphSchema())];

  if (entry.route === '/hi/services') {
    // Matches <StructuredData id="services-list" /> so React updates this node in place.
    scripts.push(
      renderJsonLdScript('jsonld-services-list', {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        '@id': `${pageUrl}#itemlist`,
        url: pageUrl,
        inLanguage: 'hi',
        name: `वैदिक ज्योतिष एवं संबंध मार्गदर्शन सेवाएँ — ${BRAND_NAME}`,
        itemListElement: HINDI_SERVICE_CATEGORIES.map((category, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Service',
            name: category.name,
            description: category.description,
            provider: {
              '@type': 'Person',
              '@id': SCHEMA_IDS.person,
              name: BRAND_NAME,
            },
            areaServed: [...SERVED_COUNTRY_CODES],
          },
        })),
      })
    );
  } else if (entry.route === '/hi/guides') {
    // Matches <StructuredData id="guides-hub" /> so React updates this node in place.
    scripts.push(
      renderJsonLdScript('jsonld-guides-hub', {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#collection`,
        url: pageUrl,
        name: `महिलाओं के लिए वैदिक ज्योतिष गाइड्स — ${BRAND_NAME}`,
        isPartOf: { '@id': SCHEMA_IDS.website },
        inLanguage: 'hi',
        hasPart: HINDI_GUIDES_SCHEMA_DATA.map((g) => ({
          '@type': 'Article',
          url: `${SITE_URL}/hi/guides/${g.slug}`,
          headline: g.titleHi,
          description: g.seoDescHi,
          image: [`${SITE_URL}${g.image}`],
          author: { '@type': 'Person', '@id': SCHEMA_IDS.person, name: BRAND_NAME },
        })),
      })
    );
  } else if (HINDI_GUIDES_BY_ROUTE.has(entry.route)) {
    // Matches <StructuredData id="article-${slug}" /> and <StructuredData id="article-faq-${slug}" />.
    const guide = HINDI_GUIDES_BY_ROUTE.get(entry.route);
    scripts.push(
      renderJsonLdScript(`jsonld-article-${guide.slug}`, {
        '@context': 'https://schema.org',
        '@type': 'Article',
        '@id': `${pageUrl}#article`,
        url: pageUrl,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': pageUrl,
        },
        headline: guide.titleHi,
        description: guide.seoDescHi,
        image: [`${SITE_URL}${guide.image}`],
        articleSection: guide.clusterLabelHi,
        author: {
          '@type': 'Person',
          '@id': SCHEMA_IDS.person,
          name: BRAND_NAME,
        },
        publisher: {
          '@type': 'Person',
          '@id': SCHEMA_IDS.person,
          name: BRAND_NAME,
        },
        inLanguage: 'hi',
      })
    );
    scripts.push(
      renderJsonLdScript(`jsonld-article-faq-${guide.slug}`, {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        url: pageUrl,
        inLanguage: 'hi',
        mainEntity: [
          {
            '@type': 'Question',
            name: guide.faqQHi,
            acceptedAnswer: {
              '@type': 'Answer',
              text: guide.faqAHi,
            },
          },
        ],
      })
    );
  } else if (entry.route === '/hi/privacy-faq') {
    // Matches <StructuredData id="faq-page" /> so React updates this node in place.
    scripts.push(
      renderJsonLdScript('jsonld-faq-page', {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        url: pageUrl,
        inLanguage: 'hi',
        mainEntity: HINDI_PRIVACY_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      })
    );
  } else {
    // Removed automatically by useDocumentTitle() when navigating away from this prerendered route.
    const pageMeta = HINDI_WEBPAGE_TYPE_MAP[entry.route] || {
      type: 'WebPage',
      relationKey: 'about',
      relationId: SCHEMA_IDS.service,
    };
    scripts.push(
      renderJsonLdScript(
        'jsonld-hi-page',
        {
          '@context': 'https://schema.org',
          '@type': pageMeta.type,
          '@id': `${pageUrl}#webpage`,
          url: pageUrl,
          name: entry.title,
          description: entry.description,
          inLanguage: 'hi',
          isPartOf: { '@id': SCHEMA_IDS.website },
          [pageMeta.relationKey]: { '@id': pageMeta.relationId },
        },
        ` data-prerendered-route="${entry.route}"`
      )
    );
  }

  return scripts.join('\n');
}

function buildHreflangBlock(links, siteUrl) {
  return links
    .map(
      (alt) => `    <link rel="alternate" hreflang="${alt.hreflang}" href="${siteUrl}${alt.path}" />`
    )
    .join('\n');
}

function buildLanguagePairHreflangs(enRoute, hiRoute) {
  return [
    { hreflang: 'en', path: enRoute },
    { hreflang: 'hi', path: hiRoute },
    { hreflang: 'x-default', path: enRoute },
  ];
}

function renderMetaHtml({
  route,
  title,
  description,
  lang,
  ogLocale,
  ogLocaleAlternate,
  hreflangs,
  jsonLdReplacement,
}) {
  const url = `${SITE_URL}${route}`;
  const safeTitle = escapeAttr(title);
  const safeDesc = escapeAttr(description);

  let html = template;
  // Remove inherited homepage hreflang tags so non-home routes never advertise wrong alternates.
  html = html.replace(/[ \t]*<link\s+rel="alternate"\s+hreflang="[^"]*"\s+href="[^"]*"\s*\/>\r?\n?/g, '');

  html = html.replace(/<html\s+lang="[^"]*"/, () => `<html lang="${lang}"`);
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    () => `<meta name="description" content="${safeDesc}" />`
  );

  const canonicalLine = `<link rel="canonical" href="${url}" />`;
  if (hreflangs.length > 0) {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      () => `${canonicalLine}\n${buildHreflangBlock(hreflangs, SITE_URL)}`
    );
  } else {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      () => canonicalLine
    );
  }

  html = html.replace(
    /<meta\s+property="og:locale"\s+content="[^"]*"\s*\/>/,
    () => `<meta property="og:locale" content="${ogLocale}" />`
  );
  html = html.replace(
    /<meta\s+property="og:locale:alternate"\s+content="[^"]*"\s*\/>/,
    () => `<meta property="og:locale:alternate" content="${ogLocaleAlternate}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    () => `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    () => `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    () => `<meta property="og:url" content="${url}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    () => `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    () => `<meta name="twitter:description" content="${safeDesc}" />`
  );

  if (jsonLdReplacement) {
    html = html.replace(
      /[ \t]*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/,
      () => jsonLdReplacement
    );
  }

  return html;
}

function writeRouteHtml(route, html) {
  const outDir = path.join(distDir, route.replace(/^\/+/, ''));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

let enGenerated = 0;
let enWithIntlHreflang = 0;
let enWithPairHreflang = 0;
let enWithoutHreflang = 0;

for (const entry of ROUTES_META) {
  let hreflangs = [];
  if (HREFLANG_CLUSTER_ROUTES.has(entry.route)) {
    hreflangs = INTERNATIONAL_HREFLANGS;
    enWithIntlHreflang += 1;
  } else if (PHASE_1_EN_TO_HI.has(entry.route)) {
    hreflangs = buildLanguagePairHreflangs(entry.route, PHASE_1_EN_TO_HI.get(entry.route));
    enWithPairHreflang += 1;
  } else {
    enWithoutHreflang += 1;
  }

  const html = renderMetaHtml({
    route: entry.route,
    title: entry.title,
    description: entry.description,
    lang: 'en',
    ogLocale: 'en_IN',
    ogLocaleAlternate: 'hi_IN',
    hreflangs,
  });

  writeRouteHtml(entry.route, html);
  enGenerated += 1;
}

let hiGenerated = 0;
for (const entry of HINDI_ROUTES_META) {
  const html = renderMetaHtml({
    route: entry.route,
    title: entry.title,
    description: entry.description,
    lang: 'hi',
    ogLocale: 'hi_IN',
    ogLocaleAlternate: 'en_IN',
    hreflangs: buildLanguagePairHreflangs(entry.enRoute, entry.route),
    jsonLdReplacement: buildHindiJsonLdScripts(entry),
  });

  writeRouteHtml(entry.route, html);
  hiGenerated += 1;
}

console.log(
  `prerender-meta: generated ${enGenerated + hiGenerated} static route HTML files (${enGenerated} EN [${enWithIntlHreflang} intl hreflang, ${enWithPairHreflang} EN/HI pair, ${enWithoutHreflang} none] + ${hiGenerated} HI [all EN/HI pair + localized JSON-LD]; total with dist/index.html = ${enGenerated + hiGenerated + 1}).`
);
