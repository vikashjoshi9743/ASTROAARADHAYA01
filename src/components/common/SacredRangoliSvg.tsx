import { useId } from 'react';

interface SacredRangoliSvgProps {
  className?: string;
}

/**
 * Reusable 12-petal Peacock Feather (Mor Pankh) Colorful Sacred Rangoli / Mandala SVG.
 * Uses `useId()` so multiple instances on the same page keep unique gradient IDs.
 */
export function SacredRangoliSvg({ className = '' }: SacredRangoliSvgProps) {
  const uid = useId().replace(/:/g, '');
  const tealId = `mor-teal-${uid}`;
  const blueId = `mor-blue-${uid}`;
  const goldId = `mor-gold-${uid}`;
  const violetId = `mor-violet-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 360"
      fill="none"
      className={className}
    >
      <defs>
        {/* Peacock Emerald / Teal Feather Gradient */}
        <linearGradient id={tealId} x1="180" y1="20" x2="180" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="55%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>

        {/* Peacock Royal Blue Eye Gradient */}
        <radialGradient id={blueId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="48%" stopColor="#1D4ED8" />
          <stop offset="80%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#0F766E" />
        </radialGradient>

        {/* Antique Gold Shimmer Gradient */}
        <linearGradient id={goldId} x1="0" y1="0" x2="360" y2="360" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        {/* Royal Plum / Violet Accent Gradient */}
        <linearGradient id={violetId} x1="114" y1="114" x2="246" y2="246" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="50%" stopColor="#4B2E8A" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>

      {/* Outer dotted gold halo ring */}
      <circle cx="180" cy="180" r="172" stroke={`url(#${goldId})`} strokeWidth="1.8" strokeDasharray="3 7" />
      <circle cx="180" cy="180" r="160" stroke="#0D9488" strokeWidth="1.8" strokeOpacity="0.85" />
      <circle cx="180" cy="180" r="148" stroke="#D97706" strokeWidth="1.3" strokeOpacity="0.7" />

      {/* 12 Outer Peacock-Feather Lotus Petals */}
      {Array.from({ length: 12 }).map((_, i) => (
        <g key={`outer-petal-${i}`} transform={`rotate(${i * 30} 180 180)`}>
          {/* Teal / Emerald Feather Body */}
          <path
            d="M180 20C198 50 200 78 180 102C160 78 162 50 180 20Z"
            stroke={`url(#${goldId})`}
            strokeWidth="1.4"
            fill={`url(#${tealId})`}
            fillOpacity="0.68"
          />
          {/* Inner Peacock Blue Eye */}
          <ellipse
            cx="180"
            cy="58"
            rx="10"
            ry="15"
            fill={`url(#${blueId})`}
            fillOpacity="0.92"
            stroke="#FDE68A"
            strokeWidth="1"
          />
          {/* Tiny Deep Navy Center Dot */}
          <circle cx="180" cy="60" r="4.2" fill="#1E1B4B" />
          <circle cx="182" cy="58" r="1.4" fill="#67E8F9" />
          {/* Outer Gold Tip Bindu */}
          <circle cx="180" cy="14" r="3.4" fill="#F59E0B" stroke="#065F46" strokeWidth="0.6" />
        </g>
      ))}

      {/* 12 Alternating Violet / Gold Scallop Tips */}
      {Array.from({ length: 12 }).map((_, i) => (
        <g key={`arch-${i}`} transform={`rotate(${i * 30 + 15} 180 180)`}>
          <path
            d="M180 46L189 76L180 94L171 76Z"
            stroke="#F59E0B"
            strokeWidth="1.2"
            fill={i % 2 === 0 ? '#6D28D9' : '#0284C7'}
            fillOpacity="0.58"
          />
          <circle cx="180" cy="34" r="2.5" fill="#10B981" />
        </g>
      ))}

      {/* Middle Geometric Star (Shatkona / Twin Squares) */}
      <circle cx="180" cy="180" r="102" stroke={`url(#${goldId})`} strokeWidth="2.2" fill="#0F766E" fillOpacity="0.12" />
      <circle cx="180" cy="180" r="94" stroke="#22D3EE" strokeWidth="1.2" strokeDasharray="3 5" />
      <rect
        x="114"
        y="114"
        width="132"
        height="132"
        stroke="#F59E0B"
        strokeWidth="1.8"
        fill={`url(#${violetId})`}
        fillOpacity="0.18"
      />
      <rect
        x="114"
        y="114"
        width="132"
        height="132"
        transform="rotate(45 180 180)"
        stroke="#10B981"
        strokeWidth="1.8"
        fill="#1D4ED8"
        fillOpacity="0.14"
      />

      {/* 8 Inner Peacock Lotus Petals */}
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={`inner-petal-${i}`} transform={`rotate(${i * 45} 180 180)`}>
          <path
            d="M180 106C193 128 193 146 180 162C167 146 167 128 180 106Z"
            stroke="#FDE68A"
            strokeWidth="1.4"
            fill={i % 2 === 0 ? `url(#${blueId})` : `url(#${tealId})`}
            fillOpacity="0.82"
          />
          <circle cx="180" cy="136" r="3.2" fill="#FDE68A" />
          <circle cx="180" cy="136" r="1.4" fill="#1E1B4B" />
        </g>
      ))}

      {/* Center Mor-Pankh Bindu & Golden Halo */}
      <circle cx="180" cy="180" r="24" stroke="#F59E0B" strokeWidth="2.2" fill={`url(#${blueId})`} />
      <circle cx="180" cy="180" r="14" stroke="#FDE68A" strokeWidth="1.4" fill="#0D9488" fillOpacity="0.7" />
      <circle cx="180" cy="180" r="6" fill="#FDE68A" />
      <circle cx="180" cy="180" r="2.6" fill="#1E1B4B" />
    </svg>
  );
}
