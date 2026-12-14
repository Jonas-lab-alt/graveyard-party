import * as THREE from 'three';
import { AssetManager } from '../core/AssetManager';
import { ColliderBox } from '../data/types';
import { RENDER_ORDER } from '../rendering/RenderOrder';
import { batchStaticMeshes } from './StaticBatcher';
import { BuildingBuildContext } from './buildings/BuildingBuilderContext';
import { buildOldCemeteryBuildings } from './buildings/CemeteryBuildingsBuilder';
import { buildForgottenChapelBuildings } from './buildings/ChapelBuildingsBuilder';
import { buildSealedCryptBuildings } from './buildings/CryptBuildingsBuilder';
import { buildMourningGroveBuildings } from './buildings/GroveBuildingsBuilder';
import { buildForgottenMineBuildings } from './buildings/MineBuildingsBuilder';
import { buildPilgrimRoadBuildings } from './buildings/PilgrimRoadBuildingsBuilder';

export interface LandmarksResult {
  group: THREE.Group;
  colliders: ColliderBox[];
  lockedBarriers: THREE.Mesh[];
}

export class LandmarksBuilder {
  static build(
    scene: THREE.Scene,
    assets: AssetManager,
    disposables: THREE.BufferGeometry[]
  ): LandmarksResult {
    const group = new THREE.Group();
    group.name = 'WorldLandmarks';
    const colliders: ColliderBox[] = [];
    const lockedBarriers: THREE.Mesh[] = [];

    const ironMat = assets.getMaterial('iron_forged')!;
    const waxMat = assets.getMaterial('candle_wax')!;
    const flameMat = assets.getMaterial('candle_flame')!;

    const candleGeo = assets.getGeometry('candle_stick')!;
    const flameGeo = assets.getGeometry('candle_flame')!;
    const candelabraStemGeo = assets.getGeometry('candelabra_stem')!;
    const candelabraBarGeo = assets.getGeometry('candelabra_bar')!;

    const addCandleCluster = (
      parent: THREE.Group,
      x: number,
      y: number,
      z: number,
      count = 3
    ) => {
      const offsets: Array<[number, number, number]> = [
        [0, 0, 1.0],
        [0.16, 0.08, 0.72],
        [-0.14, 0.11, 0.58],
      ];
      for (let i = 0; i < Math.min(count, offsets.length); i++) {
        const [ox, oz, scaleH] = offsets[i];
        const stick = new THREE.Mesh(candleGeo, waxMat);
        stick.position.set(x + ox, y, z + oz);
        stick.scale.set(1, scaleH, 1);
        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.set(x + ox, y + 0.34 * scaleH, z + oz);
        parent.add(stick, flame);
      }
    };

    const addCandelabra = (parent: THREE.Group, x: number, y: number, z: number) => {
      const c = new THREE.Group();
      c.position.set(x, y, z);
      c.add(new THREE.Mesh(candelabraStemGeo, ironMat));
      const bar = new THREE.Mesh(candelabraBarGeo, ironMat);
      bar.position.y = 1.06;
      c.add(bar);
      for (const cx of [-0.26, 0, 0.26]) {
        const stick = new THREE.Mesh(candleGeo, waxMat);
        stick.position.set(cx, 1.08, 0);
        stick.scale.set(0.85, cx === 0 ? 1.0 : 0.78, 0.85);
        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.set(cx, 1.08 + 0.34 * (cx === 0 ? 1.0 : 0.78), 0);
        c.add(stick, flame);
      }
      parent.add(c);
    };

    const regionBuilders: Array<[string, (regionCtx: BuildingBuildContext) => void]> = [
      ['Landmarks_ForgottenChapel', buildForgottenChapelBuildings],
      ['Landmarks_SealedCrypt', buildSealedCryptBuildings],
      ['Landmarks_ForgottenMine', buildForgottenMineBuildings],
      ['Landmarks_OldCemetery', buildOldCemeteryBuildings],
      ['Landmarks_BrokenPilgrimRoad', buildPilgrimRoadBuildings],
      ['Landmarks_MourningGrove', buildMourningGroveBuildings],
    ];

    const barrierSet = new Set(lockedBarriers);
    for (const [name, buildFn] of regionBuilders) {
      const regionGroup = new THREE.Group();
      regionGroup.name = name;
      buildFn({
        group: regionGroup,
        assets,
        disposables,
        colliders,
        lockedBarriers,
        addCandleCluster,
        addCandelabra,
      });
      lockedBarriers.forEach((b) => barrierSet.add(b));
      regionGroup.traverse((child) => {
        if (child instanceof THREE.Mesh && child.renderOrder === 0) {
          child.renderOrder = RENDER_ORDER.BUILDINGS;
        }
      });
      batchStaticMeshes(regionGroup, disposables, barrierSet);
      group.add(regionGroup);
    }

    scene.add(group);
    return { group, colliders, lockedBarriers };
  }
}
