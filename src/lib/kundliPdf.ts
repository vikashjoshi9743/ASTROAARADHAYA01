import { getKundliSummaryInsights } from '@/src/data/loveInsightsData';
import {
  formatChartDate,
  PLANET_META,
  RASHIS,
  type KundliResult,
  type PlanetKey,
} from '@/src/lib/kundliEngine';
import { SITE_URL } from '@/src/lib/siteConfig';
import {
  ASTROLOGER_NAME,
  getDynamicContactEmail,
  getDynamicWhatsAppDisplayPhone,
} from '@/src/lib/whatsapp';

const NORTH_COORDS: Record<number, { px: number; py: number; rx: number; ry: number }> = {
  1: { px: 200, py: 102, rx: 200, ry: 170 },
  2: { px: 105, py: 52, rx: 105, ry: 90 },
  3: { px: 54, py: 105, rx: 86, ry: 105 },
  4: { px: 104, py: 200, rx: 168, ry: 200 },
  5: { px: 54, py: 295, rx: 86, ry: 295 },
  6: { px: 105, py: 348, rx: 105, ry: 314 },
  7: { px: 200, py: 298, rx: 200, ry: 235 },
  8: { px: 295, py: 348, rx: 295, ry: 314 },
  9: { px: 346, py: 295, rx: 314, ry: 295 },
  10: { px: 296, py: 200, rx: 232, ry: 200 },
  11: { px: 346, py: 105, rx: 314, ry: 105 },
  12: { px: 295, py: 52, rx: 295, ry: 90 },
};

const SOUTH_CELLS = [
  { rashiIndex: 11, row: 0, col: 0 },
  { rashiIndex: 0, row: 0, col: 1 },
  { rashiIndex: 1, row: 0, col: 2 },
  { rashiIndex: 2, row: 0, col: 3 },
  { rashiIndex: 3, row: 1, col: 3 },
  { rashiIndex: 4, row: 2, col: 3 },
  { rashiIndex: 5, row: 3, col: 3 },
  { rashiIndex: 6, row: 3, col: 2 },
  { rashiIndex: 7, row: 3, col: 1 },
  { rashiIndex: 8, row: 3, col: 0 },
  { rashiIndex: 9, row: 2, col: 0 },
  { rashiIndex: 10, row: 1, col: 0 },
];

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function planetToken(key: PlanetKey, isRetrograde: boolean, lang: 'en' | 'hi'): string {
  const base = lang === 'hi' ? PLANET_META[key].abbrHi : PLANET_META[key].abbrEn;
  if (!isRetrograde || key === 'Rahu' || key === 'Ketu') return base;
  return lang === 'hi' ? `${base}(व)` : `${base}(R)`;
}

function chunk(items: string[], size = 2): string[] {
  const out: string[] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size).join(' '));
  return out;
}

function buildNorthSvgString(
  result: KundliResult,
  lang: 'en' | 'hi',
  chartType: 'd1' | 'd9',
  sizePx = 228
): string {
  const houses = chartType === 'd1' ? result.d1Houses : result.d9Houses;
  const retroMap = new Map(result.planets.map((p) => [p.key, p.isRetrograde]));
  const ascLabel = lang === 'hi' ? 'लग्न' : 'Asc';
  const font = lang === 'hi' ? "'Noto Sans Devanagari', 'Inter', sans-serif" : "'Inter', sans-serif";

  const labels = houses
    .map((h) => {
      const c = NORTH_COORDS[h.houseNumber];
      const tokens = h.planets.map((k) => planetToken(k, Boolean(retroMap.get(k)), lang));
      const all = h.houseNumber === 1 ? [ascLabel, ...tokens] : tokens;
      const rows = chunk(all, 2);
      const fs = all.length >= 5 ? 11.5 : 13;
      const lh = all.length >= 5 ? 15 : 17;
      const startY = c.py - ((rows.length - 1) * lh) / 2;
      const rashiText = `<text x="${c.rx}" y="${c.ry}" text-anchor="middle" dominant-baseline="central" fill="#8A631A" font-size="12" font-weight="700" font-family="${font}">${h.rashi.number}</text>`;
      const planetTexts = rows
        .map((r, i) => {
          const isAsc = h.houseNumber === 1 && i === 0;
          return `<text x="${c.px}" y="${startY + i * lh}" text-anchor="middle" dominant-baseline="central" fill="${isAsc ? '#4B2E8A' : '#241937'}" font-size="${fs}" font-weight="${isAsc ? 700 : 600}" font-family="${font}">${escapeHtml(r)}</text>`;
        })
        .join('');
      return rashiText + planetTexts;
    })
    .join('');

  return `<svg width="${sizePx}" height="${sizePx}" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" style="display:block;border-radius:8px;background:#FCF7ED;">
    <rect x="10" y="10" width="380" height="380" fill="#FCF7ED" stroke="#8F7448" stroke-width="2.5" rx="4"/>
    <polygon points="200,10 105,105 200,200 295,105" fill="#F5ECDA" fill-opacity="0.7"/>
    <line x1="10" y1="10" x2="390" y2="390" stroke="#8F7448" stroke-width="1.6"/>
    <line x1="390" y1="10" x2="10" y2="390" stroke="#8F7448" stroke-width="1.6"/>
    <polygon points="200,10 390,200 200,390 10,200" fill="none" stroke="#8F7448" stroke-width="1.8"/>
    ${labels}
  </svg>`;
}

