import { Vec2 } from '../data/types';
import { WORLD_PLATEAU_EDGE_MARGIN } from '../data/worldBoundaries';
import { OUTER_WORLD_POLYGON } from '../data/worldLayout';
import { clampPointToPolygon } from '../utils/geometryMath';
import { CollisionRegistry } from './CollisionRegistry';
import {
  AabbStaticCollider,
  CircleStaticCollider,
  CollisionContact,
  CollisionDebugSnapshot,
  ObbStaticCollider,
  SegmentStaticCollider,
  StaticCollider,
} from './collision/CollisionTypes';

export interface CircleColliderParams {
  radius: number;
  offsetX: number;
  offsetZ: number;
  layer: number;
  mask: number;
  enabled: boolean;
}

export interface MovementResolutionResult {
  x: number;
  z: number;
  collided: boolean;
  contactCount: number;
  blockedDirX: number;
  blockedDirZ: number;
}

interface NarrowPhaseHit {
  hit: boolean;
  normalX: number;
  normalZ: number;
  penetration: number;
  pointX: number;
  pointZ: number;
}

const MAX_DEBUG_CONTACTS = 16;
const SOLVER_ITERATIONS = 3;
const WORLD_EDGE_MARGIN = WORLD_PLATEAU_EDGE_MARGIN;

export class CollisionSystem {
  readonly registry: CollisionRegistry;

  // Reusable per-frame scratch buffers (zero heap allocation in update loop)
  private readonly candidateIndices: number[] = [];
  private readonly narrowHit: NarrowPhaseHit = {
    hit: false,
    normalX: 0,
    normalZ: 0,
    penetration: 0,
    pointX: 0,
    pointZ: 0,
  };
  private readonly debugContacts: CollisionContact[] = Array.from(
    { length: MAX_DEBUG_CONTACTS },
    () => ({
      colliderId: '',
      pointX: 0,
      pointZ: 0,
      normalX: 0,
      normalZ: 0,
      penetration: 0,
    })
  );
  private readonly debugSnapshot: CollisionDebugSnapshot = {
    contactCount: 0,
    contacts: this.debugContacts,
    blockedDirX: 0,
    blockedDirZ: 0,
    collided: false,
  };

  constructor(registry: CollisionRegistry) {
    this.registry = registry;
  }

  getDebugSnapshot(): CollisionDebugSnapshot {
    return this.debugSnapshot;
  }

