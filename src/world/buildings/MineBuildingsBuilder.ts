import * as THREE from 'three';
import { BuildingAssetRegistry } from '../../assets/buildings/BuildingAssetRegistry';
import { BuildingBuildContext } from './BuildingBuilderContext';
import { RENDER_ORDER } from '../../rendering/RenderOrder';

export function buildForgottenMineBuildings(ctx: BuildingBuildContext): void {
  const { group, assets, disposables, colliders } = ctx;

  const weatheredStoneMat = assets.getMaterial('weathered_stone_wall')!;
  const plasterMat = assets.getMaterial('timber_frame_plaster')!;
  const shingleMat = assets.getMaterial('wood_shingle_roof')!;
  const corrugatedMat = assets.getMaterial('corrugated_iron_roof')!;
  const cliffMat = assets.getMaterial('cliff_rock')!;
  const woodMat = assets.getMaterial('wood_plank')!;
  const agedTimberMat = assets.getMaterial('aged_timber_wall')!;
  const ironMat = assets.getMaterial('iron_forged')!;
  const rustedIronMat = assets.getMaterial('rusted_iron_trim')!;
  const crystalMat = assets.getMaterial('crystal_blue')!;
  const mineralOreMat = assets.getMaterial('mineral_ore_rock')!;
  const chestMat = assets.getMaterial('chest_wood')!;
  const crateMat = assets.getMaterial('crate_wood')!;
  const barrelMat = assets.getMaterial('barrel_wood')!;
  const urnMat = assets.getMaterial('urn_clay')!;
  const propsAtlasMat = assets.getMaterial('props_atlas')!;
  const decalsMat = assets.getMaterial('ground_decals_atlas')!;
  const lanternWarmMat = assets.getMaterial('lantern_warm')!;

  const rockGeo = assets.getGeometry('rock_chunk')!;
  const crystalClusterGeo = assets.getGeometry('crystal_cluster')!;
  const urnGeo = assets.getGeometry('urn_pot')!;
  const chestGeo = assets.getGeometry('chest_body')!;
  const minecartWheelGeo = assets.getGeometry('minecart_wheel')!;
  const cartWheelSpokedGeo = assets.getGeometry('cart_wheel_spoked')!;
  const pickHeadGeo = assets.getGeometry('pickaxe_head')!;
  const shovelBladeGeo = assets.getGeometry('shovel_blade')!;
  const decalGravelGeo = assets.getGeometry('decal_gravel')!;
  const lanternGlassGeo = assets.getGeometry('lantern_glass')!;
  const timberPostGeo = assets.getGeometry('bldg_timber_post')!;

  // ------------------------------------------------------------------
  // 1. MAIN MINE ENTRANCE & EXCAVATION YARD (-46, 38)
  // ------------------------------------------------------------------
  const mine = new THREE.Group();
  mine.position.set(-46, 0, 38);

  const mineCliffGeo = new THREE.DodecahedronGeometry(3.4, 0);
  mineCliffGeo.scale(1.75, 1.05, 0.82);
  mineCliffGeo.translate(0, 2.2, 3.6);
  disposables.push(mineCliffGeo);
  const mineCliff = new THREE.Mesh(mineCliffGeo, cliffMat);
  mineCliff.castShadow = true;
  mine.add(mineCliff);

  const sideCliffGeo = new THREE.DodecahedronGeometry(2.6, 0);
  sideCliffGeo.scale(1.05, 0.95, 1.15);
  disposables.push(sideCliffGeo);
  const cLeft = new THREE.Mesh(sideCliffGeo, cliffMat);
  cLeft.position.set(-5.0, 1.4, 1.6);
  const cRight = new THREE.Mesh(sideCliffGeo, cliffMat);
  cRight.position.set(5.0, 1.3, 1.8);
  mine.add(cLeft, cRight);

  for (const [vx, vy, vz, rz] of [[-4.8, 1.75, 0.3, 0.45], [-5.4, 1.3, 0.8, 0.25], [4.9, 1.65, 0.5, -0.4], [5.5, 1.2, 1.1, -0.6]]) {
    const vein = new THREE.Mesh(crystalClusterGeo, crystalMat);
    vein.position.set(vx, vy, vz);
    vein.rotation.z = rz;
    vein.scale.set(0.72, 0.88, 0.72);
    mine.add(vein);
  }

  // Timber-shored mine entrance archway + knee braces
  const mineFramePostGeo = new THREE.BoxGeometry(0.52, 2.9, 0.6);
  mineFramePostGeo.translate(0, 1.45, 0);
  disposables.push(mineFramePostGeo);
  const postL = new THREE.Mesh(mineFramePostGeo, agedTimberMat);
  postL.position.set(-1.75, 0, -1.2);
  const postR = new THREE.Mesh(mineFramePostGeo, agedTimberMat);
  postR.position.set(1.75, 0, -1.2);
  mine.add(postL, postR);

  const beamGeo = new THREE.BoxGeometry(4.4, 0.52, 0.78);
  disposables.push(beamGeo);
  const topBeam = new THREE.Mesh(beamGeo, agedTimberMat);
  topBeam.position.set(0, 2.85, -1.2);
  mine.add(topBeam);

  const braceGeo = new THREE.BoxGeometry(0.22, 0.85, 0.24);
  disposables.push(braceGeo);
  const braceL = new THREE.Mesh(braceGeo, woodMat);
  braceL.position.set(-1.35, 2.38, -1.2);
  braceL.rotation.z = -0.78;
  const braceR = new THREE.Mesh(braceGeo, woodMat);
  braceR.position.set(1.35, 2.38, -1.2);
  braceR.rotation.z = 0.78;
  mine.add(braceL, braceR);

  const tunnelGeo = new THREE.BoxGeometry(3.1, 2.6, 2.2);
  tunnelGeo.translate(0, 1.3, 0.1);
  disposables.push(tunnelGeo);
  mine.add(new THREE.Mesh(tunnelGeo, assets.getMaterial('tunnel_void_dark')!));

  // Locked timber & iron barricade
  const barricadeGeo = new THREE.BoxGeometry(3.3, 0.28, 0.24);
  disposables.push(barricadeGeo);
  const bar1 = new THREE.Mesh(barricadeGeo, woodMat);
  bar1.position.set(0, 1.05, -1.32);
  bar1.rotation.z = 0.14;
  const bar2 = new THREE.Mesh(barricadeGeo, ironMat);
  bar2.position.set(0, 1.85, -1.32);
  bar2.rotation.z = -0.11;
  mine.add(bar1, bar2);

  BuildingAssetRegistry.registerFootprint({
    id: 'forgotten_mine_entrance',
    name: 'Main Mine Entrance & Underground Tunnel',
    regionId: 'forgotten_mine',
    category: 'mine',
    position: { x: -46, y: 0, z: 38 },
    dimensions: { width: 6.4, depth: 5.0, height: 3.4 },
    rotationY: 0,
    colliderTag: 'locked_gate',
    materials: ['aged_timber_wall', 'cliff_rock', 'iron_forged', 'crystal_blue'],
    landmarkPurpose: 'Timber-shored underground drift entrance sealed behind chains.',
    futureInteractionHook: 'unlock_mine_tunnel',
  });

  // Primary & spur railway tracks + minecart
  const railGeo = new THREE.BoxGeometry(0.12, 0.1, 11.2);
  disposables.push(railGeo);
  const tieGeo = new THREE.BoxGeometry(1.5, 0.08, 0.26);
  disposables.push(tieGeo);

  const trackGroup = new THREE.Group();
  trackGroup.position.set(1.4, 0.08, -5.8);
  trackGroup.rotation.y = -0.45;
  const railL = new THREE.Mesh(railGeo, ironMat);
  railL.position.x = -0.48;
  const railR = new THREE.Mesh(railGeo, ironMat);
  railR.position.x = 0.48;
  trackGroup.add(railL, railR);
  for (let t = -5; t <= 5; t += 1.0) {
    const tie = new THREE.Mesh(tieGeo, woodMat);
    tie.position.z = t;
    trackGroup.add(tie);
  }
  mine.add(trackGroup);

  const spurGroup = new THREE.Group();
  spurGroup.position.set(3.2, 0.08, -3.4);
  spurGroup.rotation.y = 0.35;
  const spurRailGeo = new THREE.BoxGeometry(0.1, 0.09, 4.6);
  disposables.push(spurRailGeo);
  const sL = new THREE.Mesh(spurRailGeo, ironMat);
  sL.position.x = -0.42;
  const sR = new THREE.Mesh(spurRailGeo, ironMat);
  sR.position.x = 0.42;
  spurGroup.add(sL, sR);
  for (let t = -2; t <= 2; t += 1.0) {
    const tie = new THREE.Mesh(tieGeo, woodMat);
    tie.position.z = t;
    spurGroup.add(tie);
  }
  mine.add(spurGroup);

  const cartGroup = new THREE.Group();
  cartGroup.position.set(2.9, 0.16, -8.2);
  cartGroup.rotation.y = -0.45;
  const cartBodyGeo = new THREE.BoxGeometry(1.2, 0.82, 1.65);
  cartBodyGeo.translate(0, 0.56, 0);
  disposables.push(cartBodyGeo);
  cartGroup.add(new THREE.Mesh(cartBodyGeo, ironMat));
  for (const [wx, wz] of [[-0.64, -0.54], [0.64, -0.54], [-0.64, 0.54], [0.64, 0.54]]) {
    const w = new THREE.Mesh(minecartWheelGeo, ironMat);
    w.position.set(wx, 0.24, wz);
    if (wx < 0) w.rotation.y = Math.PI;
    cartGroup.add(w);
  }
  const oreChunk = new THREE.Mesh(crystalClusterGeo, crystalMat);
  oreChunk.position.set(0, 0.72, 0);
  oreChunk.scale.set(0.75, 0.6, 0.75);
  cartGroup.add(oreChunk);
  mine.add(cartGroup);
  colliders.push({
    id: 'mine_ore_cart',
    objectId: 'mine_ore_cart',
    shape: 'obb',
    regionId: 'forgotten_mine',
    x: -43.1,
    z: 29.8,
    halfWidth: 0.72,
    halfDepth: 0.92,
    rotationY: -0.45,
    minX: -44.1,
    maxX: -42.1,
    minZ: 28.8,
    maxZ: 30.8,
    tag: 'prop',
  });

  // ------------------------------------------------------------------
  // 2. WOODEN HOIST TOWER (-53.4, 38.2 world / -7.4, 0.2 relative)
  // ------------------------------------------------------------------
  const hoist = new THREE.Group();
  hoist.position.set(-7.4, 0, 0.2);
  hoist.rotation.y = 0.22;

  const hoistDeckGeo = new THREE.BoxGeometry(2.8, 0.22, 2.2);
  hoistDeckGeo.translate(0, 0.11, 0);
  disposables.push(hoistDeckGeo);
  hoist.add(new THREE.Mesh(hoistDeckGeo, woodMat));

  const hoistFrame = new THREE.Mesh(assets.getGeometry('mine_hoist_frame')!, agedTimberMat);
  hoistFrame.castShadow = true;
  hoist.add(hoistFrame);

  const hoistWheel = new THREE.Mesh(assets.getGeometry('mine_hoist_wheel')!, ironMat);
  hoistWheel.position.set(0, 3.62, 0.32);
  hoistWheel.rotation.y = Math.PI / 2;
  hoist.add(hoistWheel);

  const ropeGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.35, 6);
  disposables.push(ropeGeo);
  const rope = new THREE.Mesh(ropeGeo, rustedIronMat);
  rope.position.set(0, 2.45, 0.55);
  hoist.add(rope);

  const bucket = new THREE.Mesh(assets.getGeometry('mine_ore_bucket')!, rustedIronMat);
  bucket.position.set(0, 0.92, 0.55);
  const bucketOre = new THREE.Mesh(crystalClusterGeo, crystalMat);
  bucketOre.position.set(0, 1.38, 0.55);
  bucketOre.scale.set(0.32, 0.3, 0.32);
  hoist.add(bucket, bucketOre);
  mine.add(hoist);
  colliders.push({
    id: 'mine_wooden_hoist',
    objectId: 'forgotten_mine_hoist',
    shape: 'obb',
    regionId: 'forgotten_mine',
    x: -53.4,
    z: 38.2,
    halfWidth: 1.4,
    halfDepth: 1.1,
    rotationY: 0.22,
    minX: -54.8,
    maxX: -52.0,
    minZ: 37.0,
    maxZ: 39.4,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'forgotten_mine_hoist',
    name: 'Wooden Ore Hoist Tower',
    regionId: 'forgotten_mine',
    category: 'mine',
    position: { x: -53.4, y: 0, z: 38.2 },
    dimensions: { width: 2.8, depth: 2.2, height: 4.5 },
    rotationY: 0.22,
    colliderTag: 'building',
    materials: ['aged_timber_wall', 'wood_plank', 'iron_forged', 'rusted_iron_trim'],
    landmarkPurpose: 'A-frame timber gallows hoist lifting ore buckets from deep shafts.',
  });

  // ------------------------------------------------------------------
  // 3. ORE PROCESSING SHED (-46.8, 28.0 world / -0.8, -10.0 relative)
  // ------------------------------------------------------------------
  const oreShed = new THREE.Group();
  oreShed.position.set(-0.8, 0, -10.0);
  oreShed.rotation.y = 0.08;

  const osBaseGeo = new THREE.BoxGeometry(3.8, 0.24, 3.2);
  osBaseGeo.translate(0, 0.12, 0);
  disposables.push(osBaseGeo);
  oreShed.add(new THREE.Mesh(osBaseGeo, weatheredStoneMat));

  for (const [px, pz] of [[-1.55, -1.25], [1.55, -1.25], [-1.55, 1.25], [1.55, 1.25]]) {
    const p = new THREE.Mesh(timberPostGeo, agedTimberMat);
    p.position.set(px, 0.24, pz);
    p.castShadow = true;
    oreShed.add(p);
  }
  const osRoof = new THREE.Mesh(assets.getGeometry('mine_shed_roof')!, corrugatedMat);
  osRoof.position.set(0, 2.38, 0);
  osRoof.castShadow = true;
  oreShed.add(osRoof);

  const chute = new THREE.Mesh(assets.getGeometry('mine_ore_chute')!, agedTimberMat);
  chute.position.set(-0.35, 0.24, 0.55);
  oreShed.add(chute);

  const osOre = new THREE.Mesh(rockGeo, mineralOreMat);
  osOre.position.set(0.65, 0.24, 0.45);
  osOre.scale.set(0.78, 0.55, 0.72);
  const osLantern = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
  osLantern.position.set(1.58, 2.1, 1.3);
  oreShed.add(osOre, osLantern);

  mine.add(oreShed);
  colliders.push({
    id: 'mine_ore_processing_shed',
    objectId: 'forgotten_mine_ore_shed',
    shape: 'obb',
    regionId: 'forgotten_mine',
    x: -46.8,
    z: 28.0,
    halfWidth: 1.9,
    halfDepth: 1.6,
    rotationY: 0.08,
    minX: -48.9,
    maxX: -44.7,
    minZ: 26.3,
    maxZ: 29.7,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'forgotten_mine_ore_shed',
    name: 'Ore Processing Shed',
    regionId: 'forgotten_mine',
    category: 'mine',
    position: { x: -46.8, y: 0, z: 28.0 },
    dimensions: { width: 4.2, depth: 3.4, height: 3.2 },
    rotationY: 0.08,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'aged_timber_wall', 'corrugated_iron_roof', 'mineral_ore_rock'],
    landmarkPurpose: 'Corrugated-iron ore sorting pavilion with timber sorting chute.',
    futureInteractionHook: 'refine_mineral_ore',
  });

  // ------------------------------------------------------------------
  // 4. ABANDONED MINING WAREHOUSE (-35.5, 27.5 world / 10.5, -10.5 relative)
  // ------------------------------------------------------------------
  const warehouse = new THREE.Group();
  warehouse.position.set(10.5, 0, -10.5);
  warehouse.rotation.y = -0.18;

  const whBaseGeo = new THREE.BoxGeometry(4.8, 0.34, 4.0);
  whBaseGeo.translate(0, 0.17, 0);
  disposables.push(whBaseGeo);
  warehouse.add(new THREE.Mesh(whBaseGeo, weatheredStoneMat));

  const whBodyGeo = new THREE.BoxGeometry(4.3, 2.45, 3.5);
  whBodyGeo.translate(0, 1.56, 0);
  disposables.push(whBodyGeo);
  const whBody = new THREE.Mesh(whBodyGeo, plasterMat);
  whBody.castShadow = true;
  whBody.receiveShadow = true;
  warehouse.add(whBody);

  const whRoof = new THREE.Mesh(assets.getGeometry('mine_warehouse_roof')!, shingleMat);
  whRoof.position.set(0, 2.78, 0);
  whRoof.castShadow = true;
  warehouse.add(whRoof);

  const whDoorGeo = new THREE.BoxGeometry(1.45, 1.95, 0.2);
  whDoorGeo.translate(0, 1.32, 1.78);
  disposables.push(whDoorGeo);
  warehouse.add(new THREE.Mesh(whDoorGeo, agedTimberMat));

  const whLantern = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
  whLantern.position.set(1.05, 1.95, 1.88);
  warehouse.add(whLantern);

  const equipCrateGeo = new THREE.BoxGeometry(0.95, 0.85, 0.95);
  equipCrateGeo.translate(0, 0.425, 0);
  disposables.push(equipCrateGeo);
  const mineBarrelGeo = new THREE.CylinderGeometry(0.38, 0.42, 0.86, 10);
  mineBarrelGeo.translate(0, 0.43, 0);
  disposables.push(mineBarrelGeo);
  const whCrate = new THREE.Mesh(equipCrateGeo, crateMat);
  whCrate.position.set(-1.55, 0.34, 1.95);
  whCrate.scale.set(0.8, 0.78, 0.8);
  const whBarrel = new THREE.Mesh(mineBarrelGeo, barrelMat);
  whBarrel.position.set(1.55, 0.34, 1.95);
  warehouse.add(whCrate, whBarrel);

  mine.add(warehouse);
  colliders.push({
    id: 'mine_warehouse',
    objectId: 'forgotten_mine_warehouse',
    shape: 'obb',
    regionId: 'forgotten_mine',
    x: -35.5,
    z: 27.5,
    halfWidth: 2.4,
    halfDepth: 2.0,
    rotationY: -0.18,
    minX: -38.0,
    maxX: -33.0,
    minZ: 25.4,
    maxZ: 29.6,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'forgotten_mine_warehouse',
    name: 'Abandoned Mining Warehouse',
    regionId: 'forgotten_mine',
    category: 'mine',
    position: { x: -35.5, y: 0, z: 27.5 },
    dimensions: { width: 4.8, depth: 4.0, height: 4.1 },
    rotationY: -0.18,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'timber_frame_plaster', 'wood_shingle_roof', 'aged_timber_wall'],
    landmarkPurpose: 'Half-timbered quarry storehouse stocked with ore crates and blasting supplies.',
  });

  // ------------------------------------------------------------------
  // 5. MINE CART LOADING STATION (-41.2, 28.0 world / 4.8, -10.0 relative)
  // ------------------------------------------------------------------
  const cartStation = new THREE.Group();
  cartStation.position.set(4.8, 0, -10.0);
  cartStation.rotation.y = -0.35;

  const dockGeo = new THREE.BoxGeometry(2.8, 0.38, 2.3);
  dockGeo.translate(0, 0.19, 0);
  disposables.push(dockGeo);
  const dock = new THREE.Mesh(dockGeo, agedTimberMat);
  dock.castShadow = true;
  cartStation.add(dock);

  const bumperGeo = new THREE.BoxGeometry(1.4, 0.55, 0.22);
  bumperGeo.translate(0, 0.275, -0.95);
  disposables.push(bumperGeo);
  cartStation.add(new THREE.Mesh(bumperGeo, ironMat));

  const csCrate = new THREE.Mesh(equipCrateGeo, crateMat);
  csCrate.position.set(-0.65, 0.38, 0.25);
  csCrate.scale.set(0.75, 0.72, 0.75);
  const csWheel = new THREE.Mesh(cartWheelSpokedGeo, propsAtlasMat);
  csWheel.position.set(0.85, 0.52, 0.4);
  const csLantern = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
  csLantern.position.set(1.1, 1.45, -0.75);
  const csPostGeo = new THREE.BoxGeometry(0.16, 1.35, 0.16);
  csPostGeo.translate(1.1, 0.78, -0.75);
  disposables.push(csPostGeo);
  cartStation.add(csCrate, csWheel, csLantern, new THREE.Mesh(csPostGeo, woodMat));

  mine.add(cartStation);
  colliders.push({
    id: 'mine_cart_station',
    objectId: 'forgotten_mine_cart_station',
    shape: 'obb',
    regionId: 'forgotten_mine',
    x: -41.2,
    z: 28.0,
    halfWidth: 1.4,
    halfDepth: 1.15,
    rotationY: -0.35,
    minX: -42.7,
    maxX: -39.7,
    minZ: 26.8,
    maxZ: 29.2,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'forgotten_mine_cart_station',
    name: 'Mine Cart Loading Station',
    regionId: 'forgotten_mine',
    category: 'mine',
    position: { x: -41.2, y: 0, z: 28.0 },
    dimensions: { width: 2.8, depth: 2.3, height: 1.75 },
    rotationY: -0.35,
    colliderTag: 'building',
    materials: ['aged_timber_wall', 'iron_forged', 'crate_wood'],
    landmarkPurpose: 'Timber loading platform and rail bumper at the north quarry spur.',
  });

  // ------------------------------------------------------------------
  // 6. ORE HOPPER + COVERED EQUIPMENT STORAGE AREA (-49.2, 31.8 world / -3.2, -6.2 relative)
  // ------------------------------------------------------------------
  const hopperGroup = new THREE.Group();
  hopperGroup.position.set(-4.6, 0, -1.6);
  const scaffoldPostGeo = new THREE.BoxGeometry(0.24, 2.4, 0.24);
  scaffoldPostGeo.translate(0, 1.2, 0);
  disposables.push(scaffoldPostGeo);
  for (const [sx, sz] of [[-0.85, -0.75], [0.85, -0.75], [-0.85, 0.75], [0.85, 0.75]]) {
    const sp = new THREE.Mesh(scaffoldPostGeo, woodMat);
    sp.position.set(sx, 0, sz);
    hopperGroup.add(sp);
  }
  const hBraceL = new THREE.Mesh(braceGeo, woodMat);
  hBraceL.position.set(-0.45, 1.2, -0.75);
  hBraceL.rotation.z = -0.78;
  const hBraceR = new THREE.Mesh(braceGeo, woodMat);
  hBraceR.position.set(0.45, 1.2, -0.75);
  hBraceR.rotation.z = 0.78;
  hopperGroup.add(hBraceL, hBraceR);

  const chuteGeo = new THREE.BoxGeometry(2.1, 1.05, 1.85);
  disposables.push(chuteGeo);
  const hopperChute = new THREE.Mesh(chuteGeo, woodMat);
  hopperChute.position.y = 1.95;
  hopperChute.castShadow = true;
  hopperGroup.add(hopperChute);
  mine.add(hopperGroup);

  for (const [ox, oz, sc] of [[-4.4, -3.2, 0.9], [4.9, -1.4, 1.05], [5.8, -2.0, 0.78]]) {
    const mound = new THREE.Mesh(rockGeo, mineralOreMat);
    mound.position.set(ox, -0.08, oz);
    mound.scale.set(sc * 1.35, sc * 0.75, sc * 1.2);
    mine.add(mound);
  }

  // Equipment Storage Bay with Lean-To Roof + Tool Rack + Crates + Chest
  const equipStorage = new THREE.Group();
  equipStorage.position.set(-3.2, 0, -6.2);
  equipStorage.rotation.y = 0.32;

  const esPostGeo = new THREE.BoxGeometry(0.16, 1.72, 0.16);
  esPostGeo.translate(0, 0.86, 0);
  disposables.push(esPostGeo);
  for (const [px, pz] of [[-1.15, -0.75], [1.15, -0.75], [-1.15, 0.75], [1.15, 0.75]]) {
    const p = new THREE.Mesh(esPostGeo, agedTimberMat);
    p.position.set(px, 0, pz);
    equipStorage.add(p);
  }
  const esRoof = new THREE.Mesh(assets.getGeometry('forge_shed_roof')!, shingleMat);
  esRoof.position.set(0, 1.72, 0);
  esRoof.rotation.y = Math.PI / 2;
  esRoof.scale.set(0.95, 0.9, 0.95);
  esRoof.castShadow = true;
  equipStorage.add(esRoof);

  const trPostGeo = new THREE.BoxGeometry(0.14, 1.35, 0.14);
  trPostGeo.translate(0, 0.675, 0);
  disposables.push(trPostGeo);
  const trL = new THREE.Mesh(trPostGeo, woodMat);
  trL.position.x = -0.55;
  const trR = new THREE.Mesh(trPostGeo, woodMat);
  trR.position.x = 0.55;
  const trBarGeo = new THREE.BoxGeometry(1.3, 0.14, 0.16);
  disposables.push(trBarGeo);
  const trBar = new THREE.Mesh(trBarGeo, woodMat);
  trBar.position.y = 1.22;
  const pickHead = new THREE.Mesh(pickHeadGeo, ironMat);
  pickHead.position.set(-0.2, 1.05, 0.12);
  const pickHandleGeo = new THREE.BoxGeometry(0.08, 0.95, 0.08);
  disposables.push(pickHandleGeo);
  const pickHandle = new THREE.Mesh(pickHandleGeo, woodMat);
  pickHandle.position.set(-0.2, 0.6, 0.12);
  const shovelBlade = new THREE.Mesh(shovelBladeGeo, ironMat);
  shovelBlade.position.set(0.24, 0.25, 0.12);
  const shovelHandle = new THREE.Mesh(pickHandleGeo, woodMat);
  shovelHandle.position.set(0.24, 0.74, 0.12);
  equipStorage.add(trL, trR, trBar, pickHead, pickHandle, shovelBlade, shovelHandle);
  mine.add(equipStorage);
  colliders.push({
    id: 'mine_equipment_storage',
    objectId: 'forgotten_mine_equipment_storage',
    shape: 'obb',
    regionId: 'forgotten_mine',
    x: -49.2,
    z: 31.8,
    halfWidth: 1.25,
    halfDepth: 0.9,
    rotationY: 0.32,
    minX: -50.5,
    maxX: -47.9,
    minZ: 30.8,
    maxZ: 32.8,
    tag: 'building',
  });

  const eq1 = new THREE.Mesh(equipCrateGeo, crateMat);
  eq1.position.set(-3.2, 0, -4.6);
  const eq2 = new THREE.Mesh(mineBarrelGeo, barrelMat);
  eq2.position.set(-4.2, 0, -5.2);
  const mineChest = new THREE.Mesh(chestGeo, chestMat);
  mineChest.position.set(-3.75, 0, -3.7);
  mineChest.rotation.y = 0.4;
  mineChest.castShadow = true;
  const mineUrn = new THREE.Mesh(urnGeo, urnMat);
  mineUrn.position.set(-2.35, 0, -4.4);
  mine.add(eq1, eq2, mineChest, mineUrn);

  BuildingAssetRegistry.registerFootprint({
    id: 'forgotten_mine_equipment_storage',
    name: 'Mining Equipment Storage Bay',
    regionId: 'forgotten_mine',
    category: 'facility',
    position: { x: -49.2, y: 0, z: 31.8 },
    dimensions: { width: 2.5, depth: 1.8, height: 2.3 },
    rotationY: 0.32,
    colliderTag: 'building',
    materials: ['aged_timber_wall', 'wood_shingle_roof', 'crate_wood', 'chest_wood'],
    landmarkPurpose: 'Covered tool awning housing pickaxes, shovels, crates, and blasting gear.',
  });

  for (const [gx, gz, rot] of [[-1.5, -3.0, 0.3], [4.2, -5.8, -0.4], [-3.8, -2.5, 0.8]]) {
    const gr = new THREE.Mesh(decalGravelGeo, decalsMat);
    gr.position.set(gx, 0.038, gz);
    gr.rotation.y = rot;
    gr.renderOrder = RENDER_ORDER.GROUND_DECALS;
    mine.add(gr);
  }

  const mineLantern = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
  mineLantern.position.set(1.75, 2.25, -1.6);
  mine.add(mineLantern);
  const mineWarmLight = new THREE.PointLight(0xff9f38, 18, 11, 1.5);
  mineWarmLight.position.set(1.75, 2.2, -2.0);
  mine.add(mineWarmLight);
  const mineCrystalLight = new THREE.PointLight(0x38bdf8, 24, 22, 1.45);
  mineCrystalLight.position.set(-2.5, 3.2, -4.2);
  mine.add(mineCrystalLight);

  group.add(mine);
  colliders.push({
    id: 'forgotten_mine_block',
    objectId: 'forgotten_mine_entrance',
    shape: 'aabb',
    regionId: 'forgotten_mine',
    minX: -54,
    maxX: -40,
    minZ: 36.2,
    maxZ: 46,
    tag: 'locked_gate',
  });
}
