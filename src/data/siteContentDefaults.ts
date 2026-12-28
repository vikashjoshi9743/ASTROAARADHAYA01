import type { LocalizedText } from '@/src/types/i18n';
import {
  FOUNDER_TIMELINE,
  IMPACT_STATS,
  SERVICE_FAQS,
  type FaqItem,
  type ImpactStatItem,
  type TimelineMilestone,
} from '@/src/data/astrologerShowcaseData';
import {
  CLIENT_REVIEWS,
  type ReviewLanguage,
} from '@/src/data/reviewsSeedData';
import { SEO_GUIDES, type GuideSection, type SeoGuideArticle } from '@/src/data/seoGuidesData';
import { CATEGORIZED_FAQS, type CategorizedFaqItem } from '@/src/data/womenSanctuaryData';

export interface SiteSettingsConfig {
  version: number;
  updated_at: string;
  whatsappDisplayPhone: string;
  whatsappRawNumber: string;
  contactEmail: string;
  serviceRegion: LocalizedText;
  consultationHours: LocalizedText;
  cutoffHourIst: number;
  cutoffMinuteIst: number;
  introModal: {
    badge: LocalizedText;
    title: LocalizedText;
    subtitle: LocalizedText;
    ctaLabel: LocalizedText;
  };
  socialLinks: {
    instagram: string;
    youtube: string;
    facebook: string;
  };
  impactStats: ImpactStatItem[];
  founderTimeline: TimelineMilestone[];
}

export interface ManagedReviewRecord {
  id: string;
  name: string;
  city: string;
  country: string;
  language: ReviewLanguage;
  rating?: number;
  topic?: string;
  comment: string;
  createdAt: string;
  source?: 'WhatsApp' | 'Website';
  is_published: boolean;
  is_featured: boolean;
}

export interface ManagedServiceFaqRecord extends FaqItem {
  sort_order: number;
  is_active: boolean;
}

export interface ManagedCategorizedFaqRecord extends CategorizedFaqItem {
  sort_order: number;
  is_active: boolean;
}

export interface SiteFaqsConfig {
  version: number;
  updated_at: string;
  serviceFaqs: ManagedServiceFaqRecord[];
  categorizedFaqs: ManagedCategorizedFaqRecord[];
}

export interface ManagedGuideRecord extends SeoGuideArticle {
  sort_order: number;
  is_published: boolean;
  updated_at: string;
}

export type LeadStatus = 'new' | 'contacted' | 'booked' | 'closed';
export type LeadSource = 'booking' | 'contact' | 'intro_modal';

export interface LeadInquiryRecord {
  id: string;
  refId: string;
  source: LeadSource;
  name: string;
  contact: string;
  city: string;
  serviceLabel: string;
  modeLabel: string;
  preferredDate: string;
  birthDetails: string;
  message: string;
  status: LeadStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ManagedGuideSection extends GuideSection {}

export const DEFAULT_SITE_SETTINGS: SiteSettingsConfig = {
  version: 1,
  updated_at: '2026-01-01T00:00:00.000Z',
  whatsappDisplayPhone: '+91 79868 77465',
  whatsappRawNumber: '917986877465',
  contactEmail: 'ASTROAARADHYA@GMAIL.COM',
  serviceRegion: {
    en: 'Haridwar, Uttarakhand, India · Online Worldwide (UK, USA, Canada, UAE, Australia)',
    hi: 'हरिद्वार, उत्तराखंड, भारत · विश्वव्यापी ऑनलाइन सेवा (UK, USA, Canada, UAE, Australia)',
  },
  consultationHours: {
    en: '08:30 AM – 09:30 PM IST (Flexible Global Slots)',
    hi: 'सुबह 08:30 – रात्रि 09:30 IST (विदेश स्लॉट उपलब्ध)',
  },
  cutoffHourIst: 21,
  cutoffMinuteIst: 30,
  introModal: {
    badge: { en: 'First-Time Women Visitors', hi: 'केवल महिलाओं हेतु' },
    title: { en: 'Free 10-Min First Clarity Intro', hi: 'फ़्री 10-मिनट पहला परिचय कॉल' },
    subtitle: {
      en: 'Share your main question in 30 seconds. Daily private batch closes at 9:30 PM IST.',
      hi: '30 सेकंड में अपनी मुख्य चिंता लिखें। दैनिक बैच रात्रि 9:30 IST तक खुला है।',
    },
    ctaLabel: { en: 'Claim Free 10-Min Intro', hi: 'फ़्री 10-मिनट परिचय प्राप्त करें' },
  },
  socialLinks: {
    instagram: '',
    youtube: '',
    facebook: '',
  },
  impactStats: IMPACT_STATS.map((item) => ({
    id: item.id,
    value: item.value,
    label: { ...item.label },
    sublabel: { ...item.sublabel },
  })),
  founderTimeline: FOUNDER_TIMELINE.map((item) => ({
    year: item.year,
    title: { ...item.title },
    subtitle: { ...item.subtitle },
    description: { ...item.description },
  })),
};

export const DEFAULT_REVIEWS: ManagedReviewRecord[] = CLIENT_REVIEWS.map((r, idx) => ({
  id: r.id,
  name: r.name,
  city: r.city ?? '',
  country: r.country,
  language: r.language,
  ...(typeof r.rating === 'number' ? { rating: r.rating } : {}),
  ...(r.topic ? { topic: r.topic } : {}),
  comment: r.comment,
  createdAt: r.createdAt ?? '2026-01-01',
  source: r.source ?? 'WhatsApp',
  is_published: true,
  is_featured: idx < 6,
}));

export const DEFAULT_SITE_FAQS: SiteFaqsConfig = {
  version: 1,
  updated_at: '2026-01-01T00:00:00.000Z',
  serviceFaqs: SERVICE_FAQS.map((item, idx) => ({
    id: item.id,
    question: { ...item.question },
    answer: { ...item.answer },
    sort_order: idx,
    is_active: true,
  })),
  categorizedFaqs: CATEGORIZED_FAQS.map((item, idx) => ({
    id: item.id,
    category: item.category,
    question: { ...item.question },
    answer: { ...item.answer },
    sort_order: idx,
    is_active: true,
  })),
};

export const DEFAULT_GUIDES: ManagedGuideRecord[] = SEO_GUIDES.map((g, idx) => ({
  ...g,
  clusterLabel: { ...g.clusterLabel },
  readTime: { ...g.readTime },
  imageAlt: { ...g.imageAlt },
  title: { ...g.title },
  seoTitle: { ...g.seoTitle },
  seoDescription: { ...g.seoDescription },
  summary: { ...g.summary },
  sections: g.sections.map((s) => ({
    heading: { ...s.heading },
    paragraphs: s.paragraphs.map((p) => ({ ...p })),
  })),
  faq: {
    q: { ...g.faq.q },
    a: { ...g.faq.a },
  },
  relatedServiceLabel: { ...g.relatedServiceLabel },
  sort_order: idx,
  is_published: true,
  updated_at: '2026-01-01T00:00:00.000Z',
}));
