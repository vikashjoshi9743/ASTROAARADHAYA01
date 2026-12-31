/**
 * WhatsApp Consultation & Astrology Booking Helper
 * Uses standard safe wa.me universal links via <a target="_blank" rel="noopener noreferrer">
 * (avoids window.open inside iframe containers).
 */
export const ASTROLOGER_NAME = {
  en: 'Astro Aaradhya',
  hi: 'एस्ट्रो आराध्या',
};

export const WHATSAPP_DISPLAY_PHONE = '+91 79868 77465';
export const WHATSAPP_RAW_NUMBER = '917986877465';
export const CONTACT_EMAIL = 'ASTROAARADHYA@GMAIL.COM';
export const SERVICE_REGION = {
  en: 'Haridwar, Uttarakhand, India · Online Worldwide (UK, USA, Canada, UAE, Australia)',
  hi: 'हरिद्वार, उत्तराखंड, भारत · विश्वव्यापी ऑनलाइन सेवा (UK, USA, Canada, UAE, Australia)',
};

let runtimeWhatsAppRaw = WHATSAPP_RAW_NUMBER;
let runtimeWhatsAppDisplay = WHATSAPP_DISPLAY_PHONE;
let runtimeContactEmail = CONTACT_EMAIL;

export function setDynamicWhatsAppRawNumber(rawDigits: string): void {
  const digits = rawDigits.replace(/\D/g, '');
  if (digits.length >= 8 && digits.length <= 15) {
    runtimeWhatsAppRaw = digits;
  }
}

export function setDynamicWhatsAppDisplayPhone(displayPhone: string): void {
  const trimmed = displayPhone.trim();
  if (trimmed.length >= 5 && trimmed.length <= 32) {
    runtimeWhatsAppDisplay = trimmed;
  }
}

export function getDynamicWhatsAppDisplayPhone(): string {
  return runtimeWhatsAppDisplay;
}

export function setDynamicContactEmail(email: string): void {
  const trimmed = email.trim();
  if (trimmed.length >= 5 && trimmed.includes('@')) {
    runtimeContactEmail = trimmed;
  }
}

export function getDynamicContactEmail(): string {
  return runtimeContactEmail;
}

export function buildWhatsAppUrl(customMessage?: string): string {
  const defaultMsg =
    'Namaste Aaradhya Ji, I would like a personal Vedic Astrology consultation from Astro Aaradhya.';
  const text = encodeURIComponent(customMessage?.trim() || defaultMsg);
  return `https://wa.me/${runtimeWhatsAppRaw}?text=${text}`;
}
