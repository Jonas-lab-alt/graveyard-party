import React from 'react';
import { UiTone } from './tokens';

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  tone?: UiTone;
  className?: string;
}

const DIVIDER_COLOR: Record<UiTone, string> = {
  bronze: 'via-amber-500/55',
  ember: 'via-orange-500/60',
  spectral: 'via-teal-400/55',
  arcane: 'via-purple-400/55',
  danger: 'via-rose-400/55',
  neutral: 'via-slate-600/70',
};

export const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  tone = 'neutral',
  className = '',
}) => {
  if (orientation === 'vertical') {
    return (
      <span
        aria-hidden="true"
        className={`inline-block w-px self-stretch bg-slate-700/80 ${className}`}
      />
    );
  }
  return (
    <div
      role="separator"
      className={`h-px w-full bg-gradient-to-r from-transparent ${DIVIDER_COLOR[tone]} to-transparent ${className}`}
    />
  );
};
