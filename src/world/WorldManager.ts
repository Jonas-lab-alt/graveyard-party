import * as THREE from 'three';
import { BuildingAssetRegistry } from '../assets/buildings/BuildingAssetRegistry';
import { AssetManager } from '../core/AssetManager';
import { CollisionLayer } from '../data/playerMovementConfig';
import { WORLD_REGIONS } from '../data/regions';
import { ColliderBox, InteractableObject, RegionId } from '../data/types';
import { OUTER_WORLD_POLYGON } from '../data/worldLayout';
import { CollisionRegistry } from '../systems/CollisionRegistry';
import { pointInPolygon } from '../utils/geometryMath';
import { AtmosphereEffects } from './AtmosphereEffects';
import { LandmarksBuilder } from './LandmarksBuilder';
import { PropsInstancer } from './PropsInstancer';
import { SoulForgeBuilder, SoulForgeResult } from './SoulForgeBuilder';
import { TerrainBuilder } from './TerrainBuilder';

export class WorldManager {
  private readonly colliders: ColliderBox[] = [];
  private readonly collisionRegistry = new CollisionRegistry(4.0);
  private readonly interactables: InteractableObject[] = [];
  private readonly disposables: THREE.BufferGeometry[] = [];
  private readonly forge: SoulForgeResult;
  private readonly lockedBarriers: THREE.Mesh[];
  private readonly atmosphere: AtmosphereEffects;

  constructor(scene: THREE.Scene, assets: AssetManager) {
    BuildingAssetRegistry.clearFootprints();
    TerrainBuilder.build(scene, assets, this.disposables);
    this.forge = SoulForgeBuilder.build(scene, assets, this.disposables);
    this.colliders.push(...this.forge.colliders);

    const landmarks = LandmarksBuilder.build(scene, assets, this.disposables);
    this.colliders.push(...landmarks.colliders);
    this.lockedBarriers = landmarks.lockedBarriers;

    PropsInstancer.build(scene, assets, this.colliders);
    this.buildStaticCollisionRegistry();
    this.atmosphere = new AtmosphereEffects(scene, assets);

    // Populate InteractableObject definitions from modular region landmark data
    for (const region of WORLD_REGIONS) {
      for (const lm of region.landmarks) {
        this.interactables.push({
          id: lm.id,
          label: lm.name,
          actionText: lm.interactPrompt ?? `Inspect ${lm.name}`,
          position: lm.position,
          radius: lm.radius,
          regionId: region.id,
          isLocked: Boolean(lm.isLocked),
          message: lm.lockedMessage ?? lm.description,
        });
      }
    }
  }

  private resolveRegionId(x: number, z: number): RegionId | undefined {
    for (const region of WORLD_REGIONS) {
      if (
        x >= region.bounds.minX &&
        x <= region.bounds.maxX &&
        z >= region.bounds.minZ &&
        z <= region.bounds.maxZ &&
        pointInPolygon(x, z, region.polygon)
      ) {
        return region.id;
      }
    }
    return undefined;
  }

  private buildStaticCollisionRegistry(): void {
    this.collisionRegistry.clear();

    for (const box of this.colliders) {
      const cx = box.x ?? (box.minX + box.maxX) * 0.5;
      const cz = box.z ?? (box.minZ + box.maxZ) * 0.5;
      const regionId = box.regionId ?? this.resolveRegionId(cx, cz);
      this.collisionRegistry.registerFromColliderBox(box, regionId);
    }

    // Register outer plateau cliff boundary edges as static blocking segments
    for (let i = 0; i < OUTER_WORLD_POLYGON.length; i++) {
      const a = OUTER_WORLD_POLYGON[i];
      const b = OUTER_WORLD_POLYGON[(i + 1) % OUTER_WORLD_POLYGON.length];
      this.collisionRegistry.register({
        id: `world_cliff_boundary_${i}`,
        objectId: 'outer_plateau_cliff',
        type: 'segment',
        ax: a.x,
        az: a.z,
        bx: b.x,
        bz: b.z,
        thickness: 0.72,
        layer: CollisionLayer.BOUNDARY,
        tag: 'boundary',
      });
    }

    this.collisionRegistry.finalizeStaticIndex();
  }

  getColliders(): readonly ColliderBox[] {
    return this.colliders;
  }

  getCollisionRegistry(): CollisionRegistry {
    return this.collisionRegistry;
  }

  getInteractables(): readonly InteractableObject[] {
    return this.interactables;
  }

  update(elapsed: number, dt: number): void {
    // Subtle forge fire flicker
    const flicker =
      1 + Math.sin(elapsed * 11.3) * 0.08 + Math.sin(elapsed * 19.7) * 0.05;
    this.forge.furnaceLight.intensity = 54 * flicker;
    this.forge.rimLight.intensity = 26 * (0.94 + flicker * 0.06);
    this.forge.fireMesh.scale.set(1, 0.92 + Math.sin(elapsed * 14) * 0.1, 1);

    // Subtle pulsing on locked arcane barriers
    for (let i = 0; i < this.lockedBarriers.length; i++) {
      const mat = this.lockedBarriers[i].material as THREE.MeshBasicMaterial;
      mat.opacity = 0.28 + Math.sin(elapsed * 2.4 + i) * 0.1;
    }

    this.atmosphere.update(elapsed, dt);
  }

  dispose(): void {
    this.disposables.forEach((g) => g.dispose());
    this.atmosphere.dispose();
  }
}
