export type UiTone = 'bronze' | 'ember' | 'spectral' | 'arcane' | 'danger' | 'neutral';

export const UI_TOKENS = {
  colors: {
    bgPrimary: 'var(--ui-bg-primary)',
    bgSecondary: 'var(--ui-bg-secondary)',
    panelBg: 'var(--ui-panel-bg)',
    panelElevated: 'var(--ui-panel-elevated)',
    panelInset: 'var(--ui-panel-inset)',
    borderPrimary: 'var(--ui-border-primary)',
    borderSecondary: 'var(--ui-border-secondary)',
    borderAccent: 'var(--ui-border-accent)',
    textPrimary: 'var(--ui-text-primary)',
    textSecondary: 'var(--ui-text-secondary)',
    textMuted: 'var(--ui-text-muted)',
    accentBronze: 'var(--ui-accent-bronze)',
    accentEmber: 'var(--ui-accent-ember)',
    accentArcane: 'var(--ui-accent-arcane)',
    accentSpectral: 'var(--ui-accent-spectral)',
    statusSuccess: 'var(--ui-status-success)',
    statusWarning: 'var(--ui-status-warning)',
    statusDanger: 'var(--ui-status-danger)',
    statusDisabled: 'var(--ui-status-disabled)',
  },
  typography: {
    display: 'font-display',
    body: 'font-sans',
    mono: 'font-mono-hud',
  },
  spacing: {
    panelPadding: 'p-4',
    compactPadding: 'px-3.5 py-2.5',
    touchMinHeight: 'min-h-10',
  },
} as const;

export const TONE_BORDER_CLASS: Record<UiTone, string> = {
  bronze: 'border-amber-500/70',
  ember: 'border-orange-500/75',
  spectral: 'border-teal-400/70',
  arcane: 'border-purple-400/70',
  danger: 'border-rose-400/75',
  neutral: 'border-slate-600/80',
};

export const TONE_TEXT_CLASS: Record<UiTone, string> = {
  bronze: 'text-amber-300',
  ember: 'text-orange-300',
  spectral: 'text-teal-300',
  arcane: 'text-purple-300',
  danger: 'text-rose-300',
  neutral: 'text-slate-200',
};

export const TONE_BG_SUBTLE_CLASS: Record<UiTone, string> = {
  bronze: 'bg-amber-950/35',
  ember: 'bg-orange-950/35',
  spectral: 'bg-teal-950/35',
  arcane: 'bg-purple-950/35',
  danger: 'bg-rose-950/35',
  neutral: 'bg-slate-900/50',
};
