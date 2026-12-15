import { WORLD_PATHS, WORLD_POIS, PathDefinition, PoiDefinition } from '../data/pathNetwork';
import { WORLD_REGIONS } from '../data/regions';
import { RegionId } from '../data/types';
import { sampleSpline2D } from '../data/worldLayout';
import { CollisionSystem, MovementResolutionResult } from './CollisionSystem';

export interface PathTopologyReport {
  totalPaths: number;
  byType: Record<'primary' | 'secondary' | 'trail', number>;
  connectedComponents: number;
  disconnectedPathIds: string[];
  brokenReferenceEdges: Array<{ fromPathId: string; missingPathId: string }>;
  missingRegionEdges: Array<{ fromRegion: RegionId; toRegion: RegionId }>;
  isGraphValid: boolean;
}

export interface PathClearanceIssue {
  pathId: string;
  pointIndex: number;
  t: number;
  x: number;
  z: number;
  colliderId: string;
  penetration: number;
}

export interface PathClearanceReport {
  checkedPaths: number;
  blockedPathIds: string[];
  issues: PathClearanceIssue[];
  blockedPoiIds: string[];
}

const REQUIRED_REGION_LINKS: ReadonlyArray<[RegionId, RegionId]> = [
  ['soul_forge_hearth', 'old_cemetery'],
  ['soul_forge_hearth', 'mourning_grove'],
  ['soul_forge_hearth', 'broken_pilgrim_road'],
  ['old_cemetery', 'forgotten_chapel'],
  ['old_cemetery', 'sealed_crypt'],
  ['mourning_grove', 'forgotten_chapel'],
  ['mourning_grove', 'forgotten_mine'],
  ['broken_pilgrim_road', 'forgotten_mine'],
];

/**
 * Lightweight logical path-network topology and clearance validator.
 * Topology graph check runs O(V + E) at initialization; full collision clearance
 * validation runs on demand during QA or debug inspection (never per-frame).
 */
export class PathNetworkValidator {
  private readonly paths: readonly PathDefinition[];
  private readonly pois: readonly PoiDefinition[];
  private readonly pathMap = new Map<string, PathDefinition>();

  constructor(
    paths: readonly PathDefinition[] = WORLD_PATHS,
    pois: readonly PoiDefinition[] = WORLD_POIS
  ) {
    this.paths = paths;
    this.pois = pois;
    for (const p of paths) {
      this.pathMap.set(p.pathId, p);
    }
  }

  getPaths(): readonly PathDefinition[] {
    return this.paths;
  }

  getPois(): readonly PoiDefinition[] {
    return this.pois;
  }

  getPathById(pathId: string): PathDefinition | undefined {
    return this.pathMap.get(pathId);
  }

  /**
   * Validates path graph connectivity, symmetric links, and required region-to-region links.
   */
  validateTopology(): PathTopologyReport {
    const byType: Record<'primary' | 'secondary' | 'trail', number> = {
      primary: 0,
      secondary: 0,
      trail: 0,
    };
    const brokenReferenceEdges: Array<{ fromPathId: string; missingPathId: string }> = [];
    const adjacency = new Map<string, Set<string>>();

    for (const path of this.paths) {
      byType[path.pathType]++;
      if (!adjacency.has(path.pathId)) {
        adjacency.set(path.pathId, new Set<string>());
      }
      for (const targetId of path.connectedPathIds) {
        if (!this.pathMap.has(targetId)) {
          brokenReferenceEdges.push({ fromPathId: path.pathId, missingPathId: targetId });
        } else {
          adjacency.get(path.pathId)!.add(targetId);
          if (!adjacency.has(targetId)) adjacency.set(targetId, new Set<string>());
          adjacency.get(targetId)!.add(path.pathId);
        }
      }
    }

    // BFS from primary hub road to find any disconnected components
    const visited = new Set<string>();
    const rootId = this.paths[0]?.pathId;
    if (rootId) {
      const queue: string[] = [rootId];
      visited.add(rootId);
      while (queue.length > 0) {
        const cur = queue.shift()!;
        for (const nb of adjacency.get(cur) ?? []) {
          if (!visited.has(nb)) {
            visited.add(nb);
            queue.push(nb);
          }
        }
      }
    }

    const disconnectedPathIds = this.paths
      .filter((p) => !visited.has(p.pathId))
      .map((p) => p.pathId);

    // Check required region connections against WORLD_REGIONS and path links
    const missingRegionEdges: Array<{ fromRegion: RegionId; toRegion: RegionId }> = [];
    const regionMap = new Map(WORLD_REGIONS.map((r) => [r.id, r]));

    for (const [a, b] of REQUIRED_REGION_LINKS) {
      const regA = regionMap.get(a);
      const regB = regionMap.get(b);
      const declaredInRegions =
        Boolean(regA?.connectedRegionIds.includes(b)) &&
        Boolean(regB?.connectedRegionIds.includes(a));
      const coveredByPath = this.paths.some(
        (p) => p.connectedRegionIds.includes(a) && p.connectedRegionIds.includes(b)
      );
      if (!declaredInRegions || !coveredByPath) {
        missingRegionEdges.push({ fromRegion: a, toRegion: b });
      }
    }

    return {
      totalPaths: this.paths.length,
      byType,
      connectedComponents: disconnectedPathIds.length === 0 ? (this.paths.length > 0 ? 1 : 0) : 2,
      disconnectedPathIds,
      brokenReferenceEdges,
      missingRegionEdges,
      isGraphValid:
        disconnectedPathIds.length === 0 &&
        brokenReferenceEdges.length === 0 &&
        missingRegionEdges.length === 0,
    };
  }

  /**
   * Probes every path spline centerline and every POI approach point against
   * the static CollisionSystem using the Phase 1.4.2 player footprint radius.
   */
  validateClearance(collision: CollisionSystem, playerRadius = 0.52): PathClearanceReport {
    const issues: PathClearanceIssue[] = [];
    const blockedPathSet = new Set<string>();
    const blockedPoiIds: string[] = [];

    const res: MovementResolutionResult = {
      x: 0,
      z: 0,
      collided: false,
      contactCount: 0,
      blockedDirX: 0,
      blockedDirZ: 0,
    };
    const collider = {
      radius: playerRadius,
      offsetX: 0,
      offsetZ: 0,
      layer: 1,
      mask: 0xffffffff,
      enabled: true,
    };

    for (const path of this.paths) {
      const pts = sampleSpline2D(path.points, 10);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        collision.resolveCircleMovement(p.x, p.z, 0, 0, collider, 1, res);
        if (res.collided) {
          const snap = collision.getDebugSnapshot();
          blockedPathSet.add(path.pathId);
          issues.push({
            pathId: path.pathId,
            pointIndex: i,
            t: Number((i / Math.max(1, pts.length - 1)).toFixed(2)),
            x: Number(p.x.toFixed(2)),
            z: Number(p.z.toFixed(2)),
            colliderId: snap.contacts[0]?.colliderId ?? 'unknown',
            penetration: Number((snap.contacts[0]?.penetration ?? 0).toFixed(3)),
          });
        }
      }
    }

    for (const poi of this.pois) {
      collision.resolveCircleMovement(
        poi.approachPoint.x,
        poi.approachPoint.z,
        0,
        0,
        collider,
        1,
        res
      );
      if (res.collided) {
        blockedPoiIds.push(poi.id);
      }
    }

    return {
      checkedPaths: this.paths.length,
      blockedPathIds: [...blockedPathSet],
      issues,
      blockedPoiIds,
    };
  }
}
