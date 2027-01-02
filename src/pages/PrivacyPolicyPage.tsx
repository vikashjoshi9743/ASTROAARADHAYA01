import { Lock, Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Container } from '@/src/components/common/Container';
import { EditorialBanner } from '@/src/components/common/EditorialBanner';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useSiteContent } from '@/src/contexts/SiteContentContext';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import {
  buildLanguagePairHreflangs,
  localizePath,
  ROUTES,
} from '@/src/lib/routes';
import { buildWhatsAppUrl } from '@/src/lib/whatsapp';

const POLICY_SECTIONS = [
  {
    id: 'who-we-are',
    title: {
      en: '1. Who We Are & Scope',
      hi: '1. परिचय एवं दायरा',
    },
    body: {
      en: 'ASTRO AARADHYA provides private woman-to-woman Vedic astrology, Kundli analysis, Tarot guidance, numerology, and Vastu consultation services online for women in India and worldwide. This Privacy Policy explains how personal details shared through our website, forms, or WhatsApp are collected, protected, and deleted.',
      hi: 'ASTRO AARADHYA (एस्ट्रो आराध्या) भारत एवं विश्वभर की महिलाओं के लिए निजी वैदिक ज्योतिष, कुंडली विश्लेषण, टैरो, अंकज्योतिष व वास्तु परामर्श प्रदान करता है। यह गोपनीयता नीति बताती है कि आपकी जानकारी कैसे सुरक्षित रखी जाती है।',
    },
  },
  {
    id: 'data-collected',
    title: {
      en: '2. Information You Voluntarily Share',
      hi: '2. आपके द्वारा साझा की गई जानकारी',
    },
    body: {
      en: 'When you submit a booking or contact form, or message us directly on WhatsApp, you may voluntarily share your first name or full name, phone/WhatsApp number or email address, birth date/time/place, and your consultation question. You may always use only your first name if you prefer additional comfort. We never ask for passwords, banking PINs, OTPs, or government ID numbers.',
      hi: 'बुकिंग या संपर्क फ़ॉर्म भरते समय अथवा WhatsApp पर संदेश भेजते समय आप स्वेच्छा से अपना नाम, फ़ोन/WhatsApp नंबर या ईमेल, जन्म तिथि/समय/स्थान और परामर्श प्रश्न साझा करती हैं। हम कभी भी पासवर्ड, OTP, बैंक पिन या सरकारी पहचान पत्र नहीं माँगते।',
    },
  },
  {
    id: 'how-used',
    title: {
      en: '3. How Your Details Are Used',
      hi: '3. जानकारी का उपयोग',
    },
    body: {
      en: 'Your information is used strictly to prepare your astrological chart, schedule your requested reading slot, and respond privately to your questions. We do not sell, rent, trade, or share your phone number, story, or birth chart with marketers, brokers, family members, or unrelated third parties. Zero spam calls or promotional mass texts are sent.',
      hi: 'आपकी जानकारी का उपयोग केवल कुंडली तैयार करने, परामर्श समय तय करने और आपके प्रश्नों का निजी उत्तर देने के लिए किया जाता है। हम आपका नंबर, कहानी या कुंडली किसी भी मार्केटर, परिवार के सदस्य या तीसरे पक्ष को कभी साझा या बेचते नहीं हैं।',
    },
  },
  {
    id: 'cookies-ads',
    title: {
      en: '4. Cookies, Local Storage & Advertising',
      hi: '4. कुकीज़, लोकल स्टोरेज एवं विज्ञापन',
    },
    body: {
      en: 'This website stores your preferred display language (English or Hindi) in browser session storage for the current browsing session, and saves your cookie choice in local storage (astro_aaradhya_consent_v1). When you submit a booking, contact, introductory inquiry, or client review form on this website, the details you enter are stored securely in our private database solely to respond to your consultation request and moderate approved reviews, alongside preparing an optional WhatsApp or email draft. Google Analytics 4 (G-KB1V2TRF43) and Google Tag Manager (GTM-K3RZ4JR7) run with Google Consent Mode v2 defaults: analytics cookies (analytics_storage) remain denied until you click “Accept all” on the cookie banner, and advertising consent signals (ad_storage, ad_user_data, ad_personalization) stay denied. If you click “Reject non-essential”, analytics storage remains denied. They never receive your private Kundli notes or WhatsApp messages. You can change your choice at any time by clearing site data in your browser settings.',
      hi: 'यह वेबसाइट आपके वर्तमान ब्राउज़िंग सत्र के लिए पसंदीदा भाषा (अंग्रेज़ी या हिन्दी) ब्राउज़र सेशन स्टोरेज में और आपकी कुकी पसंद लोकल स्टोरेज (astro_aaradhya_consent_v1) में सहेजती है। जब आप इस वेबसाइट पर बुकिंग, संपर्क, प्रारंभिक पूछताछ या समीक्षा (review) फ़ॉर्म जमा करती हैं, तो आपके द्वारा दर्ज की गई जानकारी केवल आपके परामर्श अनुरोध का उत्तर देने और समीक्षा अनुमोदन हेतु हमारे निजी सुरक्षित डेटाबेस में सहेजी जाती है, साथ ही वैकल्पिक WhatsApp या ईमेल ड्राफ़्ट भी तैयार होता है। Google Analytics 4 (G-KB1V2TRF43) और Google Tag Manager (GTM-K3RZ4JR7) Google Consent Mode v2 के साथ चलते हैं: जब तक आप कुकी बैनर पर “सभी स्वीकार करें” नहीं चुनतीं, तब तक एनालिटिक्स कुकीज़ (analytics_storage) अस्वीकृत रहती हैं और विज्ञापन सिग्नल (ad_storage, ad_user_data, ad_personalization) सदैव अस्वीकृत रहते हैं। “अनावश्यक अस्वीकार करें” चुनने पर एनालिटिक्स स्टोरेज अस्वीकृत ही रहता है। इन्हें आपकी निजी कुंडली जानकारी या WhatsApp संदेश कभी नहीं भेजे जाते। आप अपने ब्राउज़र की साइट-डेटा सेटिंग्स साफ़ करके कभी भी अपनी पसंद बदल सकती हैं।',
    },
  },
  {
    id: 'third-parties',
    title: {
      en: '5. WhatsApp & External Communication Links',
      hi: '5. WhatsApp एवं बाहरी लिंक',
    },
    body: {
      en: 'Clicking a WhatsApp button opens a standard wa.me link governed by WhatsApp’s own privacy and encryption policies. Messages sent to Astro Aaradhya are handled confidentially by our female-led consultation desk only.',
      hi: 'WhatsApp बटन पर क्लिक करने पर आप WhatsApp की अपनी गोपनीयता व एन्क्रिप्शन नीति के अंतर्गत संवाद करती हैं। एस्ट्रो आराध्या को भेजे गए सभी संदेश केवल हमारी महिला परामर्श डेस्क द्वारा गोपनीय रखे जाते हैं।',
    },
  },
  {
    id: 'retention-deletion',
    title: {
      en: '6. Data Retention & Instant Deletion Rights',
      hi: '6. डेटा संरक्षण व हटाने का अधिकार',
    },
    body: {
      en: 'In alignment with India’s Digital Personal Data Protection (DPDP) Act principles and global privacy expectations (GDPR), you may request correction or complete deletion of your contact info, birth details, or chat history at any time. Simply send "Delete my details" on WhatsApp and we will remove your records promptly.',
      hi: 'भारत के डिजिटल व्यक्तिगत डेटा संरक्षण (DPDP) सिद्धांतों व वैश्विक गोपनीयता मानकों के अनुसार, आप कभी भी अपनी जानकारी सुधारने या पूरी तरह हटाने का अनुरोध कर सकती हैं। WhatsApp पर "मेरा डेटा हटा दें" लिखें।',
    },
  },
  {
    id: 'children-privacy',
    title: {
      en: '7. Age Requirement',
      hi: '7. आयु सीमा',
    },
    body: {
      en: 'Independent consultations are intended for individuals aged 18 and above. If a minor requires astrological or academic guidance, a parent or legal guardian should initiate communication on their behalf.',
      hi: 'स्वतंत्र परामर्श 18 वर्ष या उससे अधिक आयु के व्यक्तियों के लिए है। नाबालिगों के लिए अभिभावक की सहमति या माध्यम से ही संपर्क किया जाना चाहिए।',
    },
  },
] as const;

