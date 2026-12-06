import React from 'react';
import { motion } from 'motion/react';

const ROSES = ['/roses/rose-white.svg', '/roses/rose-gold.svg', '/roses/rose-blush.svg'] as const;

/** A single rose that blooms in and sways (or turns slowly). variant: 1 white, 2 gold, 3 blush. */
export const Bloom: React.FC<{
  className?: string;
  variant?: 1 | 2 | 3;
  spin?: boolean;
  delay?: number;
}> = ({ className = '', variant = 1, spin = false, delay = 0 }) => (
  <motion.img
    src={ROSES[variant - 1]}
    alt=""
    aria-hidden="true"
    loading="lazy"
    className={`absolute pointer-events-none select-none drop-shadow-[0_10px_18px_rgba(122,90,28,0.25)] ${spin ? 'animate-slow-spin' : 'animate-sway'} ${className}`}
    initial={{ opacity: 0, scale: 0.6 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    transition={{ duration: 1.4, delay, ease: 'easeOut' }}
  />
);

type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
const flip: Record<Corner, string> = {
  'top-left': 'top-0 left-0',
  'top-right': 'top-0 right-0 -scale-x-100',
  'bottom-left': 'bottom-0 left-0 -scale-y-100',
  'bottom-right': 'bottom-0 right-0 -scale-x-100 -scale-y-100',
};

/** Rose bouquet tucked into a corner of a section or card. */
export const RoseCorner: React.FC<{ corner: Corner; className?: string; delay?: number }> = ({
  corner,
  className = 'w-36 sm:w-48 md:w-64',
  delay = 0,
}) => (
  <div className={`absolute pointer-events-none select-none z-20 ${flip[corner]} ${className}`} aria-hidden="true">
    <motion.img
      src="/roses/rose-corner.svg"
      alt=""
      className="w-full h-auto drop-shadow-[0_8px_14px_rgba(122,90,28,0.2)]"
      initial={{ opacity: 0, scale: 0.85 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.4, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformOrigin: 'top left' }}
    />
  </div>
);

/** Seamless horizontal rose border (garland at the top, rose bed at the bottom). */
export const RoseStrip: React.FC<{ kind: 'garland' | 'bed'; className?: string }> = ({ kind, className = '' }) => (
  <motion.div
    aria-hidden="true"
    className={`absolute inset-x-0 pointer-events-none ${kind === 'garland' ? 'top-0' : 'bottom-0'} ${className}`}
    style={{
      backgroundImage: `url('/roses/rose-${kind}.svg')`,
      backgroundRepeat: 'repeat-x',
      backgroundSize: 'auto 100%',
      backgroundPosition: `center ${kind === 'garland' ? 'top' : 'bottom'}`,
    }}
    initial={{ opacity: 0, y: kind === 'garland' ? -30 : 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
  />
);

/** Script heading with an animated antique-gold shimmer. */
export const GoldHeading: React.FC<{ children: React.ReactNode; className?: string; as?: 'h1' | 'h2' | 'h3' }> = ({
  children,
  className = '',
  as: Tag = 'h2',
}) => <Tag className={`font-script text-gold-shimmer leading-tight pb-2 ${className}`}>{children}</Tag>;

/** Thin gold line with a small diamond (or a label) in the middle. */
export const GoldOrnament: React.FC<{ label?: string; className?: string }> = ({ label, className = '' }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`}>
    <div className="w-12 md:w-24 h-[1px] bg-gradient-to-r from-transparent to-[#c9a54c]" />
    {label ? (
      <span className="text-[10px] md:text-xs text-[#a07a2c] font-sans font-medium tracking-[0.35em] uppercase whitespace-nowrap">{label}</span>
    ) : (
      <span className="flex items-center gap-1.5">
        <span className="w-1 h-1 rounded-full bg-[#c9a54c]" />
        <span className="w-2 h-2 rotate-45 bg-gradient-to-br from-[#a07a2c] to-[#f3dc98] shadow-[0_0_8px_rgba(201,165,76,0.6)]" />
        <span className="w-1 h-1 rounded-full bg-[#c9a54c]" />
      </span>
    )}
    <div className="w-12 md:w-24 h-[1px] bg-gradient-to-l from-transparent to-[#c9a54c]" />
  </div>
);