  /**
   * Resolves a desired XZ displacement using spatial-grid broadphase,
   * adaptive substepping, and iterative circle-vs-shape depenetration.
   */
  resolveCircleMovement(
    startX: number,
    startZ: number,
    desiredDx: number,
    desiredDz: number,
    collider: CircleColliderParams,
    substeps: number,
    outResult: MovementResolutionResult
  ): MovementResolutionResult {
    const r = collider.radius;
    const ox = collider.offsetX;
    const oz = collider.offsetZ;

    if (!collider.enabled || collider.mask === 0) {
      const clamped = clampPointToPolygon(
        startX + desiredDx + ox,
        startZ + desiredDz + oz,
        OUTER_WORLD_POLYGON,
        WORLD_EDGE_MARGIN
      );
      outResult.x = clamped.x - ox;
      outResult.z = clamped.z - oz;
      outResult.collided = false;
      outResult.contactCount = 0;
      outResult.blockedDirX = 0;
      outResult.blockedDirZ = 0;
      this.debugSnapshot.contactCount = 0;
      this.debugSnapshot.collided = false;
      this.debugSnapshot.blockedDirX = 0;
      this.debugSnapshot.blockedDirZ = 0;
      return outResult;
    }

    let cx = startX + ox;
    let cz = startZ + oz;
    const targetCx = cx + desiredDx;
    const targetCz = cz + desiredDz;

    const moveDist = Math.hypot(desiredDx, desiredDz);
    const adaptiveSteps = Math.max(
      1,
      substeps,
      Math.ceil(moveDist / Math.max(0.14, r * 0.4))
    );
    const stepDx = desiredDx / adaptiveSteps;
    const stepDz = desiredDz / adaptiveSteps;

    // Single swept broad-phase query covering full motion + iterative push diameter
    const pad = r * 2 + 0.35;
    this.registry.queryNearby(
      Math.min(cx, targetCx) - pad,
      Math.max(cx, targetCx) + pad,
      Math.min(cz, targetCz) - pad,
      Math.max(cz, targetCz) + pad,
      collider.mask,
      this.candidateIndices
    );

    const staticList = this.registry.getAll();
    const candidateCount = this.candidateIndices.length;

    let collided = false;
    let contactCount = 0;
    let accumNormalX = 0;
    let accumNormalZ = 0;

    for (let step = 0; step < adaptiveSteps; step++) {
      cx += stepDx;
      cz += stepDz;

      for (let iter = 0; iter < SOLVER_ITERATIONS; iter++) {
        let movedInIter = false;

        for (let i = 0; i < candidateCount; i++) {
          const col = staticList[this.candidateIndices[i]];
          const hit = this.testCircleVsStatic(cx, cz, r, col);
          if (!hit.hit) continue;

          collided = true;
          movedInIter = true;
          cx += hit.normalX * hit.penetration;
          cz += hit.normalZ * hit.penetration;

          // Record unique contact info on the final substep / first pass
          if (step === adaptiveSteps - 1 && iter === 0 && contactCount < MAX_DEBUG_CONTACTS) {
            const slot = this.debugContacts[contactCount];
            slot.colliderId = col.id;
            slot.pointX = hit.pointX;
            slot.pointZ = hit.pointZ;
            slot.normalX = hit.normalX;
            slot.normalZ = hit.normalZ;
            slot.penetration = hit.penetration;
            contactCount++;
          }

          accumNormalX += hit.normalX;
          accumNormalZ += hit.normalZ;
        }

        if (!movedInIter) break;
      }

      // Enforce cliff plateau containment every substep
      const clamped = clampPointToPolygon(cx, cz, OUTER_WORLD_POLYGON, WORLD_EDGE_MARGIN);
      if (Math.abs(clamped.x - cx) > 1e-5 || Math.abs(clamped.z - cz) > 1e-5) {
        const bdx = clamped.x - cx;
        const bdz = clamped.z - cz;
        const bLen = Math.hypot(bdx, bdz) || 1;
        collided = true;
        accumNormalX += bdx / bLen;
        accumNormalZ += bdz / bLen;
        if (step === adaptiveSteps - 1 && contactCount < MAX_DEBUG_CONTACTS) {
          const slot = this.debugContacts[contactCount];
          slot.colliderId = 'world_cliff_polygon';
          slot.pointX = clamped.x;
          slot.pointZ = clamped.z;
          slot.normalX = bdx / bLen;
          slot.normalZ = bdz / bLen;
          slot.penetration = bLen;
          contactCount++;
        }
        cx = clamped.x;
        cz = clamped.z;
      }
    }

    let blockedDirX = 0;
    let blockedDirZ = 0;
    if (collided && (Math.abs(accumNormalX) > 1e-5 || Math.abs(accumNormalZ) > 1e-5)) {
      const nLen = Math.hypot(accumNormalX, accumNormalZ) || 1;
      blockedDirX = -accumNormalX / nLen;
      blockedDirZ = -accumNormalZ / nLen;
    }

    outResult.x = cx - ox;
    outResult.z = cz - oz;
    outResult.collided = collided;
    outResult.contactCount = contactCount;
    outResult.blockedDirX = blockedDirX;
    outResult.blockedDirZ = blockedDirZ;

    this.debugSnapshot.contactCount = contactCount;
    this.debugSnapshot.collided = collided;
    this.debugSnapshot.blockedDirX = blockedDirX;
    this.debugSnapshot.blockedDirZ = blockedDirZ;

    return outResult;
  }

