import { CollisionLayer } from '../data/playerMovementConfig';
import { ColliderBox, RegionId } from '../data/types';
import {
  AabbStaticCollider,
  CircleStaticCollider,
  ColliderTag,
  ObbStaticCollider,
  SegmentStaticCollider,
  StaticCollider,
  StaticColliderInput,
} from './collision/CollisionTypes';

export interface CollisionRegistryStats {
  totalColliders: number;
  enabledColliders: number;
  byType: Record<'circle' | 'aabb' | 'obb' | 'segment', number>;
  byTag: Record<string, number>;
  gridCellCount: number;
  cellSize: number;
}

export function inferLayerFromTag(tag: ColliderTag): number {
  switch (tag) {
    case 'building':
    case 'ruin':
      return CollisionLayer.BUILDING;
    case 'fence':
      return CollisionLayer.FENCE;
    case 'locked_gate':
      return CollisionLayer.LOCKED_GATE;
    case 'cliff':
    case 'boundary':
      return CollisionLayer.BOUNDARY;
    case 'tree':
    case 'gravestone':
    case 'rock':
    case 'prop':
    default:
      return CollisionLayer.ENVIRONMENT;
  }
}

export class CollisionRegistry {
  private readonly colliders: StaticCollider[] = [];
  private readonly byId = new Map<string, StaticCollider>();
  private readonly grid = new Map<number, number[]>();
  private readonly cellSize: number;
  private stamps: Int32Array = new Int32Array(0);
  private queryStamp = 0;

  constructor(cellSize = 4.0) {
    this.cellSize = cellSize;
  }

  clear(): void {
    this.colliders.length = 0;
    this.byId.clear();
    this.grid.clear();
    this.stamps = new Int32Array(0);
    this.queryStamp = 0;
  }

  register(input: StaticColliderInput): StaticCollider {
    if (this.byId.has(input.id)) {
      return this.byId.get(input.id)!;
    }

    const layer = input.layer ?? inferLayerFromTag(input.tag);
    const mask = input.mask ?? CollisionLayer.PLAYER;
    const enabled = input.enabled ?? true;
    const objectId = input.objectId ?? input.id;

    let collider: StaticCollider;

    if (input.type === 'circle') {
      const radius = Math.max(0.05, input.radius ?? 0.5);
      const x = input.x ?? ((input.minX ?? 0) + (input.maxX ?? 0)) * 0.5;
      const z = input.z ?? ((input.minZ ?? 0) + (input.maxZ ?? 0)) * 0.5;
      const c: CircleStaticCollider = {
        id: input.id,
        objectId,
        type: 'circle',
        x,
        z,
        radius,
        layer,
        mask,
        enabled,
        tag: input.tag,
        regionId: input.regionId,
        minX: x - radius,
        maxX: x + radius,
        minZ: z - radius,
        maxZ: z + radius,
      };
      collider = c;
    } else if (input.type === 'obb') {
      const rotationY = input.rotationY ?? 0;
      const cosR = Math.cos(rotationY);
      const sinR = Math.sin(rotationY);
      const halfWidth =
        input.halfWidth ??
        Math.max(0.05, ((input.maxX ?? 0) - (input.minX ?? 0)) * 0.5);
      const halfDepth =
        input.halfDepth ??
        Math.max(0.05, ((input.maxZ ?? 0) - (input.minZ ?? 0)) * 0.5);
      const x = input.x ?? ((input.minX ?? 0) + (input.maxX ?? 0)) * 0.5;
      const z = input.z ?? ((input.minZ ?? 0) + (input.maxZ ?? 0)) * 0.5;

      // Exact broadphase AABB of rotated rectangle in XZ
      const extentX = Math.abs(halfWidth * cosR) + Math.abs(halfDepth * sinR);
      const extentZ = Math.abs(halfWidth * sinR) + Math.abs(halfDepth * cosR);

      const c: ObbStaticCollider = {
        id: input.id,
        objectId,
        type: 'obb',
        x,
        z,
        halfWidth,
        halfDepth,
        rotationY,
        cosR,
        sinR,
        layer,
        mask,
        enabled,
        tag: input.tag,
        regionId: input.regionId,
        minX: x - extentX,
        maxX: x + extentX,
        minZ: z - extentZ,
        maxZ: z + extentZ,
      };
      collider = c;
    } else if (input.type === 'segment') {
      const ax = input.ax ?? 0;
      const az = input.az ?? 0;
      const bx = input.bx ?? 0;
      const bz = input.bz ?? 0;
      const thickness = Math.max(0, input.thickness ?? 0.12);
      const c: SegmentStaticCollider = {
        id: input.id,
        objectId,
        type: 'segment',
        x: (ax + bx) * 0.5,
        z: (az + bz) * 0.5,
        ax,
        az,
        bx,
        bz,
        thickness,
        layer,
        mask,
        enabled,
        tag: input.tag,
        regionId: input.regionId,
        minX: Math.min(ax, bx) - thickness,
        maxX: Math.max(ax, bx) + thickness,
        minZ: Math.min(az, bz) - thickness,
        maxZ: Math.max(az, bz) + thickness,
      };
      collider = c;
    } else {
      const minX = input.minX ?? (input.x ?? 0) - (input.halfWidth ?? 0.5);
      const maxX = input.maxX ?? (input.x ?? 0) + (input.halfWidth ?? 0.5);
      const minZ = input.minZ ?? (input.z ?? 0) - (input.halfDepth ?? 0.5);
      const maxZ = input.maxZ ?? (input.z ?? 0) + (input.halfDepth ?? 0.5);
      const x = (minX + maxX) * 0.5;
      const z = (minZ + maxZ) * 0.5;
      const c: AabbStaticCollider = {
        id: input.id,
        objectId,
        type: 'aabb',
        x,
        z,
        halfWidth: Math.max(0.05, (maxX - minX) * 0.5),
        halfDepth: Math.max(0.05, (maxZ - minZ) * 0.5),
        layer,
        mask,
        enabled,
        tag: input.tag,
        regionId: input.regionId,
        minX,
        maxX,
        minZ,
        maxZ,
      };
      collider = c;
    }

    const idx = this.colliders.length;
    this.colliders.push(collider);
    this.byId.set(collider.id, collider);
    this.insertIntoGrid(idx, collider);
    return collider;
  }

