import { LockedEntranceDef, LockedEntranceProximity, RegionDefinition, Vec2 } from '../../data/types';
import { pointInPolygon } from '../../utils/geometryMath';

export interface RegionDetectorConfig {
  /** Minimum world-unit penetration / exit margin required before switching regions. */
  hysteresisMargin: number;
  /** Extra outward radius before clearing an active locked-entrance proximity state. */
  entranceExitMargin: number;
}

const DEFAULT_DETECTOR_CONFIG: RegionDetectorConfig = {
  hysteresisMargin: 0.75,
  entranceExitMargin: 0.85,
};

function distanceToPolygonEdges(x: number, z: number, polygon: readonly Vec2[]): number {
  let minDistSq = Infinity;
  const n = polygon.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const ax = polygon[j].x;
    const az = polygon[j].z;
    const bx = polygon[i].x;
    const bz = polygon[i].z;
    const abx = bx - ax;
    const abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    const t =
      lenSq > 1e-8
        ? Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / lenSq))
        : 0;
    const px = ax + abx * t;
    const pz = az + abz * t;
    const dx = x - px;
    const dz = z - pz;
    const dSq = dx * dx + dz * dz;
    if (dSq < minDistSq) {
      minDistSq = dSq;
    }
  }
  return Math.sqrt(minDistSq);
}

/**
 * Pure XZ world-coordinate region and locked-entrance proximity detector.
 * Uses bounding-box prefilters, polygon inclusion, nearest-polygon seam fallback,
 * and spatial boundary hysteresis to prevent boundary flickering.
 */
export class RegionDetector {
  readonly config: RegionDetectorConfig;

  constructor(config: Partial<RegionDetectorConfig> = {}) {
    this.config = {
      hysteresisMargin: config.hysteresisMargin ?? DEFAULT_DETECTOR_CONFIG.hysteresisMargin,
      entranceExitMargin: config.entranceExitMargin ?? DEFAULT_DETECTOR_CONFIG.entranceExitMargin,
    };
  }

  /**
   * Resolves the raw highest-priority region containing (x, z),
   * falling back to the nearest polygon edge if standing on a narrow boundary seam.
   */
  resolveRawRegion(
    x: number,
    z: number,
    sortedRegions: readonly RegionDefinition[]
  ): RegionDefinition | null {
    for (let i = 0; i < sortedRegions.length; i++) {
      const region = sortedRegions[i];
      if (
        x >= region.bounds.minX &&
        x <= region.bounds.maxX &&
        z >= region.bounds.minZ &&
        z <= region.bounds.maxZ &&
        pointInPolygon(x, z, region.polygon)
      ) {
        return region;
      }
    }

    // Seam fallback: pick region whose polygon perimeter is nearest to (x, z)
    let nearest: RegionDefinition | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < sortedRegions.length; i++) {
      const region = sortedRegions[i];
      const dist = distanceToPolygonEdges(x, z, region.polygon);
      if (
        dist < bestDist - 1e-4 ||
        (Math.abs(dist - bestDist) <= 1e-4 &&
          (!nearest || region.priority > nearest.priority))
      ) {
        bestDist = dist;
        nearest = region;
      }
    }

    return nearest;
  }

  /**
   * Detects the active region with hysteresis around boundaries so oscillating
   * near an edge does not emit rapid enter/exit transitions.
   */
  detectRegion(
    x: number,
    z: number,
    currentRegion: RegionDefinition | null,
    sortedRegions: readonly RegionDefinition[]
  ): RegionDefinition | null {
    const raw = this.resolveRawRegion(x, z, sortedRegions);
    if (!currentRegion || !raw || raw.id === currentRegion.id) {
      return raw ?? currentRegion;
    }

    const margin = this.config.hysteresisMargin;
    const stillInsideCurrent =
      x >= currentRegion.bounds.minX &&
      x <= currentRegion.bounds.maxX &&
      z >= currentRegion.bounds.minZ &&
      z <= currentRegion.bounds.maxZ &&
      pointInPolygon(x, z, currentRegion.polygon);

    if (!stillInsideCurrent) {
      // Allow switch once player is clearly outside currentRegion by hysteresis margin
      const outsideDist = distanceToPolygonEdges(x, z, currentRegion.polygon);
      if (outsideDist >= margin) {
        return raw;
      }
      return currentRegion;
    }

    // Player is inside currentRegion AND raw is a higher-priority overlapping region:
    // require penetrating at least `margin` deep into `raw` before switching.
    if (raw.priority > currentRegion.priority) {
      const insideDepth = distanceToPolygonEdges(x, z, raw.polygon);
      if (insideDepth >= margin) {
        return raw;
      }
    }

    return currentRegion;
  }

  /**
   * Evaluates proximity to any locked region entrance with exit hysteresis.
   */
  detectLockedEntrance(
    x: number,
    z: number,
    lockedEntrances: readonly LockedEntranceDef[],
    currentActive: LockedEntranceProximity | null
  ): LockedEntranceProximity | null {
    // Sticky check for currently active entrance using exit hysteresis margin
    if (currentActive) {
      for (let i = 0; i < lockedEntrances.length; i++) {
        const ent = lockedEntrances[i];
        if (ent.id === currentActive.entranceId) {
          const dist = Math.hypot(x - ent.position.x, z - ent.position.z);
          if (dist <= ent.proximityRadius + this.config.entranceExitMargin) {
            currentActive.distance = dist;
            return currentActive;
          }
          break;
        }
      }
    }

    let nearest: LockedEntranceDef | null = null;
    let bestDist = Infinity;

    for (let i = 0; i < lockedEntrances.length; i++) {
      const ent = lockedEntrances[i];
      const dist = Math.hypot(x - ent.position.x, z - ent.position.z);
      if (dist <= ent.proximityRadius && dist < bestDist) {
        bestDist = dist;
        nearest = ent;
      }
    }

    if (!nearest) return null;

    return {
      entranceId: nearest.id,
      label: nearest.label,
      regionId: nearest.regionId,
      regionName: nearest.regionName,
      lockedMessage: nearest.lockedMessage,
      distance: bestDist,
    };
  }
}
