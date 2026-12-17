import React from 'react';
import { Check, Compass, Lock, Shield, Slash } from 'lucide-react';
import { TONE_BG_SUBTLE_CLASS, TONE_BORDER_CLASS, TONE_TEXT_CLASS, UiTone } from './tokens';

export type StatusKind = 'safe' | 'explorable' | 'locked' | 'active' | 'disabled';

export interface StatusIndicatorProps {
  kind: StatusKind;
  label: string;
  className?: string;
}

const STATUS_META: Record<StatusKind, { tone: UiTone; icon: React.ReactNode }> = {
  safe: { tone: 'bronze', icon: <Shield className="w-3 h-3" aria-hidden="true" /> },
  explorable: { tone: 'spectral', icon: <Compass className="w-3 h-3" aria-hidden="true" /> },
  locked: { tone: 'arcane', icon: <Lock className="w-3 h-3" aria-hidden="true" /> },
  active: { tone: 'ember', icon: <Check className="w-3 h-3" aria-hidden="true" /> },
  disabled: { tone: 'neutral', icon: <Slash className="w-3 h-3" aria-hidden="true" /> },
};

/**
 * Non-color-only squared status indicator pairing icon + crisp mono label.
 */
export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  kind,
  label,
  className = '',
}) => {
  const { tone, icon } = STATUS_META[kind];
  const isDisabled = kind === 'disabled';

  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] border text-[11px] font-mono-hud uppercase tracking-wider whitespace-nowrap ${
        isDisabled
          ? 'bg-slate-900/70 border-slate-700 text-slate-500'
          : `${TONE_BG_SUBTLE_CLASS[tone]} ${TONE_BORDER_CLASS[tone]} ${TONE_TEXT_CLASS[tone]}`
      } ${className}`}
    >
      {icon}
      <span>{label}</span>
    </span>
  );
};
