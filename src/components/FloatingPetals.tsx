import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface Petal {
  id: number;
  x: number;
  size: number;
  rotation: number;
  duration: number;
  delay: number;
  tone: number;
  drift: number;
}

// Ivory, champagne and blush rose petals with a soft gold edge
const TONES = [
  { from: '#ffffff', to: '#f1e2bd', edge: '#d8bb7a' },
  { from: '#fdf3dc', to: '#e2c37c', edge: '#b8913a' },
  { from: '#fffaf4', to: '#ecd2bf', edge: '#d3ab8c' },
];

const PetalShape: React.FC<{ tone: number; id: number }> = ({ tone, id }) => {
  const t = TONES[tone];
  const gid = `petal-${id}`;
  return (
    <svg viewBox="0 0 40 44" className="w-full h-full">
      <defs>
        <radialGradient id={gid} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={t.from} />
          <stop offset="1" stopColor={t.to} />
        </radialGradient>
      </defs>
      <path
        d="M20 42 C6 34 0 20 4 10 C7 3 14 1 20 6 C26 1 33 3 36 10 C40 20 34 34 20 42 Z"
        fill={`url(#${gid})`}
        stroke={t.edge}
        strokeWidth="0.8"
        strokeOpacity="0.7"
      />
      <path d="M20 38 C18 28 18 18 20 8" stroke={t.edge} strokeWidth="0.6" fill="none" opacity="0.35" />
    </svg>
  );
};

/** Rose petals drifting gently down across the whole page. */
export const FloatingPetals: React.FC = () => {
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    setPetals(
      Array.from({ length: 12 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        size: Math.random() * 10 + 14,
        rotation: Math.random() * 360,
        duration: Math.random() * 12 + 16,
        delay: Math.random() * 18,
        tone: i % TONES.length,
        drift: Math.random() * 40 - 20,
      }))
    );
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-40" aria-hidden="true">
      {petals.map((p) => (
        <motion.div
          key={p.id}
          className="absolute top-0 left-0 drop-shadow-[0_3px_5px_rgba(122,90,28,0.25)]"
          style={{ width: p.size, height: p.size * 1.1 }}
          initial={{ x: `${p.x}vw`, y: '-10vh', rotate: p.rotation, opacity: 0 }}
          animate={{
            y: '110vh',
            x: `${p.x + p.drift}vw`,
            rotate: p.rotation + 420,
            rotateY: [0, 180, 360],
            opacity: [0, 0.9, 0.9, 0],
          }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: 'linear' }}
        >
          <PetalShape tone={p.tone} id={p.id} />
        </motion.div>
      ))}
    </div>
  );
};
