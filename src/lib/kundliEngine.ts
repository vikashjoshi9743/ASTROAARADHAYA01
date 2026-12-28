import * as Astronomy from 'astronomy-engine';
import { localDateTimeToUtc } from '@/src/data/kundliCitiesData';

export type PlanetKey =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn'
  | 'Rahu'
  | 'Ketu';

export interface BilingualLabel {
  en: string;
  hi: string;
}

export interface RashiInfo {
  index: number; // 0..11
  number: number; // 1..12
  en: string;
  hi: string;
  sanskrit: string;
  abbrEn: string;
  abbrHi: string;
  lord: PlanetKey;
  element: 'fire' | 'earth' | 'air' | 'water';
}

export interface NakshatraInfo {
  index: number; // 0..26
  number: number; // 1..27
  en: string;
  hi: string;
  lord: PlanetKey;
}

export interface PlanetMeta {
  key: PlanetKey;
  en: string;
  hi: string;
  abbrEn: string;
  abbrHi: string;
  color: string;
}

export const RASHIS: readonly RashiInfo[] = [
  { index: 0, number: 1, en: 'Aries', hi: 'मेष', sanskrit: 'Mesha', abbrEn: 'Ar', abbrHi: 'मे', lord: 'Mars', element: 'fire' },
  { index: 1, number: 2, en: 'Taurus', hi: 'वृषभ', sanskrit: 'Vrishabha', abbrEn: 'Ta', abbrHi: 'वृष', lord: 'Venus', element: 'earth' },
  { index: 2, number: 3, en: 'Gemini', hi: 'मिथुन', sanskrit: 'Mithuna', abbrEn: 'Ge', abbrHi: 'मि', lord: 'Mercury', element: 'air' },
  { index: 3, number: 4, en: 'Cancer', hi: 'कर्क', sanskrit: 'Karka', abbrEn: 'Cn', abbrHi: 'क', lord: 'Moon', element: 'water' },
  { index: 4, number: 5, en: 'Leo', hi: 'सिंह', sanskrit: 'Simha', abbrEn: 'Le', abbrHi: 'सिं', lord: 'Sun', element: 'fire' },
  { index: 5, number: 6, en: 'Virgo', hi: 'कन्या', sanskrit: 'Kanya', abbrEn: 'Vi', abbrHi: 'कन्', lord: 'Mercury', element: 'earth' },
  { index: 6, number: 7, en: 'Libra', hi: 'तुला', sanskrit: 'Tula', abbrEn: 'Li', abbrHi: 'तु', lord: 'Venus', element: 'air' },
  { index: 7, number: 8, en: 'Scorpio', hi: 'वृश्चिक', sanskrit: 'Vrishchika', abbrEn: 'Sc', abbrHi: 'वृश्चि', lord: 'Mars', element: 'water' },
  { index: 8, number: 9, en: 'Sagittarius', hi: 'धनु', sanskrit: 'Dhanu', abbrEn: 'Sg', abbrHi: 'ध', lord: 'Jupiter', element: 'fire' },
  { index: 9, number: 10, en: 'Capricorn', hi: 'मकर', sanskrit: 'Makara', abbrEn: 'Cp', abbrHi: 'म', lord: 'Saturn', element: 'earth' },
  { index: 10, number: 11, en: 'Aquarius', hi: 'कुंभ', sanskrit: 'Kumbha', abbrEn: 'Aq', abbrHi: 'कुं', lord: 'Saturn', element: 'air' },
  { index: 11, number: 12, en: 'Pisces', hi: 'मीन', sanskrit: 'Meena', abbrEn: 'Pi', abbrHi: 'मी', lord: 'Jupiter', element: 'water' },
];

