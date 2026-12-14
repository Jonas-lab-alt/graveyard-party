import React from 'react';

interface PauseModalProps {
  isMuted: boolean;
  debugMode: boolean;
  integerScale: boolean;
  onResume: () => void;
  onToggleMute: () => void;
  onToggleDebug: () => void;
  onToggleIntegerScale: () => void;
  onReturnToTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  isMuted,
  debugMode,
  integerScale,
  onResume,
  onToggleMute,
  onToggleDebug,
  onToggleIntegerScale,
  onReturnToTitle,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#090714]/80 p-4">
      <div className="w-full max-w-md bg-[#120e24] border-2 border-slate-600/80 p-6 shadow-[0_12px_36px_rgba(0,0,0,0.85)]">
        <h2 className="font-display text-2xl font-bold text-amber-300 text-center">
          Paused
        </h2>
        <p className="mt-1 text-xs font-mono-hud text-slate-400 text-center">
          Graveyard Blacksmith: Soul-Forger
        </p>

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm uppercase tracking-wider cursor-pointer transition-colors"
          >
            Resume Exploration
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="w-full py-2.5 px-4 bg-[#1c1733] hover:bg-[#251f42] border border-slate-600/70 text-slate-100 text-sm flex items-center justify-between cursor-pointer transition-colors"
          >
            <span>Audio</span>
            <span className="font-mono-hud text-xs text-amber-300">
              {isMuted ? 'Muted' : 'Enabled'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleDebug}
            className="w-full py-2.5 px-4 bg-[#1c1733] hover:bg-[#251f42] border border-slate-600/70 text-slate-100 text-sm flex items-center justify-between cursor-pointer transition-colors"
          >
            <span>Debug Coordinates</span>
            <span className="font-mono-hud text-xs text-purple-300">
              {debugMode ? 'On' : 'Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleIntegerScale}
            className="w-full py-2.5 px-4 bg-[#1c1733] hover:bg-[#251f42] border border-slate-600/70 text-slate-100 text-sm flex items-center justify-between cursor-pointer transition-colors"
          >
            <span>640×360 Pixel Scaling</span>
            <span className="font-mono-hud text-xs text-teal-300">
              {integerScale ? 'Integer Snap' : 'Aspect Fit'}
            </span>
          </button>

          <button
            type="button"
            onClick={onReturnToTitle}
            className="w-full py-2.5 px-4 bg-transparent hover:bg-slate-800/60 border border-slate-700 text-slate-300 text-sm cursor-pointer transition-colors"
          >
            Return to Title
          </button>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-700/70 text-xs font-mono-hud text-slate-400 space-y-1">
          <div className="flex justify-between">
            <span>Move</span>
            <span className="text-slate-200">WASD / Arrow Keys</span>
          </div>
          <div className="flex justify-between">
            <span>Inspect Landmark</span>
            <span className="text-slate-200">E / Space</span>
          </div>
          <div className="flex justify-between">
            <span>Zoom Camera</span>
            <span className="text-slate-200">Mouse Wheel</span>
          </div>
          <div className="flex justify-between">
            <span>Mute / Debug / Pause</span>
            <span className="text-slate-200">M / G / P</span>
          </div>
        </div>
      </div>
    </div>
  );
};
