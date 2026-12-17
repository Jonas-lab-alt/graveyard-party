import { PALETTE } from '../assets/Palette';
import { RegionId } from './types';

export type TimeOfDayPresetId = 'dawn' | 'day' | 'dusk' | 'night';

export type LocalLightCategory = 'forge' | 'torch' | 'arcane' | 'crystal';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface TimeOfDayPreset {
  id: TimeOfDayPresetId;
  label: string;
  dayPhaseLabel: string;
  description: string;
  backgroundColor: number;
  fogColor: number;
  fogDensity: number;
  environmentIntensity: number;
  exposure: number;
  hemisphere: {
    skyColor: number;
    groundColor: number;
    intensity: number;
  };
  keyLight: {
    color: number;
    intensity: number;
    offset: Vec3Tuple;
  };
  rimLight: {
    color: number;
    intensity: number;
    offset: Vec3Tuple;
  };
  localLightMultipliers: Record<LocalLightCategory, number>;
  atmosphere: {
    moonOpacity: number;
    embersOpacity: number;
    smokeOpacity: number;
    wispsOpacity: number;
    motesOpacity: number;
    crystalsOpacity: number;
    dustOpacity: number;
  };
}

export interface RegionAtmosphereProfile {
  regionId: RegionId;
  fogDensityMultiplier: number;
  fogColorShift: number;
  fogShiftWeight: number;
  ambientTint: number;
  ambientTintWeight: number;
  particleIntensityMultiplier: number;
}

export const TIME_OF_DAY_PRESET_ORDER: readonly TimeOfDayPresetId[] = [
  'dawn',
  'day',
  'dusk',
  'night',
] as const;

export const TIME_OF_DAY_PRESETS: Record<TimeOfDayPresetId, TimeOfDayPreset> = {
  dawn: {
    id: 'dawn',
    label: 'Dawn',
    dayPhaseLabel: 'Dawn',
    description: 'Pale silver-rose morning mist clearing over cold flagstones while forge embers burn steady.',
    backgroundColor: 0x161b26,
    fogColor: 0x1e2533,
    fogDensity: 0.0086,
    environmentIntensity: 0.46,
    exposure: 1.22,
    hemisphere: {
      skyColor: 0x9cb4c9,
      groundColor: 0x242026,
      intensity: 1.08,
    },
    keyLight: {
      color: 0xffd2a8,
      intensity: 1.48,
      offset: { x: 28, y: 34, z: -18 },
    },
    rimLight: {
      color: 0x6f89a8,
      intensity: 0.44,
      offset: { x: -24, y: 18, z: 24 },
    },
    localLightMultipliers: {
      forge: 0.92,
      torch: 0.72,
      arcane: 0.78,
      crystal: 0.85,
    },
    atmosphere: {
      moonOpacity: 0.24,
      embersOpacity: 0.82,
      smokeOpacity: 0.52,
      wispsOpacity: 0.62,
      motesOpacity: 0.68,
      crystalsOpacity: 0.76,
      dustOpacity: 0.65,
    },
  },
  day: {
    id: 'day',
    label: 'Day',
    dayPhaseLabel: 'Overcast Day',
    description: 'Muted storm-slate daylight preserving dark fantasy grit, readable silhouettes, and clear pathways.',
    backgroundColor: 0x1e2833,
    fogColor: 0x25323d,
    fogDensity: 0.0056,
    environmentIntensity: 0.56,
    exposure: 1.18,
    hemisphere: {
      skyColor: 0xb7c9d4,
      groundColor: 0x2a2926,
      intensity: 1.24,
    },
    keyLight: {
      color: 0xfff0d4,
      intensity: 1.72,
      offset: { x: -18, y: 48, z: -22 },
    },
    rimLight: {
      color: 0x7b98ad,
      intensity: 0.48,
      offset: { x: 22, y: 20, z: 26 },
    },
    localLightMultipliers: {
      forge: 0.72,
      torch: 0.42,
      arcane: 0.52,
      crystal: 0.68,
    },
    atmosphere: {
      moonOpacity: 0.0,
      embersOpacity: 0.74,
      smokeOpacity: 0.46,
      wispsOpacity: 0.32,
      motesOpacity: 0.28,
      crystalsOpacity: 0.64,
      dustOpacity: 0.72,
    },
  },
  dusk: {
    id: 'dusk',
    label: 'Dusk',
    dayPhaseLabel: 'Dusk',
    description: 'Amber twilight sinking into indigo-slate shadow as forge fire and lanterns awaken.',
    backgroundColor: 0x10111c,
    fogColor: 0x171826,
    fogDensity: 0.0078,
    environmentIntensity: 0.42,
    exposure: 1.24,
    hemisphere: {
      skyColor: 0x8e86ad,
      groundColor: 0x1a171c,
      intensity: 0.96,
    },
    keyLight: {
      color: 0xffb37a,
      intensity: 1.38,
      offset: { x: -28, y: 32, z: 18 },
    },
    rimLight: {
      color: 0x626b9c,
      intensity: 0.46,
      offset: { x: 24, y: 18, z: -22 },
    },
    localLightMultipliers: {
      forge: 1.06,
      torch: 0.98,
      arcane: 0.96,
      crystal: 0.95,
    },
    atmosphere: {
      moonOpacity: 0.68,
      embersOpacity: 0.92,
      smokeOpacity: 0.48,
      wispsOpacity: 0.88,
      motesOpacity: 0.82,
      crystalsOpacity: 0.9,
      dustOpacity: 0.62,
    },
  },
  night: {
    id: 'night',
    label: 'Night',
    dayPhaseLabel: 'Night',
    description: 'Nocturnal obsidian-teal moonlight with chiaroscuro pools around Soul Forge embers and arcane seals.',
    backgroundColor: PALETTE.voidAbyss,
    fogColor: 0x0c1316,
    fogDensity: 0.0072,
    environmentIntensity: 0.38,
    exposure: 1.24,
    hemisphere: {
      skyColor: 0x82a8b4,
      groundColor: 0x11191a,
      intensity: 0.94,
    },
    keyLight: {
      color: 0xbcd6e6,
      intensity: 1.32,
      offset: { x: -24, y: 42, z: -26 },
    },
    rimLight: {
      color: 0x526b82,
      intensity: 0.36,
      offset: { x: 24, y: 18, z: 28 },
    },
    localLightMultipliers: {
      forge: 1.0,
      torch: 1.0,
      arcane: 1.0,
      crystal: 1.0,
    },
    atmosphere: {
      moonOpacity: 1.0,
      embersOpacity: 0.9,
      smokeOpacity: 0.42,
      wispsOpacity: 0.86,
      motesOpacity: 0.85,
      crystalsOpacity: 0.92,
      dustOpacity: 0.56,
    },
  },
};

