import * as THREE from 'three';
import { AssetManager } from '../core/AssetManager';
import { ColliderBox } from '../data/types';

export interface SoulForgeResult {
  group: THREE.Group;
  fireMesh: THREE.Mesh;
  furnaceLight: THREE.PointLight;
  rimLight: THREE.PointLight;
  colliders: ColliderBox[];
}

export class SoulForgeBuilder {
  static build(
    scene: THREE.Scene,
    assets: AssetManager,
    disposables: THREE.BufferGeometry[]
  ): SoulForgeResult {
    const group = new THREE.Group();
    group.name = 'SoulForgeHearth';
    const colliders: ColliderBox[] = [];

    const stoneMat = assets.getMaterial('stone_brick')!;
    const forgeFloorMat = assets.getMaterial('cobble_forge')!;
    const ironMat = assets.getMaterial('iron_forged')!;
    const steelMat = assets.getMaterial('steel_anvil')!;
    const ingotMat = assets.getMaterial('ingot_iron')!;
    const oreMat = assets.getMaterial('ore_pile')!;
    const woodMat = assets.getMaterial('wood_plank')!;
    const crateMat = assets.getMaterial('crate_wood')!;
    const barrelMat = assets.getMaterial('barrel_wood')!;
    const bellowsMat = assets.getMaterial('bellows_leather')!;
    const quenchWaterMat = assets.getMaterial('quench_water')!;
    const propsAtlasMat = assets.getMaterial('props_atlas')!;
    const decalsMat = assets.getMaterial('ground_decals_atlas')!;
    const barkMat = assets.getMaterial('dead_bark')!;
    const fireMat = assets.getMaterial('forge_fire')!;
    const lanternWarmMat = assets.getMaterial('lantern_warm')!;

    // 1. Elevated octagonal stone courtyard platform
    const platformGeo = new THREE.CylinderGeometry(8.6, 9.1, 0.42, 8);
    platformGeo.translate(0, 0.21, 0);
    disposables.push(platformGeo);
    const platform = new THREE.Mesh(platformGeo, forgeFloorMat);
    platform.rotation.y = Math.PI / 8;
    platform.receiveShadow = true;
    group.add(platform);

    const trimGeo = new THREE.CylinderGeometry(8.85, 9.25, 0.22, 8);
    trimGeo.translate(0, 0.11, 0);
    disposables.push(trimGeo);
    const trim = new THREE.Mesh(trimGeo, stoneMat);
    trim.rotation.y = Math.PI / 8;
    trim.receiveShadow = true;
    group.add(trim);

    // 3 Wide stone entrance stairs leading to West (Cemetery), East (Grove), South (Pilgrim Road)
    const stepGeo = new THREE.BoxGeometry(3.4, 0.22, 1.2);
    stepGeo.translate(0, 0.11, 0);
    disposables.push(stepGeo);
    const stairConfigs = [
      { x: 0, z: 8.6, ry: 0 },
      { x: 8.6, z: 0, ry: Math.PI / 2 },
      { x: -8.6, z: 0, ry: Math.PI / 2 },
    ];
    for (const sc of stairConfigs) {
      const step = new THREE.Mesh(stepGeo, stoneMat);
      step.position.set(sc.x, 0, sc.z);
      step.rotation.y = sc.ry;
      step.receiveShadow = true;
      group.add(step);
    }

    // 2. Central Soul Furnace (proportioned to 1.6-unit blacksmith hero)
    const furnaceGroup = new THREE.Group();
    furnaceGroup.position.set(0, 0.42, -2.5);

    const hearthBaseGeo = new THREE.BoxGeometry(3.6, 1.1, 2.4);
    hearthBaseGeo.translate(0, 0.55, 0);
    disposables.push(hearthBaseGeo);
    const hearthBase = new THREE.Mesh(hearthBaseGeo, stoneMat);
    hearthBase.castShadow = true;
    hearthBase.receiveShadow = true;
    furnaceGroup.add(hearthBase);

    const upperBodyGeo = new THREE.BoxGeometry(2.9, 1.4, 1.9);
    upperBodyGeo.translate(0, 1.8, -0.1);
    disposables.push(upperBodyGeo);
    const upperBody = new THREE.Mesh(upperBodyGeo, stoneMat);
    upperBody.castShadow = true;
    furnaceGroup.add(upperBody);

    const bandGeo = new THREE.BoxGeometry(3.05, 0.16, 2.02);
    disposables.push(bandGeo);
    const band1 = new THREE.Mesh(bandGeo, ironMat);
    band1.position.set(0, 1.3, -0.1);
    furnaceGroup.add(band1);
    const band2 = new THREE.Mesh(bandGeo, ironMat);
    band2.position.set(0, 2.38, -0.1);
    furnaceGroup.add(band2);

    const mouthFrameGeo = new THREE.BoxGeometry(1.4, 1.0, 0.28);
    disposables.push(mouthFrameGeo);
    const mouthFrame = new THREE.Mesh(mouthFrameGeo, ironMat);
    mouthFrame.position.set(0, 0.7, 1.16);
    furnaceGroup.add(mouthFrame);

    const fireGeo = new THREE.BoxGeometry(1.0, 0.74, 0.34);
    disposables.push(fireGeo);
    const fireMesh = new THREE.Mesh(fireGeo, fireMat);
    fireMesh.position.set(0, 0.64, 1.2);
    furnaceGroup.add(fireMesh);

    const chimneyGeo = new THREE.BoxGeometry(1.25, 2.8, 1.25);
    chimneyGeo.translate(0, 3.85, -0.25);
    disposables.push(chimneyGeo);
    const chimney = new THREE.Mesh(chimneyGeo, stoneMat);
    chimney.castShadow = true;
    furnaceGroup.add(chimney);

    const chimneyCapGeo = new THREE.BoxGeometry(1.6, 0.32, 1.6);
    chimneyCapGeo.translate(0, 5.3, -0.25);
    disposables.push(chimneyCapGeo);
    const chimneyCap = new THREE.Mesh(chimneyCapGeo, ironMat);
    furnaceGroup.add(chimneyCap);

    // Sculpted leather forge bellows beside the hearth
    const bellows = new THREE.Mesh(assets.getGeometry('forge_bellows')!, bellowsMat);
    bellows.position.set(-2.15, 0.0, 0.4);
    bellows.rotation.y = 0.25;
    bellows.castShadow = true;
    furnaceGroup.add(bellows);

    group.add(furnaceGroup);
    colliders.push({
      id: 'forge_furnace',
      minX: -1.9,
      maxX: 1.9,
      minZ: -3.8,
      maxZ: -1.2,
      tag: 'building',
    });

    // 3. Main Anvil on timber stump + Iron Ingot Stack
    const anvilGroup = new THREE.Group();
    anvilGroup.position.set(2.0, 0.42, 0.9);
    anvilGroup.rotation.y = -0.35;

    const stumpGeo = new THREE.CylinderGeometry(0.52, 0.62, 0.58, 8);
    stumpGeo.translate(0, 0.29, 0);
    disposables.push(stumpGeo);
    const stump = new THREE.Mesh(stumpGeo, woodMat);
    stump.castShadow = true;
    anvilGroup.add(stump);

    const anvilFootGeo = new THREE.BoxGeometry(0.86, 0.2, 0.52);
    anvilFootGeo.translate(0, 0.68, 0);
    disposables.push(anvilFootGeo);
    anvilGroup.add(new THREE.Mesh(anvilFootGeo, steelMat));

    const anvilWaistGeo = new THREE.BoxGeometry(0.48, 0.22, 0.36);
    anvilWaistGeo.translate(0, 0.88, 0);
    disposables.push(anvilWaistGeo);
    anvilGroup.add(new THREE.Mesh(anvilWaistGeo, steelMat));

    const anvilTopGeo = new THREE.BoxGeometry(1.12, 0.22, 0.44);
    anvilTopGeo.translate(0.05, 1.08, 0);
    disposables.push(anvilTopGeo);
    const anvilTop = new THREE.Mesh(anvilTopGeo, steelMat);
    anvilTop.castShadow = true;
    anvilGroup.add(anvilTop);

    const anvilHornGeo = new THREE.ConeGeometry(0.16, 0.44, 5);
    anvilHornGeo.rotateZ(-Math.PI / 2);
    anvilHornGeo.translate(0.74, 1.08, 0);
    disposables.push(anvilHornGeo);
    anvilGroup.add(new THREE.Mesh(anvilHornGeo, steelMat));

    group.add(anvilGroup);
    colliders.push({
      id: 'forge_anvil',
      minX: 1.35,
      maxX: 2.75,
      minZ: 0.25,
      maxZ: 1.5,
      tag: 'building',
    });

    // Iron Ingot Stack near anvil & workbench
    const ingotGeo = assets.getGeometry('ingot_bar')!;
    const ingotPile = new THREE.Group();
    ingotPile.position.set(3.25, 0.42, -0.35);
    ingotPile.rotation.y = 0.2;
    const ingotOffsets: Array<[number, number, number]> = [
      [-0.22, 0, -0.12],
      [0.2, 0, -0.12],
      [-0.22, 0, 0.14],
      [0.2, 0, 0.14],
      [-0.02, 0.16, -0.04],
      [0.08, 0.32, 0.02],
    ];
    for (const [ix, iy, iz] of ingotOffsets) {
      const bar = new THREE.Mesh(ingotGeo, ingotMat);
      bar.position.set(ix, iy, iz);
      bar.castShadow = true;
      ingotPile.add(bar);
    }
    group.add(ingotPile);

    // 4. Weapon & Tool Racks (pixel-art forged weapons & smithing tools sprite cards)
    const buildRack = (
      rx: number,
      rz: number,
      ry: number,
      id: string,
      cardKey: 'weapon_rack_card' | 'tool_rack_card'
    ) => {
      const rack = new THREE.Group();
      rack.position.set(rx, 0.42, rz);
      rack.rotation.y = ry;

      const postGeo = new THREE.BoxGeometry(0.16, 1.48, 0.16);
      postGeo.translate(0, 0.74, 0);
      disposables.push(postGeo);
      const pL = new THREE.Mesh(postGeo, woodMat);
      pL.position.x = -0.72;
      const pR = new THREE.Mesh(postGeo, woodMat);
      pR.position.x = 0.72;
      rack.add(pL, pR);

      const barGeo = new THREE.BoxGeometry(1.68, 0.16, 0.2);
      disposables.push(barGeo);
      const topBar = new THREE.Mesh(barGeo, woodMat);
      topBar.position.y = 1.38;
      const midBar = new THREE.Mesh(barGeo, woodMat);
      midBar.position.y = 0.62;
      rack.add(topBar, midBar);

      const rackCard = new THREE.Mesh(assets.getGeometry(cardKey)!, propsAtlasMat);
      rackCard.position.set(0, 0.34, 0.08);
      rack.add(rackCard);

      group.add(rack);
      colliders.push({
        id,
        minX: rx - 0.9,
        maxX: rx + 0.9,
        minZ: rz - 0.5,
        maxZ: rz + 0.5,
        tag: 'building',
      });
    };

    buildRack(-4.4, -0.8, 0.25, 'forge_rack_west', 'weapon_rack_card');
    buildRack(4.4, -1.6, -0.25, 'forge_rack_east', 'tool_rack_card');

    // 5. Workshop supplies: crates, barrels, quench trough, workbench, ore bin & wood stack
    const crateGeo = new THREE.BoxGeometry(0.9, 0.8, 0.9);
    crateGeo.translate(0, 0.4, 0);
    disposables.push(crateGeo);
    const barrelGeo = new THREE.CylinderGeometry(0.4, 0.44, 0.9, 8);
    barrelGeo.translate(0, 0.45, 0);
    disposables.push(barrelGeo);

    const crate1 = new THREE.Mesh(crateGeo, crateMat);
    crate1.position.set(-3.1, 0.42, 1.5);
    crate1.castShadow = true;
    group.add(crate1);

    const barrel1 = new THREE.Mesh(barrelGeo, barrelMat);
    barrel1.position.set(-2.1, 0.42, 1.9);
    barrel1.castShadow = true;
    group.add(barrel1);

    const barrel2 = new THREE.Mesh(barrelGeo, ironMat);
    barrel2.position.set(-4.3, 0.42, 1.6);
    group.add(barrel2);

    colliders.push({
      id: 'forge_supplies_west',
      minX: -4.8,
      maxX: -1.6,
      minZ: 1.0,
      maxZ: 2.4,
      tag: 'building',
    });

    // Workbench with tools at (-3.6, 3.4)
    const benchGroup = new THREE.Group();
    benchGroup.position.set(-3.6, 0.42, 3.4);
    benchGroup.rotation.y = 0.25;
    const benchTopGeo = new THREE.BoxGeometry(1.9, 0.16, 0.9);
    disposables.push(benchTopGeo);
    const benchTop = new THREE.Mesh(benchTopGeo, woodMat);
    benchTop.position.y = 0.78;
    benchTop.castShadow = true;
    const benchLegGeo = new THREE.BoxGeometry(0.16, 0.74, 0.16);
    benchLegGeo.translate(0, 0.37, 0);
    disposables.push(benchLegGeo);
    for (const [lx, lz] of [[-0.8, -0.34], [0.8, -0.34], [-0.8, 0.34], [0.8, 0.34]]) {
      const leg = new THREE.Mesh(benchLegGeo, woodMat);
      leg.position.set(lx, 0, lz);
      benchGroup.add(leg);
    }
    const benchIngot = new THREE.Mesh(ingotGeo, ingotMat);
    benchIngot.position.set(-0.4, 0.86, 0.05);
    const benchHammer = new THREE.Mesh(ingotGeo, steelMat);
    benchHammer.position.set(0.35, 0.86, -0.05);
    benchHammer.rotation.y = 0.7;
    benchGroup.add(benchTop, benchIngot, benchHammer);
    group.add(benchGroup);
    colliders.push({
      id: 'forge_workbench',
      minX: -4.6,
      maxX: -2.6,
      minZ: 2.85,
      maxZ: 3.95,
      tag: 'building',
    });

    // Ore Storage Bin next to furnace (-2.9, -2.6)
    const binGroup = new THREE.Group();
    binGroup.position.set(-2.9, 0.42, -2.6);
    const binBoxGeo = new THREE.BoxGeometry(1.35, 0.56, 1.15);
    binBoxGeo.translate(0, 0.28, 0);
    disposables.push(binBoxGeo);
    binGroup.add(new THREE.Mesh(binBoxGeo, woodMat));
    const oreRockGeo = assets.getGeometry('rock_chunk')!;
    for (const [ox, oz, s] of [[-0.25, -0.15, 0.36], [0.22, 0.12, 0.32], [0.02, -0.1, 0.4]]) {
      const ore = new THREE.Mesh(oreRockGeo, oreMat);
      ore.position.set(ox, 0.44, oz);
      ore.scale.set(s, s * 0.7, s);
      binGroup.add(ore);
    }
    group.add(binGroup);
    colliders.push({
      id: 'forge_ore_bin',
      minX: -3.65,
      maxX: -2.15,
      minZ: -3.25,
      maxZ: -1.95,
      tag: 'building',
    });

    // Firewood Log Stack East of furnace (3.0, -3.1)
    const logPile = new THREE.Group();
    logPile.position.set(3.0, 0.42, -3.1);
    logPile.rotation.y = -0.3;
    const shortLogGeo = assets.getGeometry('fallen_log')!;
    for (const [ly, lz] of [[0, -0.25], [0, 0], [0, 0.25], [0.22, -0.12], [0.22, 0.12]]) {
      const log = new THREE.Mesh(shortLogGeo, barkMat);
      log.position.set(0, ly, lz);
      log.scale.set(0.5, 0.55, 0.55);
      logPile.add(log);
    }
    group.add(logPile);
    colliders.push({
      id: 'forge_log_pile',
      minX: 2.2,
      maxX: 3.8,
      minZ: -3.65,
      maxZ: -2.55,
      tag: 'building',
    });

    // Quench Trough with glowing cyan pixel water surface
    const trough = new THREE.Mesh(crateGeo, ironMat);
    trough.scale.set(1.2, 0.65, 0.8);
    trough.position.set(3.8, 0.42, 1.3);
    group.add(trough);

    const waterPlaneGeo = new THREE.PlaneGeometry(0.92, 0.58);
    waterPlaneGeo.rotateX(-Math.PI / 2);
    disposables.push(waterPlaneGeo);
    const quenchWater = new THREE.Mesh(waterPlaneGeo, quenchWaterMat);
    quenchWater.position.set(3.8, 0.95, 1.3);
    group.add(quenchWater);

    // Forge courtyard soot & ember grate floor decals
    const cinderGeo = assets.getGeometry('decal_cinder')!;
    for (const [dx, dz, rot] of [
      [-0.1, -0.55, 0.1],
      [1.8, 2.2, 0.7],
      [-2.1, 0.1, -0.4],
    ]) {
      const decal = new THREE.Mesh(cinderGeo, decalsMat);
      decal.position.set(dx, 0.436, dz);
      decal.rotation.y = rot;
      decal.scale.set(0.82, 1, 0.82);
      group.add(decal);
    }

    colliders.push({
      id: 'forge_trough_east',
      minX: 3.15,
      maxX: 4.45,
      minZ: 0.8,
      maxZ: 1.8,
      tag: 'building',
    });

    // Iron Brazier Stands flanking the workshop stairs
    const brazierGeo = assets.getGeometry('brazier_bowl')!;
    const standGeo = new THREE.CylinderGeometry(0.14, 0.22, 0.65, 6);
    standGeo.translate(0, 0.325, 0);
    disposables.push(standGeo);
    const emberCoreGeo = new THREE.BoxGeometry(0.38, 0.22, 0.38);
    disposables.push(emberCoreGeo);

    for (const [bx, bz] of [[-4.8, 5.2], [4.8, 5.2]]) {
      const brazier = new THREE.Group();
      brazier.position.set(bx, 0.42, bz);
      brazier.add(new THREE.Mesh(standGeo, ironMat));
      const bowl = new THREE.Mesh(brazierGeo, ironMat);
      bowl.position.y = 0.64;
      const coals = new THREE.Mesh(emberCoreGeo, fireMat);
      coals.position.y = 0.94;
      brazier.add(bowl, coals);
      group.add(brazier);
      colliders.push({
        id: `forge_brazier_${bx}`,
        minX: bx - 0.48,
        maxX: bx + 0.48,
        minZ: bz - 0.48,
        maxZ: bz + 0.48,
        tag: 'building',
      });
    }

    // 6. Safe-Zone Perimeter Ring (West, East, South gates open; North closed stone parapet)
    const pillarGeo = new THREE.BoxGeometry(0.82, 1.75, 0.82);
    pillarGeo.translate(0, 0.875, 0);
    disposables.push(pillarGeo);

    const fenceSegGeo = new THREE.BoxGeometry(2.6, 1.15, 0.36);
    fenceSegGeo.translate(0, 0.575, 0);
    disposables.push(fenceSegGeo);

    const lanternCapGeo = new THREE.BoxGeometry(0.42, 0.22, 0.42);
    disposables.push(lanternCapGeo);
    const lanternGlassGeo = assets.getGeometry('lantern_glass')!;

    const ringRadius = 14.4;
    const segments = 24;
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const px = Math.sin(angle) * ringRadius;
      const pz = Math.cos(angle) * ringRadius;

      const nearSouth = Math.abs(px) < 2.9 && pz > 10;
      const nearWest = Math.abs(pz) < 2.9 && px < -10;
      const nearEast = Math.abs(pz) < 2.9 && px > 10;
      if (nearSouth || nearWest || nearEast) {
        continue;
      }

      const fence = new THREE.Mesh(fenceSegGeo, stoneMat);
      fence.position.set(px, 0, pz);
      fence.rotation.y = angle;
      fence.castShadow = true;
      fence.receiveShadow = true;
      group.add(fence);

      colliders.push({
        id: `hub_fence_${i}`,
        minX: px - 1.05,
        maxX: px + 1.05,
        minZ: pz - 1.05,
        maxZ: pz + 1.05,
        tag: 'fence',
      });
    }

