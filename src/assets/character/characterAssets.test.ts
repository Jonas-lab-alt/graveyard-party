import assert from 'node:assert/strict';
import test from 'node:test';
import { AssetManager } from '../../core/AssetManager';
import { CharacterAssetRegistry } from './CharacterAssetRegistry';
import { CharacterGeometryFactory } from './CharacterGeometryFactory';
import {
  CHARACTER_DIMENSIONS,
  CHARACTER_GEOMETRY_KEYS,
  CHARACTER_MATERIAL_KEYS,
  CHARACTER_TEXTURE_KEYS,
  CHARACTER_TEXTURE_SPECS,
} from './characterConfig';
import { FORBIDDEN_HIGH_SAT_HEXES, SHADOWBOUND_PALETTE } from './characterPalette';

test('SHADOWBOUND_PALETTE matches Phase 2.1.2 locked hexes without forbidden neon/cyan hues', () => {
  assert.equal(SHADOWBOUND_PALETTE.ashBlack, '#242630');
  assert.equal(SHADOWBOUND_PALETTE.darkSlate, '#454650');
  assert.equal(SHADOWBOUND_PALETTE.wornLeather, '#594638');
  assert.equal(SHADOWBOUND_PALETTE.oldIron, '#85818A');
  assert.equal(SHADOWBOUND_PALETTE.paleAsh, '#C1B8A6');
  assert.equal(SHADOWBOUND_PALETTE.shadowViolet, '#58416F');
  assert.equal(SHADOWBOUND_PALETTE.curseGlow, '#9A79BA');
  assert.equal(SHADOWBOUND_PALETTE.emberCopper, '#B76D42');

  const paletteValues = new Set(Object.values(SHADOWBOUND_PALETTE).map((v) => v.toUpperCase()));
  for (const forbidden of FORBIDDEN_HIGH_SAT_HEXES) {
    assert.equal(
      paletteValues.has(forbidden.toUpperCase()),
      false,
      `Palette must not contain ${forbidden}`
    );
  }
});

test('CHARACTER_DIMENSIONS enforces heroic proportions, ground alignment, and +X/-X asymmetry', () => {
  const D = CHARACTER_DIMENSIONS;
  assert.equal(D.totalHeight, 2.0);
  assert.equal(D.colliderRadius, 0.52);

  // Hood crown peak sits cleanly at 2.00u total height
  const hoodTop = D.hoodCrownPeak.pos[1] + D.hoodCrownPeak.h / 2;
  assert.ok(Math.abs(hoodTop - D.totalHeight) < 0.001, `Expected hoodTop ~${D.totalHeight}u, got ${hoodTop}`);

  // Boot bottom sits cleanly on ground plane y = 0
  const bootBottom = D.hipY + D.legBoot.offsetY - D.legBoot.h / 2;
  assert.ok(Math.abs(bootBottom) <= 0.01, `Expected bootBottom ~0.00u, got ${bootBottom}`);

  // Heroic non-chibi proportions matching THE SHADOWBOUND concept art
  const headRatio = D.headHood.h / D.totalHeight;
  const legRatio = D.hipY / D.totalHeight;
  assert.ok(headRatio <= 0.26, `Head ratio (${headRatio.toFixed(3)}) must stay non-chibi (<= 0.26)`);
  assert.ok(legRatio >= 0.35, `Leg ratio (${legRatio.toFixed(3)}) must be >= 0.35`);
  assert.ok(D.armSleeve.w < D.torso.w * 0.35, 'Arms must be slimmer than 35% of torso width');
  assert.ok(D.shoulderSpan <= D.colliderRadius * 2, 'Shoulder span must fit comfortably inside collider');

  // Short cloak stays clear of walking calves/boots
  const cloakBottom = D.cloakBack.pos[1] - D.cloakBack.h / 2;
  assert.ok(cloakBottom >= 0.55, `Cloak bottom (${cloakBottom}) must stay above boot zone`);

  // Anatomical right armor on -X, cloak shoulder cap on +X
  assert.ok(D.pauldronUpper.pos[0] < 0, 'Pauldron must be on -X anatomical right');
  assert.ok(D.cloakShoulderCap.pos[0] > 0, 'Shoulder mantle cap must be on +X anatomical left');
  assert.ok(D.beltRing.pos[0] < 0, 'Belt tether ring must be on -X hip');
  assert.ok(D.beltPouch.pos[0] > 0, 'Tool pouch must be on +X hip');
});

test('CHARACTER_TEXTURE_SPECS and keys are unique and restricted to 16x16 or 32x32', () => {
  const texKeys = Object.values(CHARACTER_TEXTURE_KEYS);
  const matKeys = Object.values(CHARACTER_MATERIAL_KEYS);
  const geoKeys = Object.values(CHARACTER_GEOMETRY_KEYS);

  assert.equal(new Set(texKeys).size, texKeys.length);
  assert.equal(new Set(matKeys).size, matKeys.length);
  assert.equal(new Set(geoKeys).size, geoKeys.length);

  for (const key of texKeys) {
    const spec = CHARACTER_TEXTURE_SPECS[key];
    assert.ok(spec, `Missing texture spec for ${key}`);
    assert.ok(spec.size === 16 || spec.size === 32, `Unexpected texture size ${spec.size}`);
    assert.equal(spec.isColor, true);
  }

  const meta = CharacterAssetRegistry.getTextureMetadata();
  for (const key of texKeys) {
    assert.ok(meta[key], `Missing AssetRegistry texture metadata for ${key}`);
  }
});

test('CharacterGeometryFactory registers all geometries cleanly and idempotently', () => {
  const assets = new AssetManager();
  CharacterGeometryFactory.registerGeometries(assets);

  const expectedKeys = Object.values(CHARACTER_GEOMETRY_KEYS);
  assert.equal(assets.getGeometryEntries().length, expectedKeys.length);

  const firstRef = assets.getGeometry(CHARACTER_GEOMETRY_KEYS.headHood);
  assert.ok(firstRef);
  CharacterGeometryFactory.registerGeometries(assets);
  assert.equal(assets.getGeometryEntries().length, expectedKeys.length);
  assert.equal(assets.getGeometry(CHARACTER_GEOMETRY_KEYS.headHood), firstRef);

  assets.disposeAll();
});
