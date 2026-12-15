import { RectBounds, RegionAccessState, RegionId, Vec2 } from './types';
import { OUTER_WORLD_POLYGON } from './worldLayout';

export type WorldBoundaryType = 'cliff_perimeter' | 'irregular_polygon';
export type WorldBoundaryShape = 'segment' | 'polygon';

export interface WorldBoundarySegmentCoordinates {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  thickness: number;
}

export interface WorldBoundaryPolygonCoordinates {
  vertices: readonly Vec2[];
  margin: number;
}

export interface WorldBoundaryConfig {
  id: string;
  regionId: RegionId | 'world_perimeter';
  boundaryType: WorldBoundaryType;
  shape: WorldBoundaryShape;
  coordinates: WorldBoundarySegmentCoordinates | WorldBoundaryPolygonCoordinates;
  collisionEnabled: boolean;
  visualReference?: string;
}

export type LockedBarrierType =
  | 'gothic_ward_gate'
  | 'ancient_rune_door'
  | 'collapsed_mine_barricade';

export interface LockedEntranceConfig {
  id: string;
  regionId: RegionId;
  position: Vec2;
  width: number;
  depth: number;
  barrierType: LockedBarrierType;
  accessState: RegionAccessState;
  colliderId: string;
  colliderBounds: RectBounds;
  interactionRadius: number;
}

export interface CameraBoundaryConfig {
  worldBounds: RectBounds;
  cameraExtent: RectBounds & {
    frustumWidth: number;
    frustumHeight: number;
    minZoom: number;
    maxZoom: number;
  };
  clampingEnabled: boolean;
}

export const WORLD_PLATEAU_EDGE_MARGIN = 1.25;
export const WORLD_CLIFF_SEGMENT_THICKNESS = 0.72;

const SEGMENT_REGION_MAP: readonly RegionId[] = [
  'old_cemetery',        // 0: (-64,-26) -> (-55,-48)
  'sealed_crypt',        // 1: (-55,-48) -> (-28,-53)
  'forgotten_chapel',    // 2: (-28,-53) -> (4,-53)
  'forgotten_chapel',    // 3: (4,-53)   -> (26,-49)
  'mourning_grove',      // 4: (26,-49)  -> (54,-26)
  'mourning_grove',      // 5: (54,-26)  -> (66,-6)
  'mourning_grove',      // 6: (66,-6)   -> (64,24)
  'mourning_grove',      // 7: (64,24)   -> (44,38)
  'broken_pilgrim_road', // 8: (44,38)   -> (20,49)
  'broken_pilgrim_road', // 9: (20,49)   -> (0,50)
  'broken_pilgrim_road', // 10: (0,50)   -> (-24,49)
  'forgotten_mine',      // 11: (-24,49) -> (-58,47)
  'forgotten_mine',      // 12: (-58,47) -> (-64,24)
  'old_cemetery',        // 13: (-64,24) -> (-66,-2)
  'old_cemetery',        // 14: (-66,-2) -> (-64,-26)
];

export const WORLD_BOUNDARY_SEGMENTS: readonly (WorldBoundaryConfig & {
  shape: 'segment';
  coordinates: WorldBoundarySegmentCoordinates;
})[] = OUTER_WORLD_POLYGON.map((a, i) => {
  const b = OUTER_WORLD_POLYGON[(i + 1) % OUTER_WORLD_POLYGON.length];
  return {
    id: `world_cliff_boundary_${i}`,
    regionId: SEGMENT_REGION_MAP[i] ?? 'world_perimeter',
    boundaryType: 'cliff_perimeter' as const,
    shape: 'segment' as const,
    coordinates: {
      ax: a.x,
      az: a.z,
      bx: b.x,
      bz: b.z,
      thickness: WORLD_CLIFF_SEGMENT_THICKNESS,
    },
    collisionEnabled: true,
    visualReference: 'outer_plateau_cliff',
  };
});

export const WORLD_PLATEAU_POLYGON_BOUNDARY: WorldBoundaryConfig & {
  shape: 'polygon';
  coordinates: WorldBoundaryPolygonCoordinates;
} = {
  id: 'world_plateau_polygon',
  regionId: 'world_perimeter',
  boundaryType: 'irregular_polygon',
  shape: 'polygon',
  coordinates: {
    vertices: OUTER_WORLD_POLYGON,
    margin: WORLD_PLATEAU_EDGE_MARGIN,
  },
  collisionEnabled: true,
  visualReference: 'outer_plateau_cliff',
};

export const WORLD_BOUNDARIES: readonly WorldBoundaryConfig[] = [
  ...WORLD_BOUNDARY_SEGMENTS,
  WORLD_PLATEAU_POLYGON_BOUNDARY,
];

export const LOCKED_ENTRANCES: readonly LockedEntranceConfig[] = [
  {
    id: 'chapel_portal_entrance',
    regionId: 'forgotten_chapel',
    position: { x: 4, z: -33.8 },
    width: 21.0,
    depth: 9.4,
    barrierType: 'gothic_ward_gate',
    accessState: 'locked',
    colliderId: 'chapel_main_block',
    colliderBounds: { minX: -6.5, maxX: 14.5, minZ: -43.8, maxZ: -34.4 },
    interactionRadius: 3.8,
  },
  {
    id: 'crypt_doors_entrance',
    regionId: 'sealed_crypt',
    position: { x: -40, z: -36.8 },
    width: 13.0,
    depth: 7.8,
    barrierType: 'ancient_rune_door',
    accessState: 'locked',
    colliderId: 'sealed_crypt_block',
    colliderBounds: { minX: -46.5, maxX: -33.5, minZ: -45, maxZ: -37.2 },
    interactionRadius: 3.8,
  },
  {
    id: 'mine_tunnel_entrance',
    regionId: 'forgotten_mine',
    position: { x: -46, z: 36.2 },
    width: 14.0,
    depth: 9.8,
    barrierType: 'collapsed_mine_barricade',
    accessState: 'locked',
    colliderId: 'forgotten_mine_block',
    colliderBounds: { minX: -54, maxX: -40, minZ: 36.2, maxZ: 46 },
    interactionRadius: 3.8,
  },
];

export const CAMERA_BOUNDARY_CONFIG: Readonly<CameraBoundaryConfig> = Object.freeze({
  worldBounds: Object.freeze({
    minX: -66,
    maxX: 66,
    minZ: -53,
    maxZ: 50,
  }),
  cameraExtent: Object.freeze({
    minX: -52,
    maxX: 52,
    minZ: -44,
    maxZ: 42,
    frustumWidth: 40.0,
    frustumHeight: 22.5,
    minZoom: 0.72,
    maxZoom: 1.35,
  }),
  clampingEnabled: true,
});