export const PLANET_META: Record<PlanetKey, PlanetMeta> = {
  Sun: { key: 'Sun', en: 'Sun', hi: 'सूर्य', abbrEn: 'Su', abbrHi: 'सू', color: '#B45309' },
  Moon: { key: 'Moon', en: 'Moon', hi: 'चन्द्र', abbrEn: 'Mo', abbrHi: 'चं', color: '#4B2E8A' },
  Mars: { key: 'Mars', en: 'Mars', hi: 'मंगल', abbrEn: 'Ma', abbrHi: 'मं', color: '#991B1B' },
  Mercury: { key: 'Mercury', en: 'Mercury', hi: 'बुध', abbrEn: 'Me', abbrHi: 'बु', color: '#1B6B46' },
  Jupiter: { key: 'Jupiter', en: 'Jupiter', hi: 'गुरु', abbrEn: 'Ju', abbrHi: 'गु', color: '#8A631A' },
  Venus: { key: 'Venus', en: 'Venus', hi: 'शुक्र', abbrEn: 'Ve', abbrHi: 'शु', color: '#7E22CE' },
  Saturn: { key: 'Saturn', en: 'Saturn', hi: 'शनि', abbrEn: 'Sa', abbrHi: 'श', color: '#1E293B' },
  Rahu: { key: 'Rahu', en: 'Rahu', hi: 'राहु', abbrEn: 'Ra', abbrHi: 'रा', color: '#374151' },
  Ketu: { key: 'Ketu', en: 'Ketu', hi: 'केतु', abbrEn: 'Ke', abbrHi: 'के', color: '#6B21A8' },
};

const VIMSHOTTARI_ORDER: readonly { planet: PlanetKey; years: number }[] = [
  { planet: 'Ketu', years: 7 },
  { planet: 'Venus', years: 20 },
  { planet: 'Sun', years: 6 },
  { planet: 'Moon', years: 10 },
  { planet: 'Mars', years: 7 },
  { planet: 'Rahu', years: 18 },
  { planet: 'Jupiter', years: 16 },
  { planet: 'Saturn', years: 19 },
  { planet: 'Mercury', years: 17 },
];

export const NAKSHATRAS: readonly NakshatraInfo[] = [
  { index: 0, number: 1, en: 'Ashwini', hi: 'अश्विनी', lord: 'Ketu' },
  { index: 1, number: 2, en: 'Bharani', hi: 'भरणी', lord: 'Venus' },
  { index: 2, number: 3, en: 'Krittika', hi: 'कृत्तिका', lord: 'Sun' },
  { index: 3, number: 4, en: 'Rohini', hi: 'रोहिणी', lord: 'Moon' },
  { index: 4, number: 5, en: 'Mrigashira', hi: 'मृगशिरा', lord: 'Mars' },
  { index: 5, number: 6, en: 'Ardra', hi: 'आर्द्रा', lord: 'Rahu' },
  { index: 6, number: 7, en: 'Punarvasu', hi: 'पुनर्वसु', lord: 'Jupiter' },
  { index: 7, number: 8, en: 'Pushya', hi: 'पुष्य', lord: 'Saturn' },
  { index: 8, number: 9, en: 'Ashlesha', hi: 'अश्लेषा', lord: 'Mercury' },
  { index: 9, number: 10, en: 'Magha', hi: 'मघा', lord: 'Ketu' },
  { index: 10, number: 11, en: 'Purva Phalguni', hi: 'पूर्वाफाल्गुनी', lord: 'Venus' },
  { index: 11, number: 12, en: 'Uttara Phalguni', hi: 'उत्तराफाल्गुनी', lord: 'Sun' },
  { index: 12, number: 13, en: 'Hasta', hi: 'हस्त', lord: 'Moon' },
  { index: 13, number: 14, en: 'Chitra', hi: 'चित्रा', lord: 'Mars' },
  { index: 14, number: 15, en: 'Swati', hi: 'स्वाति', lord: 'Rahu' },
  { index: 15, number: 16, en: 'Vishakha', hi: 'विशाखा', lord: 'Jupiter' },
  { index: 16, number: 17, en: 'Anuradha', hi: 'अनुराधा', lord: 'Saturn' },
  { index: 17, number: 18, en: 'Jyeshtha', hi: 'ज्येष्ठा', lord: 'Mercury' },
  { index: 18, number: 19, en: 'Mula', hi: 'मूल', lord: 'Ketu' },
  { index: 19, number: 20, en: 'Purva Ashadha', hi: 'पूर्वाषाढ़ा', lord: 'Venus' },
  { index: 20, number: 21, en: 'Uttara Ashadha', hi: 'उत्तराषाढ़ा', lord: 'Sun' },
  { index: 21, number: 22, en: 'Shravana', hi: 'श्रवण', lord: 'Moon' },
  { index: 22, number: 23, en: 'Dhanishta', hi: 'धनिष्ठा', lord: 'Mars' },
  { index: 23, number: 24, en: 'Shatabhisha', hi: 'शतभिषा', lord: 'Rahu' },
  { index: 24, number: 25, en: 'Purva Bhadrapada', hi: 'पूर्वभाद्रपद', lord: 'Jupiter' },
  { index: 25, number: 26, en: 'Uttara Bhadrapada', hi: 'उत्तरभाद्रपद', lord: 'Saturn' },
  { index: 26, number: 27, en: 'Revati', hi: 'रेवती', lord: 'Mercury' },
];

