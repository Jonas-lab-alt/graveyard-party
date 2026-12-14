import { Vec2 } from '../data/types';

export function pointInPolygon(x: number, z: number, polygon: Vec2[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const zi = polygon[i].z;
    const xj = polygon[j].x;
    const zj = polygon[j].z;

    const intersect =
      zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function clampPointToPolygon(
  x: number,
  z: number,
  polygon: Vec2[],
  margin = 0.8
): Vec2 {
  if (pointInPolygon(x, z, polygon)) {
    // Check distance to nearest edge so player stays slightly inside cliff rim
    let minDistSq = Infinity;
    let closestX = x;
    let closestZ = z;

    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const ax = polygon[j].x;
      const az = polygon[j].z;
      const bx = polygon[i].x;
      const bz = polygon[i].z;
      const abx = bx - ax;
      const abz = bz - az;
      const lenSq = abx * abx + abz * abz;
      const t = lenSq > 0 ? Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / lenSq)) : 0;
      const px = ax + abx * t;
      const pz = az + abz * t;
      const dx = x - px;
      const dz = z - pz;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDistSq) {
        minDistSq = dSq;
        closestX = px;
        closestZ = pz;
      }
    }

    if (minDistSq < margin * margin && minDistSq > 1e-6) {
      const d = Math.sqrt(minDistSq);
      const nx = (x - closestX) / d;
      const nz = (z - closestZ) / d;
      return {
        x: closestX + nx * margin,
        z: closestZ + nz * margin,
      };
    }
    return { x, z };
  }

  // Outside polygon: project onto nearest edge and push inward toward centroid (0,0)
  let minDistSq = Infinity;
  let bestX = 0;
  let bestZ = 0;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const ax = polygon[j].x;
    const az = polygon[j].z;
    const bx = polygon[i].x;
    const bz = polygon[i].z;
    const abx = bx - ax;
    const abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    const t = lenSq > 0 ? Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / lenSq)) : 0;
    const px = ax + abx * t;
    const pz = az + abz * t;
    const dx = x - px;
    const dz = z - pz;
    const dSq = dx * dx + dz * dz;
    if (dSq < minDistSq) {
      minDistSq = dSq;
      bestX = px;
      bestZ = pz;
    }
  }

  const lenToOrigin = Math.hypot(bestX, bestZ) || 1;
  return {
    x: bestX - (bestX / lenToOrigin) * margin,
    z: bestZ - (bestZ / lenToOrigin) * margin,
  };
}

export function distance2D(ax: number, az: number, bx: number, bz: number): number {
  return Math.hypot(ax - bx, az - bz);
}
