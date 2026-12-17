import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../core/EventBus';
import { GameStateManager } from '../core/GameStateManager';
import { ALL_STATIC_COLLISION_MASK, CollisionLayer } from '../data/playerMovementConfig';
import { WORLD_REGIONS } from '../data/regions';
import { LOCKED_ENTRANCES, WORLD_BOUNDARY_SEGMENTS } from '../data/worldBoundaries';
import { RENDER_ORDER } from '../rendering/RenderOrder';
import { CollisionRegistry } from './CollisionRegistry';
import { CollisionSystem, MovementResolutionResult } from './CollisionSystem';
import { PathNetworkValidator } from './PathNetworkValidator';
import { RegionManager } from './RegionManager';

test('GameStateManager initializes in title state with Night phase matching LightingRig default', () => {
  const bus = new EventBus();
  const gsm = new GameStateManager(bus);
  assert.equal(gsm.getState(), 'title');
  assert.equal(gsm.getDay(), 1);
  assert.equal(gsm.getDayPhase(), 'Night');
  assert.equal(gsm.isDebugMode(), false);
});

test('RegionManager detects all 7 regions, preserves locked discovery rules, and detects 3 locked gates', () => {
  const bus = new EventBus();
  const rm = new RegionManager(bus, { initialSpawn: { x: 0, z: 4.6 } });

  assert.equal(rm.getAllRegions().length, 7);
  assert.equal(rm.getCurrentRegion().id, 'soul_forge_hearth');
  assert.deepEqual(rm.getDiscoveredRegionIds(), ['soul_forge_hearth']);

  // Enter explorable regions -> discovered count rises
  rm.update(-40, 0);
  assert.equal(rm.getCurrentRegion().id, 'old_cemetery');
  assert.equal(rm.isRegionDiscovered('old_cemetery'), true);

  rm.update(40, 3);
  assert.equal(rm.getCurrentRegion().id, 'mourning_grove');
  assert.equal(rm.isRegionDiscovered('mourning_grove'), true);

  rm.update(0, 30);
  assert.equal(rm.getCurrentRegion().id, 'broken_pilgrim_road');
  assert.equal(rm.isRegionDiscovered('broken_pilgrim_road'), true);

  // Enter locked regions -> region changes, nearby locked gate detected, remains undiscovered
  const lockedSpots: Array<{ regionId: string; x: number; z: number; entranceId: string }> = [
    { regionId: 'forgotten_chapel', x: 4, z: -34.2, entranceId: 'chapel_portal_entrance' },
    { regionId: 'sealed_crypt', x: -40, z: -34.5, entranceId: 'crypt_doors_entrance' },
    { regionId: 'forgotten_mine', x: -44, z: 34.5, entranceId: 'mine_tunnel_entrance' },
  ];

  for (const spot of lockedSpots) {
    rm.update(spot.x, spot.z);
    assert.equal(rm.getCurrentRegion().id, spot.regionId);
    assert.equal(rm.isRegionDiscovered(spot.regionId as never), false);
    assert.equal(rm.getNearbyLockedEntrance()?.entranceId, spot.entranceId);
  }
});

test('PathNetworkValidator verifies single connected world graph across 15 paths and 26 POIs', () => {
  const validator = new PathNetworkValidator();
  const report = validator.validateTopology();

  assert.equal(report.totalPaths, 15);
  assert.equal(report.connectedComponents, 1);
  assert.equal(report.disconnectedPathIds.length, 0);
  assert.equal(report.brokenReferenceEdges.length, 0);
  assert.equal(report.missingRegionEdges.length, 0);
  assert.equal(report.isGraphValid, true);
  assert.equal(validator.getPois().length, 26);
});

test('CollisionSystem stops static AABB penetration, slides cleanly, and clamps outer cliff boundaries', () => {
  const registry = new CollisionRegistry(4.0);
  registry.registerFromColliderBox({
    id: 'test_furnace',
    minX: -2.0,
    maxX: 2.0,
    minZ: -3.0,
    maxZ: -1.0,
    tag: 'building',
  });

  for (const seg of WORLD_BOUNDARY_SEGMENTS) {
    registry.register({
      id: seg.id,
      objectId: 'outer_plateau_cliff',
      type: 'segment',
      ax: seg.coordinates.ax,
      az: seg.coordinates.az,
      bx: seg.coordinates.bx,
      bz: seg.coordinates.bz,
      thickness: seg.coordinates.thickness,
      layer: CollisionLayer.BOUNDARY,
      enabled: true,
      tag: 'boundary',
    });
  }
  registry.finalizeStaticIndex();

  const collision = new CollisionSystem(registry);
  const playerCollider = {
    radius: 0.52,
    offsetX: 0,
    offsetZ: 0,
    layer: CollisionLayer.PLAYER,
    mask: ALL_STATIC_COLLISION_MASK,
    enabled: true,
  };
  const out: MovementResolutionResult = {
    x: 0,
    z: 0,
    collided: false,
    contactCount: 0,
    blockedDirX: 0,
    blockedDirZ: 0,
  };

  // Walking north diagonally toward furnace slides along X and clamps Z >= -1.0 + 0.52
  collision.resolveCircleMovement(0, -0.4, 0.8, -1.2, playerCollider, 2, out);
  assert.equal(out.collided, true);
  assert.ok(out.z >= -0.4801, `expected Z clamped outside furnace >= -0.48, got ${out.z}`);
  assert.ok(out.x > 0.2, `expected diagonal wall slide along +X, got ${out.x}`);

  // Walking south past outer cliff edge at (0, 50) stops inside plateau margin
  collision.resolveCircleMovement(0, 48.0, 0, 5.0, playerCollider, 2, out);
  assert.equal(out.collided, true);
  assert.ok(out.z < 49.0, `expected outer cliff boundary stop inside 49, got ${out.z}`);
});

test('Locked entrances and render order hierarchy match Phase 1.6 baseline invariants', () => {
  assert.equal(LOCKED_ENTRANCES.length, 3);
  assert.equal(WORLD_REGIONS.filter((r) => r.accessState === 'locked').length, 3);
  assert.ok(RENDER_ORDER.SKY_MOON < RENDER_ORDER.GROUND_BASE);
  assert.ok(RENDER_ORDER.GROUND_BASE < RENDER_ORDER.GROUND_REGION);
  assert.ok(RENDER_ORDER.GROUND_REGION < RENDER_ORDER.GROUND_DECALS);
  assert.ok(RENDER_ORDER.ROAD_DIRT < RENDER_ORDER.ROAD_COBBLE);
  assert.ok(RENDER_ORDER.CONTACT_SHADOW < RENDER_ORDER.STATIC_PROPS);
  assert.ok(RENDER_ORDER.BUILDINGS < RENDER_ORDER.ACTOR);
  assert.ok(RENDER_ORDER.ACTOR < RENDER_ORDER.OVERHEAD_ROOF);
  assert.ok(RENDER_ORDER.OVERHEAD_ROOF < RENDER_ORDER.LOCKED_BARRIERS);
  assert.ok(RENDER_ORDER.LOCKED_BARRIERS < RENDER_ORDER.PARTICLES);
});