export const REGION_ATMOSPHERE_PROFILES: Record<RegionId, RegionAtmosphereProfile> = {
  soul_forge_hearth: {
    regionId: 'soul_forge_hearth',
    fogDensityMultiplier: 0.72,
    fogColorShift: 0x1f1712,
    fogShiftWeight: 0.22,
    ambientTint: PALETTE.forgeAmber,
    ambientTintWeight: 0.08,
    particleIntensityMultiplier: 1.08,
  },
  old_cemetery: {
    regionId: 'old_cemetery',
    fogDensityMultiplier: 1.04,
    fogColorShift: 0x0e1c20,
    fogShiftWeight: 0.18,
    ambientTint: PALETTE.spectralTeal,
    ambientTintWeight: 0.06,
    particleIntensityMultiplier: 1.0,
  },
  mourning_grove: {
    regionId: 'mourning_grove',
    fogDensityMultiplier: 1.16,
    fogColorShift: 0x141224,
    fogShiftWeight: 0.2,
    ambientTint: PALETTE.arcanePurple,
    ambientTintWeight: 0.07,
    particleIntensityMultiplier: 1.05,
  },
  broken_pilgrim_road: {
    regionId: 'broken_pilgrim_road',
    fogDensityMultiplier: 0.92,
    fogColorShift: 0x1a1714,
    fogShiftWeight: 0.14,
    ambientTint: PALETTE.forgeAmber,
    ambientTintWeight: 0.05,
    particleIntensityMultiplier: 0.92,
  },
  forgotten_chapel: {
    regionId: 'forgotten_chapel',
    fogDensityMultiplier: 1.08,
    fogColorShift: 0x1a132b,
    fogShiftWeight: 0.22,
    ambientTint: PALETTE.arcaneMagenta,
    ambientTintWeight: 0.08,
    particleIntensityMultiplier: 1.0,
  },
  sealed_crypt: {
    regionId: 'sealed_crypt',
    fogDensityMultiplier: 1.14,
    fogColorShift: 0x140e24,
    fogShiftWeight: 0.24,
    ambientTint: PALETTE.arcanePurple,
    ambientTintWeight: 0.08,
    particleIntensityMultiplier: 1.02,
  },
  forgotten_mine: {
    regionId: 'forgotten_mine',
    fogDensityMultiplier: 0.96,
    fogColorShift: 0x0c1a26,
    fogShiftWeight: 0.22,
    ambientTint: PALETTE.crystalBlue,
    ambientTintWeight: 0.08,
    particleIntensityMultiplier: 1.0,
  },
};

export function isTimeOfDayPresetId(value: string): value is TimeOfDayPresetId {
  return value === 'dawn' || value === 'day' || value === 'dusk' || value === 'night';
}

export function getNextVisualPresetId(current: TimeOfDayPresetId): TimeOfDayPresetId {
  const idx = TIME_OF_DAY_PRESET_ORDER.indexOf(current);
  const nextIdx = idx === -1 ? 0 : (idx + 1) % TIME_OF_DAY_PRESET_ORDER.length;
  return TIME_OF_DAY_PRESET_ORDER[nextIdx];
}

export function classifyLocalLightCategory(
  colorHex: number,
  regionId?: RegionId
): LocalLightCategory {
  if (regionId === 'soul_forge_hearth') {
    return 'forge';
  }
  const r = (colorHex >> 16) & 0xff;
  const g = (colorHex >> 8) & 0xff;
  const b = colorHex & 0xff;

  if (b > 200 && g > 140 && r < 120) {
    return 'crystal';
  }
  if (b > r * 0.95 && r < 200) {
    return 'arcane';
  }
  return 'torch';
}
