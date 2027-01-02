export type EmotionalBannerRouteKey =
  | 'home'
  | 'about'
  | 'services'
  | 'loveMatch'
  | 'stories'
  | 'booking'
  | 'contact';

export interface EmotionalQuoteItem {
  title: { en: string; hi: string };
  subtitle: { en: string; hi: string };
}

export type EmotionalQuotesMap = Record<EmotionalBannerRouteKey, EmotionalQuoteItem[]>;

export const EMOTIONAL_BANNER_PAGES: ReadonlyArray<{
  key: EmotionalBannerRouteKey;
  labelEn: string;
  labelHi: string;
}> = [
  { key: 'home', labelEn: 'Home', labelHi: 'मुख्य पृष्ठ' },
  { key: 'about', labelEn: 'About', labelHi: 'परिचय' },
  { key: 'services', labelEn: 'Services', labelHi: 'सेवाएँ' },
  { key: 'loveMatch', labelEn: 'Love Match', labelHi: 'गुण मिलान' },
  { key: 'stories', labelEn: 'Stories', labelHi: 'अनुभव' },
  { key: 'booking', labelEn: 'Booking', labelHi: 'बुकिंग' },
  { key: 'contact', labelEn: 'Contact', labelHi: 'संपर्क' },
];

export const DEFAULT_EMOTIONAL_QUOTES: EmotionalQuotesMap = {
  home: [
    {
      title: {
        en: 'Your Feelings Matter. Your Journey Matters.',
        hi: 'आपकी भावनाएँ मायने रखती हैं। आपकी जीवन यात्रा अनमोल है।',
      },
      subtitle: {
        en: 'A Private Space for Love, Relationships, Marriage & Life Guidance.',
        hi: 'प्रेम, रिश्ते, विवाह और जीवन मार्गदर्शन का शांत व गोपनीय स्थान।',
      },
    },
    {
      title: {
        en: 'When Your Heart Feels Heavy, Clarity Brings Peace.',
        hi: 'जब मन भारी लगे, सही मार्गदर्शन सुकून देता है।',
      },
      subtitle: {
        en: 'Calm, Judgment-Free Vedic Astrology Exclusively for Women.',
        hi: 'केवल महिलाओं के लिए धैर्यपूर्ण, भय-मुक्त वैदिक परामर्श।',
      },
    },
    {
      title: {
        en: 'Every Season of Life Holds a Quiet Purpose.',
        hi: 'जीवन का हर कठिन समय एक नए प्रकाश की ओर ले जाता है।',
      },
      subtitle: {
        en: 'Understand Your Timing With Compassion, Honesty & Privacy.',
        hi: 'अपनी दशा और सही समय को संवेदना व पूर्ण गोपनीयता के साथ समझें।',
      },
    },
  ],
  about: [
    {
      title: {
        en: 'A Little Understanding Can Mean So Much.',
        hi: 'थोड़ी सी सच्ची समझ बहुत बड़ा सहारा बनती है।',
      },
      subtitle: {
        en: 'Guided by Experience, Empathy, and Honest Respect for Every Woman’s Story.',
        hi: 'अनुभव, संवेदना और हर महिला की कहानी के सम्मान पर आधारित मार्गदर्शन।',
      },
    },
    {
      title: {
        en: 'Rooted in Tradition. Designed for Today’s Woman.',
        hi: 'वैदिक परंपरा की जड़ें, आज की नारी के लिए सरल समझ।',
      },
      subtitle: {
        en: 'Classical Haridwar Jyotisha Shared Calmly Without Fear or Confusion.',
        hi: 'हरिद्वार की शास्त्रीय ज्योतिष परंपरा — बिना किसी डर या भ्रम के।',
      },
    },
    {
      title: {
        en: 'You Deserve to Be Heard Without Judgment.',
        hi: 'आप बिना किसी झिझक के अपनी बात कहने की हक़दार हैं।',
      },
      subtitle: {
        en: 'Confidential Woman-to-Woman Conversations Across 28 Countries.',
        hi: 'भारत सहित 28 देशों की महिलाओं के लिए 100% गोपनीय परामर्श।',
      },
    },
  ],
  services: [
    {
      title: {
        en: 'Guidance for Every Question That Matters.',
        hi: 'आपके हर ज़रूरी प्रश्न के लिए शांत मार्गदर्शन।',
      },
      subtitle: {
        en: 'Seven Thoughtful Categories and Forty-Six Private Readings Tailored to Your Life.',
        hi: 'आपके जीवन के अनुसार 7 श्रेणियाँ और 46 गोपनीय परामर्श विकल्प।',
      },
    },
    {
      title: {
        en: 'From Love & Marriage to Career & Peace of Mind.',
        hi: 'प्रेम और विवाह से लेकर करियर और मानसिक शांति तक।',
      },
      subtitle: {
        en: 'Clear Vedic Insight That Helps You Choose Your Next Step Wisely.',
        hi: 'स्पष्ट वैदिक दृष्टिकोण जो आपका अगला कदम चुनने में मदद करे।',
      },
    },
    {
      title: {
        en: 'Simple Remedies. Honest Timing. Real Clarity.',
        hi: 'सरल उपाय। सही समय। सच्ची स्पष्टता।',
      },
      subtitle: {
        en: 'No Fear Labels, No Pressure — Only Practical Wisdom for Your Situation.',
        hi: 'कोई डराऊ दावा नहीं — केवल आपकी स्थिति के अनुरूप व्यावहारिक समाधान।',
      },
    },
  ],
  loveMatch: [
    {
      title: {
        en: 'Every Heart Deserves a Meaningful Connection.',
        hi: 'हर दिल एक सच्चे और सम्मानजनक साथ का हक़दार है।',
      },
      subtitle: {
        en: 'Honest Compatibility Insights Without Fear Labels or Unnecessary Doubts.',
        hi: 'बिना किसी भय या अनावश्यक शंका के ईमानदार गुण मिलान और समझ।',
      },
    },
    {
      title: {
        en: 'Numbers Guide the Start; Respect Builds the Marriage.',
        hi: 'गुण शुरुआत दिखाते हैं; आपसी सम्मान रिश्ता निभाता है।',
      },
      subtitle: {
        en: 'Balanced Lagna, Moon & Navamsha (D9) Perspective for Peace of Mind.',
        hi: 'मन की शांति के लिए लग्न, चंद्र और नवांश (D9) का संतुलित विश्लेषण।',
      },
    },
    {
      title: {
        en: 'Look Beyond One Label. See the Full Bond.',
        hi: 'सिर्फ़ एक शब्द से नहीं, पूरी कुंडली से रिश्ता समझें।',
      },
      subtitle: {
        en: 'Calm Explanations of Manglik Myths, Cancellation & Emotional Harmony.',
        hi: 'मांगलिक भ्रम, परिहार और भावनात्मक तालमेल की शांत व स्पष्ट व्याख्या।',
      },
    },
  ],
  stories: [
    {
      title: {
        en: 'Every Journey Has a Story Worth Sharing.',
        hi: 'हर सफ़र की अपनी एक अनमोल कहानी होती है।',
      },
      subtitle: {
        en: 'Real Reflections from Women Who Found Calm, Strength & Clarity.',
        hi: 'उन महिलाओं के अनुभव जिन्होंने धैर्य, संबल और मानसिक स्पष्टता पाई।',
      },
    },
    {
      title: {
        en: 'You Are Never Alone in What You Are Feeling.',
        hi: 'जो आप महसूस कर रही हैं, उसमें आप अकेली नहीं हैं।',
      },
      subtitle: {
        en: 'Shared Privately, Listened to Deeply, Guided Gently.',
        hi: 'निजी रूप से साझा की गई बातें, शांत सुनवाई और कोमल मार्गदर्शन।',
      },
    },
    {
      title: {
        en: 'Small Moments of Clarity Can Change Everything.',
        hi: 'सही समझ का एक पल पूरा दृष्टिकोण बदल सकता है।',
      },
      subtitle: {
        en: 'Honest Conversations Across India, UK, Canada, USA, UAE & Australia.',
        hi: 'भारत, UK, कनाडा, USA, UAE और ऑस्ट्रेलिया से सच्चे अनुभव।',
      },
    },
  ],
  booking: [
    {
      title: {
        en: 'Taking the First Step Is Often the Bravest One.',
        hi: 'पहला कदम उठाना अक्सर सबसे साहसी निर्णय होता है।',
      },
      subtitle: {
        en: 'Your Consultation Request Stays Completely Private & Respectful.',
        hi: 'आपका परामर्श अनुरोध पूरी तरह गोपनीय और सम्मानजनक रहता है।',
      },
    },
    {
      title: {
        en: 'Speak Freely. Move Forward Calmly.',
        hi: 'खुलकर बात करें। शांत मन से आगे बढ़ें।',
      },
      subtitle: {
        en: 'Flexible WhatsApp & Call Slots Across Indian and Global Time Zones.',
        hi: 'भारत और विदेश के समय अनुसार सुविधाजनक WhatsApp व कॉल स्लॉट।',
      },
    },
    {
      title: {
        en: 'A Quiet Conversation Can Bring the Answers You Seek.',
        hi: 'एक शांत बातचीत आपको वे उत्तर दे सकती है जिनकी तलाश है।',
      },
      subtitle: {
        en: 'No Pressure, No Hidden Terms — Everything Confirmed Clear on Call.',
        hi: 'कोई दबाव नहीं — सभी विवरण कॉल या WhatsApp पर स्पष्ट तय होते हैं।',
      },
    },
  ],
  contact: [
    {
      title: {
        en: 'We Are Just One Quiet Message Away.',
        hi: 'हम बस एक शांत संदेश की दूरी पर हैं।',
      },
      subtitle: {
        en: 'Reach Out Directly in English or Hindi — Zero Spam, Zero Leaks.',
        hi: 'हिंदी या अंग्रेज़ी में सीधे संपर्क करें — कोई स्पैम नहीं, पूर्ण गोपनीयता।',
      },
    },
    {
      title: {
        en: 'Your Privacy Is Always Protected Here.',
        hi: 'यहाँ आपकी गोपनीयता सदैव सुरक्षित रहती है।',
      },
      subtitle: {
        en: 'Handled Personally by Our Confidential Consultation Desk.',
        hi: 'हर संदेश हमारी गोपनीय महिला परामर्श डेस्क द्वारा ही देखा जाता है।',
      },
    },
    {
      title: {
        en: 'Have a Doubt Before Booking? Ask Us Gently.',
        hi: 'बुकिंग से पहले मन में कोई सवाल है? निःसंकोच पूछें।',
      },
      subtitle: {
        en: 'Warm, Patient Replies for Women in India and Worldwide.',
        hi: 'भारत व विश्वभर की महिलाओं के लिए धैर्यपूर्ण व सम्मानजनक उत्तर।',
      },
    },
  ],
};

