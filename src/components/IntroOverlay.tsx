import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WEDDING } from '../config';
import { GoldOrnament } from './Decor';

interface IntroOverlayProps {
  /** Called when the guest taps the button (reveal the page behind the doors). */
  onOpen?: () => void;
  /** Called once the doors have fully opened. */
  onEnter: () => void;
}

/** Opening screen: ivory card framed with roses; two gold-edged doors part to reveal the invitation. */
export const IntroOverlay: React.FC<IntroOverlayProps> = ({ onOpen, onEnter }) => {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    onOpen?.();
    setTimeout(onEnter, 1500);
  };

  const door = 'absolute top-0 h-full w-1/2 bg-ivory border-[#c9a54c]/60 shadow-[0_0_40px_rgba(122,90,28,0.25)]';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Doors */}
      <motion.div
        className={`${door} left-0 border-r`}
        animate={opening ? { x: '-100%' } : { x: 0 }}
        transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }}
      />
      <motion.div
        className={`${door} right-0 border-l`}
        animate={opening ? { x: '100%' } : { x: 0 }}
        transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }}
      />

      <AnimatePresence>
        {!opening && (
          <motion.div
            key="card"
            className="absolute inset-0 flex items-center justify-center p-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.6 }}
          >
            {/* Corner roses */}
            <img src="/roses/rose-corner.svg" alt="" aria-hidden="true" className="absolute top-0 left-0 w-40 sm:w-56 md:w-72 pointer-events-none" />
            <img src="/roses/rose-corner.svg" alt="" aria-hidden="true" className="absolute bottom-0 right-0 w-40 sm:w-56 md:w-72 -scale-100 pointer-events-none" />

            <motion.div
              className="relative w-full max-w-sm sm:max-w-md text-center px-8 py-14 sm:px-12 sm:py-16 glass-gold rounded-t-[160px] rounded-b-[28px]"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1.2, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="absolute inset-2.5 border border-[#c9a54c]/40 rounded-t-[150px] rounded-b-[22px] pointer-events-none" />
              <img src="/roses/rose-white.svg" alt="" aria-hidden="true" className="w-20 sm:w-24 mx-auto -mt-2 mb-4 animate-slow-spin drop-shadow-lg" />
              <p className="text-[10px] sm:text-xs tracking-[0.4em] uppercase text-[#a07a2c]">The wedding of</p>
              <p className="font-names text-gold-shimmer text-5xl sm:text-6xl leading-tight mt-3">
                {WEDDING.brideName}
                <span className="block text-3xl sm:text-4xl my-1">&amp;</span>
                {WEDDING.groomName}
              </p>
              <GoldOrnament className="mt-5" />
              <p className="mt-4 text-[11px] sm:text-xs tracking-[0.4em] uppercase text-ink">{WEDDING.dateShort}</p>
              <p className="mt-1 text-[10px] sm:text-[11px] tracking-[0.3em] uppercase text-[#a07a2c]">
                {WEDDING.venueName} · {WEDDING.venueCity}
              </p>

              <button
                onClick={handleOpen}
                className="btn-gold relative mt-9 px-10 py-4 rounded-full uppercase tracking-[0.3em] text-xs sm:text-sm font-semibold"
              >
                <span className="absolute inset-0 rounded-full border border-[#d4af37] animate-ping opacity-30" />
                Open Invitation
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