export const HOUSE_SIGNIFICATIONS: readonly BilingualLabel[] = [
  { en: 'Self, Body & Personality', hi: 'तनु भाव — स्वयं, स्वास्थ्य व व्यक्तित्व' },
  { en: 'Wealth, Family & Speech', hi: 'धन भाव — धन, कुटुंब व वाणी' },
  { en: 'Courage, Siblings & Effort', hi: 'सहज भाव — पराक्रम, भाई-बहन व प्रयास' },
  { en: 'Home, Mother & Peace', hi: 'सुख भाव — माता, घर, वाहन व मानसिक शांति' },
  { en: 'Love, Creativity & Children', hi: 'पुत्र भाव — प्रेम, शिक्षा, बुद्धि व संतान' },
  { en: 'Health, Service & Challenges', hi: 'रिपु भाव — रोग, ऋण, सेवा व प्रतिस्पर्धा' },
  { en: 'Marriage & Partnerships', hi: 'कलत्र भाव — विवाह, जीवनसाथी व साझेदारी' },
  { en: 'Transformation & Longevity', hi: 'आयु भाव — आयु, गूढ़ ज्ञान व परिवर्तन' },
  { en: 'Dharma, Fortune & Travel', hi: 'धर्म भाव — भाग्य, गुरु, धर्म व लंबी यात्रा' },
  { en: 'Career, Status & Karma', hi: 'कर्म भाव — करियर, सम्मान व कार्यक्षेत्र' },
  { en: 'Gains, Wishes & Network', hi: 'लाभ भाव — आय, मित्र व इच्छा पूर्ति' },
  { en: 'Liberation, Abroad & Rest', hi: 'व्यय भाव — विदेश, व्यय, मोक्ष व एकांत' },
];

