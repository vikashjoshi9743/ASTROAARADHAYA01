import {
  PLANET_META,
  RASHIS,
  type HousePlacement,
  type PlanetKey,
  type PlanetPosition,
  type RashiInfo,
} from '@/src/lib/kundliEngine';

interface ChartProps {
  title: string;
  subtitle?: string;
  lang: 'en' | 'hi';
  lagnaRashi: RashiInfo;
  houses: HousePlacement[];
  planets: PlanetPosition[];
  chartType: 'd1' | 'd9';
  className?: string;
  id?: string;
}

function getPlanetToken(key: PlanetKey, isRetrograde: boolean, lang: 'en' | 'hi'): string {
  const meta = PLANET_META[key];
  const base = lang === 'hi' ? meta.abbrHi : meta.abbrEn;
  if (!isRetrograde || key === 'Rahu' || key === 'Ketu') {
    return base;
  }
  return lang === 'hi' ? `${base}(व)` : `${base}(R)`;
}

/**
 * Coordinates inside a 400x400 SVG for each North Indian house (1..12).
 * `x,y` is the centroid for planet labels; `rx,ry` is the rashi number label.
 */
const NORTH_HOUSE_COORDS: Record<
  number,
  { px: number; py: number; rx: number; ry: number; maxWidth: number }
> = {
  1: { px: 200, py: 102, rx: 200, ry: 170, maxWidth: 96 },
  2: { px: 105, py: 52, rx: 105, ry: 90, maxWidth: 86 },
  3: { px: 54, py: 105, rx: 86, ry: 105, maxWidth: 60 },
  4: { px: 104, py: 200, rx: 168, ry: 200, maxWidth: 94 },
  5: { px: 54, py: 295, rx: 86, ry: 295, maxWidth: 60 },
  6: { px: 105, py: 348, rx: 105, ry: 314, maxWidth: 86 },
  7: { px: 200, py: 298, rx: 200, ry: 235, maxWidth: 96 },
  8: { px: 295, py: 348, rx: 295, ry: 314, maxWidth: 86 },
  9: { px: 346, py: 295, rx: 314, ry: 295, maxWidth: 60 },
  10: { px: 296, py: 200, rx: 232, ry: 200, maxWidth: 94 },
  11: { px: 346, py: 105, rx: 314, ry: 105, maxWidth: 60 },
  12: { px: 295, py: 52, rx: 295, ry: 90, maxWidth: 86 },
};

function chunkItems(items: string[], perRow: number): string[] {
  const rows: string[] = [];
  for (let i = 0; i < items.length; i += perRow) {
    rows.push(items.slice(i, i + perRow).join(' '));
  }
  return rows;
}