function buildSouthSvgString(result: KundliResult, lang: 'en' | 'hi', sizePx = 228): string {
  const cell = 95;
  const pad = 10;
  const ascLabel = lang === 'hi' ? 'लग्न' : 'Asc';
  const font = lang === 'hi' ? "'Noto Sans Devanagari', 'Inter', sans-serif" : "'Inter', sans-serif";

  const cells = SOUTH_CELLS.map(({ rashiIndex, row, col }) => {
    const x = pad + col * cell;
    const y = pad + row * cell;
    const rashi = RASHIS[rashiIndex];
    const isLagna = result.lagna.rashi.index === rashiIndex;
    const items: string[] = [];
    if (isLagna) items.push(ascLabel);
    for (const p of result.planets) {
      if (p.rashi.index === rashiIndex) {
        items.push(planetToken(p.key, p.isRetrograde, lang));
      }
    }
    const rows = chunk(items, 2);
    const fs = items.length >= 5 ? 11.5 : 13;
    const lh = items.length >= 5 ? 15 : 17;
    const startY = y + 54 - ((rows.length - 1) * lh) / 2;

    return `<g>
      <rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${isLagna ? '#F5ECDA' : 'transparent'}" stroke="#8F7448" stroke-width="1.4"/>
      ${isLagna ? `<line x1="${x}" y1="${y + 18}" x2="${x + 18}" y2="${y}" stroke="#4B2E8A" stroke-width="1.6"/>` : ''}
      <text x="${x + cell - 6}" y="${y + 14}" text-anchor="end" fill="#8A631A" font-size="10.5" font-weight="700" font-family="${font}">${escapeHtml(lang === 'hi' ? rashi.abbrHi : rashi.abbrEn)}</text>
      <text x="${x + cell - 6}" y="${y + cell - 7}" text-anchor="end" fill="#8F7448" font-size="9.5" font-family="${font}">${rashi.number}</text>
      ${rows.map((r, i) => `<text x="${x + cell / 2}" y="${startY + i * lh}" text-anchor="middle" dominant-baseline="central" fill="${isLagna && i === 0 ? '#4B2E8A' : '#241937'}" font-size="${fs}" font-weight="${isLagna && i === 0 ? 700 : 600}" font-family="${font}">${escapeHtml(r)}</text>`).join('')}
    </g>`;
  }).join('');

  return `<svg width="${sizePx}" height="${sizePx}" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" style="display:block;border-radius:8px;background:#FCF7ED;">
    <rect x="${pad}" y="${pad}" width="${cell * 4}" height="${cell * 4}" fill="#FCF7ED" stroke="#8F7448" stroke-width="2.5" rx="4"/>
    <rect x="${pad + cell}" y="${pad + cell}" width="${cell * 2}" height="${cell * 2}" fill="#FFFDF9" stroke="#8F7448" stroke-width="1.8"/>
    <text x="200" y="185" text-anchor="middle" dominant-baseline="central" fill="#241937" font-size="16" font-weight="700" font-family="${font}">${lang === 'hi' ? 'राशि चक्र (D1)' : 'Rashi Chart (D1)'}</text>
    <text x="200" y="212" text-anchor="middle" dominant-baseline="central" fill="#7B5613" font-size="12.5" font-weight="600" font-family="${font}">${lang === 'hi' ? `लग्न: ${escapeHtml(result.lagna.rashi.hi)}` : `Lagna: ${escapeHtml(result.lagna.rashi.en)}`}</text>
    <text x="200" y="232" text-anchor="middle" dominant-baseline="central" fill="#6E6178" font-size="10.5" font-family="${font}">${lang === 'hi' ? 'एस्ट्रो आराध्या' : 'ASTRO AARADHYA'}</text>
    ${cells}
  </svg>`;
}

