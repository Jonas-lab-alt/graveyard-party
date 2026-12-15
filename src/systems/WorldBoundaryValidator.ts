import { CollisionLayer } from '../data/playerMovementConfig';
import { WORLD_REGIONS } from '../data/regions';
import {
  CAMERA_BOUNDARY_CONFIG,
  LOCKED_ENTRANCES,
  WORLD_BOUNDARY_SEGMENTS,
} from '../data/worldBoundaries';
import { CameraController } from '../rendering/CameraController';
import { CollisionRegistry } from './CollisionRegistry';

export interface WorldBoundaryValidationReport {
  perimeterSegmentsExpected: number;
  perimeterSegmentsActive: number;
  missingBoundaryIds: string[];
  lockedEntrancesExpected: number;
  lockedEntrancesActive: number;
  invalidLockedEntranceIds: string[];
  cameraClampingEnabled: boolean;
  cameraBoundsWithinWorld: boolean;
  isValid: boolean;
}

/**
 * Validates outer world perimeter colliders, locked entrance barriers,
 * region definition alignment, and camera boundary clamping at scene init.
 */
export class WorldBoundaryValidator {
  validate(
    registry: CollisionRegistry,
    cameraController: CameraController
  ): WorldBoundaryValidationReport {
    const missingBoundaryIds: string[] = [];
    let perimeterSegmentsActive = 0;

    for (const seg of WORLD_BOUNDARY_SEGMENTS) {
      const col = registry.getById(seg.id);
      const valid =
        Boolean(col) &&
        Boolean(col?.enabled) &&
        col?.type === 'segment' &&
        ((col.layer & CollisionLayer.BOUNDARY) !== 0);
      if (valid) {
        perimeterSegmentsActive++;
      } else {
        missingBoundaryIds.push(seg.id);
      }
    }

    const regionMap = new Map(WORLD_REGIONS.map((r) => [r.id, r]));
    const invalidLockedEntranceIds: string[] = [];
    let lockedEntrancesActive = 0;

    for (const ent of LOCKED_ENTRANCES) {
      const col = registry.getById(ent.colliderId);
      const reg = regionMap.get(ent.regionId);
      const regLocked = reg?.accessState === 'locked' && reg.lockedEntrance?.id === ent.id;
      const boundsMatch =
        Boolean(col) &&
        Math.abs((col?.minX ?? 0) - ent.colliderBounds.minX) < 1e-4 &&
        Math.abs((col?.maxX ?? 0) - ent.colliderBounds.maxX) < 1e-4 &&
        Math.abs((col?.minZ ?? 0) - ent.colliderBounds.minZ) < 1e-4 &&
        Math.abs((col?.maxZ ?? 0) - ent.colliderBounds.maxZ) < 1e-4;
      const colliderOk =
        Boolean(col?.enabled) &&
        col?.tag === 'locked_gate' &&
        ((col.layer & CollisionLayer.LOCKED_GATE) !== 0) &&
        boundsMatch;

      if (regLocked && colliderOk) {
        lockedEntrancesActive++;
      } else {
        invalidLockedEntranceIds.push(ent.id);
      }
    }

    const camCfg = cameraController.getBoundaryConfig();
    const { worldBounds, cameraExtent, clampingEnabled } = camCfg;
    const cameraBoundsWithinWorld =
      clampingEnabled &&
      cameraExtent.minX >= worldBounds.minX &&
      cameraExtent.maxX <= worldBounds.maxX &&
      cameraExtent.minZ >= worldBounds.minZ &&
      cameraExtent.maxZ <= worldBounds.maxZ &&
      cameraExtent.minX < cameraExtent.maxX &&
      cameraExtent.minZ < cameraExtent.maxZ;

    const isValid =
      missingBoundaryIds.length === 0 &&
      invalidLockedEntranceIds.length === 0 &&
      cameraBoundsWithinWorld;

    return {
      perimeterSegmentsExpected: WORLD_BOUNDARY_SEGMENTS.length,
      perimeterSegmentsActive,
      missingBoundaryIds,
      lockedEntrancesExpected: LOCKED_ENTRANCES.length,
      lockedEntrancesActive,
      invalidLockedEntranceIds,
      cameraClampingEnabled: clampingEnabled,
      cameraBoundsWithinWorld,
      isValid,
    };
  }

  getBoundarySummary() {
    return {
      segmentsCount: WORLD_BOUNDARY_SEGMENTS.length,
      lockedEntrancesCount: LOCKED_ENTRANCES.length,
      cameraBoundary: CAMERA_BOUNDARY_CONFIG,
    };
  }
}