export function NorthIndianChart({
  title,
  subtitle,
  lang,
  houses,
  planets,
  chartType,
  className = '',
  id,
}: ChartProps) {
  const retroMap = new Map<PlanetKey, boolean>(planets.map((p) => [p.key, p.isRetrograde]));
  const ascLabel = lang === 'hi' ? 'लग्न' : 'Asc';
  const fontFamily =
    lang === 'hi'
      ? "'Noto Sans Devanagari', 'Inter', sans-serif"
      : "'Inter', system-ui, sans-serif";

  return (
    <figure className={`flex flex-col items-center ${className}`}>
      <div className="w-full max-w-[390px] rounded-2xl border border-[#C89535]/45 bg-[#FFFDF9] p-3 shadow-sm">
        <div className="mb-2 flex items-baseline justify-between gap-2 px-1">
          <figcaption
            className={`text-sm font-semibold text-[#241937] ${lang === 'hi' ? 'font-hindi' : 'font-editorial text-base'}`}
          >
            {title}
          </figcaption>
          {subtitle && (
            <span className={`text-[11px] font-medium text-[#7B5613] ${lang === 'hi' ? 'font-hindi' : ''}`}>
              {subtitle}
            </span>
          )}
        </div>
        <svg
          id={id}
          viewBox="0 0 400 400"
          role="img"
          aria-label={title}
          className="h-auto w-full rounded-lg bg-[#FCF7ED]"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer frame */}
          <rect
            x="10"
            y="10"
            width="380"
            height="380"
            fill="#FCF7ED"
            stroke="#8F7448"
            strokeWidth="2.5"
            rx="4"
          />
          {/* Inner subtle highlight for house 1 (Lagna) */}
          <polygon
            points="200,10 105,105 200,200 295,105"
            fill="#F5ECDA"
            fillOpacity="0.65"
          />
          {/* Diagonals */}
          <line x1="10" y1="10" x2="390" y2="390" stroke="#8F7448" strokeWidth="1.6" />
          <line x1="390" y1="10" x2="10" y2="390" stroke="#8F7448" strokeWidth="1.6" />
          {/* Inner Diamond */}
          <polygon
            points="200,10 390,200 200,390 10,200"
            fill="none"
            stroke="#8F7448"
            strokeWidth="1.8"
          />

          {/* Houses 1..12 */}
          {houses.map((house) => {
            const coord = NORTH_HOUSE_COORDS[house.houseNumber];
            const tokens = house.planets.map((key) =>
              getPlanetToken(key, Boolean(retroMap.get(key)), lang)
            );
            const allTokens = house.houseNumber === 1 ? [ascLabel, ...tokens] : tokens;
            const perRow = allTokens.length >= 5 ? 2 : allTokens.length >= 3 ? 2 : 2;
            const isNarrowSide =
              house.houseNumber === 3 ||
              house.houseNumber === 5 ||
              house.houseNumber === 9 ||
              house.houseNumber === 11;
            const rows = chunkItems(allTokens, isNarrowSide ? 2 : perRow);
            const fontSize = allTokens.length >= 5 ? 11.5 : 13;
            const lineHeight = allTokens.length >= 5 ? 15 : 17;
            const startY = coord.py - ((rows.length - 1) * lineHeight) / 2;

            return (
              <g key={`${chartType}-n-${house.houseNumber}`}>
                {/* Rashi number */}
                <text
                  x={coord.rx}
                  y={coord.ry}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#8A631A"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily={fontFamily}
                >
                  {house.rashi.number}
                </text>

                {/* Occupants */}
                {rows.map((row, rIdx) => {
                  const isAscRow = house.houseNumber === 1 && rIdx === 0 && row.startsWith(ascLabel);
                  return (
                    <text
                      key={`${chartType}-n-${house.houseNumber}-r-${rIdx}`}
                      x={coord.px}
                      y={startY + rIdx * lineHeight}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={isAscRow ? '#4B2E8A' : '#241937'}
                      fontSize={fontSize}
                      fontWeight={isAscRow ? '700' : '600'}
                      fontFamily={fontFamily}
                    >
                      {row}
                    </text>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
    </figure>
  );
}

/**
 * South Indian fixed Rashi grid mapping (row, col) for rashiIndex 0..11.
 */
const SOUTH_SIGN_CELLS: { rashiIndex: number; row: number; col: number }[] = [
  { rashiIndex: 11, row: 0, col: 0 }, // Pisces
  { rashiIndex: 0, row: 0, col: 1 }, // Aries
  { rashiIndex: 1, row: 0, col: 2 }, // Taurus
  { rashiIndex: 2, row: 0, col: 3 }, // Gemini
  { rashiIndex: 3, row: 1, col: 3 }, // Cancer
  { rashiIndex: 4, row: 2, col: 3 }, // Leo
  { rashiIndex: 5, row: 3, col: 3 }, // Virgo
  { rashiIndex: 6, row: 3, col: 2 }, // Libra
  { rashiIndex: 7, row: 3, col: 1 }, // Scorpio
  { rashiIndex: 8, row: 3, col: 0 }, // Sagittarius
  { rashiIndex: 9, row: 2, col: 0 }, // Capricorn
  { rashiIndex: 10, row: 1, col: 0 }, // Aquarius
];

export function SouthIndianChart({
  title,
  subtitle,
  lang,
  lagnaRashi,
  planets,
  chartType,
  className = '',
  id,
}: ChartProps) {
  const cellSize = 95;
  const pad = 10;
  const ascLabel = lang === 'hi' ? 'लग्न' : 'Asc';
  const fontFamily =
    lang === 'hi'
      ? "'Noto Sans Devanagari', 'Inter', sans-serif"
      : "'Inter', system-ui, sans-serif";

  const getOccupants = (rashiIndex: number): string[] => {
    const items: string[] = [];
    if (lagnaRashi.index === rashiIndex) {
      items.push(ascLabel);
    }
    for (const p of planets) {
      const targetIdx = chartType === 'd1' ? p.rashi.index : p.d9Rashi.index;
      if (targetIdx === rashiIndex) {
        items.push(getPlanetToken(p.key, p.isRetrograde, lang));
      }
    }
    return items;
  };

  const centerTitle =
    chartType === 'd1'
      ? lang === 'hi'
        ? 'राशि चक्र (D1)'
        : 'Rashi Chart (D1)'
      : lang === 'hi'
        ? 'नवांश (D9)'
        : 'Navamsa (D9)';

  return (
    <figure className={`flex flex-col items-center ${className}`}>
      <div className="w-full max-w-[390px] rounded-2xl border border-[#C89535]/45 bg-[#FFFDF9] p-3 shadow-sm">
        <div className="mb-2 flex items-baseline justify-between gap-2 px-1">
          <figcaption
            className={`text-sm font-semibold text-[#241937] ${lang === 'hi' ? 'font-hindi' : 'font-editorial text-base'}`}
          >
            {title}
          </figcaption>
          {subtitle && (
            <span className={`text-[11px] font-medium text-[#7B5613] ${lang === 'hi' ? 'font-hindi' : ''}`}>
              {subtitle}
            </span>
          )}
        </div>
        <svg
          id={id}
          viewBox="0 0 400 400"
          role="img"
          aria-label={title}
          className="h-auto w-full rounded-lg bg-[#FCF7ED]"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer Box */}
          <rect
            x={pad}
            y={pad}
            width={cellSize * 4}
            height={cellSize * 4}
            fill="#FCF7ED"
            stroke="#8F7448"
            strokeWidth="2.5"
            rx="4"
          />

          {/* Center Sanctuary Box */}
          <rect
            x={pad + cellSize}
            y={pad + cellSize}
            width={cellSize * 2}
            height={cellSize * 2}
            fill="#FFFDF9"
            stroke="#8F7448"
            strokeWidth="1.8"
          />
          <text
            x={200}
            y={184}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#241937"
            fontSize="16"
            fontWeight="700"
            fontFamily={fontFamily}
          >
            {centerTitle}
          </text>
          <text
            x={200}
            y={210}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#7B5613"
            fontSize="12.5"
            fontWeight="600"
            fontFamily={fontFamily}
          >
            {lang === 'hi'
              ? `लग्न: ${lagnaRashi.hi}`
              : `Lagna: ${lagnaRashi.en}`}
          </text>
          <text
            x={200}
            y={230}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#6E6178"
            fontSize="10.5"
            fontFamily={fontFamily}
          >
            {lang === 'hi' ? 'एस्ट्रो आराध्या' : 'ASTRO AARADHYA'}
          </text>

          {/* 12 Sign Boxes */}
          {SOUTH_SIGN_CELLS.map(({ rashiIndex, row, col }) => {
            const x = pad + col * cellSize;
            const y = pad + row * cellSize;
            const rashi = RASHIS[rashiIndex];
            const isLagna = lagnaRashi.index === rashiIndex;
            const items = getOccupants(rashiIndex);
            const rows = chunkItems(items, 2);
            const fontSize = items.length >= 5 ? 11.5 : 13;
            const lineHeight = items.length >= 5 ? 15 : 17;
            const startY = y + 54 - ((rows.length - 1) * lineHeight) / 2;

            return (
              <g key={`${chartType}-s-${rashiIndex}`}>
                <rect
                  x={x}
                  y={y}
                  width={cellSize}
                  height={cellSize}
                  fill={isLagna ? '#F5ECDA' : 'transparent'}
                  stroke="#8F7448"
                  strokeWidth="1.4"
                />
                {/* Diagonal corner marker for Lagna */}
                {isLagna && (
                  <>
                    <line x1={x} y1={y + 18} x2={x + 18} y2={y} stroke="#4B2E8A" strokeWidth="1.6" />
                    <line x1={x} y1={y + 24} x2={x + 24} y2={y} stroke="#4B2E8A" strokeWidth="1" strokeOpacity="0.6" />
                  </>
                )}
                {/* Rashi abbreviation top-right */}
                <text
                  x={x + cellSize - 6}
                  y={y + 14}
                  textAnchor="end"
                  fill="#8A631A"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily={fontFamily}
                >
                  {lang === 'hi' ? rashi.abbrHi : rashi.abbrEn}
                </text>
                {/* Rashi number bottom-right */}
                <text
                  x={x + cellSize - 6}
                  y={y + cellSize - 7}
                  textAnchor="end"
                  fill="#8F7448"
                  fontSize="9.5"
                  fontFamily={fontFamily}
                >
                  {rashi.number}
                </text>
                {/* Occupants */}
                {rows.map((textRow, rIdx) => (
                  <text
                    key={`${chartType}-s-${rashiIndex}-r-${rIdx}`}
                    x={x + cellSize / 2}
                    y={startY + rIdx * lineHeight}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isLagna && rIdx === 0 ? '#4B2E8A' : '#241937'}
                    fontSize={fontSize}
                    fontWeight={isLagna && rIdx === 0 ? '700' : '600'}
                    fontFamily={fontFamily}
                  >
                    {textRow}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    </figure>
  );
}
