import * as THREE from 'three';
import {
  LocalLightCategory,
  TIME_OF_DAY_PRESETS,
  TimeOfDayPresetId,
  classifyLocalLightCategory,
} from '../data/lightingPresets';
import { RegionId } from '../data/types';
import {
  EffectiveAtmosphereTargets,
  computeEffectiveLightingTargets,
  inferRegionIdFromGroupName,
} from './lightingMath';

export interface RegisteredLocalLight {
  id: string;
  light: THREE.PointLight;
  baseIntensity: number;
  baseDistance: number;
  baseColorHex: number;
  category: LocalLightCategory;
  regionId: RegionId | 'world';
  phaseOffset: number;
  managedExternally: boolean;
}

export class LightingRig {
  readonly keyLight: THREE.DirectionalLight;
  readonly hemiLight: THREE.HemisphereLight;
  readonly rimLight: THREE.DirectionalLight;

  private readonly scene: THREE.Scene;
  private readonly fog: THREE.FogExp2;
  private readonly bgColor = new THREE.Color(0x070a0d);
  private readonly keyOffset = new THREE.Vector3(-24, 42, -26);
  private readonly rimOffset = new THREE.Vector3(24, 18, 28);
  private readonly targetValues: EffectiveAtmosphereTargets;
  private readonly localLights: RegisteredLocalLight[] = [];

  private presetId: TimeOfDayPresetId = 'night';
  private regionId: RegionId = 'soul_forge_hearth';
  private focusX = 0;
  private focusZ = 0;
  private currentExposure = 1.24;
  private readonly currentMultipliers: Record<LocalLightCategory, number> = {
    forge: 1,
    torch: 1,
    arcane: 1,
    crystal: 1,
  };

  constructor(scene: THREE.Scene, isSoftwareGl: boolean) {
    this.scene = scene;
    this.fog = new THREE.FogExp2(0x0c1316, 0.0072);
    scene.background = this.bgColor;
    scene.fog = this.fog;

    this.hemiLight = new THREE.HemisphereLight(0x82a8b4, 0x11191a, 0.94);
    this.hemiLight.position.set(0, 40, 0);
    scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xbcd6e6, 1.32);
    this.keyLight.position.copy(this.keyOffset);
    this.keyLight.castShadow = !isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 5;
    this.keyLight.shadow.camera.far = 110;
    const d = 32;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.022;
    scene.add(this.keyLight);
    scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(0x526b82, 0.36);
    this.rimLight.position.copy(this.rimOffset);
    this.rimLight.castShadow = false;
    scene.add(this.rimLight);

