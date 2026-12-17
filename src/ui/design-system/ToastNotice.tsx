import React from 'react';
import { AlertTriangle, CheckCircle2, Info, Lock } from 'lucide-react';
import { Panel } from './Panel';
import { TONE_TEXT_CLASS, UiTone } from './tokens';

export interface ToastNoticeProps {
  message: string;
  title?: string;
  tone?: UiTone;
  className?: string;
}

const TONE_ICON: Record<UiTone, React.ReactNode> = {
  bronze: <Info className="w-4 h-4 shrink-0" aria-hidden="true" />,
  ember: <Info className="w-4 h-4 shrink-0" aria-hidden="true" />,
  spectral: <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />,
  arcane: <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />,
  danger: <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />,
  neutral: <Info className="w-4 h-4 shrink-0" aria-hidden="true" />,
};

export const ToastNotice: React.FC<ToastNoticeProps> = ({
  message,
  title,
  tone = 'arcane',
  className = '',
}) => {
  return (
    <Panel
      variant="elevated"
      tone={tone}
      role="status"
      aria-live="polite"
      className={`px-4 py-2.5 max-w-md ${className}`}
    >
      <div className="flex items-start gap-2.5 text-left">
        <span className={`mt-0.5 ${TONE_TEXT_CLASS[tone]}`}>{TONE_ICON[tone]}</span>
        <div className="min-w-0">
          {title && (
            <div className={`text-[11px] font-mono-hud uppercase tracking-wider ${TONE_TEXT_CLASS[tone]}`}>
              {title}
            </div>
          )}
          <div className="text-xs sm:text-sm text-slate-100 leading-snug">{message}</div>
        </div>
      </div>
    </Panel>
  );
};
