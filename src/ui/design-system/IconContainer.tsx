import React from 'react';
import { TONE_BG_SUBTLE_CLASS, TONE_BORDER_CLASS, TONE_TEXT_CLASS, UiTone } from './tokens';

export interface IconContainerProps {
  tone?: UiTone;
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
  lg: 'w-11 h-11',
};

export const IconContainer: React.FC<IconContainerProps> = ({
  tone = 'bronze',
  size = 'md',
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 rounded-[2px] border ${SIZE_CLASSES[size]} ${TONE_BG_SUBTLE_CLASS[tone]} ${TONE_BORDER_CLASS[tone]} ${TONE_TEXT_CLASS[tone]} ${className}`}
    >
      {children}
    </span>
  );
};
