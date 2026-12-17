/**
 * Approved Master Color Palette for THE SHADOWBOUND (Phase 2.1.2 / 2.1.3).
 *
 * Calibrated for Day, Dusk, Dawn, and Night presets under ACESFilmicToneMapping
 * and the Gothic Pixel Shader without pure-white or neon-purple blowouts.
 */
export const SHADOWBOUND_PALETTE = {
  // Primary dark cloth & shadow void (~72% surface weight)
  abyssalShadow: '#0A0B10',
  voidCavity: '#07080D',
  ashBlackDeep: '#191B23',
  ashBlack: '#242630',
  darkSlate: '#454650',
  darkSlateHigh: '#5B5D69',
  paleAsh: '#C1B8A6',

  // Blacksmith gear (~21% surface weight)
  wornLeatherShadow: '#3C2E24',
  wornLeather: '#594638',
  wornLeatherHigh: '#78604E',
  oldIronShadow: '#4E4B54',
  oldIron: '#85818A',
  oldIronHigh: '#AAA6AF',
  emberCopper: '#B76D42',
  emberCopperBright: '#D48655',

  // Shadow Curse (~5-7% surface weight)
  obsidianShadow: '#0E0C15',
  obsidianCorruption: '#14111D',
  shadowViolet: '#58416F',
  curseGlow: '#9A79BA',

  // Strictly black mask background for emissiveMaps
  emissiveMaskOff: '#000000',
} as const;

export const SHADOWBOUND_COLOR_HEX = {
  abyssalShadow: 0x0a0b10,
  ashBlack: 0x242630,
  darkSlate: 0x454650,
  paleAsh: 0xc1b8a6,
  wornLeather: 0x594638,
  oldIron: 0x85818a,
  emberCopper: 0xb76d42,
  obsidianCorruption: 0x14111d,
  shadowViolet: 0x58416f,
  curseGlow: 0x9a79ba,
} as const;

export const FORBIDDEN_HIGH_SAT_HEXES = ['#FFFFFF', '#FF00FF', '#22D3EE', '#C084FC'] as const;
