import type { CSSProperties } from 'react';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';

const FLOWERS = [
  { left: '5%', delay: '0s', duration: '6.2s', size: 22, color: '#F59E0B', center: '#FEF3C7' },
  { left: '16%', delay: '1.1s', duration: '6.8s', size: 19, color: '#FB7185', center: '#FDE68A' },
  { left: '28%', delay: '0.4s', duration: '5.8s', size: 24, color: '#FBBF24', center: '#FFFBEB' },
  { left: '41%', delay: '1.8s', duration: '7.1s', size: 20, color: '#F472B6', center: '#FDE68A' },
  { left: '55%', delay: '0.7s', duration: '6.4s', size: 23, color: '#F59E0B', center: '#FEF3C7' },
  { left: '69%', delay: '1.5s', duration: '6.7s', size: 20, color: '#FB7185', center: '#FFFBEB' },
  { left: '82%', delay: '0.2s', duration: '6.0s', size: 24, color: '#FDE68A', center: '#F59E0B' },
  { left: '93%', delay: '1.3s', duration: '6.9s', size: 21, color: '#FBBF24', center: '#FEF3C7' },
];

const FIREWORKS = [
  { left: '14%', top: '28%', delay: '0s', duration: '2.8s', size: 120, color: '#FDE68A', accent: '#F59E0B' },
  { left: '84%', top: '26%', delay: '0.7s', duration: '3.0s', size: 132, color: '#FDA4AF', accent: '#FB7185' },
  { left: '50%', top: '24%', delay: '1.4s', duration: '2.9s', size: 112, color: '#FBBF24', accent: '#FDE68A' },
  { left: '26%', top: '74%', delay: '1.0s', duration: '3.1s', size: 118, color: '#F9A8D4', accent: '#F472B6' },
  { left: '72%', top: '72%', delay: '1.9s', duration: '2.9s', size: 128, color: '#FDE68A', accent: '#F59E0B' },
  { left: '91%', top: '62%', delay: '0.4s', duration: '3.2s', size: 108, color: '#FBBF24', accent: '#FB7185' },
];

const RAY_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

/**
 * Lightweight, pointer-events-none festive falling flowers (marigold/lotus),
 * shifting aura, and multi-ray firework bursts for active festival banners.
 */
export function FestiveEffectsOverlay({ dense = false }: { dense?: boolean }) {
  const reduced = usePrefersReducedMotion();
  if (reduced) return null;

  const activeFireworks = dense ? FIREWORKS : FIREWORKS.slice(0, 3);
  const activeFlowers = dense ? FLOWERS : FLOWERS.slice(0, 5);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
    >
      {/* Shifting Festive Background Aura */}
      <div
        style={{
          position: 'absolute',
          inset: '-15%',
          background:
            'radial-gradient(circle at 18% 28%, rgba(245, 158, 11, 0.34), transparent 46%), radial-gradient(circle at 82% 24%, rgba(251, 113, 133, 0.3), transparent 44%), radial-gradient(circle at 52% 82%, rgba(230, 194, 114, 0.26), transparent 48%)',
          animation: 'aaAuraShift 5s ease-in-out infinite',
        }}
      />

      {/* Multi-ray Firework Bursts */}
      {activeFireworks.map((fw, idx) => (
        <div
          key={`fw-${idx}`}
          style={{
            position: 'absolute',
            left: fw.left,
            top: fw.top,
            width: `${fw.size}px`,
            height: `${fw.size}px`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          {/* Central Flash */}
          <span
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: '12px',
              height: '12px',
              borderRadius: '9999px',
              background: fw.color,
              boxShadow: `0 0 20px 6px ${fw.accent}`,
              animation: `aaFwCore ${fw.duration} ease-out ${fw.delay} infinite`,
            }}
          />
          {/* Expanding Ring */}
          <span
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: `${fw.size}px`,
              height: `${fw.size}px`,
              borderRadius: '9999px',
              border: `2px solid ${fw.color}AA`,
              boxShadow: `0 0 12px ${fw.accent}66`,
              animation: `aaFwRing ${fw.duration} ease-out ${fw.delay} infinite`,
            }}
          />
          {/* Radial Spark Rays */}
          {RAY_ANGLES.map((angle) => (
            <span
              key={`ray-${idx}-${angle}`}
              style={
                {
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: '3.5px',
                  height: '16px',
                  marginLeft: '-1.75px',
                  marginTop: '-8px',
                  borderRadius: '9999px',
                  background: `linear-gradient(to bottom, ${fw.color}, ${fw.accent})`,
                  boxShadow: `0 0 10px ${fw.color}`,
                  '--fw-angle': `${angle}deg`,
                  '--fw-dist': `${Math.round(fw.size * 0.42)}px`,
                  animation: `aaFwRay ${fw.duration} ease-out ${fw.delay} infinite`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      ))}

      {/* Falling 5-Petal Festive Flowers */}
      {activeFlowers.map((fl, idx) => (
        <svg
          key={`flower-${idx}`}
          viewBox="0 0 32 32"
          width={fl.size}
          height={fl.size}
          style={{
            position: 'absolute',
            top: '-24px',
            left: fl.left,
            filter: `drop-shadow(0 0 6px ${fl.color}99)`,
            animation: `aaFlowerFall ${fl.duration} linear ${fl.delay} infinite`,
          }}
        >
          <g fill={fl.color}>
            <ellipse cx="16" cy="7" rx="4.2" ry="6" />
            <ellipse cx="24.5" cy="13.2" rx="4.2" ry="6" transform="rotate(72 24.5 13.2)" />
            <ellipse cx="21.2" cy="23.2" rx="4.2" ry="6" transform="rotate(144 21.2 23.2)" />
            <ellipse cx="10.8" cy="23.2" rx="4.2" ry="6" transform="rotate(216 10.8 23.2)" />
            <ellipse cx="7.5" cy="13.2" rx="4.2" ry="6" transform="rotate(288 7.5 13.2)" />
          </g>
          <circle cx="16" cy="16" r="3.6" fill={fl.center} />
        </svg>
      ))}
    </div>
  );
}
