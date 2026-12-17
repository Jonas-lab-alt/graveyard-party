import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TIME_OF_DAY_PRESETS,
  TIME_OF_DAY_PRESET_ORDER,
  REGION_ATMOSPHERE_PROFILES,
  classifyLocalLightCategory,
  getNextVisualPresetId,
  isTimeOfDayPresetId,
} from '../data/lightingPresets';
import { WORLD_REGIONS } from '../data/regions';
import { computeEffectiveLightingTargets, inferRegionIdFromGroupName } from './lightingMath';

test('all 4 TimeOfDay presets exist in canonical order with valid non-overblown values', () => {
  assert.deepEqual(TIME_OF_DAY_PRESET_ORDER, ['dawn', 'day', 'dusk', 'night']);
  for (const id of TIME_OF_DAY_PRESET_ORDER) {
    const preset = TIME_OF_DAY_PRESETS[id];
    assert.equal(preset.id, id);
    assert.ok(preset.fogDensity > 0 && preset.fogDensity < 0.03, `${id} fog density readable`);
    assert.ok(preset.keyLight.intensity > 0 && preset.keyLight.intensity <= 2.2);
    assert.ok(preset.hemisphere.intensity > 0 && preset.hemisphere.intensity <= 2.0);
    assert.ok(preset.exposure >= 1.0 && preset.exposure <= 1.4);
  }
});

test('getNextVisualPresetId cycles cleanly through dawn -> day -> dusk -> night', () => {
  assert.equal(getNextVisualPresetId('dawn'), 'day');
  assert.equal(getNextVisualPresetId('day'), 'dusk');
  assert.equal(getNextVisualPresetId('dusk'), 'night');
  assert.equal(getNextVisualPresetId('night'), 'dawn');
  assert.equal(isTimeOfDayPresetId('dusk'), true);
  assert.equal(isTimeOfDayPresetId('midnight'), false);
});

test('all 7 world regions have dedicated atmosphere profiles', () => {
  assert.equal(WORLD_REGIONS.length, 7);
  for (const region of WORLD_REGIONS) {
    const profile = REGION_ATMOSPHERE_PROFILES[region.id];
    assert.ok(profile, `missing atmosphere profile for ${region.id}`);
    assert.equal(profile.regionId, region.id);
    assert.ok(profile.fogDensityMultiplier >= 0.6 && profile.fogDensityMultiplier <= 1.4);
  }
});

test('computeEffectiveLightingTargets differentiates day vs night and hearth vs grove fog', () => {
  const nightHearth = computeEffectiveLightingTargets('night', 'soul_forge_hearth');
  const dayHearth = computeEffectiveLightingTargets('day', 'soul_forge_hearth');
  const nightGrove = computeEffectiveLightingTargets('night', 'mourning_grove');

  // Day has higher directional/hemi intensity, lower torch multiplier, and zero moon opacity
  assert.ok(dayHearth.keyIntensity > nightHearth.keyIntensity);
  assert.ok(dayHearth.hemiIntensity > nightHearth.hemiIntensity);
  assert.ok(dayHearth.localMultipliers.torch < nightHearth.localMultipliers.torch);
  assert.equal(dayHearth.particleMultipliers.moonOpacity, 0);
  assert.equal(nightHearth.particleMultipliers.moonOpacity, 1);

  // Hearth stays clearer than Mourning Grove in fog density
  assert.ok(nightHearth.fogDensity < nightGrove.fogDensity);
});

test('classifyLocalLightCategory and inferRegionIdFromGroupName map lights accurately', () => {
  assert.equal(classifyLocalLightCategory(0xff8a2b, 'soul_forge_hearth'), 'forge');
  assert.equal(classifyLocalLightCategory(0x38bdf8, 'forgotten_mine'), 'crystal');
  assert.equal(classifyLocalLightCategory(0x9333ea, 'sealed_crypt'), 'arcane');
  assert.equal(classifyLocalLightCategory(0xffaa44, 'old_cemetery'), 'torch');
  assert.equal(inferRegionIdFromGroupName('Landmarks_ForgottenMine'), 'forgotten_mine');
  assert.equal(inferRegionIdFromGroupName('SoulForgeHearth'), 'soul_forge_hearth');
});
