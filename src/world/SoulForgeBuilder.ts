import * as THREE from 'three';
import { BuildingAssetRegistry } from '../assets/buildings/BuildingAssetRegistry';
import { AssetManager } from '../core/AssetManager';
import { ColliderBox } from '../data/types';
import { applyRenderOrder, RENDER_ORDER } from '../rendering/RenderOrder';
import { batchStaticMeshes } from './StaticBatcher';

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
    const weatheredStoneMat = assets.getMaterial('weathered_stone_wall')!;
    const forgeFloorMat = assets.getMaterial('cobble_forge')!;
    const ironMat = assets.getMaterial('iron_forged')!;
    const rustedIronMat = assets.getMaterial('rusted_iron_trim')!;
    const steelMat = assets.getMaterial('steel_anvil')!;
    const ingotMat = assets.getMaterial('ingot_iron')!;
    const oreMat = assets.getMaterial('ore_pile')!;
    const woodMat = assets.getMaterial('wood_plank')!;
    const agedTimberMat = assets.getMaterial('aged_timber_wall')!;
    const shingleMat = assets.getMaterial('wood_shingle_roof')!;
    const roofSlateMat = assets.getMaterial('mossy_roof_slate')!;
    const emblemMat = assets.getMaterial('forge_sign_emblem')!;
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
    const trim = new THREE.Mesh(trimGeo, weatheredStoneMat);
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

    // 2. Main Blacksmith Workshop & Soul Furnace (proportioned to 1.6-unit hero, keeps foreground open)
    const furnaceGroup = new THREE.Group();
    furnaceGroup.position.set(0, 0.42, -2.5);

    // Stepped workshop stone foundation apron
    const apronGeo = new THREE.BoxGeometry(4.8, 0.18, 3.2);
    apronGeo.translate(0, 0.09, -0.15);
    disposables.push(apronGeo);
    const apron = new THREE.Mesh(apronGeo, weatheredStoneMat);
    apron.receiveShadow = true;
    furnaceGroup.add(apron);

    const hearthBaseGeo = new THREE.BoxGeometry(3.6, 1.1, 2.4);
    hearthBaseGeo.translate(0, 0.65, 0);
    disposables.push(hearthBaseGeo);
    const hearthBase = new THREE.Mesh(hearthBaseGeo, stoneMat);
    hearthBase.castShadow = true;
    hearthBase.receiveShadow = true;
    furnaceGroup.add(hearthBase);

    const upperBodyGeo = new THREE.BoxGeometry(2.9, 1.4, 1.9);
    upperBodyGeo.translate(0, 1.9, -0.1);
    disposables.push(upperBodyGeo);
    const upperBody = new THREE.Mesh(upperBodyGeo, weatheredStoneMat);
    upperBody.castShadow = true;
    furnaceGroup.add(upperBody);

    const bandGeo = new THREE.BoxGeometry(3.08, 0.16, 2.04);
    disposables.push(bandGeo);
    const band1 = new THREE.Mesh(bandGeo, rustedIronMat);
    band1.position.set(0, 1.4, -0.1);
    furnaceGroup.add(band1);
    const band2 = new THREE.Mesh(bandGeo, rustedIronMat);
    band2.position.set(0, 2.48, -0.1);
    furnaceGroup.add(band2);

    const mouthFrameGeo = new THREE.BoxGeometry(1.45, 1.04, 0.3);
    disposables.push(mouthFrameGeo);
    const mouthFrame = new THREE.Mesh(mouthFrameGeo, ironMat);
    mouthFrame.position.set(0, 0.78, 1.18);
    furnaceGroup.add(mouthFrame);

    const fireGeo = new THREE.BoxGeometry(1.0, 0.74, 0.34);
    disposables.push(fireGeo);
    const fireMesh = new THREE.Mesh(fireGeo, fireMat);
    fireMesh.position.set(0, 0.72, 1.22);
    furnaceGroup.add(fireMesh);

    // Tapered masonry chimney stack + iron smoke hood rising above workshop canopy
    const chimney = new THREE.Mesh(assets.getGeometry('forge_chimney_stack')!, stoneMat);
    chimney.position.set(0, 2.6, -0.25);
    chimney.castShadow = true;
    furnaceGroup.add(chimney);

    const chimneyCapGeo = new THREE.BoxGeometry(1.55, 0.28, 1.55);
    chimneyCapGeo.translate(0, 5.38, -0.25);
    disposables.push(chimneyCapGeo);
    const chimneyCap = new THREE.Mesh(chimneyCapGeo, ironMat);
    furnaceGroup.add(chimneyCap);

    // Timber-and-slate Blacksmith Workshop Canopy spanning rear furnace bay (leaves mouth & anvil clearly visible)
    const canopyPostGeo = assets.getGeometry('bldg_timber_post')!;
    for (const [px, pz] of [[-2.05, -1.35], [2.05, -1.35], [-2.05, 1.05], [2.05, 1.05]]) {
      const p = new THREE.Mesh(canopyPostGeo, agedTimberMat);
      p.position.set(px, 0.16, pz);
      p.scale.set(1, 1.18, 1);
      p.castShadow = true;
      furnaceGroup.add(p);
    }
    const workshopRoof = new THREE.Mesh(assets.getGeometry('forge_workshop_canopy')!, roofSlateMat);
    workshopRoof.position.set(0, 2.75, -0.15);
    workshopRoof.castShadow = true;
    workshopRoof.receiveShadow = true;
    furnaceGroup.add(workshopRoof);

    // Front workshop tie beam + glowing blacksmith emblem crest
    const frontBeamGeo = new THREE.BoxGeometry(4.3, 0.2, 0.22);
    disposables.push(frontBeamGeo);
    const frontBeam = new THREE.Mesh(frontBeamGeo, woodMat);
    frontBeam.position.set(0, 2.72, 1.05);
    furnaceGroup.add(frontBeam);

    const emblem = new THREE.Mesh(assets.getGeometry('forge_emblem_plane')!, emblemMat);
    emblem.position.set(0, 2.52, 1.24);
    furnaceGroup.add(emblem);

    // Sculpted leather forge bellows beside the hearth
    const bellows = new THREE.Mesh(assets.getGeometry('forge_bellows')!, bellowsMat);
    bellows.position.set(-2.15, 0.0, 0.4);
    bellows.rotation.y = 0.25;
    bellows.castShadow = true;
    furnaceGroup.add(bellows);

    group.add(furnaceGroup);
    colliders.push({
      id: 'forge_furnace',
      objectId: 'soul_forge_workshop',
      shape: 'aabb',
      regionId: 'soul_forge_hearth',
      minX: -2.25,
      maxX: 2.25,
      minZ: -3.9,
      maxZ: -1.15,
      tag: 'building',
    });
    BuildingAssetRegistry.registerFootprint({
      id: 'soul_forge_workshop',
      name: 'Main Blacksmith Workshop & Soul Furnace',
      regionId: 'soul_forge_hearth',
      category: 'workshop',
      position: { x: 0, y: 0.42, z: -2.5 },
      dimensions: { width: 4.8, depth: 3.2, height: 5.5 },
      rotationY: 0,
      colliderTag: 'building',
      materials: ['stone_brick', 'weathered_stone_wall', 'mossy_roof_slate', 'iron_forged', 'forge_fire'],
      landmarkPurpose: 'Central blacksmith workshop hearth and primary soul-forging furnace.',
      futureInteractionHook: 'forge_crafting_station',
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
      objectId: 'main_anvil',
      shape: 'obb',
      regionId: 'soul_forge_hearth',
      x: 2.0,
      z: 0.9,
      halfWidth: 0.72,
      halfDepth: 0.45,
      rotationY: -0.35,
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
        objectId: id,
        shape: 'obb',
        regionId: 'soul_forge_hearth',
        x: rx,
        z: rz,
        halfWidth: 0.88,
        halfDepth: 0.32,
        rotationY: ry,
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
      objectId: 'forge_supplies_west',
      shape: 'aabb',
      regionId: 'soul_forge_hearth',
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
      objectId: 'forge_workbench',
      shape: 'obb',
      regionId: 'soul_forge_hearth',
      x: -3.6,
      z: 3.4,
      halfWidth: 1.0,
      halfDepth: 0.48,
      rotationY: 0.25,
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

    // Wood Storage Shed housing stacked firewood logs at NE courtyard (4.2, -3.6)
    const woodShed = new THREE.Group();
    woodShed.position.set(4.2, 0.42, -3.6);
    woodShed.rotation.y = -0.32;
    const shedPostGeo = new THREE.BoxGeometry(0.18, 1.55, 0.18);
    shedPostGeo.translate(0, 0.775, 0);
    disposables.push(shedPostGeo);
    for (const [sx, sz] of [[-1.05, -0.68], [1.05, -0.68], [-1.05, 0.68], [1.05, 0.68]]) {
      const sp = new THREE.Mesh(shedPostGeo, agedTimberMat);
      sp.position.set(sx, 0, sz);
      sp.castShadow = true;
      woodShed.add(sp);
    }
    const shedBackWallGeo = new THREE.BoxGeometry(2.25, 1.35, 0.16);
    shedBackWallGeo.translate(0, 0.675, -0.72);
    disposables.push(shedBackWallGeo);
    woodShed.add(new THREE.Mesh(shedBackWallGeo, woodMat));
    const shedRoof = new THREE.Mesh(assets.getGeometry('forge_shed_roof')!, shingleMat);
    shedRoof.position.set(0, 1.55, 0);
    shedRoof.rotation.y = Math.PI / 2;
    shedRoof.castShadow = true;
    woodShed.add(shedRoof);

    const shortLogGeo = assets.getGeometry('fallen_log')!;
    for (const [lx, ly, lz] of [
      [-0.35, 0, -0.15],
      [0.35, 0, -0.15],
      [-0.35, 0, 0.18],
      [0.35, 0, 0.18],
      [0, 0.22, 0],
    ]) {
      const log = new THREE.Mesh(shortLogGeo, barkMat);
      log.position.set(lx, ly, lz);
      log.scale.set(0.45, 0.52, 0.52);
      woodShed.add(log);
    }
    group.add(woodShed);
    colliders.push({
      id: 'forge_wood_shed',
      objectId: 'forge_wood_shed',
      shape: 'obb',
      regionId: 'soul_forge_hearth',
      x: 4.2,
      z: -3.6,
      halfWidth: 1.25,
      halfDepth: 0.85,
      rotationY: -0.32,
      minX: 2.85,
      maxX: 5.55,
      minZ: -4.55,
      maxZ: -2.65,
      tag: 'building',
    });
    BuildingAssetRegistry.registerFootprint({
      id: 'forge_wood_shed',
      name: 'Wood Storage Shed',
      regionId: 'soul_forge_hearth',
      category: 'facility',
      position: { x: 4.2, y: 0.42, z: -3.6 },
      dimensions: { width: 2.7, depth: 1.85, height: 2.1 },
      rotationY: -0.32,
      colliderTag: 'building',
      materials: ['aged_timber_wall', 'wood_plank', 'wood_shingle_roof', 'dead_bark'],
      landmarkPurpose: 'Seasoned fuelwood shed supplying the central Soul Furnace.',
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

    // Repair Station (SE workshop bay: repair bench, vise, spare spoked wheel, iron plating)
    const repairStation = new THREE.Group();
    repairStation.position.set(4.35, 0.42, 3.0);
    repairStation.rotation.y = -0.35;
    const rBenchTop = new THREE.Mesh(benchTopGeo, agedTimberMat);
    rBenchTop.position.y = 0.78;
    rBenchTop.castShadow = true;
    repairStation.add(rBenchTop);
    for (const [lx, lz] of [[-0.8, -0.34], [0.8, -0.34], [-0.8, 0.34], [0.8, 0.34]]) {
      const leg = new THREE.Mesh(benchLegGeo, woodMat);
      leg.position.set(lx, 0, lz);
      repairStation.add(leg);
    }
    const unitBoxCenterGeo = assets.getGeometry('unit_box_center')!;
    const spareWheel = new THREE.Mesh(assets.getGeometry('cart_wheel_spoked')!, propsAtlasMat);
    spareWheel.position.set(1.05, 0.56, 0.25);
    spareWheel.rotation.y = 0.35;
    const vise = new THREE.Mesh(unitBoxCenterGeo, rustedIronMat);
    vise.scale.set(0.32, 0.22, 0.24);
    vise.position.set(-0.55, 0.96, 0.2);
    const repairPlate = new THREE.Mesh(ingotGeo, steelMat);
    repairPlate.position.set(0.25, 0.86, 0);
    repairPlate.scale.set(1.3, 0.65, 1.4);
    repairStation.add(spareWheel, vise, repairPlate);
    group.add(repairStation);
    colliders.push({
      id: 'forge_repair_station',
      objectId: 'forge_repair_station',
      shape: 'obb',
      regionId: 'soul_forge_hearth',
      x: 4.35,
      z: 3.0,
      halfWidth: 1.1,
      halfDepth: 0.56,
      rotationY: -0.35,
      minX: 3.2,
      maxX: 5.5,
      minZ: 2.35,
      maxZ: 3.65,
      tag: 'building',
    });
    BuildingAssetRegistry.registerFootprint({
      id: 'forge_repair_station',
      name: 'Equipment Repair Station',
      regionId: 'soul_forge_hearth',
      category: 'facility',
      position: { x: 4.35, y: 0.42, z: 3.0 },
      dimensions: { width: 2.2, depth: 1.2, height: 1.25 },
      rotationY: -0.35,
      colliderTag: 'building',
      materials: ['aged_timber_wall', 'wood_plank', 'rusted_iron_trim', 'steel_anvil'],
      landmarkPurpose: 'Field repair bench for mending armor, wagons, and ironwork.',
      futureInteractionHook: 'repair_station',
    });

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
      decal.renderOrder = RENDER_ORDER.GROUND_DECALS;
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
        objectId: `forge_brazier_${bx}`,
        shape: 'circle',
        regionId: 'soul_forge_hearth',
        x: bx,
        z: bz,
        radius: 0.45,
        minX: bx - 0.45,
        maxX: bx + 0.45,
        minZ: bz - 0.45,
        maxZ: bz + 0.45,
        tag: 'building',
      });
    }

    // 6. Safe-Zone Perimeter Ring, Iron-Reinforced Defensive Gates & Corner Watch Posts
    const pillarGeo = new THREE.BoxGeometry(0.92, 2.95, 0.92);
    pillarGeo.translate(0, 1.475, 0);
    disposables.push(pillarGeo);

    const fenceSegGeo = new THREE.BoxGeometry(2.6, 1.15, 0.36);
    fenceSegGeo.translate(0, 0.575, 0);
    disposables.push(fenceSegGeo);

    const fenceIronBarGeo = new THREE.BoxGeometry(2.65, 0.14, 0.42);
    disposables.push(fenceIronBarGeo);

    const lanternCapGeo = new THREE.BoxGeometry(0.42, 0.22, 0.42);
    disposables.push(lanternCapGeo);
    const lanternGlassGeo = assets.getGeometry('lantern_glass')!;

    const watchPostCoords: Array<[number, number]> = [
      [-10.2, -10.2],
      [10.2, -10.2],
    ];

    const ringRadius = 14.4;
    const segments = 24;
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const px = Math.sin(angle) * ringRadius;
      const pz = Math.cos(angle) * ringRadius;

      const nearSouth = Math.abs(px) < 2.9 && pz > 10;
      const nearWest = Math.abs(pz) < 2.9 && px < -10;
      const nearEast = Math.abs(pz) < 2.9 && px > 10;
      const nearWatch = watchPostCoords.some(([wx, wz]) => Math.hypot(px - wx, pz - wz) < 1.85);
      if (nearSouth || nearWest || nearEast || nearWatch) {
        continue;
      }

      const fence = new THREE.Mesh(fenceSegGeo, weatheredStoneMat);
      fence.position.set(px, 0, pz);
      fence.rotation.y = angle;
      fence.castShadow = true;
      fence.receiveShadow = true;
      group.add(fence);

      // Iron defensive top reinforcement strap on perimeter walls
      const strap = new THREE.Mesh(fenceIronBarGeo, rustedIronMat);
      strap.position.set(px, 1.18, pz);
      strap.rotation.y = angle;
      group.add(strap);

      colliders.push({
        id: `hub_fence_${i}`,
        objectId: `hub_fence_${i}`,
        shape: 'obb',
        regionId: 'soul_forge_hearth',
        x: px,
        z: pz,
        halfWidth: 1.32,
        halfDepth: 0.24,
        rotationY: angle,
        minX: px - 1.32,
        maxX: px + 1.32,
        minZ: pz - 1.32,
        maxZ: pz + 1.32,
        tag: 'fence',
      });
    }

    // Two Elevated Watch Posts guarding the northern workshop perimeter
    const watchBaseGeo = new THREE.BoxGeometry(2.15, 1.55, 2.15);
    watchBaseGeo.translate(0, 0.775, 0);
    disposables.push(watchBaseGeo);
    const watchDeckGeo = new THREE.BoxGeometry(2.35, 0.18, 2.35);
    disposables.push(watchDeckGeo);
    const watchPostGeo = new THREE.BoxGeometry(0.18, 1.45, 0.18);
    watchPostGeo.translate(0, 0.725, 0);
    disposables.push(watchPostGeo);
    const watchRoofGeo = assets.getGeometry('forge_watch_roof')!;

    watchPostCoords.forEach(([wx, wz], idx) => {
      const wp = new THREE.Group();
      wp.position.set(wx, 0, wz);
      wp.rotation.y = wx < 0 ? Math.PI / 4 : -Math.PI / 4;
      const wBase = new THREE.Mesh(watchBaseGeo, weatheredStoneMat);
      wBase.castShadow = true;
      wBase.receiveShadow = true;
      const wDeck = new THREE.Mesh(watchDeckGeo, woodMat);
      wDeck.position.y = 1.62;
      wp.add(wBase, wDeck);

      for (const [cx, cz] of [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]]) {
        const post = new THREE.Mesh(watchPostGeo, agedTimberMat);
        post.position.set(cx, 1.7, cz);
        wp.add(post);
      }
      const wRoof = new THREE.Mesh(watchRoofGeo, roofSlateMat);
      wRoof.position.y = 3.15;
      wRoof.castShadow = true;
      const wLantern = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
      wLantern.position.set(0, 2.4, 0.95);
      wp.add(wRoof, wLantern);
      group.add(wp);

      const wpRotY = wx < 0 ? Math.PI / 4 : -Math.PI / 4;
      colliders.push({
        id: `hub_watch_post_${idx}`,
        objectId: `forge_watch_post_${idx}`,
        shape: 'obb',
        regionId: 'soul_forge_hearth',
        x: wx,
        z: wz,
        halfWidth: 1.15,
        halfDepth: 1.15,
        rotationY: wpRotY,
        minX: wx - 1.2,
        maxX: wx + 1.2,
        minZ: wz - 1.2,
        maxZ: wz + 1.2,
        tag: 'building',
      });
      BuildingAssetRegistry.registerFootprint({
        id: `forge_watch_post_${idx}`,
        name: idx === 0 ? 'Northwest Watch Post' : 'Northeast Watch Post',
        regionId: 'soul_forge_hearth',
        category: 'defense',
        position: { x: wx, y: 0, z: wz },
        dimensions: { width: 2.35, depth: 2.35, height: 4.2 },
        rotationY: wx < 0 ? Math.PI / 4 : -Math.PI / 4,
        colliderTag: 'building',
        materials: ['weathered_stone_wall', 'aged_timber_wall', 'mossy_roof_slate'],
        landmarkPurpose: 'Perimeter defensive watch post overlooking the outer graveyard frontier.',
      });
    });

    // Iron-Reinforced Defensive Gate Arches at South, West, and East hub entrances
    const gateArchGeo = assets.getGeometry('forge_gate_arch')!;
    for (const [gx, gz, ry, gName] of [
      [0, 14.2, 0, 'South Defensive Gate'],
      [-14.2, 0, Math.PI / 2, 'West Defensive Gate'],
      [14.2, 0, Math.PI / 2, 'East Defensive Gate'],
    ] as Array<[number, number, number, string]>) {
      const arch = new THREE.Mesh(gateArchGeo, rustedIronMat);
      arch.position.set(gx, 0, gz);
      arch.rotation.y = ry;
      arch.castShadow = true;
      group.add(arch);
      BuildingAssetRegistry.registerFootprint({
        id: `forge_gate_${gName.toLowerCase().replace(/\s+/g, '_')}`,
        name: gName,
        regionId: 'soul_forge_hearth',
        category: 'defense',
        position: { x: gx, y: 0, z: gz },
        dimensions: { width: 6.2, depth: 1.0, height: 3.9 },
        rotationY: ry,
        colliderTag: 'fence',
        materials: ['stone_brick', 'rusted_iron_trim'],
        landmarkPurpose: 'Iron-reinforced perimeter gatehouse arch defending the safe-zone hearth.',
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
      glass.position.set(gx, 2.05, gz);
      group.add(glass);

      const cap = new THREE.Mesh(lanternCapGeo, ironMat);
      cap.position.set(gx, 2.52, gz);
      group.add(cap);

      colliders.push({
        id: `hub_gate_pillar_${idx}`,
        objectId: `hub_gate_pillar_${idx}`,
        shape: 'circle',
        regionId: 'soul_forge_hearth',
        x: gx,
        z: gz,
        radius: 0.52,
        minX: gx - 0.52,
        maxX: gx + 0.52,
        minZ: gz - 0.52,
        maxZ: gz + 0.52,
        tag: 'fence',
      });
    });

    // Workshop gothic micro-details: iron-bound supply chest, clay urns & candle clusters
    const chestMesh = new THREE.Mesh(
      assets.getGeometry('chest_body')!,
      assets.getMaterial('chest_wood')!
    );
    chestMesh.position.set(2.55, 0.42, 3.6);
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

    group.traverse((child) => {
      if (child instanceof THREE.Mesh && child.renderOrder === 0) {
        child.renderOrder = RENDER_ORDER.BUILDINGS;
      }
    });
    applyRenderOrder(fireMesh, RENDER_ORDER.BUILDINGS);
    batchStaticMeshes(group, disposables, new Set([fireMesh]));

    scene.add(group);
    return { group, fireMesh, furnaceLight, rimLight, colliders };
  }
}
