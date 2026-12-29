import type { CSSProperties } from 'react';
import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';

const PETALS = [
  { left: '6%', delay: '0s', duration: '6.5s', size: 13, color: '#F59E0B' },
  { left: '17%', delay: '1.1s', duration: '7.2s', size: 11, color: '#FDE68A' },
  { left: '29%', delay: '0.4s', duration: '6.0s', size: 14, color: '#FB7185' },
  { left: '43%', delay: '1.8s', duration: '7.5s', size: 12, color: '#FBBF24' },
  { left: '57%', delay: '0.8s', duration: '6.8s', size: 13, color: '#F59E0B' },
  { left: '71%', delay: '1.4s', duration: '7.0s', size: 11, color: '#FB7185' },
  { left: '84%', delay: '0.2s', duration: '6.4s', size: 14, color: '#E6C272' },
  { left: '93%', delay: '1.6s', duration: '7.3s', size: 12, color: '#FBBF24' },
];

const FIREWORKS = [
  { left: '16%', top: '26%', delay: '0s', duration: '3.2s', size: 68, color: '#FDE68A', accent: '#F59E0B' },
  { left: '82%', top: '24%', delay: '0.9s', duration: '3.4s', size: 74, color: '#FDA4AF', accent: '#FB7185' },
  { left: '52%', top: '22%', delay: '1.7s', duration: '3.1s', size: 62, color: '#FBBF24', accent: '#FDE68A' },
  { left: '28%', top: '74%', delay: '1.2s', duration: '3.5s', size: 66, color: '#F9A8D4', accent: '#F472B6' },
  { left: '74%', top: '72%', delay: '2.1s', duration: '3.3s', size: 72, color: '#FDE68A', accent: '#FBBF24' },
  { left: '91%', top: '64%', delay: '0.5s', duration: '3.6s', size: 56, color: '#FBBF24', accent: '#FB7185' },
];

const RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

/**
 * Lightweight, pointer-events-none festive falling petals, shifting aura,
 * and multi-ray firework bursts for active festival banners and intro modal.
 */
export function FestiveEffectsOverlay({ dense = false }: { dense?: boolean }) {
  const reduced = usePrefersReducedMotion();
  if (reduced) return null;

  const activeFireworks = dense ? FIREWORKS : FIREWORKS.slice(0, 3);
  const activePetals = dense ? PETALS : PETALS.slice(0, 5);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
    >
      <style>{`
        @keyframes aaPetalFall {
          0% { transform: translateY(-16px) rotate(0deg) scale(0.85); opacity: 0; }
          15% { opacity: 0.6; }
          85% { opacity: 0.48; }
          100% { transform: translateY(270px) rotate(240deg) scale(0.95); opacity: 0; }
        }
        @keyframes aaFwCore {
          0%, 100% { transform: translate(-50%, -50%) scale(0.2); opacity: 0; }
          12% { transform: translate(-50%, -50%) scale(1.35); opacity: 0.95; }
          32% { transform: translate(-50%, -50%) scale(0.7); opacity: 0.35; }
          55% { transform: translate(-50%, -50%) scale(0.2); opacity: 0; }
        }
        @keyframes aaFwRing {
          0%, 100% { transform: translate(-50%, -50%) scale(0.15); opacity: 0; }
          10% { opacity: 0.75; }
          45% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
        }
        @keyframes aaFwRay {
          0%, 100% { transform: rotate(var(--fw-angle)) translateY(0px) scaleY(0.3); opacity: 0; }
          14% { opacity: 0.95; }
          42% { transform: rotate(var(--fw-angle)) translateY(var(--fw-dist)) scaleY(1); opacity: 0.65; }
          58% { transform: rotate(var(--fw-angle)) translateY(calc(var(--fw-dist) * 1.18)) scaleY(0.4); opacity: 0; }
        }
        @keyframes aaAuraShift {
          0%, 100% { opacity: 0.55; transform: scale(1) translate3d(0, 0, 0); }
          50% { opacity: 0.9; transform: scale(1.06) translate3d(6px, -4px, 0); }
        }
        @keyframes aaCardFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          25% { transform: translateY(-4px) rotate(0.35deg); }
          50% { transform: translateY(-6px) rotate(0deg); }
          75% { transform: translateY(-3px) rotate(-0.35deg); }
        }
        .aa-festive-float {
          animation: aaCardFloat 4.8s ease-in-out infinite;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .aa-festive-float { animation: none; }
        }
      `}</style>

      {/* Shifting Festive Background Aura */}
      <div
        style={{
          position: 'absolute',
          inset: '-15%',
          background:
            'radial-gradient(circle at 18% 28%, rgba(245, 158, 11, 0.22), transparent 45%), radial-gradient(circle at 82% 24%, rgba(251, 113, 133, 0.2), transparent 42%), radial-gradient(circle at 52% 82%, rgba(230, 194, 114, 0.16), transparent 48%)',
          animation: 'aaAuraShift 6s ease-in-out infinite',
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
              width: '8px',
              height: '8px',
              borderRadius: '9999px',
              background: fw.color,
              boxShadow: `0 0 14px 4px ${fw.accent}`,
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
              border: `1.5px solid ${fw.color}88`,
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
                  width: '2.5px',
                  height: '10px',
                  marginLeft: '-1.25px',
                  marginTop: '-5px',
                  borderRadius: '9999px',
                  background: `linear-gradient(to bottom, ${fw.color}, ${fw.accent})`,
                  boxShadow: `0 0 6px ${fw.color}`,
                  '--fw-angle': `${angle}deg`,
                  '--fw-dist': `${Math.round(fw.size * 0.42)}px`,
                  animation: `aaFwRay ${fw.duration} ease-out ${fw.delay} infinite`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      ))}

      {/* Falling Festive Petals */}
      {activePetals.map((p, idx) => (
        <span
          key={`petal-${idx}`}
          style={{
            position: 'absolute',
            top: '-12px',
            left: p.left,
            width: `${p.size}px`,
            height: `${Math.round(p.size * 0.72)}px`,
            background: p.color,
            borderRadius: '70% 10% 70% 10%',
            boxShadow: `0 0 8px ${p.color}66`,
            animation: `aaPetalFall ${p.duration} linear ${p.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}
