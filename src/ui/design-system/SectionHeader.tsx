import React from 'react';
import { Divider } from './Divider';

export interface SectionHeaderProps {
  title: string;
  kicker?: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  align?: 'left' | 'center';
  withDivider?: boolean;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  kicker,
  subtitle,
  rightSlot,
  align = 'left',
  withDivider = true,
  className = '',
}) => {
  return (
    <div className={className}>
      <div
        className={`flex gap-3 ${
          align === 'center' ? 'flex-col items-center text-center' : 'items-start justify-between'
        }`}
      >
        <div className={align === 'center' ? 'text-center' : 'min-w-0'}>
          {kicker && (
            <div className="text-[11px] font-mono-hud uppercase tracking-[0.18em] text-amber-300/90 mb-0.5">
              {kicker}
            </div>
          )}
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-wide text-amber-300 leading-snug">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs font-mono-hud text-slate-400">{subtitle}</p>
          )}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
      {withDivider && <Divider tone="bronze" className="mt-2.5" />}
    </div>
  );
};