    this.targetValues = computeEffectiveLightingTargets(this.presetId, this.regionId);
    this.applyImmediateTargets();
  }

  registerScenePointLights(
    scene: THREE.Scene,
    externalManagedLights: Set<THREE.PointLight> = new Set()
  ): void {
    this.localLights.length = 0;
    let index = 0;

    scene.traverse((obj) => {
      if (!(obj instanceof THREE.PointLight)) return;

      let curr: THREE.Object3D | null = obj.parent;
      let resolvedRegion: RegionId | 'world' = 'world';
      while (curr) {
        const inferred = inferRegionIdFromGroupName(curr.name);
        if (inferred) {
          resolvedRegion = inferred;
          break;
        }
        curr = curr.parent;
      }

      const colorHex = obj.color.getHex();
      const category = classifyLocalLightCategory(
        colorHex,
        resolvedRegion === 'world' ? undefined : resolvedRegion
      );

      this.localLights.push({
        id: obj.name || `local_point_light_${index}`,
        light: obj,
        baseIntensity: obj.intensity,
        baseDistance: obj.distance,
        baseColorHex: colorHex,
        category,
        regionId: resolvedRegion,
        phaseOffset: index * 1.37,
        managedExternally: externalManagedLights.has(obj),
      });
      index++;
    });

    this.applyLocalLightMultipliers(0);
  }

  setPreset(presetId: TimeOfDayPresetId, immediate = false): void {
    if (this.presetId === presetId && !immediate) return;
    this.presetId = presetId;
    computeEffectiveLightingTargets(this.presetId, this.regionId, this.targetValues);
    if (immediate) {
      this.applyImmediateTargets();
    }
  }

  getPresetId(): TimeOfDayPresetId {
    return this.presetId;
  }

  getPresetLabel(): string {
    return TIME_OF_DAY_PRESETS[this.presetId].label;
  }

  setRegion(regionId: RegionId, immediate = false): void {
    if (this.regionId === regionId && !immediate) return;
    this.regionId = regionId;
    computeEffectiveLightingTargets(this.presetId, this.regionId, this.targetValues);
    if (immediate) {
      this.applyImmediateTargets();
    }
  }

  getRegionId(): RegionId {
    return this.regionId;
  }

  getEffectiveTargets(): Readonly<EffectiveAtmosphereTargets> {
    return this.targetValues;
  }

  getLocalLightMultiplier(category: LocalLightCategory): number {
    return this.currentMultipliers[category];
  }

  getExposure(): number {
    return this.currentExposure;
  }

  followTarget(x: number, z: number): void {
    this.focusX = x;
    this.focusZ = z;
    this.keyLight.position.set(
      x + this.keyOffset.x,
      this.keyOffset.y,
      z + this.keyOffset.z
    );
    this.keyLight.target.position.set(x, 0, z);
    this.rimLight.position.set(
      x + this.rimOffset.x,
      this.rimOffset.y,
      z + this.rimOffset.z
    );
  }

  update(dt: number, elapsed: number): void {
    const blend = 1 - Math.exp(-5.5 * Math.min(dt, 0.05));
    const t = this.targetValues;

    this.bgColor.lerp(t.backgroundColor, blend);
    this.fog.color.lerp(t.fogColor, blend);
    this.fog.density = THREE.MathUtils.lerp(this.fog.density, t.fogDensity, blend);

    this.scene.environmentIntensity = THREE.MathUtils.lerp(
      this.scene.environmentIntensity,
      t.environmentIntensity,
      blend
    );
    this.currentExposure = THREE.MathUtils.lerp(this.currentExposure, t.exposure, blend);

    this.hemiLight.color.lerp(t.hemiSkyColor, blend);
    this.hemiLight.groundColor.lerp(t.hemiGroundColor, blend);
    this.hemiLight.intensity = THREE.MathUtils.lerp(
      this.hemiLight.intensity,
      t.hemiIntensity,
      blend
    );

    this.keyLight.color.lerp(t.keyColor, blend);
    this.keyLight.intensity = THREE.MathUtils.lerp(
      this.keyLight.intensity,
      t.keyIntensity,
      blend
    );
    this.keyOffset.lerp(t.keyOffset, blend);

    this.rimLight.color.lerp(t.rimColor, blend);
    this.rimLight.intensity = THREE.MathUtils.lerp(
      this.rimLight.intensity,
      t.rimIntensity,
      blend
    );
    this.rimOffset.lerp(t.rimOffset, blend);

    this.currentMultipliers.forge = THREE.MathUtils.lerp(
      this.currentMultipliers.forge,
      t.localMultipliers.forge,
      blend
    );
    this.currentMultipliers.torch = THREE.MathUtils.lerp(
      this.currentMultipliers.torch,
      t.localMultipliers.torch,
      blend
    );
    this.currentMultipliers.arcane = THREE.MathUtils.lerp(
      this.currentMultipliers.arcane,
      t.localMultipliers.arcane,
      blend
    );
    this.currentMultipliers.crystal = THREE.MathUtils.lerp(
      this.currentMultipliers.crystal,
      t.localMultipliers.crystal,
      blend
    );

    this.followTarget(this.focusX, this.focusZ);
    this.applyLocalLightMultipliers(elapsed);
  }

  private applyImmediateTargets(): void {
    const t = this.targetValues;
    this.bgColor.copy(t.backgroundColor);
    this.fog.color.copy(t.fogColor);
    this.fog.density = t.fogDensity;
    this.scene.environmentIntensity = t.environmentIntensity;
    this.currentExposure = t.exposure;

    this.hemiLight.color.copy(t.hemiSkyColor);
    this.hemiLight.groundColor.copy(t.hemiGroundColor);
    this.hemiLight.intensity = t.hemiIntensity;

    this.keyLight.color.copy(t.keyColor);
    this.keyLight.intensity = t.keyIntensity;
    this.keyOffset.copy(t.keyOffset);

    this.rimLight.color.copy(t.rimColor);
    this.rimLight.intensity = t.rimIntensity;
    this.rimOffset.copy(t.rimOffset);

    this.currentMultipliers.forge = t.localMultipliers.forge;
    this.currentMultipliers.torch = t.localMultipliers.torch;
    this.currentMultipliers.arcane = t.localMultipliers.arcane;
    this.currentMultipliers.crystal = t.localMultipliers.crystal;

    this.followTarget(this.focusX, this.focusZ);
    this.applyLocalLightMultipliers(0);
  }

  private applyLocalLightMultipliers(elapsed: number): void {
    for (let i = 0; i < this.localLights.length; i++) {
      const entry = this.localLights[i];
      if (entry.managedExternally) continue;

      const mult = this.currentMultipliers[entry.category];
      let shimmer = 1.0;
      if (entry.category === 'torch') {
        shimmer =
          0.95 +
          Math.sin(elapsed * 6.4 + entry.phaseOffset) * 0.035 +
          Math.sin(elapsed * 11.2 + entry.phaseOffset) * 0.015;
      } else if (entry.category === 'arcane' || entry.category === 'crystal') {
        shimmer = 0.96 + Math.sin(elapsed * 2.1 + entry.phaseOffset) * 0.04;
      }
      entry.light.intensity = entry.baseIntensity * mult * shimmer;
    }
  }

  getDiagnostics() {
    const categoryCounts: Record<LocalLightCategory, number> = {
      forge: 0,
      torch: 0,
      arcane: 0,
      crystal: 0,
    };
    for (const entry of this.localLights) {
      categoryCounts[entry.category]++;
    }
    return {
      presetId: this.presetId,
      presetLabel: this.getPresetLabel(),
      regionId: this.regionId,
      backgroundColorHex: `#${this.bgColor.getHexString()}`,
      fogColorHex: `#${this.fog.color.getHexString()}`,
      fogDensity: Number(this.fog.density.toFixed(5)),
      environmentIntensity: Number(this.scene.environmentIntensity.toFixed(3)),
      exposure: Number(this.currentExposure.toFixed(3)),
      hemiIntensity: Number(this.hemiLight.intensity.toFixed(3)),
      keyIntensity: Number(this.keyLight.intensity.toFixed(3)),
      keyCastShadow: this.keyLight.castShadow,
      rimIntensity: Number(this.rimLight.intensity.toFixed(3)),
      localLightCount: this.localLights.length,
      localLightsByCategory: categoryCounts,
      localMultipliers: {
        forge: Number(this.currentMultipliers.forge.toFixed(2)),
        torch: Number(this.currentMultipliers.torch.toFixed(2)),
        arcane: Number(this.currentMultipliers.arcane.toFixed(2)),
        crystal: Number(this.currentMultipliers.crystal.toFixed(2)),
      },
    };
  }
}
