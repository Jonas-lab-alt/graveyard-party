import React from 'react';
import { TONE_BORDER_CLASS, UiTone } from './tokens';

export type PanelVariant = 'default' | 'elevated' | 'inset' | 'modal';

export interface PanelProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'aside';
  variant?: PanelVariant;
  tone?: UiTone;
  ornateCorners?: boolean;
}

const VARIANT_BG: Record<PanelVariant, string> = {
  default: 'bg-[var(--ui-panel-bg)] shadow-[0_6px_18px_rgba(0,0,0,0.72)]',
  elevated: 'bg-[var(--ui-panel-elevated)] shadow-[0_10px_28px_rgba(0,0,0,0.82)]',
  inset: 'bg-[var(--ui-panel-inset)] shadow-[inset_0_2px_8px_rgba(0,0,0,0.65)]',
  modal: 'bg-[var(--ui-panel-elevated)] border-2 shadow-[0_16px_44px_rgba(0,0,0,0.9)]',
};

export const Panel: React.FC<PanelProps> = ({
  as = 'div',
  variant = 'default',
  tone = 'neutral',
  ornateCorners = false,
  className = '',
  children,
  ...rest
}) => {
  const Tag = as;
  return (
    <Tag
      className={`relative border rounded-[2px] ${VARIANT_BG[variant]} ${TONE_BORDER_CLASS[tone]} ${className}`}
      {...rest}
    >
      {ornateCorners && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-amber-400/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-amber-400/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-amber-400/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-amber-400/70"
          />
        </>
      )}
      {children}
    </Tag>
  );
};
