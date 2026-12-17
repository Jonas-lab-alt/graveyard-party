import React from 'react';
import { TONE_BORDER_CLASS, UiTone } from './tokens';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: UiTone;
  active?: boolean;
  fullWidth?: boolean;
}

const BASE_BUTTON =
  'ui-focus-ring inline-flex items-center justify-center gap-2 min-h-10 rounded-[2px] font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed select-none';

export const PrimaryButton: React.FC<ButtonProps> = ({
  tone = 'bronze',
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const palette =
    tone === 'ember'
      ? 'bg-orange-500 hover:bg-orange-400 active:translate-y-px text-slate-950 border-2 border-orange-200/80 shadow-[0_0_20px_rgba(249,115,22,0.35)]'
      : tone === 'danger'
      ? 'bg-rose-500 hover:bg-rose-400 active:translate-y-px text-slate-950 border-2 border-rose-200/80'
      : 'bg-amber-500 hover:bg-amber-400 active:translate-y-px text-slate-950 border-2 border-amber-200/80 shadow-[0_0_20px_rgba(245,158,11,0.32)]';

  return (
    <button
      type={type}
      className={`${BASE_BUTTON} px-5 py-2.5 text-sm tracking-wider uppercase ${palette} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

export const SecondaryButton: React.FC<ButtonProps> = ({
  tone = 'neutral',
  active = false,
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const stateClass = active
    ? 'bg-amber-950/60 border-amber-400 text-amber-200'
    : `bg-[#141925]/95 hover:bg-[#1e2638] ${TONE_BORDER_CLASS[tone]} hover:border-slate-400 text-slate-100`;

  return (
    <button
      type={type}
      className={`${BASE_BUTTON} px-4 py-2 text-sm font-medium border ${stateClass} ${
        fullWidth ? 'w-full justify-between' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  tone?: UiTone;
  size?: 'md' | 'lg';
}

export const IconButton: React.FC<IconButtonProps> = ({
  active = false,
  tone = 'neutral',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const dims = size === 'lg' ? 'w-11 h-11' : 'w-10 h-10';
  const stateClass = active
    ? 'bg-purple-950/85 border-purple-400 text-purple-100'
    : `bg-[var(--ui-panel-bg)] hover:bg-[#1b2232] ${TONE_BORDER_CLASS[tone]} hover:border-slate-400 text-slate-200 hover:text-white`;

  return (
    <button
      type={type}
      className={`ui-focus-ring inline-flex items-center justify-center rounded-[2px] border transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${dims} ${stateClass} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