function pdfFooterHtml(lang: 'en' | 'hi', pageNum: number, totalPages: number): string {
  const host = SITE_URL.replace(/^https?:\/\//i, '');
  const phone = escapeHtml(getDynamicWhatsAppDisplayPhone());
  const email = escapeHtml(getDynamicContactEmail());
  return `
    <div style="margin-top:auto;padding-top:10px;border-top:1px solid #C89535;display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#6E6178;gap:8px;">
      <span>${lang === 'hi' ? `${ASTROLOGER_NAME.hi} · WhatsApp: ${phone} · ${email}` : `${ASTROLOGER_NAME.en} · WhatsApp: ${phone} · ${email}`}</span>
      <span style="white-space:nowrap;">${lang === 'hi' ? `पृष्ठ ${pageNum} / ${totalPages}` : `Page ${pageNum} of ${totalPages}`} · ${escapeHtml(host)}</span>
    </div>
  `;
}

function pdfHeaderHtml(lang: 'en' | 'hi', logoSrc: string, titleEn: string, titleHi: string): string {
  const bannerSrc = `${window.location.origin}/images/hero-astro-aaradhya-desktop.webp`;
  const host = SITE_URL.replace(/^https?:\/\//i, '');
  const phone = escapeHtml(getDynamicWhatsAppDisplayPhone());
  const email = escapeHtml(getDynamicContactEmail());
  return `
    <div style="padding-bottom:10px;border-bottom:2px solid #C89535;margin-bottom:14px;">
      <div style="margin-bottom:10px;border-radius:10px;overflow:hidden;border:1.5px solid #C89535;background:#241937;">
        <img src="${bannerSrc}" alt="ASTRO AARADHYA" style="width:100%;height:76px;object-fit:cover;object-position:center;display:block;" />
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <img src="${logoSrc}" alt="ASTRO AARADHYA" width="46" height="46" style="width:46px;height:46px;border-radius:10px;object-fit:contain;border:1px solid #C89535;background:#FCF7ED;padding:2px;" />
          <div>
            <div style="font-size:18px;font-weight:700;color:#241937;letter-spacing:0.04em;line-height:1.15;">ASTRO AARADHYA</div>
            <div style="font-size:10.5px;color:#7B5613;margin-top:2px;">${lang === 'hi' ? 'वैदिक ज्योतिष एवं संबंध मार्गदर्शन · हरिद्वार, भारत' : 'Vedic Astrology & Relationship Guidance · Haridwar, India'}</div>
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:13.5px;font-weight:700;color:#4B2E8A;">${lang === 'hi' ? titleHi : titleEn}</div>
          <div style="font-size:10px;color:#6E6178;margin-top:2px;">${lang === 'hi' ? 'लाहिड़ी (चित्रापक्ष) अयनांश' : 'Lahiri (Chitrapaksha) Ayanamsa'}</div>
        </div>
      </div>
      <div style="margin-top:8px;padding:5px 10px;border-radius:8px;background:#241937;color:#FCF7ED;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;font-size:10px;">
        <span><strong style="color:#E6C272;">${lang === 'hi' ? 'परामर्श / WhatsApp:' : 'WhatsApp / Call:'}</strong> ${phone}</span>
        <span><strong style="color:#E6C272;">${lang === 'hi' ? 'ईमेल:' : 'Email:'}</strong> ${email}</span>
        <span><strong style="color:#E6C272;">${lang === 'hi' ? 'वेबसाइट:' : 'Website:'}</strong> ${escapeHtml(host)}</span>
      </div>
    </div>
  `;
}

/**
 * Generates and downloads a multi-page bilingual (Hindi / English) A4 PDF directly in the browser.
 * Renders real Devanagari/English webfonts via html2canvas + jsPDF.
 * Never persists or transmits user birth details.
 */
export async function downloadKundliPdf(
  result: KundliResult,
  lang: 'en' | 'hi'
): Promise<void> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const isHi = lang === 'hi';
  const fontStack = isHi
    ? "'Noto Sans Devanagari', 'Inter', Arial, sans-serif"
    : "'Inter', 'Noto Sans Devanagari', Arial, sans-serif";
  const logoSrc = `${window.location.origin}/images/astro-aaradhya-logo.png`;

  const placeLine = [result.input.city, result.input.state, result.input.country]
    .filter(Boolean)
    .join(', ');

  const birthDateFormatted = (() => {
    const [y, m, d] = result.input.dateOfBirth.split('-').map(Number);
    if (!y || !m || !d) return result.input.dateOfBirth;
    return formatChartDate(new Date(Date.UTC(y, m - 1, d, 12, 0, 0)), lang);
  })();

  const planetRows = result.planets
    .map((p) => {
      const meta = PLANET_META[p.key];
      const retroTag =
        p.key === 'Rahu' || p.key === 'Ketu'
          ? isHi
            ? 'सदा वक्री'
            : 'Node (R)'
          : p.isRetrograde
            ? isHi
              ? 'वक्री'
              : 'Retrograde'
            : isHi
              ? 'मार्गी'
              : 'Direct';
      return `
        <tr style="border-bottom:1px solid #E9DEC7;">
          <td style="padding:7px 8px;font-weight:700;color:#241937;">${escapeHtml(isHi ? meta.hi : meta.en)}</td>
          <td style="padding:7px 8px;color:#241937;">${escapeHtml(isHi ? p.rashi.hi : p.rashi.en)} (${p.rashi.number})</td>
          <td style="padding:7px 8px;font-variant-numeric:tabular-nums;color:#433A4B;">${escapeHtml(p.degreeDms)}</td>
          <td style="padding:7px 8px;color:#241937;">${escapeHtml(isHi ? p.nakshatra.hi : p.nakshatra.en)} (${p.pada})</td>
          <td style="padding:7px 8px;text-align:center;font-weight:600;color:#4B2E8A;">${p.d1House}</td>
          <td style="padding:7px 8px;color:#241937;">${escapeHtml(isHi ? p.d9Rashi.hi : p.d9Rashi.en)}</td>
          <td style="padding:7px 8px;color:#7B5613;">${retroTag}</td>
        </tr>
      `;
    })
    .join('');

  const houseRows = result.d1Houses
    .map((h) => {
      const lordMeta = PLANET_META[h.lord];
      const occ =
        h.planets.length > 0
          ? h.planets.map((k) => (isHi ? PLANET_META[k].hi : PLANET_META[k].en)).join(', ')
          : isHi
            ? '—'
            : '—';
      return `
        <tr style="border-bottom:1px solid #E9DEC7;">
          <td style="padding:6px 8px;font-weight:700;color:#4B2E8A;text-align:center;">${h.houseNumber}</td>
          <td style="padding:6px 8px;font-weight:600;color:#241937;">${escapeHtml(isHi ? h.rashi.hi : h.rashi.en)}</td>
          <td style="padding:6px 8px;color:#7B5613;">${escapeHtml(isHi ? lordMeta.hi : lordMeta.en)}</td>
          <td style="padding:6px 8px;color:#241937;">${escapeHtml(occ)}</td>
          <td style="padding:6px 8px;color:#433A4B;font-size:10.5px;">${escapeHtml(isHi ? h.signification.hi : h.signification.en)}</td>
        </tr>
      `;
    })
    .join('');

  const mahaRows = result.mahadashas
    .map((md) => {
      const p = PLANET_META[md.planet];
      const bg = md.isCurrent ? 'background:#F5ECDA;' : '';
      return `
        <tr style="border-bottom:1px solid #E9DEC7;${bg}">
          <td style="padding:6px 8px;font-weight:700;color:${md.isCurrent ? '#4B2E8A' : '#241937'};">
            ${escapeHtml(isHi ? p.hi : p.en)} ${md.isCurrent ? (isHi ? '★ (वर्तमान)' : '★ (Active)') : ''}
          </td>
          <td style="padding:6px 8px;text-align:center;color:#433A4B;">${md.years} ${isHi ? 'वर्ष' : 'yrs'}</td>
          <td style="padding:6px 8px;color:#241937;">${escapeHtml(formatChartDate(md.startDate, lang))}</td>
          <td style="padding:6px 8px;color:#241937;">${escapeHtml(formatChartDate(md.endDate, lang))}</td>
        </tr>
      `;
    })
    .join('');

  const activeMaha = result.currentMahadasha ?? result.mahadashas[0];
  const activeAntarRows = activeMaha
    ? activeMaha.antardashas
        .map((ad) => {
          const mp = PLANET_META[activeMaha.planet];
          const ap = PLANET_META[ad.planet];
          const bg = ad.isCurrent ? 'background:#F4EEF9;' : '';
          return `
            <tr style="border-bottom:1px solid #E9DEC7;${bg}">
              <td style="padding:6px 8px;font-weight:${ad.isCurrent ? 700 : 600};color:${ad.isCurrent ? '#4B2E8A' : '#241937'};">
                ${escapeHtml(isHi ? mp.hi : mp.en)} – ${escapeHtml(isHi ? ap.hi : ap.en)} ${ad.isCurrent ? (isHi ? '★' : '★') : ''}
              </td>
              <td style="padding:6px 8px;color:#241937;">${escapeHtml(formatChartDate(ad.startDate, lang))}</td>
              <td style="padding:6px 8px;color:#241937;">${escapeHtml(formatChartDate(ad.endDate, lang))}</td>
            </tr>
          `;
        })
        .join('')
    : '';

  const pageShellStyle = `
    width: 794px;
    height: 1122px;
    box-sizing: border-box;
    padding: 36px 40px 28px 40px;
    background: #FFFDF9;
    color: #241937;
    font-family: ${fontStack};
    display: flex;
    flex-direction: column;
    position: relative;
    border: 1px solid #E2D2B5;
  `;

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.zIndex = '-1';
  container.style.pointerEvents = 'none';

  container.innerHTML = `
    <!-- PAGE 1: Branding, Birth Details, Summary, D1 North/South & D9 Charts -->
    <div data-pdf-page="1" style="${pageShellStyle}">
      ${pdfHeaderHtml(lang, logoSrc, 'Free Janam Kundli Report', 'निःशुल्क जन्म कुंडली रिपोर्ट')}

      <div style="background:#FCF7ED;border:1px solid #C89535;border-radius:12px;padding:14px 18px;margin-bottom:16px;">
        <div style="font-size:12px;font-weight:700;color:#7B5613;text-transform:uppercase;letter-spacing:${isHi ? '0' : '0.08em'};margin-bottom:10px;">
          ${isHi ? 'जन्म विवरण (Birth Details)' : 'Birth Details'}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;font-size:12.5px;">
          <div><strong style="color:#4B2E8A;">${isHi ? 'नाम:' : 'Name:'}</strong> ${escapeHtml(result.input.fullName)}</div>
          <div><strong style="color:#4B2E8A;">${isHi ? 'जन्म तिथि:' : 'Date of Birth:'}</strong> ${escapeHtml(birthDateFormatted)}</div>
          <div><strong style="color:#4B2E8A;">${isHi ? 'जन्म समय:' : 'Birth Time:'}</strong> ${escapeHtml(result.input.birthTime)} (${escapeHtml(result.timezoneLabel)})</div>
          <div><strong style="color:#4B2E8A;">${isHi ? 'जन्म स्थान:' : 'Birth Place:'}</strong> ${escapeHtml(placeLine)}</div>
          <div><strong style="color:#4B2E8A;">${isHi ? 'अक्षांश / देशांतर:' : 'Coordinates:'}</strong> ${result.input.latitude.toFixed(4)}°, ${result.input.longitude.toFixed(4)}°</div>
          <div><strong style="color:#4B2E8A;">${isHi ? 'अयनांश (लाहिड़ी):' : 'Ayanamsa (Lahiri):'}</strong> ${escapeHtml(result.ayanamsaDms)}</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:18px;">
        <div style="background:#F4EEF9;border:1px solid #4B2E8A;border-radius:10px;padding:10px 12px;text-align:center;">
          <div style="font-size:10.5px;color:#4B2E8A;font-weight:700;">${isHi ? 'लग्न (Ascendant)' : 'LAGNA (Ascendant)'}</div>
          <div style="font-size:17px;font-weight:700;color:#241937;margin-top:4px;">${escapeHtml(isHi ? result.lagna.rashi.hi : result.lagna.rashi.en)}</div>
          <div style="font-size:10.5px;color:#6E6178;margin-top:2px;">${escapeHtml(result.lagna.degreeDms)}</div>
        </div>
        <div style="background:#FCF7ED;border:1px solid #C89535;border-radius:10px;padding:10px 12px;text-align:center;">
          <div style="font-size:10.5px;color:#7B5613;font-weight:700;">${isHi ? 'चन्द्र राशि (Rashi)' : 'MOON RASHI'}</div>
          <div style="font-size:17px;font-weight:700;color:#241937;margin-top:4px;">${escapeHtml(isHi ? result.rashi.hi : result.rashi.en)}</div>
          <div style="font-size:10.5px;color:#6E6178;margin-top:2px;">${escapeHtml(isHi ? PLANET_META[result.rashi.lord].hi : PLANET_META[result.rashi.lord].en)}</div>
        </div>
        <div style="background:#EDF7F1;border:1px solid #1B6B46;border-radius:10px;padding:10px 12px;text-align:center;">
          <div style="font-size:10.5px;color:#1B6B46;font-weight:700;">${isHi ? 'जन्म नक्षत्र' : 'NAKSHATRA'}</div>
          <div style="font-size:16px;font-weight:700;color:#241937;margin-top:4px;">${escapeHtml(isHi ? result.moonNakshatra.nakshatra.hi : result.moonNakshatra.nakshatra.en)}</div>
          <div style="font-size:10.5px;color:#6E6178;margin-top:2px;">${isHi ? `पाद ${result.moonNakshatra.pada}` : `Pada ${result.moonNakshatra.pada}`}</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;justify-items:center;margin-bottom:16px;">
        <div style="text-align:center;">
          <div style="font-size:12.5px;font-weight:700;color:#241937;margin-bottom:6px;">${isHi ? 'उत्तर भारतीय लग्न चक्र (D1)' : 'North Indian Birth Chart (D1)'}</div>
          ${buildNorthSvgString(result, lang, 'd1', 238)}
        </div>
        <div style="text-align:center;">
          <div style="font-size:12.5px;font-weight:700;color:#241937;margin-bottom:6px;">${isHi ? 'दक्षिण भारतीय लग्न चक्र (D1)' : 'South Indian Birth Chart (D1)'}</div>
          ${buildSouthSvgString(result, lang, 238)}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:238px 1fr;gap:20px;align-items:center;margin-top:6px;">
        <div style="text-align:center;">
          <div style="font-size:12.5px;font-weight:700;color:#241937;margin-bottom:6px;">${isHi ? 'नवांश कुंडली (D9)' : 'Navamsa Chart (D9)'}</div>
          ${buildNorthSvgString(result, lang, 'd9', 228)}
        </div>
        <div style="background:#FCF7ED;border:1px solid #C89535;border-radius:12px;padding:16px;">
          <div style="font-size:13px;font-weight:700;color:#4B2E8A;margin-bottom:8px;">
            ${isHi ? 'वर्तमान विंशोत्तरी दशा' : 'Current Vimshottari Dasha'}
          </div>
          <div style="font-size:13px;color:#241937;line-height:1.7;">
            <div><strong>${isHi ? 'महादशा:' : 'Mahadasha:'}</strong> ${result.currentMahadasha ? escapeHtml(isHi ? PLANET_META[result.currentMahadasha.planet].hi : PLANET_META[result.currentMahadasha.planet].en) : '—'}</div>
            <div><strong>${isHi ? 'अंतर्दशा:' : 'Antardasha:'}</strong> ${result.currentAntardasha ? escapeHtml(isHi ? PLANET_META[result.currentAntardasha.planet].hi : PLANET_META[result.currentAntardasha.planet].en) : '—'}</div>
            <div><strong>${isHi ? 'जन्म दशा शेष:' : 'Birth Dasha Balance:'}</strong> ${result.birthDashaBalanceYears.toFixed(2)} ${isHi ? 'वर्ष' : 'years'}</div>
            <div><strong>${isHi ? 'नवांश लग्न:' : 'Navamsa Lagna:'}</strong> ${escapeHtml(isHi ? result.lagna.d9Rashi.hi : result.lagna.d9Rashi.en)}</div>
          </div>
          <div style="margin-top:12px;padding-top:10px;border-top:1px dashed #C89535;font-size:10.5px;color:#6E6178;line-height:1.5;">
            ${isHi ? 'गणना विधि: पूर्ण स्थानीय समय व अक्षांश-देशांतर आधारित, वास्तविक खगोलीय इंजन (Astronomy Engine MIT) एवं लाहिड़ी अयनांश।' : 'Calculated locally using Astronomy Engine (MIT) with exact birth coordinates, DST-aware timezone conversion, and Lahiri Ayanamsa.'}
          </div>
        </div>
      </div>

      ${pdfFooterHtml(lang, 1, 3)}
    </div>

    <!-- PAGE 2: Planetary Positions & 12 Houses -->
    <div data-pdf-page="2" style="${pageShellStyle}">
      ${pdfHeaderHtml(lang, logoSrc, 'Planetary Positions & 12 Houses', 'ग्रह स्थिति एवं द्वादश भाव विवरण')}

      <div style="margin-bottom:24px;">
        <h3 style="font-size:14px;font-weight:700;color:#241937;margin:0 0 10px 0;padding-left:10px;border-left:4px solid #C89535;">
          ${isHi ? 'ग्रह स्पष्ट स्थिति (Planet Positions)' : 'Planet Positions (Sidereal / Lahiri)'}
        </h3>
        <table style="width:100%;border-collapse:collapse;font-size:11.5px;background:#FCF7ED;border:1px solid #C89535;">
          <thead>
            <tr style="background:#241937;color:#FCF7ED;text-align:left;">
              <th style="padding:8px;">${isHi ? 'ग्रह' : 'Planet'}</th>
              <th style="padding:8px;">${isHi ? 'राशि (D1)' : 'Rashi (D1)'}</th>
              <th style="padding:8px;">${isHi ? 'अंश (Degree)' : 'Degree'}</th>
              <th style="padding:8px;">${isHi ? 'नक्षत्र (पाद)' : 'Nakshatra (Pada)'}</th>
              <th style="padding:8px;text-align:center;">${isHi ? 'भाव' : 'House'}</th>
              <th style="padding:8px;">${isHi ? 'नवांश (D9)' : 'Navamsa (D9)'}</th>
              <th style="padding:8px;">${isHi ? 'स्थिति' : 'Status'}</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #E9DEC7;background:#F4EEF9;">
              <td style="padding:7px 8px;font-weight:700;color:#4B2E8A;">${isHi ? 'लग्न (Asc)' : 'Lagna (Asc)'}</td>
              <td style="padding:7px 8px;font-weight:600;color:#241937;">${escapeHtml(isHi ? result.lagna.rashi.hi : result.lagna.rashi.en)} (${result.lagna.rashi.number})</td>
              <td style="padding:7px 8px;font-variant-numeric:tabular-nums;">${escapeHtml(result.lagna.degreeDms)}</td>
              <td style="padding:7px 8px;">${escapeHtml(isHi ? result.lagna.nakshatra.hi : result.lagna.nakshatra.en)} (${result.lagna.pada})</td>
              <td style="padding:7px 8px;text-align:center;font-weight:700;color:#4B2E8A;">1</td>
              <td style="padding:7px 8px;">${escapeHtml(isHi ? result.lagna.d9Rashi.hi : result.lagna.d9Rashi.en)}</td>
              <td style="padding:7px 8px;color:#4B2E8A;">${isHi ? 'लग्न' : 'Rising'}</td>
            </tr>
            ${planetRows}
          </tbody>
        </table>
      </div>

      <div>
        <h3 style="font-size:14px;font-weight:700;color:#241937;margin:0 0 10px 0;padding-left:10px;border-left:4px solid #4B2E8A;">
          ${isHi ? 'द्वादश भाव विवरण (12 Houses — Whole Sign)' : '12 Houses (Whole-Sign Vedic System)'}
        </h3>
        <table style="width:100%;border-collapse:collapse;font-size:11.2px;background:#FCF7ED;border:1px solid #C89535;">
          <thead>
            <tr style="background:#241937;color:#FCF7ED;text-align:left;">
              <th style="padding:8px;text-align:center;width:54px;">${isHi ? 'भाव' : 'House'}</th>
              <th style="padding:8px;width:92px;">${isHi ? 'राशि' : 'Sign'}</th>
              <th style="padding:8px;width:82px;">${isHi ? 'भावेश' : 'Lord'}</th>
              <th style="padding:8px;width:140px;">${isHi ? 'स्थित ग्रह' : 'Planets'}</th>
              <th style="padding:8px;">${isHi ? 'मुख्य विषय' : 'Life Area'}</th>
            </tr>
          </thead>
          <tbody>
            ${houseRows}
          </tbody>
        </table>
      </div>

      ${pdfFooterHtml(lang, 2, 3)}
    </div>

    <!-- PAGE 3: Vimshottari Mahadasha & Antardasha -->
    <div data-pdf-page="3" style="${pageShellStyle}">
      ${pdfHeaderHtml(lang, logoSrc, 'Vimshottari Mahadasha & Antardasha', 'विंशोत्तरी महादशा एवं अंतर्दशा')}

      <div style="margin-bottom:22px;">
        <h3 style="font-size:14px;font-weight:700;color:#241937;margin:0 0 10px 0;padding-left:10px;border-left:4px solid #C89535;">
          ${isHi ? '120 वर्षीय विंशोत्तरी महादशा क्रम' : '120-Year Vimshottari Mahadasha Timeline'}
        </h3>
        <table style="width:100%;border-collapse:collapse;font-size:11.5px;background:#FCF7ED;border:1px solid #C89535;">
          <thead>
            <tr style="background:#241937;color:#FCF7ED;text-align:left;">
              <th style="padding:8px;">${isHi ? 'महादशा स्वामी' : 'Mahadasha Lord'}</th>
              <th style="padding:8px;text-align:center;">${isHi ? 'अवधि' : 'Duration'}</th>
              <th style="padding:8px;">${isHi ? 'प्रारंभ तिथि' : 'Start Date'}</th>
              <th style="padding:8px;">${isHi ? 'समाप्ति तिथि' : 'End Date'}</th>
            </tr>
          </thead>
          <tbody>
            ${mahaRows}
          </tbody>
        </table>
      </div>

      ${
        activeMaha
          ? `
        <div style="margin-bottom:22px;">
          <h3 style="font-size:14px;font-weight:700;color:#241937;margin:0 0 10px 0;padding-left:10px;border-left:4px solid #4B2E8A;">
            ${isHi ? `${PLANET_META[activeMaha.planet].hi} महादशा के अंतर्गत अंतर्दशाएँ` : `Antardasha Periods in ${PLANET_META[activeMaha.planet].en} Mahadasha`}
          </h3>
          <table style="width:100%;border-collapse:collapse;font-size:11.5px;background:#FCF7ED;border:1px solid #C89535;">
            <thead>
              <tr style="background:#4B2E8A;color:#FCF7ED;text-align:left;">
                <th style="padding:8px;">${isHi ? 'महादशा – अंतर्दशा' : 'Mahadasha – Antardasha'}</th>
                <th style="padding:8px;">${isHi ? 'प्रारंभ तिथि' : 'Start Date'}</th>
                <th style="padding:8px;">${isHi ? 'समाप्ति तिथि' : 'End Date'}</th>
              </tr>
            </thead>
            <tbody>
              ${activeAntarRows}
            </tbody>
          </table>
        </div>
      `
          : ''
      }

      ${(() => {
        const kundliInsights = getKundliSummaryInsights(result);
        const posList = kundliInsights.positives
          .map(
            (i) =>
              `<li style="margin-bottom:4px;line-height:1.45;"><span style="color:#1B6B46;font-weight:700;margin-right:5px;">✓</span>${escapeHtml(isHi ? i.hi : i.en)}</li>`
          )
          .join('');
        const chList = kundliInsights.challenges
          .map(
            (i) =>
              `<li style="margin-bottom:4px;line-height:1.45;"><span style="color:#9E4B0F;font-weight:700;margin-right:5px;">!</span>${escapeHtml(isHi ? i.hi : i.en)}</li>`
          )
          .join('');
        const advList = kundliInsights.advice
          .map(
            (i) =>
              `<li style="margin-bottom:3px;line-height:1.45;"><span style="color:#4B2E8A;font-weight:700;margin-right:5px;">✦</span>${escapeHtml(isHi ? i.hi : i.en)}</li>`
          )
          .join('');
        return `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
            <div style="background:#F2FAF5;border:1.2px solid #1B6B46;border-radius:10px;padding:10px 12px;">
              <div style="font-size:11.5px;font-weight:700;color:#1B6B46;margin-bottom:6px;">${isHi ? '✓ सकारात्मक पक्ष (शक्ति)' : '✓ Positive Strengths'}</div>
              <ul style="list-style:none;padding:0;margin:0;font-size:10.5px;color:#241937;">${posList}</ul>
            </div>
            <div style="background:#FFF6F0;border:1.2px solid #9E4B0F;border-radius:10px;padding:10px 12px;">
              <div style="font-size:11.5px;font-weight:700;color:#9E4B0F;margin-bottom:6px;">${isHi ? '! सावधानी व चुनौतियाँ' : '! Challenges & Watch-Outs'}</div>
              <ul style="list-style:none;padding:0;margin:0;font-size:10.5px;color:#241937;">${chList}</ul>
            </div>
          </div>
          <div style="background:#F4EEF9;border:1.2px solid #4B2E8A;border-radius:10px;padding:10px 12px;margin-bottom:12px;">
            <div style="font-size:11.5px;font-weight:700;color:#4B2E8A;margin-bottom:4px;">${isHi ? '✦ एस्ट्रो आराध्या की सलाह' : '✦ Personal Guidance'}</div>
            <ul style="list-style:none;padding:0;margin:0;font-size:10.5px;color:#241937;">${advList}</ul>
          </div>
        `;
      })()}

      <div style="background:#FCF7ED;border:1px solid #C89535;border-radius:12px;padding:14px 16px;font-size:11px;color:#433A4B;line-height:1.6;">
        <div style="font-weight:700;color:#241937;margin-bottom:4px;">
          ${isHi ? 'गोपनीयता एवं महत्वपूर्ण सूचना' : 'Privacy & Traditional Guidance Note'}
        </div>
        <div>
          ${
            isHi
              ? 'यह निःशुल्क कुंडली सीधे आपके ब्राउज़र में वास्तविक खगोलीय गणना (Lahiri Ayanamsa) से तैयार की गई है। आपकी कोई भी जन्म जानकारी हमारे सर्वर पर सहेजी नहीं जाती। व्यक्तिगत विवाह, करियर या संबंध मार्गदर्शन हेतु आप एस्ट्रो आराध्या से गोपनीय परामर्श बुक कर सकती हैं।'
              : 'This free Janam Kundli is generated directly inside your browser using real astronomical calculations (Lahiri Ayanamsa). None of your birth details are stored on any server. For private, personalized love, marriage, or career guidance, you may book a confidential consultation with ASTRO AARADHYA.'
          }
        </div>
      </div>

      <div style="background:#241937;color:#FCF7ED;border:1.5px solid #C89535;border-radius:12px;padding:12px 16px;margin-top:12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;font-size:11px;">
        <div>
          <div style="font-size:13px;font-weight:700;color:#E6C272;">${isHi ? `${ASTROLOGER_NAME.hi} — निजी वैदिक ज्योतिष परामर्श` : `${ASTROLOGER_NAME.en} — Private Vedic Astrology Consultation`}</div>
          <div style="color:#F5EAD5;margin-top:2px;">${isHi ? 'हरिद्वार, उत्तराखंड (भारत) · विश्वव्यापी ऑनलाइन परामर्श' : 'Haridwar, Uttarakhand (India) · Private Online Consultations Worldwide'}</div>
        </div>
        <div style="text-align:right;line-height:1.6;">
          <div><strong style="color:#E6C272;">WhatsApp:</strong> ${escapeHtml(getDynamicWhatsAppDisplayPhone())}</div>
          <div><strong style="color:#E6C272;">Email:</strong> ${escapeHtml(getDynamicContactEmail())}</div>
        </div>
      </div>

      ${pdfFooterHtml(lang, 3, 3)}
    </div>
  `;

  document.body.appendChild(container);

  try {
    // Wait for banner and logo images to finish loading & decoding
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

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pages = Array.from(container.querySelectorAll<HTMLElement>('[data-pdf-page]'));
    for (let i = 0; i < pages.length; i++) {
      const canvas = await html2canvas(pages[i], {
        scale: 2,
        useCORS: true,
        backgroundColor: '#FFFDF9',
        logging: false,
      });
      const imgData = canvas.toDataURL('image/jpeg', 0.92);
      if (i > 0) pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    }

    const safeName = result.input.fullName
      .trim()
      .replace(/[^a-zA-Z0-9\u0900-\u097F]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'Chart';

    pdf.save(`Astro-Aaradhya-Kundli-${safeName}-${lang}.pdf`);
  } finally {
    container.remove();
  }
}
