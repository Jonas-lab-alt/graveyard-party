import * as THREE from 'three';
import { BuildingAssetRegistry } from '../assets/buildings/BuildingAssetRegistry';
import { AssetManager } from '../core/AssetManager';
import { CollisionLayer } from '../data/playerMovementConfig';
import { WORLD_REGIONS } from '../data/regions';
import { ColliderBox, InteractableObject, RegionId } from '../data/types';
import { WORLD_BOUNDARY_SEGMENTS } from '../data/worldBoundaries';
import { EffectiveAtmosphereTargets } from '../rendering/lightingMath';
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
  private readonly instancedMeshes: THREE.InstancedMesh[] = [];
  private readonly forge: SoulForgeResult;
  private readonly lockedBarriers: THREE.Mesh[];
  private readonly atmosphere: AtmosphereEffects;

  constructor(scene: THREE.Scene, assets: AssetManager) {
    BuildingAssetRegistry.clearFootprints();
    const terrainGroup = TerrainBuilder.build(scene, assets, this.disposables);
    this.forge = SoulForgeBuilder.build(scene, assets, this.disposables);
    this.colliders.push(...this.forge.colliders);

    const landmarks = LandmarksBuilder.build(scene, assets, this.disposables);
    this.colliders.push(...landmarks.colliders);
    this.lockedBarriers = landmarks.lockedBarriers;

    const propsGroup = PropsInstancer.build(scene, assets, this.colliders);
    terrainGroup.traverse((obj) => {
      if (obj instanceof THREE.InstancedMesh) this.instancedMeshes.push(obj);
    });
    propsGroup.traverse((obj) => {
      if (obj instanceof THREE.InstancedMesh) this.instancedMeshes.push(obj);
    });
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

    // Register centralized outer plateau cliff boundary segments
    for (const seg of WORLD_BOUNDARY_SEGMENTS) {
      this.collisionRegistry.register({
        id: seg.id,
        objectId: seg.visualReference ?? 'outer_plateau_cliff',
        type: 'segment',
        regionId: seg.regionId === 'world_perimeter' ? undefined : seg.regionId,
        ax: seg.coordinates.ax,
        az: seg.coordinates.az,
        bx: seg.coordinates.bx,
        bz: seg.coordinates.bz,
        thickness: seg.coordinates.thickness,
        layer: CollisionLayer.BOUNDARY,
        enabled: seg.collisionEnabled,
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

  getAtmosphere(): AtmosphereEffects {
    return this.atmosphere;
  }

  getExternallyManagedLights(): Set<THREE.PointLight> {
    return new Set([this.forge.furnaceLight, this.forge.rimLight]);
  }

  update(
    elapsed: number,
    dt: number,
    focusX = 0,
    focusZ = 0,
    forgeLightMult = 1,
    atmosphereTargets?: Readonly<EffectiveAtmosphereTargets>
  ): void {
    // Subtle forge fire flicker composed cleanly with active TimeOfDay forge multiplier
    const flicker =
      1 + Math.sin(elapsed * 11.3) * 0.08 + Math.sin(elapsed * 19.7) * 0.05;
    this.forge.furnaceLight.intensity = 54 * forgeLightMult * flicker;
    this.forge.rimLight.intensity = 26 * forgeLightMult * (0.94 + flicker * 0.06);
    this.forge.fireMesh.scale.set(1, 0.92 + Math.sin(elapsed * 14) * 0.1, 1);

    // Subtle pulsing on locked arcane barriers
    for (let i = 0; i < this.lockedBarriers.length; i++) {
      const mat = this.lockedBarriers[i].material as THREE.MeshBasicMaterial;
      mat.opacity = 0.28 + Math.sin(elapsed * 2.4 + i) * 0.1;
    }

    this.atmosphere.update(elapsed, dt, focusX, focusZ, atmosphereTargets);
  }

  dispose(): void {
    this.instancedMeshes.forEach((im) => im.dispose());
    this.disposables.forEach((g) => g.dispose());
    this.atmosphere.dispose();
  }
}