export interface KundliInput {
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD
  birthTime: string; // HH:MM (24h)
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface PlanetPosition {
  key: PlanetKey;
  tropicalLon: number;
  siderealLon: number;
  rashi: RashiInfo;
  degreeInSign: number;
  degreeDms: string;
  nakshatra: NakshatraInfo;
  pada: number;
  d1House: number; // 1..12 whole-sign
  d9Rashi: RashiInfo;
  d9House: number; // 1..12 relative to D9 Lagna
  isRetrograde: boolean;
}

export interface HousePlacement {
  houseNumber: number; // 1..12
  rashi: RashiInfo;
  lord: PlanetKey;
  signification: BilingualLabel;
  planets: PlanetKey[];
}

export interface AntardashaPeriod {
  planet: PlanetKey;
  startDate: Date;
  endDate: Date;
  years: number;
  isCurrent: boolean;
}

export interface MahadashaPeriod {
  planet: PlanetKey;
  years: number;
  startDate: Date;
  endDate: Date;
  isCurrent: boolean;
  isBirthDasha: boolean;
  antardashas: AntardashaPeriod[];
}

export interface KundliResult {
  input: KundliInput;
  utcDate: Date;
  julianDay: number;
  timezoneLabel: string;
  offsetMinutes: number;
  ayanamsaDeg: number;
  ayanamsaDms: string;
  lagna: {
    tropicalLon: number;
    siderealLon: number;
    rashi: RashiInfo;
    degreeInSign: number;
    degreeDms: string;
    nakshatra: NakshatraInfo;
    pada: number;
    d9Rashi: RashiInfo;
  };
  rashi: RashiInfo; // Moon sign
  moonNakshatra: {
    nakshatra: NakshatraInfo;
    pada: number;
  };
  planets: PlanetPosition[];
  d1Houses: HousePlacement[];
  d9Houses: HousePlacement[];
  mahadashas: MahadashaPeriod[];
  currentMahadasha: MahadashaPeriod | null;
  currentAntardasha: AntardashaPeriod | null;
  birthDashaBalanceYears: number;
  engineLabel: string;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const YEAR_MS = 365.2425 * 24 * 60 * 60 * 1000;

export function normalizeDeg(angle: number): number {
  const m = angle % 360;
  return m < 0 ? m + 360 : m;
}

export function formatDms(degValue: number): string {
  const abs = Math.abs(degValue);
  let d = Math.floor(abs);
  const remMin = (abs - d) * 60;
  let m = Math.floor(remMin);
  let s = Math.round((remMin - m) * 60);
  if (s === 60) {
    s = 0;
    m += 1;
  }
  if (m === 60) {
    m = 0;
    d += 1;
  }
  return `${String(d).padStart(2, '0')}°${String(m).padStart(2, '0')}'${String(s).padStart(2, '0')}"`;
}

/**
 * Converts a JS Date (UTC) to Julian Day (UT).
 */
export function dateToJulianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Standard Chitrapaksha / Lahiri Ayanamsa (degrees).
 * Anchored to IAE/Swiss Ephemeris Lahiri at J2000.0 (23°51'11.1" = 23.853083°),
 * accurate to < 0.01° across 1900–2100.
 */
export function computeLahiriAyanamsa(julianDay: number): number {
  const T = (julianDay - 2451545.0) / 36525.0;
  return 23.853083 + 1.39697128 * T + 0.00030889 * T * T;
}

/**
 * Mean obliquity of the ecliptic (Jean Meeus, degrees).
 */
function meanObliquityDeg(julianDay: number): number {
  const T = (julianDay - 2451545.0) / 36525.0;
  return (
    23.43929111 -
    0.013004167 * T -
    1.63889e-7 * T * T +
    5.03611e-7 * T * T * T
  );
}

/**
 * Mean Ascending Node of the Moon (Rahu, tropical degrees) — Jean Meeus eq. 47.7.
 * Used as the traditional Parashari Vedic mean node standard.
 */
function computeMeanLunarNodeTropical(julianDay: number): number {
  const T = (julianDay - 2451545.0) / 36525.0;
  const omega =
    125.0445479 -
    1934.1362891 * T +
    0.0020754 * T * T +
    (T * T * T) / 467441.0 -
    (T * T * T * T) / 60616000.0;
  return normalizeDeg(omega);
}

/**
 * Computes tropical geocentric apparent ecliptic longitude of date for classic Vedic planets.
 */
function getTropicalLongitude(key: Exclude<PlanetKey, 'Rahu' | 'Ketu'>, utcDate: Date): number {
  if (key === 'Sun') {
    return normalizeDeg(Astronomy.SunPosition(utcDate).elon);
  }
  const bodyMap: Record<Exclude<PlanetKey, 'Sun' | 'Rahu' | 'Ketu'>, Astronomy.Body> = {
    Moon: Astronomy.Body.Moon,
    Mars: Astronomy.Body.Mars,
    Mercury: Astronomy.Body.Mercury,
    Jupiter: Astronomy.Body.Jupiter,
    Venus: Astronomy.Body.Venus,
    Saturn: Astronomy.Body.Saturn,
  };
  const vec = Astronomy.GeoVector(bodyMap[key], utcDate, true);
  return normalizeDeg(Astronomy.Ecliptic(vec).elon);
}

/**
 * Computes exact tropical Ascendant (Lagna) longitude in degrees using LST & obliquity.
 */
function computeTropicalAscendant(
  utcDate: Date,
  julianDay: number,
  latitudeDeg: number,
  longitudeDeg: number
): number {
  const clampedLat = Math.max(-66, Math.min(66, latitudeDeg));
  const gastHours = Astronomy.SiderealTime(utcDate);
  const lstDeg = normalizeDeg(gastHours * 15 + longitudeDeg);
  const lstRad = lstDeg * DEG_TO_RAD;
  const latRad = clampedLat * DEG_TO_RAD;
  const epsRad = meanObliquityDeg(julianDay) * DEG_TO_RAD;

  const y = Math.cos(lstRad);
  const x = -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  return normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);
}

/**
 * Computes D9 Navamsa sign index (0..11) from sidereal longitude (0..360).
 */
export function getNavamsaRashi(siderealLon: number): RashiInfo {
  const norm = normalizeDeg(siderealLon);
  const signIdx = Math.floor(norm / 30);
  const degInSign = norm - signIdx * 30;
  const part = Math.min(8, Math.floor(degInSign / (30 / 9)));
  const elementGroup = signIdx % 4; // 0: Fire->Aries(0), 1: Earth->Cap(9), 2: Air->Libra(6), 3: Water->Cancer(3)
  const startSign = [0, 9, 6, 3][elementGroup];
  return RASHIS[(startSign + part) % 12];
}

export function getNakshatraInfo(siderealLon: number): { nakshatra: NakshatraInfo; pada: number; fracElapsed: number } {
  const norm = normalizeDeg(siderealLon);
  const span = 360 / 27; // 13.333333...
  const idx = Math.min(26, Math.floor(norm / span));
  const offsetInNak = norm - idx * span;
  const fracElapsed = offsetInNak / span;
  const pada = Math.min(4, Math.floor(fracElapsed * 4) + 1);
  return { nakshatra: NAKSHATRAS[idx], pada, fracElapsed };
}

function buildHouses(lagnaRashiIndex: number, placements: { key: PlanetKey; rashiIndex: number }[]): HousePlacement[] {
  return Array.from({ length: 12 }, (_, idx) => {
    const houseNumber = idx + 1;
    const rashi = RASHIS[(lagnaRashiIndex + idx) % 12];
    const occupants = placements
      .filter((p) => p.rashiIndex === rashi.index)
      .map((p) => p.key);
    return {
      houseNumber,
      rashi,
      lord: rashi.lord,
      signification: HOUSE_SIGNIFICATIONS[idx],
      planets: occupants,
    };
  });
}

function computeVimshottariDasha(
  moonSiderealLon: number,
  birthUtc: Date,
  referenceNow: Date = new Date()
): {
  mahadashas: MahadashaPeriod[];
  currentMahadasha: MahadashaPeriod | null;
  currentAntardasha: AntardashaPeriod | null;
  balanceYears: number;
} {
  const { nakshatra, fracElapsed } = getNakshatraInfo(moonSiderealLon);
  const startOrderIdx = VIMSHOTTARI_ORDER.findIndex((item) => item.planet === nakshatra.lord);
  const firstEntry = VIMSHOTTARI_ORDER[startOrderIdx];
  const balanceYears = firstEntry.years * (1 - fracElapsed);
  const firstStartMs = birthUtc.getTime() - firstEntry.years * fracElapsed * YEAR_MS;

  const mahadashas: MahadashaPeriod[] = [];
  let cursorMs = firstStartMs;
  const nowMs = referenceNow.getTime();
  let currentMahadasha: MahadashaPeriod | null = null;
  let currentAntardasha: AntardashaPeriod | null = null;

  for (let i = 0; i < 9; i++) {
    const orderIdx = (startOrderIdx + i) % 9;
    const { planet, years } = VIMSHOTTARI_ORDER[orderIdx];
    const mahaStartMs = cursorMs;
    const mahaEndMs = mahaStartMs + years * YEAR_MS;
    const isMahaCurrent = nowMs >= mahaStartMs && nowMs < mahaEndMs;

    const antardashas: AntardashaPeriod[] = [];
    let subCursorMs = mahaStartMs;
    for (let j = 0; j < 9; j++) {
      const subEntry = VIMSHOTTARI_ORDER[(orderIdx + j) % 9];
      const subYears = (years * subEntry.years) / 120;
      const subStartMs = subCursorMs;
      const subEndMs = subStartMs + subYears * YEAR_MS;
      const isSubCurrent = nowMs >= subStartMs && nowMs < subEndMs;
      const ad: AntardashaPeriod = {
        planet: subEntry.planet,
        startDate: new Date(subStartMs),
        endDate: new Date(subEndMs),
        years: subYears,
        isCurrent: isSubCurrent,
      };
      antardashas.push(ad);
      if (isSubCurrent) {
        currentAntardasha = ad;
      }
      subCursorMs = subEndMs;
    }

    const md: MahadashaPeriod = {
      planet,
      years,
      startDate: new Date(mahaStartMs),
      endDate: new Date(mahaEndMs),
      isCurrent: isMahaCurrent,
      isBirthDasha: i === 0,
      antardashas,
    };
    mahadashas.push(md);
    if (isMahaCurrent) {
      currentMahadasha = md;
    }
    cursorMs = mahaEndMs;
  }

  return { mahadashas, currentMahadasha, currentAntardasha, balanceYears };
}

/**
 * Pure client-side Vedic Janam Kundli calculation (Lahiri Ayanamsa, Whole-Sign Houses).
 * Does not persist or transmit user birth details anywhere.
 */
export function calculateKundli(input: KundliInput, referenceNow: Date = new Date()): KundliResult {
  const { utcDate, offsetMinutes, tzLabel } = localDateTimeToUtc(
    input.dateOfBirth,
    input.birthTime,
    input.timezone
  );

  const julianDay = dateToJulianDay(utcDate);
  const ayanamsaDeg = computeLahiriAyanamsa(julianDay);

  const lagnaTropical = computeTropicalAscendant(
    utcDate,
    julianDay,
    input.latitude,
    input.longitude
  );
  const lagnaSidereal = normalizeDeg(lagnaTropical - ayanamsaDeg);
  const lagnaRashi = RASHIS[Math.floor(lagnaSidereal / 30)];
  const lagnaDegInSign = lagnaSidereal - lagnaRashi.index * 30;
  const lagnaNak = getNakshatraInfo(lagnaSidereal);
  const lagnaD9Rashi = getNavamsaRashi(lagnaSidereal);

  const orderedClassic: Exclude<PlanetKey, 'Rahu' | 'Ketu'>[] = [
    'Sun',
    'Moon',
    'Mars',
    'Mercury',
    'Jupiter',
    'Venus',
    'Saturn',
  ];

  const oneHourMs = 3600 * 1000;
  const tMinus = new Date(utcDate.getTime() - oneHourMs);
  const tPlus = new Date(utcDate.getTime() + oneHourMs);

  const planets: PlanetPosition[] = orderedClassic.map((key) => {
    const tropicalLon = getTropicalLongitude(key, utcDate);
    const siderealLon = normalizeDeg(tropicalLon - ayanamsaDeg);
    const rashi = RASHIS[Math.floor(siderealLon / 30)];
    const degInSign = siderealLon - rashi.index * 30;
    const { nakshatra, pada } = getNakshatraInfo(siderealLon);
    const d1House = ((rashi.index - lagnaRashi.index + 12) % 12) + 1;
    const d9Rashi = getNavamsaRashi(siderealLon);
    const d9House = ((d9Rashi.index - lagnaD9Rashi.index + 12) % 12) + 1;

    let isRetrograde = false;
    if (key !== 'Sun' && key !== 'Moon') {
      const lon1 = getTropicalLongitude(key, tMinus);
      const lon2 = getTropicalLongitude(key, tPlus);
      const delta = ((lon2 - lon1 + 540) % 360) - 180;
      isRetrograde = delta < 0;
    }

    return {
      key,
      tropicalLon,
      siderealLon,
      rashi,
      degreeInSign: degInSign,
      degreeDms: formatDms(degInSign),
      nakshatra,
      pada,
      d1House,
      d9Rashi,
      d9House,
      isRetrograde,
    };
  });

  // Rahu & Ketu (Mean Lunar Node)
  const rahuTropical = computeMeanLunarNodeTropical(julianDay);
  const rahuSidereal = normalizeDeg(rahuTropical - ayanamsaDeg);
  const ketuTropical = normalizeDeg(rahuTropical + 180);
  const ketuSidereal = normalizeDeg(rahuSidereal + 180);

  for (const node of [
    { key: 'Rahu' as const, tropicalLon: rahuTropical, siderealLon: rahuSidereal },
    { key: 'Ketu' as const, tropicalLon: ketuTropical, siderealLon: ketuSidereal },
  ]) {
    const rashi = RASHIS[Math.floor(node.siderealLon / 30)];
    const degInSign = node.siderealLon - rashi.index * 30;
    const { nakshatra, pada } = getNakshatraInfo(node.siderealLon);
    const d1House = ((rashi.index - lagnaRashi.index + 12) % 12) + 1;
    const d9Rashi = getNavamsaRashi(node.siderealLon);
    const d9House = ((d9Rashi.index - lagnaD9Rashi.index + 12) % 12) + 1;
    planets.push({
      key: node.key,
      tropicalLon: node.tropicalLon,
      siderealLon: node.siderealLon,
      rashi,
      degreeInSign: degInSign,
      degreeDms: formatDms(degInSign),
      nakshatra,
      pada,
      d1House,
      d9Rashi,
      d9House,
      isRetrograde: true,
    });
  }

  const moon = planets.find((p) => p.key === 'Moon')!;
  const d1Houses = buildHouses(
    lagnaRashi.index,
    planets.map((p) => ({ key: p.key, rashiIndex: p.rashi.index }))
  );
  const d9Houses = buildHouses(
    lagnaD9Rashi.index,
    planets.map((p) => ({ key: p.key, rashiIndex: p.d9Rashi.index }))
  );

  const dasha = computeVimshottariDasha(moon.siderealLon, utcDate, referenceNow);

  return {
    input,
    utcDate,
    julianDay,
    timezoneLabel: tzLabel,
    offsetMinutes,
    ayanamsaDeg,
    ayanamsaDms: formatDms(ayanamsaDeg),
    lagna: {
      tropicalLon: lagnaTropical,
      siderealLon: lagnaSidereal,
      rashi: lagnaRashi,
      degreeInSign: lagnaDegInSign,
      degreeDms: formatDms(lagnaDegInSign),
      nakshatra: lagnaNak.nakshatra,
      pada: lagnaNak.pada,
      d9Rashi: lagnaD9Rashi,
    },
    rashi: moon.rashi,
    moonNakshatra: {
      nakshatra: moon.nakshatra,
      pada: moon.pada,
    },
    planets,
    d1Houses,
    d9Houses,
    mahadashas: dasha.mahadashas,
    currentMahadasha: dasha.currentMahadasha,
    currentAntardasha: dasha.currentAntardasha,
    birthDashaBalanceYears: dasha.balanceYears,
    engineLabel: 'Astronomy Engine v2.1.19 (MIT) · Lahiri (Chitrapaksha) Ayanamsa',
  };
}

export function formatChartDate(date: Date, lang: 'en' | 'hi'): string {
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
