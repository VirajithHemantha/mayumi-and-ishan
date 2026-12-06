import React from 'react';
import { Heart } from 'lucide-react';
import { WEDDING } from '../config';

export const Footer: React.FC = () => {
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="w-full py-16 bg-champagne text-ink relative overflow-hidden border-t border-[#c9a54c]/40">
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#c9a54c] to-transparent" />
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-full max-w-2xl h-48 bg-[#f3dc98]/40 blur-[100px] rounded-full pointer-events-none" />
      <img src="/roses/rose-gold.svg" alt="" aria-hidden="true" className="absolute -right-10 -bottom-10 w-44 opacity-40 animate-slow-spin pointer-events-none" />
      <img src="/roses/rose-white.svg" alt="" aria-hidden="true" className="absolute -left-12 -top-12 w-40 opacity-30 animate-slow-spin pointer-events-none" />

      <div className="container px-4 md:px-6 mx-auto relative z-10">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Heart className="h-7 w-7 text-[#a07a2c]" strokeWidth={1.2} />
              <span className="font-names text-5xl text-gold-shimmer !px-1">{WEDDING.brideName[0]} &amp; {WEDDING.groomName[0]}</span>
            </div>
            <p className="text-ink/80 leading-[1.8] font-serif tracking-wide text-sm md:text-base pr-4">
              Thank you for visiting our wedding website and being part of our love story. The honor of your presence would mean the world to us.
            </p>
          </div>

          <div className="space-y-6">
            <h3 className="text-sm font-sans font-semibold text-[#a07a2c] uppercase tracking-[0.2em]">Quick Links</h3>
            <div className="w-8 h-[1px] bg-[#c9a54c]/60" />
            <ul className="space-y-4">
              {[
                ['details', 'Details'],
                ['rsvp', 'RSVP'],
                ['wishes', 'Wishes'],
              ].map(([id, label]) => (
                <li key={id}>
                  <button onClick={() => scrollToSection(id)} className="text-ink/80 hover:text-[#a07a2c] transition-colors tracking-[0.1em] text-sm uppercase">
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6">
            <h3 className="text-sm font-sans font-semibold text-[#a07a2c] uppercase tracking-[0.2em]">Wedding Details</h3>
            <div className="w-8 h-[1px] bg-[#c9a54c]/60" />
            <div className="space-y-3 text-ink/80 tracking-[0.1em] text-sm">
              <p>{WEDDING.dateLong}</p>
              <p>{WEDDING.venueName}, {WEDDING.venueCity}</p>
              <p>{WEDDING.startTime} – {WEDDING.endTime} · Poruwa {WEDDING.poruwaTime}</p>
              <p className="text-[#a07a2c] italic mt-4 font-serif tracking-widest text-xs">#{WEDDING.brideName}&amp;{WEDDING.groomName}{WEDDING.year}</p>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-[#c9a54c]/30 text-center flex flex-col items-center">
          <p className="text-[#a07a2c] text-[10px] md:text-xs tracking-[0.2em] uppercase">© {WEDDING.year} {WEDDING.brideName} &amp; {WEDDING.groomName}'s Wedding</p>
          <p className="text-ink/60 text-[10px] mt-4 tracking-[0.1em]">
            Want a beautiful wedding website like this? Create yours with{' '}
            <a target="_blank" rel="noreferrer" className="text-[#a07a2c] hover:text-[#4a3812] transition-colors underline underline-offset-2" href="https://wa.me/94707819074">
              invitemint
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};