export function PrivacyPolicyPage() {
  const { language, t } = useLanguage();
  const { settings } = useSiteContent();

  useDocumentTitle(
    language === 'hi'
      ? 'गोपनीयता नीति | ASTRO AARADHYA — एस्ट्रो आराध्या'
      : 'Privacy Policy | ASTRO AARADHYA',
    language === 'hi'
      ? 'ASTRO AARADHYA की औपचारिक गोपनीयता नीति: डेटा सुरक्षा, कुकीज़, WhatsApp गोपनीयता और डेटा हटाने के आपके अधिकार।'
      : 'Official Privacy Policy for ASTRO AARADHYA. Learn how personal details, cookies, WhatsApp chats, and deletion requests are protected.',
    {
      lang: language,
      canonicalPath: localizePath(ROUTES.privacyPolicy, language),
      hreflangs: buildLanguagePairHreflangs(ROUTES.privacyPolicy),
    }
  );

  return (
    <div className="bg-[#FCF7ED]">
      <EditorialBanner
        breadcrumbs={[
          { label: language === 'hi' ? 'मुख्य पृष्ठ' : 'Home', to: localizePath(ROUTES.home, language) },
          { label: language === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy' },
        ]}
        kicker={language === 'hi' ? 'औपचारिक गोपनीयता नीति' : 'LEGAL & DATA PROTECTION'}
        sanskrit="गोपनीयता एवं विश्वास नीति"
        title={language === 'hi' ? 'गोपनीयता नीति (Privacy Policy)' : 'Privacy Policy'}
        description={
          language === 'hi'
            ? 'प्रभावी तिथि: दिसंबर 2026 · महिलाओं एवं युवतियों के व्यक्तिगत डेटा, जन्म विवरण और निजी संवाद की सुरक्षा के लिए हमारी स्पष्ट नीति।'
            : 'Effective Date: December 2026 · Clear, transparent standards explaining how ASTRO AARADHYA protects your contact details, birth data, and private questions.'
        }
        imageSrc="/src/assets/images/personal_spiritual_growth_1797848992144.webp"
        imageAlt={
          language === 'hi'
            ? 'शांत और सुरक्षित महिला परामर्श वातावरण'
            : 'Serene journaling desk symbolizing calm privacy and trust'
        }
        imageAspect="fourThree"
        imageCaption={
          language === 'hi'
            ? 'डेटा कभी बेचा या साझा नहीं किया जाता'
            : 'Zero Data Selling · Deleted Anytime on Request'
        }
        isHindi={language === 'hi'}
      />

      <section className="py-6 sm:py-8 lg:py-10 bg-[#FCF7ED] border-b border-[#C89535]/25">
        <Container className="max-w-4xl space-y-6">
          <div className="rounded-2xl border border-[#8F7448] bg-[#F7EFE1] p-5 sm:p-6 flex items-start gap-3.5">
            <ShieldCheck className="w-5 h-5 text-[#1B6B46] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-sm text-[#241937] leading-[1.68]">
              {language === 'hi'
                ? 'सरल शब्दों में: आपकी जानकारी केवल एस्ट्रो आराध्या द्वारा आपके परामर्श हेतु पढ़ी जाती है। कोई स्पैम कॉल नहीं, कोई डेटा बिक्री नहीं, और अनुरोध पर आपका सारा रिकॉर्ड तुरंत हटा दिया जाता है।'
                : 'In plain words: only Astro Aaradhya reads your consultation request. Zero spam, zero data selling, zero sharing with family or advertisers, and complete deletion whenever you ask.'}
            </p>
          </div>

          <div className="space-y-4">
            {POLICY_SECTIONS.map((sec) => (
              <article key={sec.id} className="editorial-card rounded-2xl p-6 sm:p-7 bg-[#FFFDF9] space-y-2.5">
                <h2
                  className={`text-lg sm:text-xl font-semibold text-[#241937] ${
                    language === 'hi' ? 'font-hindi' : 'font-editorial'
                  }`}
                >
                  {t(sec.title)}
                </h2>
                <p className="text-sm text-[#433A4B] leading-[1.75]">{t(sec.body)}</p>
              </article>
            ))}
          </div>

          {/* Contact & Grievance Officer Card */}
          <div className="editorial-card rounded-2xl p-6 sm:p-7 bg-[#F7EFE1] space-y-4">
            <h2
              className={`text-lg sm:text-xl font-semibold text-[#241937] ${
                language === 'hi' ? 'font-hindi' : 'font-editorial'
              }`}
            >
              {language === 'hi'
                ? '8. गोपनीयता संपर्क व डेटा अनुरोध'
                : '8. Privacy Contact & Deletion Requests'}
            </h2>
            <p className="text-sm text-[#433A4B] leading-[1.7]">
              {language === 'hi'
                ? 'इस नीति या अपने डेटा से जुड़े किसी भी प्रश्न अथवा हटाने के अनुरोध के लिए संपर्क करें:'
                : 'For any questions about this policy or to request deletion of your shared information, please contact:'}
            </p>
            <div className="space-y-2 text-sm text-[#241937]">
              <p className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#1B6B46] shrink-0" aria-hidden="true" />
                <a
                  href={buildWhatsAppUrl('Namaste, I have a privacy or data deletion request.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium tabular-nums hover:text-[#1B6B46] transition-colors"
                >
                  WhatsApp · {settings.whatsappDisplayPhone}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#7B5613] shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="font-medium hover:text-[#7B5613] transition-colors break-all"
                >
                  {settings.contactEmail}
                </a>
              </p>
              <p className="flex items-center gap-2.5 text-xs sm:text-sm text-[#433A4B]">
                <Lock className="w-4 h-4 text-[#7B5613] shrink-0" aria-hidden="true" />
                <span>{t(settings.serviceRegion)}</span>
              </p>
            </div>
            <div className="pt-2 flex flex-wrap gap-4 text-xs sm:text-sm font-medium">
              <Link
                to={localizePath(ROUTES.terms, language)}
                className="text-[#7B5613] underline underline-offset-4 hover:text-[#241937]"
              >
                {language === 'hi' ? 'नियम व अस्वीकरण देखें' : 'Read Terms & Disclaimer'}
              </Link>
              <Link
                to={localizePath(ROUTES.privacyFaq, language)}
                className="text-[#7B5613] underline underline-offset-4 hover:text-[#241937]"
              >
                {language === 'hi' ? 'महिला सुरक्षा व FAQ देखें' : 'Visit Privacy & FAQ'}
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