  /**
   * Direct point-placement resolution (used by debug teleports or spawn validation).
   */
  resolveMovement(x: number, z: number, radius: number, layerMask = 0xffffffff): Vec2 {
    const res: MovementResolutionResult = {
      x,
      z,
      collided: false,
      contactCount: 0,
      blockedDirX: 0,
      blockedDirZ: 0,
    };
    this.resolveCircleMovement(
      x,
      z,
      0,
      0,
      {
        radius,
        offsetX: 0,
        offsetZ: 0,
        layer: 1,
        mask: layerMask,
        enabled: true,
      },
      1,
      res
    );
    return { x: res.x, z: res.z };
  }

  private testCircleVsStatic(
    cx: number,
    cz: number,
    radius: number,
    col: StaticCollider
  ): NarrowPhaseHit {
    switch (col.type) {
      case 'circle':
        return this.testCircleVsCircle(cx, cz, radius, col);
      case 'aabb':
        return this.testCircleVsAabb(cx, cz, radius, col);
      case 'obb':
        return this.testCircleVsObb(cx, cz, radius, col);
      case 'segment':
        return this.testCircleVsSegment(cx, cz, radius, col);
    }
  }

  private testCircleVsCircle(
    cx: number,
    cz: number,
    radius: number,
    col: CircleStaticCollider
  ): NarrowPhaseHit {
    const hit = this.narrowHit;
    const dx = cx - col.x;
    const dz = cz - col.z;
    const sumR = radius + col.radius;
    const distSq = dx * dx + dz * dz;

    if (distSq >= sumR * sumR) {
      hit.hit = false;
      return hit;
    }

    hit.hit = true;
    if (distSq > 1e-8) {
      const dist = Math.sqrt(distSq);
      const nx = dx / dist;
      const nz = dz / dist;
      hit.normalX = nx;
      hit.normalZ = nz;
      hit.penetration = sumR - dist;
      hit.pointX = col.x + nx * col.radius;
      hit.pointZ = col.z + nz * col.radius;
    } else {
      hit.normalX = 0;
      hit.normalZ = 1;
      hit.penetration = sumR;
      hit.pointX = col.x;
      hit.pointZ = col.z + col.radius;
    }
    return hit;
  }

  private testCircleVsAabb(
    cx: number,
    cz: number,
    radius: number,
    box: AabbStaticCollider
  ): NarrowPhaseHit {
    const hit = this.narrowHit;
    const closestX = Math.max(box.minX, Math.min(cx, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(cz, box.maxZ));

    const dx = cx - closestX;
    const dz = cz - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq >= radius * radius) {
      hit.hit = false;
      return hit;
    }

    hit.hit = true;
    if (distSq > 1e-8) {
      const dist = Math.sqrt(distSq);
      hit.normalX = dx / dist;
      hit.normalZ = dz / dist;
      hit.penetration = radius - dist;
      hit.pointX = closestX;
      hit.pointZ = closestZ;
    } else {
      const leftPen = cx - box.minX;
      const rightPen = box.maxX - cx;
      const topPen = cz - box.minZ;
      const botPen = box.maxZ - cz;
      const minPen = Math.min(leftPen, rightPen, topPen, botPen);

      if (minPen === leftPen) {
        hit.normalX = -1;
        hit.normalZ = 0;
        hit.penetration = leftPen + radius;
        hit.pointX = box.minX;
        hit.pointZ = cz;
      } else if (minPen === rightPen) {
        hit.normalX = 1;
        hit.normalZ = 0;
        hit.penetration = rightPen + radius;
        hit.pointX = box.maxX;
        hit.pointZ = cz;
      } else if (minPen === topPen) {
        hit.normalX = 0;
        hit.normalZ = -1;
        hit.penetration = topPen + radius;
        hit.pointX = cx;
        hit.pointZ = box.minZ;
      } else {
        hit.normalX = 0;
        hit.normalZ = 1;
        hit.penetration = botPen + radius;
        hit.pointX = cx;
        hit.pointZ = box.maxZ;
      }
    }
    return hit;
  }