    const gatePillars: Array<[number, number]> = [
      [-2.8, 14.2], [2.8, 14.2],
      [-14.2, -2.8], [-14.2, 2.8],
      [14.2, -2.8], [14.2, 2.8],
      [-2.8, -14.2], [2.8, -14.2],
    ];
    gatePillars.forEach(([gx, gz], idx) => {
      const pillar = new THREE.Mesh(pillarGeo, stoneMat);
      pillar.position.set(gx, 0, gz);
      pillar.castShadow = true;
      group.add(pillar);

      const glass = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
      glass.position.set(gx, 1.78, gz);
      group.add(glass);

      const cap = new THREE.Mesh(lanternCapGeo, ironMat);
      cap.position.set(gx, 2.26, gz);
      group.add(cap);

      colliders.push({
        id: `hub_gate_pillar_${idx}`,
        minX: gx - 0.48,
        maxX: gx + 0.48,
        minZ: gz - 0.48,
        maxZ: gz + 0.48,
        tag: 'fence',
      });
    });

    // Workshop gothic micro-details: iron-bound supply chest, clay urns & candle clusters
    const chestMesh = new THREE.Mesh(
      assets.getGeometry('chest_body')!,
      assets.getMaterial('chest_wood')!
    );
    chestMesh.position.set(3.45, 0.42, 3.3);
    chestMesh.rotation.y = -0.35;
    chestMesh.castShadow = true;
    group.add(chestMesh);

