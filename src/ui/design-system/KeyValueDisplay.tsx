import React from 'react';
import { TONE_TEXT_CLASS, UiTone } from './tokens';

export interface KeyValueDisplayProps {
  label: string;
  value: React.ReactNode;
  tone?: UiTone;
  className?: string;
}

export const KeyValueDisplay: React.FC<KeyValueDisplayProps> = ({
  label,
  value,
  tone = 'neutral',
  className = '',
}) => {
  return (
    <div className={`flex items-center justify-between gap-4 text-xs font-mono-hud ${className}`}>
      <span className="text-slate-400">{label}</span>
      <span className={`font-semibold text-right ${TONE_TEXT_CLASS[tone]}`}>{value}</span>
    </div>
  );
};
