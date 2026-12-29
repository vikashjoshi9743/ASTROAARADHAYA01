import { usePrefersReducedMotion } from '@/src/hooks/usePrefersReducedMotion';

const PETALS = [
  { left: '6%', delay: '0s', duration: '6.5s', size: 14, color: '#F59E0B' },
  { left: '16%', delay: '1.1s', duration: '7.2s', size: 12, color: '#E6C272' },
  { left: '28%', delay: '0.4s', duration: '6.0s', size: 15, color: '#FB7185' },
  { left: '42%', delay: '1.8s', duration: '7.5s', size: 13, color: '#FBBF24' },
  { left: '56%', delay: '0.8s', duration: '6.8s', size: 14, color: '#F59E0B' },
  { left: '70%', delay: '1.4s', duration: '7.0s', size: 12, color: '#FB7185' },
  { left: '83%', delay: '0.2s', duration: '6.4s', size: 15, color: '#E6C272' },
  { left: '92%', delay: '1.6s', duration: '7.3s', size: 13, color: '#FBBF24' },
];

const SPARKS = [
  { left: '14%', top: '18%', delay: '0.2s' },
  { left: '34%', top: '12%', delay: '1.0s' },
  { left: '62%', top: '20%', delay: '0.6s' },
  { left: '84%', top: '15%', delay: '1.4s' },
  { left: '24%', top: '76%', delay: '0.9s' },
  { left: '76%', top: '78%', delay: '0.4s' },
];

/**
 * Lightweight, pointer-events-none festive falling petals + firework sparkles
 * for active festival banners and homepage intro modal.
 */
export function FestiveEffectsOverlay({ dense = false }: { dense?: boolean }) {
  const reduced = usePrefersReducedMotion();
  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
    >
      <style>{`
        @keyframes aaPetalFall {
          0% { transform: translateY(-16px) rotate(0deg) scale(0.85); opacity: 0; }
          15% { opacity: 0.55; }
          85% { opacity: 0.45; }
          100% { transform: translateY(260px) rotate(220deg) scale(0.95); opacity: 0; }
        }
        @keyframes aaSparkBurst {
          0%, 100% { transform: scale(0.4); opacity: 0; }
          40% { transform: scale(1.15); opacity: 0.65; }
          70% { transform: scale(0.85); opacity: 0.25; }
        }
        @keyframes aaCardFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
        .aa-festive-float {
          animation: aaCardFloat 4.5s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .aa-festive-float { animation: none; }
        }
      `}</style>

      {(dense ? PETALS : PETALS.slice(0, 6)).map((p, idx) => (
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

      {SPARKS.map((s, idx) => (
        <span
          key={`spark-${idx}`}
          style={{
            position: 'absolute',
            left: s.left,
            top: s.top,
            width: '6px',
            height: '6px',
            borderRadius: '9999px',
            background: '#FDE68A',
            boxShadow: '0 0 12px 3px rgba(251, 191, 36, 0.75)',
            animation: `aaSparkBurst 2.8s ease-in-out ${s.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}

