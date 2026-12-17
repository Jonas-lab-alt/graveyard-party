import * as THREE from 'three';
import {
  LocalLightCategory,
  REGION_ATMOSPHERE_PROFILES,
  TIME_OF_DAY_PRESETS,
  TimeOfDayPresetId,
} from '../data/lightingPresets';
import { RegionId } from '../data/types';

export interface EffectiveAtmosphereTargets {
  backgroundColor: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  environmentIntensity: number;
  exposure: number;
  hemiSkyColor: THREE.Color;
  hemiGroundColor: THREE.Color;
  hemiIntensity: number;
  keyColor: THREE.Color;
  keyIntensity: number;
  keyOffset: THREE.Vector3;
  rimColor: THREE.Color;
  rimIntensity: number;
  rimOffset: THREE.Vector3;
  localMultipliers: Record<LocalLightCategory, number>;
  particleMultipliers: {
    moonOpacity: number;
    embersOpacity: number;
    smokeOpacity: number;
    wispsOpacity: number;
    motesOpacity: number;
    crystalsOpacity: number;
    dustOpacity: number;
  };
}

const _tmpShift = new THREE.Color();

export function computeEffectiveLightingTargets(
  presetId: TimeOfDayPresetId,
  regionId: RegionId,
  out?: EffectiveAtmosphereTargets
): EffectiveAtmosphereTargets {
  const preset = TIME_OF_DAY_PRESETS[presetId];
  const regionProfile = REGION_ATMOSPHERE_PROFILES[regionId] ?? REGION_ATMOSPHERE_PROFILES.soul_forge_hearth;

  const target: EffectiveAtmosphereTargets = out ?? {
    backgroundColor: new THREE.Color(),
    fogColor: new THREE.Color(),
    fogDensity: 0,
    environmentIntensity: 0,
    exposure: 1,
    hemiSkyColor: new THREE.Color(),
    hemiGroundColor: new THREE.Color(),
    hemiIntensity: 0,
    keyColor: new THREE.Color(),
    keyIntensity: 0,
    keyOffset: new THREE.Vector3(),
    rimColor: new THREE.Color(),
    rimIntensity: 0,
    rimOffset: new THREE.Vector3(),
    localMultipliers: { forge: 1, torch: 1, arcane: 1, crystal: 1 },
    particleMultipliers: {
      moonOpacity: 1,
      embersOpacity: 1,
      smokeOpacity: 1,
      wispsOpacity: 1,
      motesOpacity: 1,
      crystalsOpacity: 1,
      dustOpacity: 1,
    },
  };

  target.backgroundColor.setHex(preset.backgroundColor);

  target.fogColor.setHex(preset.fogColor);
  _tmpShift.setHex(regionProfile.fogColorShift);
  // Subtle region shift without overpowering the selected time-of-day preset
  target.fogColor.lerp(_tmpShift, regionProfile.fogShiftWeight * (presetId === 'day' ? 0.45 : 1.0));

  target.fogDensity = preset.fogDensity * regionProfile.fogDensityMultiplier;
  target.environmentIntensity = preset.environmentIntensity;
  target.exposure = preset.exposure;

  target.hemiSkyColor.setHex(preset.hemisphere.skyColor);
  _tmpShift.setHex(regionProfile.ambientTint);
  target.hemiSkyColor.lerp(_tmpShift, regionProfile.ambientTintWeight);
  target.hemiGroundColor.setHex(preset.hemisphere.groundColor);
  target.hemiIntensity = preset.hemisphere.intensity;

  target.keyColor.setHex(preset.keyLight.color);
  target.keyIntensity = preset.keyLight.intensity;
  target.keyOffset.set(
    preset.keyLight.offset.x,
    preset.keyLight.offset.y,
    preset.keyLight.offset.z
  );

  target.rimColor.setHex(preset.rimLight.color);
  target.rimIntensity = preset.rimLight.intensity;
  target.rimOffset.set(
    preset.rimLight.offset.x,
    preset.rimLight.offset.y,
    preset.rimLight.offset.z
  );

  target.localMultipliers.forge = preset.localLightMultipliers.forge;
  target.localMultipliers.torch = preset.localLightMultipliers.torch;
  target.localMultipliers.arcane = preset.localLightMultipliers.arcane;
  target.localMultipliers.crystal = preset.localLightMultipliers.crystal;

  const pMult = regionProfile.particleIntensityMultiplier;
  target.particleMultipliers.moonOpacity = preset.atmosphere.moonOpacity;
  target.particleMultipliers.embersOpacity = Math.min(1, preset.atmosphere.embersOpacity * pMult);
  target.particleMultipliers.smokeOpacity = Math.min(1, preset.atmosphere.smokeOpacity * pMult);
  target.particleMultipliers.wispsOpacity = Math.min(1, preset.atmosphere.wispsOpacity * pMult);
  target.particleMultipliers.motesOpacity = Math.min(1, preset.atmosphere.motesOpacity * pMult);
  target.particleMultipliers.crystalsOpacity = Math.min(1, preset.atmosphere.crystalsOpacity * pMult);
  target.particleMultipliers.dustOpacity = Math.min(1, preset.atmosphere.dustOpacity * pMult);

  return target;
}

export function inferRegionIdFromGroupName(name: string): RegionId | undefined {
  switch (name) {
    case 'SoulForgeHearth':
      return 'soul_forge_hearth';
    case 'Landmarks_OldCemetery':
      return 'old_cemetery';
    case 'Landmarks_MourningGrove':
      return 'mourning_grove';
    case 'Landmarks_BrokenPilgrimRoad':
      return 'broken_pilgrim_road';
    case 'Landmarks_ForgottenChapel':
      return 'forgotten_chapel';
    case 'Landmarks_SealedCrypt':
      return 'sealed_crypt';
    case 'Landmarks_ForgottenMine':
      return 'forgotten_mine';
    default:
      return undefined;
  }
}
