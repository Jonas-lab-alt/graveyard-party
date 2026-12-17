import React, { useId, useState } from 'react';

export interface TooltipProps {
  content: string;
  placement?: 'top' | 'bottom';
  children: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  placement = 'bottom',
  children,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  const positionClass =
    placement === 'top'
      ? 'bottom-full mb-2 left-1/2 -translate-x-1/2'
      : 'top-full mt-2 left-1/2 -translate-x-1/2';

  const childWithAria = React.cloneElement(children, {
    'aria-describedby': open ? tooltipId : children.props['aria-describedby'],
  });

  return (
    <span
      className={`relative inline-flex ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {childWithAria}
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`pointer-events-none absolute z-50 w-max max-w-xs px-2.5 py-1.5 rounded-[2px] bg-[#0b0e15] border border-amber-500/60 text-xs font-mono-hud text-slate-100 shadow-[0_6px_18px_rgba(0,0,0,0.85)] ${positionClass}`}
        >
          {content}
        </span>
      )}
    </span>
  );
};