  registerFromColliderBox(box: ColliderBox, defaultRegionId?: RegionId): StaticCollider {
    const type = box.shape ?? 'aabb';
    return this.register({
      id: box.id,
      objectId: box.objectId ?? box.id,
      type,
      x: box.x,
      z: box.z,
      minX: box.minX,
      maxX: box.maxX,
      minZ: box.minZ,
      maxZ: box.maxZ,
      halfWidth: box.halfWidth,
      halfDepth: box.halfDepth,
      rotationY: box.rotationY,
      radius: box.radius,
      ax: box.ax,
      az: box.az,
      bx: box.bx,
      bz: box.bz,
      thickness: box.thickness,
      layer: box.layer,
      mask: box.mask,
      enabled: box.enabled,
      tag: box.tag,
      regionId: box.regionId ?? defaultRegionId,
    });
  }

  finalizeStaticIndex(): void {
    if (this.stamps.length !== this.colliders.length) {
      this.stamps = new Int32Array(this.colliders.length);
    }
  }

  getAll(): readonly StaticCollider[] {
    return this.colliders;
  }

  getById(id: string): StaticCollider | undefined {
    return this.byId.get(id);
  }

  setEnabled(id: string, enabled: boolean): boolean {
    const c = this.byId.get(id);
    if (!c) return false;
    c.enabled = enabled;
    return true;
  }

  queryNearby(
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number,
    layerMask: number,
    outIndices: number[]
  ): void {
    outIndices.length = 0;

    if (this.stamps.length !== this.colliders.length) {
      this.stamps = new Int32Array(this.colliders.length);
    }

    this.queryStamp++;
    if (this.queryStamp >= 0x7fffffff) {
      this.stamps.fill(0);
      this.queryStamp = 1;
    }
    const stamp = this.queryStamp;

    const cMinX = Math.floor(minX / this.cellSize);
    const cMaxX = Math.floor(maxX / this.cellSize);
    const cMinZ = Math.floor(minZ / this.cellSize);
    const cMaxZ = Math.floor(maxZ / this.cellSize);

    for (let cx = cMinX; cx <= cMaxX; cx++) {
      for (let cz = cMinZ; cz <= cMaxZ; cz++) {
        const key = this.cellKey(cx, cz);
        const bucket = this.grid.get(key);
        if (!bucket) continue;

        for (let i = 0; i < bucket.length; i++) {
          const idx = bucket[i];
          if (this.stamps[idx] === stamp) continue;
          this.stamps[idx] = stamp;

          const col = this.colliders[idx];
          if (!col.enabled) continue;
          if ((col.layer & layerMask) === 0) continue;
          if (
            maxX < col.minX ||
            minX > col.maxX ||
            maxZ < col.minZ ||
            minZ > col.maxZ
          ) {
            continue;
          }

          outIndices.push(idx);
        }
      }
    }
  }

  getStats(): CollisionRegistryStats {
    const byType: Record<'circle' | 'aabb' | 'obb' | 'segment', number> = {
      circle: 0,
      aabb: 0,
      obb: 0,
      segment: 0,
    };
    const byTag: Record<string, number> = {};
    let enabledColliders = 0;

    for (const c of this.colliders) {
      if (c.enabled) enabledColliders++;
      byType[c.type]++;
      byTag[c.tag] = (byTag[c.tag] ?? 0) + 1;
    }

    return {
      totalColliders: this.colliders.length,
      enabledColliders,
      byType,
      byTag,
      gridCellCount: this.grid.size,
      cellSize: this.cellSize,
    };
  }

  private cellKey(cx: number, cz: number): number {
    // Supports cell coords in [-1024, 1023] cleanly without string allocation
    return (cx + 1024) * 2048 + (cz + 1024);
  }

  private insertIntoGrid(index: number, collider: StaticCollider): void {
    const cMinX = Math.floor(collider.minX / this.cellSize);
    const cMaxX = Math.floor(collider.maxX / this.cellSize);
    const cMinZ = Math.floor(collider.minZ / this.cellSize);
    const cMaxZ = Math.floor(collider.maxZ / this.cellSize);

    for (let cx = cMinX; cx <= cMaxX; cx++) {
      for (let cz = cMinZ; cz <= cMaxZ; cz++) {
        const key = this.cellKey(cx, cz);
        let bucket = this.grid.get(key);
        if (!bucket) {
          bucket = [];
          this.grid.set(key, bucket);
        }
        bucket.push(index);
      }
    }
  }
}
