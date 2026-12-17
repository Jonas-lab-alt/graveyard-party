import React from 'react';
import { TONE_TEXT_CLASS, UiTone } from './tokens';

export interface ProgressBarProps {
  label: string;
  value: number;
  max: number;
  tone?: UiTone;
  showRatio?: boolean;
  className?: string;
}

const FILL_CLASS: Record<UiTone, string> = {
  bronze: 'bg-amber-400',
  ember: 'bg-orange-500',
  spectral: 'bg-teal-400',
  arcane: 'bg-purple-400',
  danger: 'bg-rose-400',
  neutral: 'bg-slate-400',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  label,
  value,
  max,
  tone = 'bronze',
  showRatio = true,
  className = '',
}) => {
  const safeMax = Math.max(1, max);
  const clamped = Math.max(0, Math.min(value, safeMax));
  const pct = Math.round((clamped / safeMax) * 100);

  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono-hud mb-1">
        <span className="text-slate-300 uppercase tracking-wider">{label}</span>
        {showRatio && (
          <span className={TONE_TEXT_CLASS[tone]}>
            {Math.round(clamped)} / {Math.round(safeMax)}
          </span>
        )}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.round(clamped)}
        className="h-2 w-full rounded-[2px] bg-[#07090e] border border-slate-700/80 overflow-hidden"
      >
        <div
          className={`h-full transition-[width] duration-200 ${FILL_CLASS[tone]}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
