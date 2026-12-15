import { RegionId } from '../../data/types';

export type StaticColliderType = 'circle' | 'aabb' | 'obb' | 'segment';

export type ColliderTag =
  | 'building'
  | 'cliff'
  | 'fence'
  | 'tree'
  | 'gravestone'
  | 'rock'
  | 'locked_gate'
  | 'prop'
  | 'ruin'
  | 'boundary';

export interface StaticColliderBase {
  readonly id: string;
  readonly objectId: string;
  readonly type: StaticColliderType;
  readonly x: number;
  readonly z: number;
  readonly layer: number;
  readonly mask: number;
  enabled: boolean;
  readonly tag: ColliderTag;
  readonly regionId?: RegionId;
  // Precomputed broadphase world-space AABB
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export interface CircleStaticCollider extends StaticColliderBase {
  readonly type: 'circle';
  readonly radius: number;
}

export interface AabbStaticCollider extends StaticColliderBase {
  readonly type: 'aabb';
  readonly halfWidth: number;
  readonly halfDepth: number;
}

export interface ObbStaticCollider extends StaticColliderBase {
  readonly type: 'obb';
  readonly halfWidth: number;
  readonly halfDepth: number;
  readonly rotationY: number;
  readonly cosR: number;
  readonly sinR: number;
}

export interface SegmentStaticCollider extends StaticColliderBase {
  readonly type: 'segment';
  readonly ax: number;
  readonly az: number;
  readonly bx: number;
  readonly bz: number;
  readonly thickness: number;
}

export type StaticCollider =
  | CircleStaticCollider
  | AabbStaticCollider
  | ObbStaticCollider
  | SegmentStaticCollider;

export interface StaticColliderInput {
  id: string;
  objectId?: string;
  type: StaticColliderType;
  x?: number;
  z?: number;
  radius?: number;
  minX?: number;
  maxX?: number;
  minZ?: number;
  maxZ?: number;
  halfWidth?: number;
  halfDepth?: number;
  rotationY?: number;
  ax?: number;
  az?: number;
  bx?: number;
  bz?: number;
  thickness?: number;
  layer?: number;
  mask?: number;
  enabled?: boolean;
  tag: ColliderTag;
  regionId?: RegionId;
}

export interface CollisionContact {
  colliderId: string;
  pointX: number;
  pointZ: number;
  normalX: number;
  normalZ: number;
  penetration: number;
}

export interface CollisionDebugSnapshot {
  contactCount: number;
  contacts: readonly CollisionContact[];
  blockedDirX: number;
  blockedDirZ: number;
  collided: boolean;
}