/** Safely normalizes admin/DB emotional quotes payload with fallback to defaults. */
export function normalizeEmotionalQuotes(raw: unknown): EmotionalQuotesMap {
  const result: EmotionalQuotesMap = { ...DEFAULT_EMOTIONAL_QUOTES };
  if (!raw || typeof raw !== 'object') return result;
  const record = raw as Record<string, unknown>;
  for (const { key } of EMOTIONAL_BANNER_PAGES) {
    const items = record[key];
    if (!Array.isArray(items)) continue;
    const valid = items
      .filter((item): item is EmotionalQuoteItem => {
        if (!item || typeof item !== 'object') return false;
        const q = item as Partial<EmotionalQuoteItem>;
        return (
          typeof q.title?.en === 'string' &&
          typeof q.title?.hi === 'string' &&
          typeof q.subtitle?.en === 'string' &&
          typeof q.subtitle?.hi === 'string' &&
          (q.title.en.trim().length > 0 || q.title.hi.trim().length > 0)
        );
      })
      .map((item) => ({
        title: {
          en: item.title.en.trim(),
          hi: item.title.hi.trim(),
        },
        subtitle: {
          en: item.subtitle.en.trim(),
          hi: item.subtitle.hi.trim(),
        },
      }));
    if (valid.length > 0) {
      result[key] = valid;
    }
  }
  return result;
}

