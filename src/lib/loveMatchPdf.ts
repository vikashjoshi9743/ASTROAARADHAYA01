import type { LoveInsightBundle } from '@/src/data/loveInsightsData';
import { SITE_URL } from '@/src/lib/siteConfig';
import {
  ASTROLOGER_NAME,
  getDynamicContactEmail,
  getDynamicWhatsAppDisplayPhone,
} from '@/src/lib/whatsapp';

export interface LoveMatchPdfMetric {
  label: string;
  value: number;
}

export interface LoveMatchPdfTraitCard {
  heading: string;
  planet: string;
  vibe: string;
  strength: string;
}

export interface LoveMatchPdfPayload {
  kind: 'name' | 'moolank';
  lang: 'en' | 'hi';
  titleA: string;
  titleB: string;
  scoreLabel: string;
  subScoreLabel: string;
  badgeText: string;
  metrics?: LoveMatchPdfMetric[];
  traits?: LoveMatchPdfTraitCard[];
  insights: LoveInsightBundle;
  disclaimerEn: string;
  disclaimerHi: string;
  fileNameSlug: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function downloadLoveMatchPdf(payload: LoveMatchPdfPayload): Promise<void> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);

  const isHi = payload.lang === 'hi';
  const font = isHi
    ? "'Noto Sans Devanagari', 'Inter', system-ui, sans-serif"
    : "'Inter', system-ui, sans-serif";
  const bannerSrc = `${window.location.origin}/images/hero-astro-aaradhya-desktop.webp`;
  const logoSrc = `${window.location.origin}/images/astro-aaradhya-logo.png`;
  const host = SITE_URL.replace(/^https?:\/\//i, '');

  const reportHeading =
    payload.kind === 'name'
      ? isHi
        ? 'प्रेम सामंजस्य रिपोर्ट (नाम झलक)'
        : 'Love Harmony Report (Name Preview)'
      : isHi
        ? 'मूलांक प्रेम सामंजस्य रिपोर्ट'
        : 'Moolank Love Harmony Report';

  const metricsHtml = payload.metrics?.length
    ? `
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px;">
        ${payload.metrics
          .map(
            (m) => `
          <div style="background:#FFFDF9;border:1px solid #C89535;border-radius:10px;padding:10px 12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:600;color:#241937;margin-bottom:6px;">
              <span>${escapeHtml(m.label)}</span>
              <span style="color:#7B5613;">${m.value}%</span>
            </div>
            <div style="height:7px;border-radius:99px;background:#E8DCC5;overflow:hidden;">
              <div style="height:100%;width:${Math.max(0, Math.min(100, m.value))}%;background:linear-gradient(90deg,#C89535,#4B2E8A);border-radius:99px;"></div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `
    : '';

  const traitsHtml = payload.traits?.length
    ? `
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:14px;">
        ${payload.traits
          .map(
            (tr) => `
          <div style="background:#FFFDF9;border:1px solid #C89535;border-radius:12px;padding:12px 14px;">
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#7B5613;">${escapeHtml(tr.heading)}</div>
            <div style="font-size:13.5px;font-weight:700;color:#241937;margin-top:4px;">${escapeHtml(tr.planet)}</div>
            <div style="font-size:11.5px;color:#433A4B;margin-top:4px;line-height:1.5;">${escapeHtml(tr.vibe)}</div>
            <div style="font-size:11px;font-weight:600;color:#1B6B46;margin-top:6px;">${escapeHtml(tr.strength)}</div>
          </div>
        `
          )
          .join('')}
      </div>
    `
    : '';

  const positiveRows = payload.insights.positives
    .map(
      (item) =>
        `<li style="margin-bottom:6px;line-height:1.52;"><span style="color:#1B6B46;font-weight:700;margin-right:6px;">✓</span>${escapeHtml(isHi ? item.hi : item.en)}</li>`
    )
    .join('');

  const challengeRows = payload.insights.challenges
    .map(
      (item) =>
        `<li style="margin-bottom:6px;line-height:1.52;"><span style="color:#9E4B0F;font-weight:700;margin-right:6px;">!</span>${escapeHtml(isHi ? item.hi : item.en)}</li>`
    )
    .join('');

  const adviceRows = payload.insights.advice
    .map(
      (item) =>
        `<li style="margin-bottom:5px;line-height:1.52;"><span style="color:#4B2E8A;font-weight:700;margin-right:6px;">✦</span>${escapeHtml(isHi ? item.hi : item.en)}</li>`
    )
    .join('');

  const container = document.createElement('div');
  container.style.cssText = `position:fixed;left:-10000px;top:0;width:794px;background:#FFFDF9;font-family:${font};color:#241937;`;

  container.innerHTML = `
    <div data-pdf-page="1" style="width:794px;min-height:1123px;box-sizing:border-box;padding:28px 32px;background:#FFFDF9;display:flex;flex-direction:column;">
      <!-- Full-width Home Page Brand Banner & Astrologer Header -->
      <div style="padding-bottom:10px;border-bottom:2px solid #C89535;margin-bottom:14px;">
        <div style="margin-bottom:10px;border-radius:10px;overflow:hidden;border:1.5px solid #C89535;background:#241937;">
          <img src="${bannerSrc}" alt="ASTRO AARADHYA" style="width:100%;height:88px;object-fit:cover;object-position:center;display:block;" />
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <img src="${logoSrc}" alt="ASTRO AARADHYA" width="48" height="48" style="width:48px;height:48px;border-radius:10px;object-fit:contain;border:1px solid #C89535;background:#FCF7ED;padding:2px;" />
            <div>
              <div style="font-size:19px;font-weight:700;color:#241937;letter-spacing:0.04em;line-height:1.15;">ASTRO AARADHYA</div>
              <div style="font-size:10.5px;color:#7B5613;margin-top:2px;">${isHi ? 'वैदिक ज्योतिष एवं संबंध मार्गदर्शन · हरिद्वार, भारत' : 'Vedic Astrology & Relationship Guidance · Haridwar, India'}</div>
            </div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:13.5px;font-weight:700;color:#4B2E8A;">${escapeHtml(reportHeading)}</div>
            <div style="font-size:10px;color:#6E6178;margin-top:2px;">${isHi ? '100% गोपनीय · महिलाओं हेतु समर्पित' : '100% Private · Dedicated to Women'}</div>
          </div>
        </div>
        <div style="margin-top:8px;padding:6px 12px;border-radius:8px;background:#241937;color:#FCF7ED;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:10px;">
          <span><strong style="color:#E6C272;">WhatsApp:</strong> ${escapeHtml(getDynamicWhatsAppDisplayPhone())}</span>
          <span><strong style="color:#E6C272;">Email:</strong> ${escapeHtml(getDynamicContactEmail())}</span>
          <span><strong style="color:#E6C272;">Web:</strong> ${escapeHtml(host)}</span>
        </div>
      </div>

      <!-- Score Hero Box -->
      <div style="background:#F7EFE1;border:1.5px solid #C89535;border-radius:14px;padding:16px 18px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <div>
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#9E4B0F;">${escapeHtml(payload.badgeText)}</div>
            <div style="font-size:21px;font-weight:700;color:#241937;margin-top:4px;">${escapeHtml(payload.titleA)} <span style="color:#9E4B0F;">&amp;</span> ${escapeHtml(payload.titleB)}</div>
            <div style="font-size:12.5px;font-weight:700;color:#4B2E8A;margin-top:4px;">${escapeHtml(isHi ? payload.insights.tierTitle.hi : payload.insights.tierTitle.en)}</div>
          </div>
          <div style="text-align:right;background:#241937;color:#FCF7ED;border:1.5px solid #C89535;border-radius:12px;padding:10px 16px;min-width:110px;">
            <div style="font-size:24px;font-weight:700;color:#E6C272;line-height:1.05;">${escapeHtml(payload.scoreLabel)}</div>
            <div style="font-size:10px;color:#F5EAD5;margin-top:3px;">${escapeHtml(payload.subScoreLabel)}</div>
          </div>
        </div>
        <p style="font-size:12px;color:#352C40;line-height:1.6;margin:10px 0 0 0;padding-top:10px;border-top:1px solid #C89535;">
          ${escapeHtml(isHi ? payload.insights.summary.hi : payload.insights.summary.en)}
        </p>
        ${metricsHtml}
        ${traitsHtml}
      </div>

      <!-- Positive & Negative / Watch-Out Side-by-Side -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;">
        <div style="background:#F2FAF5;border:1.5px solid #1B6B46;border-radius:12px;padding:13px 15px;">
          <div style="font-size:12.5px;font-weight:700;color:#1B6B46;margin-bottom:8px;padding-bottom:5px;border-bottom:1px solid rgba(27,107,70,0.25);">
            ${isHi ? '✓ सकारात्मक पक्ष (रिश्ते की ताकत)' : '✓ Positive Strengths'}
          </div>
          <ul style="list-style:none;padding:0;margin:0;font-size:11.5px;color:#241937;">
            ${positiveRows}
          </ul>
        </div>

        <div style="background:#FFF6F0;border:1.5px solid #9E4B0F;border-radius:12px;padding:13px 15px;">
          <div style="font-size:12.5px;font-weight:700;color:#9E4B0F;margin-bottom:8px;padding-bottom:5px;border-bottom:1px solid rgba(158,75,15,0.25);">
            ${isHi ? '! सावधानी व चुनौतियाँ (Watch-Outs)' : '! Challenges & Watch-Outs'}
          </div>
          <ul style="list-style:none;padding:0;margin:0;font-size:11.5px;color:#241937;">
            ${challengeRows}
          </ul>
        </div>
      </div>

      <!-- Practical Advice Box -->
      <div style="background:#F4EEF9;border:1.5px solid #4B2E8A;border-radius:12px;padding:13px 15px;margin-bottom:14px;">
        <div style="font-size:12.5px;font-weight:700;color:#4B2E8A;margin-bottom:8px;">
          ${isHi ? '✦ एस्ट्रो आराध्या की सलाह (क्या करें)' : '✦ Guidance & Next Steps'}
        </div>
        <ul style="list-style:none;padding:0;margin:0;font-size:11.5px;color:#241937;">
          ${adviceRows}
        </ul>
      </div>

      <!-- Honest Note -->
      <div style="background:#FCF7ED;border:1px solid #C89535;border-radius:10px;padding:10px 14px;font-size:10.5px;color:#433A4B;line-height:1.55;margin-bottom:12px;">
        <strong style="color:#241937;">${isHi ? 'महत्वपूर्ण सूचना:' : 'Important Note:'}</strong>
        ${escapeHtml(isHi ? payload.disclaimerHi : payload.disclaimerEn)}
      </div>

      <!-- Astrologer CTA Card -->
      <div style="background:#241937;color:#FCF7ED;border:1.5px solid #C89535;border-radius:12px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:11px;">
        <div>
          <div style="font-size:13px;font-weight:700;color:#E6C272;">${isHi ? `${ASTROLOGER_NAME.hi} — निजी वैदिक ज्योतिष परामर्श` : `${ASTROLOGER_NAME.en} — Private Vedic Astrology Consultation`}</div>
          <div style="color:#F5EAD5;margin-top:2px;">${isHi ? 'सटीक विवाह, प्रेम, 36-गुण कुंडली मिलान व दशा विश्लेषण हेतु संपर्क करें' : 'For exact love, marriage, 36-Guna Kundli matching & Dasha timing'}</div>
        </div>
        <div style="text-align:right;line-height:1.6;white-space:nowrap;">
          <div><strong style="color:#E6C272;">WhatsApp:</strong> ${escapeHtml(getDynamicWhatsAppDisplayPhone())}</div>
          <div><strong style="color:#E6C272;">Email:</strong> ${escapeHtml(getDynamicContactEmail())}</div>
        </div>
      </div>

      <!-- Footer -->
      <div style="margin-top:auto;padding-top:10px;border-top:1px solid #C89535;display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#6E6178;gap:8px;">
        <span>${isHi ? `${ASTROLOGER_NAME.hi} · हरिद्वार, भारत · ${escapeHtml(getDynamicWhatsAppDisplayPhone())}` : `${ASTROLOGER_NAME.en} · Haridwar, India · ${escapeHtml(getDynamicWhatsAppDisplayPhone())}`}</span>
        <span>${isHi ? 'पृष्ठ 1 / 1' : 'Page 1 of 1'} · ${escapeHtml(host)}</span>
      </div>
    </div>
  `;

  document.body.appendChild(container);

  try {
    const imgs = Array.from(container.querySelectorAll('img'));
    await Promise.all(
      imgs.map(async (img) => {
        if (!img.complete) {
          await new Promise<void>((resolve) => {
            img.addEventListener('load', () => resolve(), { once: true });
            img.addEventListener('error', () => resolve(), { once: true });
          });
        }
        if (typeof img.decode === 'function') {
          await img.decode().catch(() => undefined);
        }
      })
    );

    const pageEl = container.querySelector<HTMLElement>('[data-pdf-page="1"]');
    if (!pageEl) return;

    const canvas = await html2canvas(pageEl, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#FFFDF9',
      logging: false,
    });

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    pdf.addImage(
      canvas.toDataURL('image/jpeg', 0.92),
      'JPEG',
      0,
      0,
      imgWidth,
      Math.min(imgHeight, 297),
      undefined,
      'FAST'
    );

    const safeSlug = payload.fileNameSlug
      .trim()
      .replace(/[^a-zA-Z0-9\u0900-\u097F]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'Match';

    pdf.save(`Astro-Aaradhya-Love-Match-${safeSlug}-${payload.lang}.pdf`);
  } finally {
    container.remove();
  }
}