    const urnGeo = assets.getGeometry('urn_pot')!;
    const urnMat = assets.getMaterial('urn_clay')!;
    for (const [ux, uz, rot] of [
      [-1.55, 2.35, 0.15],
      [4.55, 1.55, -0.2],
      [-5.1, -1.9, 0.3],
    ]) {
      const urn = new THREE.Mesh(urnGeo, urnMat);
      urn.position.set(ux, 0.42, uz);
      urn.rotation.z = rot * 0.4;
      urn.castShadow = true;
      group.add(urn);
    }

    const candleGeo = assets.getGeometry('candle_stick')!;
    const flameGeo = assets.getGeometry('candle_flame')!;
    const waxMat = assets.getMaterial('candle_wax')!;
    const flameMat = assets.getMaterial('candle_flame')!;
    for (const [cx, cy, cz, h] of [
      [-3.95, 1.28, 3.25, 0.9],
      [-3.15, 1.28, 3.65, 0.65],
      [2.6, 0.42, 3.4, 1.15],
      [2.85, 0.42, 3.55, 0.85],
    ]) {
      const stick = new THREE.Mesh(candleGeo, waxMat);
      stick.position.set(cx, cy, cz);
      stick.scale.set(1, h, 1);
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(cx, cy + 0.34 * h, cz);
      group.add(stick, flame);
    }

    const furnaceLight = new THREE.PointLight(0xff8a2b, 54, 30, 1.4);
    furnaceLight.position.set(0, 2.4, -0.6);
    group.add(furnaceLight);

    const rimLight = new THREE.PointLight(0xffb954, 26, 22, 1.45);
    rimLight.position.set(0, 4.2, 3.2);
    group.add(rimLight);

    scene.add(group);
    return { group, fireMesh, furnaceLight, rimLight, colliders };
  }
}