  private testCircleVsObb(
    cx: number,
    cz: number,
    radius: number,
    obb: ObbStaticCollider
  ): NarrowPhaseHit {
    const hit = this.narrowHit;
    const relX = cx - obb.x;
    const relZ = cz - obb.z;

    // Transform circle center into OBB local XZ space via R_y(-rotationY)
    const localX = relX * obb.cosR - relZ * obb.sinR;
    const localZ = relX * obb.sinR + relZ * obb.cosR;

    const hw = obb.halfWidth;
    const hd = obb.halfDepth;
    const clampedX = Math.max(-hw, Math.min(localX, hw));
    const clampedZ = Math.max(-hd, Math.min(localZ, hd));

    const ldx = localX - clampedX;
    const ldz = localZ - clampedZ;
    const distSq = ldx * ldx + ldz * ldz;

    if (distSq >= radius * radius) {
      hit.hit = false;
      return hit;
    }

    hit.hit = true;
    let lnx = 0;
    let lnz = 0;
    let pen = 0;

    if (distSq > 1e-8) {
      const dist = Math.sqrt(distSq);
      lnx = ldx / dist;
      lnz = ldz / dist;
      pen = radius - dist;
    } else {
      const leftPen = localX + hw;
      const rightPen = hw - localX;
      const topPen = localZ + hd;
      const botPen = hd - localZ;
      const minPen = Math.min(leftPen, rightPen, topPen, botPen);

      if (minPen === leftPen) {
        lnx = -1;
        pen = leftPen + radius;
      } else if (minPen === rightPen) {
        lnx = 1;
        pen = rightPen + radius;
      } else if (minPen === topPen) {
        lnz = -1;
        pen = topPen + radius;
      } else {
        lnz = 1;
        pen = botPen + radius;
      }
    }

    // Rotate local normal and contact point back to world XZ via R_y(rotationY)
    hit.normalX = lnx * obb.cosR + lnz * obb.sinR;
    hit.normalZ = -lnx * obb.sinR + lnz * obb.cosR;
    hit.penetration = pen;
    hit.pointX = obb.x + clampedX * obb.cosR + clampedZ * obb.sinR;
    hit.pointZ = obb.z - clampedX * obb.sinR + clampedZ * obb.cosR;
    return hit;
  }

  private testCircleVsSegment(
    cx: number,
    cz: number,
    radius: number,
    seg: SegmentStaticCollider
  ): NarrowPhaseHit {
    const hit = this.narrowHit;
    const abx = seg.bx - seg.ax;
    const abz = seg.bz - seg.az;
    const lenSq = abx * abx + abz * abz;

    const t =
      lenSq > 1e-8
        ? Math.max(0, Math.min(1, ((cx - seg.ax) * abx + (cz - seg.az) * abz) / lenSq))
        : 0;
    const closestX = seg.ax + abx * t;
    const closestZ = seg.az + abz * t;

    const dx = cx - closestX;
    const dz = cz - closestZ;
    const effR = radius + seg.thickness;
    const distSq = dx * dx + dz * dz;

    if (distSq >= effR * effR) {
      hit.hit = false;
      return hit;
    }

    hit.hit = true;
    if (distSq > 1e-8) {
      const dist = Math.sqrt(distSq);
      const nx = dx / dist;
      const nz = dz / dist;
      hit.normalX = nx;
      hit.normalZ = nz;
      hit.penetration = effR - dist;
      hit.pointX = closestX + nx * seg.thickness;
      hit.pointZ = closestZ + nz * seg.thickness;
    } else {
      const len = Math.sqrt(lenSq) || 1;
      const nx = -abz / len;
      const nz = abx / len;
      hit.normalX = nx;
      hit.normalZ = nz;
      hit.penetration = effR;
      hit.pointX = closestX + nx * seg.thickness;
      hit.pointZ = closestZ + nz * seg.thickness;
    }
    return hit;
  }
}
