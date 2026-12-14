import React from 'react';

interface TitleScreenProps {
  onStart: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStart }) => {
  return (
    <div className="fixed inset-0 z-20 flex flex-col items-center justify-between py-12 px-6 bg-gradient-to-b from-[#090714]/80 via-[#090714]/35 to-[#090714]/90">
      {/* Top quiet subtitle */}
      <div className="text-xs tracking-[0.22em] uppercase text-amber-300/80 font-mono-hud">
        Twilight Frontier · Central Hearth
      </div>

      {/* Center Hero Title Lockup */}
      <div className="flex flex-col items-center text-center max-w-2xl">
        {/* Bespoke Inline SVG Crest: Anvil + Crescent Moon + Soul Flame */}
        <svg
          width="76"
          height="76"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-5 drop-shadow-[0_4px_18px_rgba(255,107,26,0.45)]"
          aria-hidden="true"
        >
          <path
            d="M44 10C37.5 11.2 33 17 34 23.5C35 29.8 40.5 34 47 33C42.8 36.8 36.5 37.5 31.5 34.2C26.2 30.8 24.4 23.8 27.4 18.2C30.2 12.8 36.8 9.2 44 10Z"
            fill="#C084FC"
            opacity="0.9"
          />
          <path
            d="M28 24C28 24 34 29 34 34C34 37.3 31.3 40 28 40C24.7 40 22 37.3 22 34C22 30 26 26.5 28 24Z"
            fill="#FF6B1A"
          />
          <path
            d="M28 29C28 29 31 31.5 31 34C31 35.7 29.7 37 28 37C26.3 37 25 35.7 25 34C25 32 27 30 28 29Z"
            fill="#FFE066"
          />
          <path
            d="M14 42H46L52 46H42V50H46V55H18V50H22V46H10L14 42Z"
            fill="#94A3B8"
            stroke="#1E293B"
            strokeWidth="2"
          />
        </svg>

        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-wide text-slate-50 text-balance drop-shadow-[0_3px_14px_rgba(0,0,0,0.85)]">
          Graveyard Blacksmith
        </h1>
        <p className="mt-2 font-display text-lg sm:text-xl tracking-[0.18em] uppercase text-amber-400">
          Soul-Forger
        </p>

        <p className="mt-5 text-sm sm:text-base text-slate-300 max-w-lg leading-relaxed">
          Explore the shattered gothic grounds surrounding the Soul Forge Hearth, chart ancient ruins, and inspect sealed frontier gates.
        </p>

        <button
          type="button"
          onClick={onStart}
          className="mt-8 px-8 py-3.5 bg-amber-500 hover:bg-amber-400 active:translate-y-px text-slate-950 font-semibold text-sm tracking-wider uppercase border-2 border-amber-200/80 shadow-[0_0_24px_rgba(255,140,32,0.4)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          Enter World
        </button>
      </div>

      {/* Bottom single-line control hint */}
      <div className="text-xs sm:text-sm font-mono-hud text-slate-300/90 tracking-wide text-center">
        WASD Move · E / Space Inspect · Scroll Zoom · P Pause · Enter to Start
      </div>
    </div>
  );
};
