import React, { useState, useEffect } from 'react';
import { differenceInDays, differenceInHours, differenceInMinutes, differenceInSeconds } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { GoldHeading, GoldOrnament, RoseCorner, RoseStrip } from './Decor';

interface CountdownProps {
  targetDate: Date;
}

export const Countdown: React.FC<CountdownProps> = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTimeLeft({
        days: Math.max(0, differenceInDays(targetDate, now)),
        hours: Math.max(0, differenceInHours(targetDate, now) % 24),
        minutes: Math.max(0, differenceInMinutes(targetDate, now) % 60),
        seconds: Math.max(0, differenceInSeconds(targetDate, now) % 60),
      });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const items = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Mins', value: timeLeft.minutes },
    { label: 'Secs', value: timeLeft.seconds },
  ];

  return (
    <section
      className="w-full pt-10 pb-36 sm:pb-44 md:pb-52 overflow-hidden relative bg-champagne"
    >
      {/* Bed of roses along the bottom */}
      <RoseStrip kind="bed" className="h-28 sm:h-36 md:h-44" />

      {/* Top corner blooms */}
      <RoseCorner corner="top-left" />
      <RoseCorner corner="top-right" delay={0.3} />

      <div className="container px-4 md:px-6 mx-auto relative z-10">
        <div className="flex flex-col items-center text-center pt-20 md:pt-28">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <GoldHeading className="text-6xl md:text-8xl">Forever Begins In</GoldHeading>
            <GoldOrnament label="A grace-filled occasion" className="mt-4" />
          </motion.div>

          <motion.div
            className="grid grid-cols-4 gap-2 sm:gap-5 md:gap-8 max-w-3xl w-full pt-14"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            {items.map((item) => (
              <div
                key={item.label}
                className="glass-gold flex flex-col items-center justify-center aspect-[3/4] rounded-t-full rounded-b-[28px] relative overflow-hidden"
              >
                <div className="absolute inset-1.5 rounded-t-full rounded-b-[24px] border border-[#c9a54c]/30 pointer-events-none" />
                <div className="relative h-10 sm:h-16 md:h-20 overflow-hidden flex items-center">
                  <AnimatePresence mode="popLayout">
                    <motion.span
                      key={item.value}
                      className="block font-serif text-3xl sm:text-5xl md:text-6xl text-[#4a3812]"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                      initial={{ y: -30, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 30, opacity: 0 }}
                      transition={{ duration: 0.45 }}
                    >
                      {String(item.value).padStart(2, '0')}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div className="w-6 sm:w-10 h-[1px] bg-[#C9A54C]/70 my-2" />
                <div className="text-[9px] sm:text-xs text-[#a07a2c] font-medium uppercase tracking-[0.2em]">{item.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
