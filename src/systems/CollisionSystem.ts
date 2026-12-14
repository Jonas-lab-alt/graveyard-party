import { ColliderBox, Vec2 } from '../data/types';
import { OUTER_WORLD_POLYGON } from '../data/worldLayout';
import { clampPointToPolygon } from '../utils/geometryMath';

export class CollisionSystem {
  private readonly colliders: readonly ColliderBox[];

  constructor(colliders: readonly ColliderBox[]) {
    this.colliders = colliders;
  }

  resolveMovement(x: number, z: number, radius: number): Vec2 {
    let rx = x;
    let rz = z;

    // 1. Resolve against all nearby AABB colliders (two iterations for clean corner sliding)
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < this.colliders.length; i++) {
        const box = this.colliders[i];
        // Quick broadphase reject
        if (
          rx + radius < box.minX ||
          rx - radius > box.maxX ||
          rz + radius < box.minZ ||
          rz - radius > box.maxZ
        ) {
          continue;
        }

        const closestX = Math.max(box.minX, Math.min(rx, box.maxX));
        const closestZ = Math.max(box.minZ, Math.min(rz, box.maxZ));

        const dx = rx - closestX;
        const dz = rz - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < radius * radius) {
          if (distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            const overlap = radius - dist;
            rx += (dx / dist) * overlap;
            rz += (dz / dist) * overlap;
          } else {
            // Center inside AABB: push out along shallowest axis
            const leftPen = rx - box.minX;
            const rightPen = box.maxX - rx;
            const topPen = rz - box.minZ;
            const botPen = box.maxZ - rz;
            const minPen = Math.min(leftPen, rightPen, topPen, botPen);
            if (minPen === leftPen) rx = box.minX - radius;
            else if (minPen === rightPen) rx = box.maxX + radius;
            else if (minPen === topPen) rz = box.minZ - radius;
            else rz = box.maxZ + radius;
          }
        }
      }
    }

    // 2. Clamp cleanly inside the organic cliff-bounded world polygon
    return clampPointToPolygon(rx, rz, OUTER_WORLD_POLYGON, 1.35);
  }
}
