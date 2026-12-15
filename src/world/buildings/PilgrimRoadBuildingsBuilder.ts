import * as THREE from 'three';
import { BuildingAssetRegistry } from '../../assets/buildings/BuildingAssetRegistry';
import { BuildingBuildContext } from './BuildingBuilderContext';

export function buildPilgrimRoadBuildings(ctx: BuildingBuildContext): void {
  const { group, assets, disposables, colliders, addCandleCluster } = ctx;

  const stoneMat = assets.getMaterial('stone_brick_tiled')!;
  const stoneSingleMat = assets.getMaterial('stone_brick')!;
  const weatheredStoneMat = assets.getMaterial('weathered_stone_wall')!;
  const mossyStoneMat = assets.getMaterial('mossy_grave_stone')!;
  const roofMat = assets.getMaterial('roof_slate')!;
  const shingleMat = assets.getMaterial('wood_shingle_roof')!;
  const woodMat = assets.getMaterial('wood_plank')!;
  const agedTimberMat = assets.getMaterial('aged_timber_wall')!;
  const tarpMat = assets.getMaterial('pilgrim_canvas_tarp')!;
  const rustedIronMat = assets.getMaterial('rusted_iron_trim')!;
  const cliffMat = assets.getMaterial('cliff_rock')!;
  const crateMat = assets.getMaterial('crate_wood')!;
  const barrelMat = assets.getMaterial('barrel_wood')!;
  const chestMat = assets.getMaterial('chest_wood')!;
  const urnMat = assets.getMaterial('urn_clay')!;
  const plaqueMat = assets.getMaterial('cemetery_plaque')!;
  const lanternWarmMat = assets.getMaterial('lantern_warm')!;
  const propsAtlasMat = assets.getMaterial('props_atlas')!;

  const ruinedPillarGeo = assets.getGeometry('pillar_ruined')!;
  const benchGeo = assets.getGeometry('bench_stone')!;
  const chestGeo = assets.getGeometry('chest_body')!;
  const urnGeo = assets.getGeometry('urn_pot')!;
  const milestoneGeo = assets.getGeometry('milestone_carved')!;
  const wheelSpokedGeo = assets.getGeometry('cart_wheel_spoked')!;
  const signArrowGeo = assets.getGeometry('sign_arrow_card')!;
  const lanternGlassGeo = assets.getGeometry('lantern_glass')!;
  const rubbleGeo = assets.getGeometry('rubble_brick')!;
  const plaqueGeo = assets.getGeometry('cemetery_plaque_plane')!;
  const doorFrameGeo = assets.getGeometry('bldg_stone_doorframe')!;
  const timberPostGeo = assets.getGeometry('bldg_timber_post')!;
  const gableRoofGeo = assets.getGeometry('bldg_gable_roof_unit')!;

  // ------------------------------------------------------------------
  // 1. DAMAGED STONE BRIDGE / CULVERT PARAPETS (0, 43.2)
  // ------------------------------------------------------------------
  const bridgeParapetGeo = new THREE.BoxGeometry(0.68, 1.0, 4.9);
  bridgeParapetGeo.translate(0, 0.5, 0);
  disposables.push(bridgeParapetGeo);
  for (const bx of [-2.7, 2.7]) {
    const parapet = new THREE.Mesh(bridgeParapetGeo, weatheredStoneMat);
    parapet.position.set(bx, 0, 43.2);
    parapet.castShadow = true;
    group.add(parapet);
    colliders.push({
      id: `pilgrim_bridge_parapet_${bx}`,
      objectId: 'pilgrim_stone_bridge',
      shape: 'aabb',
      regionId: 'broken_pilgrim_road',
      minX: bx - 0.42,
      maxX: bx + 0.42,
      minZ: 40.7,
      maxZ: 45.7,
      tag: 'fence',
    });
  }
  const bankGeo = new THREE.BoxGeometry(3.2, 0.34, 1.25);
  disposables.push(bankGeo);
  for (const gx of [-4.4, 4.4]) {
    const bankN = new THREE.Mesh(bankGeo, cliffMat);
    bankN.position.set(gx, 0.14, 41.4);
    const bankS = new THREE.Mesh(bankGeo, cliffMat);
    bankS.position.set(gx, 0.14, 45.0);
    group.add(bankN, bankS);
  }
  BuildingAssetRegistry.registerFootprint({
    id: 'pilgrim_stone_bridge',
    name: 'Broken Pilgrim Stone Bridge',
    regionId: 'broken_pilgrim_road',
    category: 'bridge',
    position: { x: 0, y: 0, z: 43.2 },
    dimensions: { width: 6.1, depth: 4.9, height: 1.0 },
    rotationY: 0,
    colliderTag: 'fence',
    materials: ['weathered_stone_wall', 'cliff_rock'],
    landmarkPurpose: 'Cracked stone culvert bridge spanning the southern chasm threshold.',
  });

  // ------------------------------------------------------------------
  // 2. ANCIENT ROAD CHECKPOINT & RUINED TOLL GATE (0, 17.5)
  // ------------------------------------------------------------------
  const tollGroup = new THREE.Group();
  tollGroup.position.set(0, 0, 17.5);
  for (const px of [-3.3, 3.3]) {
    const tollPillar = new THREE.Mesh(ruinedPillarGeo, weatheredStoneMat);
    tollPillar.position.set(px, 0, 0);
    tollPillar.scale.set(1.15, 1.32, 1.15);
    tollPillar.castShadow = true;
    tollGroup.add(tollPillar);
    colliders.push({
      id: `pilgrim_toll_${px}`,
      objectId: 'pilgrim_toll_gate',
      shape: 'circle',
      regionId: 'broken_pilgrim_road',
      x: px,
      z: 17.5,
      radius: 0.48,
      minX: px - 0.48,
      maxX: px + 0.48,
      minZ: 17.0,
      maxZ: 18.0,
      tag: 'fence',
    });
  }
  const tollLintel = new THREE.Mesh(assets.getGeometry('pilgrim_toll_lintel')!, weatheredStoneMat);
  tollLintel.castShadow = true;
  tollGroup.add(tollLintel);

  // Rusted portcullis spike teeth hanging below beam
  const toothGeo = new THREE.ConeGeometry(0.1, 0.42, 4);
  toothGeo.rotateX(Math.PI);
  disposables.push(toothGeo);
  for (const tx of [-2.2, -1.3, 1.4, 2.3]) {
    const tooth = new THREE.Mesh(toothGeo, rustedIronMat);
    tooth.position.set(tx, 2.6, 0);
    tollGroup.add(tooth);
  }

  // Attached West Stone Toll Booth Alcove (-4.55, 17.5)
  const boothGroup = new THREE.Group();
  boothGroup.position.set(-4.55, 0, 0);
  const boothBaseGeo = new THREE.BoxGeometry(1.9, 0.25, 2.1);
  boothBaseGeo.translate(0, 0.125, 0);
  disposables.push(boothBaseGeo);
  boothGroup.add(new THREE.Mesh(boothBaseGeo, weatheredStoneMat));
  const boothBodyGeo = new THREE.BoxGeometry(1.6, 1.85, 1.8);
  boothBodyGeo.translate(0, 1.175, 0);
  disposables.push(boothBodyGeo);
  const boothBody = new THREE.Mesh(boothBodyGeo, mossyStoneMat);
  boothBody.castShadow = true;
  boothGroup.add(boothBody);
  const boothRoof = new THREE.Mesh(gableRoofGeo, shingleMat);
  boothRoof.position.set(0, 2.1, 0);
  boothRoof.scale.set(1.85, 1.1, 2.05);
  boothGroup.add(boothRoof);
  const boothLantern = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
  boothLantern.position.set(0.88, 1.78, 0.8);
  boothGroup.add(boothLantern);
  tollGroup.add(boothGroup);
  group.add(tollGroup);
  colliders.push({
    id: 'pilgrim_toll_booth',
    objectId: 'pilgrim_toll_gate',
    shape: 'aabb',
    regionId: 'broken_pilgrim_road',
    minX: -5.5,
    maxX: -3.6,
    minZ: 16.45,
    maxZ: 18.55,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'pilgrim_toll_gate',
    name: 'Ancient Road Checkpoint & Toll Gate',
    regionId: 'broken_pilgrim_road',
    category: 'gate',
    position: { x: 0, y: 0, z: 17.5 },
    dimensions: { width: 7.4, depth: 2.1, height: 3.6 },
    rotationY: 0,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'mossy_grave_stone', 'wood_shingle_roof', 'rusted_iron_trim'],
    landmarkPurpose: 'Ruined stone toll arch and collector booth guarding the northern causeway.',
  });

  // ------------------------------------------------------------------
  // 3. ABANDONED CARAVAN SHELTER (9.2, 22.5)
  // ------------------------------------------------------------------
  const caravan = new THREE.Group();
  caravan.position.set(9.2, 0, 22.5);
  caravan.rotation.y = -0.25;

  const carBaseGeo = new THREE.BoxGeometry(3.8, 0.22, 3.2);
  carBaseGeo.translate(0, 0.11, 0);
  disposables.push(carBaseGeo);
  caravan.add(new THREE.Mesh(carBaseGeo, weatheredStoneMat));

  for (const [px, pz] of [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]]) {
    const post = new THREE.Mesh(timberPostGeo, agedTimberMat);
    post.position.set(px, 0.22, pz);
    post.scale.set(0.9, 0.92, 0.9);
    post.castShadow = true;
    caravan.add(post);
  }
  const carRoof = new THREE.Mesh(assets.getGeometry('pilgrim_caravan_canopy')!, tarpMat);
  carRoof.position.set(0, 2.12, 0);
  carRoof.castShadow = true;
  caravan.add(carRoof);

  const equipCrateGeo = new THREE.BoxGeometry(0.95, 0.85, 0.95);
  equipCrateGeo.translate(0, 0.425, 0);
  disposables.push(equipCrateGeo);
  const cCrate = new THREE.Mesh(equipCrateGeo, crateMat);
  cCrate.position.set(-0.75, 0.22, -0.35);
  cCrate.rotation.y = 0.22;
  const barrelGeo = new THREE.CylinderGeometry(0.36, 0.4, 0.85, 8);
  barrelGeo.translate(0, 0.425, 0);
  disposables.push(barrelGeo);
  const cBarrel = new THREE.Mesh(barrelGeo, barrelMat);
  cBarrel.position.set(0.75, 0.22, -0.2);
  const cLantern = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
  cLantern.position.set(-1.52, 1.85, 1.22);
  caravan.add(cCrate, cBarrel, cLantern);

  group.add(caravan);
  colliders.push({
    id: 'pilgrim_caravan_shelter',
    objectId: 'pilgrim_caravan_shelter',
    shape: 'obb',
    regionId: 'broken_pilgrim_road',
    x: 9.2,
    z: 22.5,
    halfWidth: 1.9,
    halfDepth: 1.6,
    rotationY: -0.25,
    minX: 7.2,
    maxX: 11.2,
    minZ: 20.8,
    maxZ: 24.2,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'pilgrim_caravan_shelter',
    name: 'Abandoned Caravan Shelter',
    regionId: 'broken_pilgrim_road',
    category: 'shelter',
    position: { x: 9.2, y: 0, z: 22.5 },
    dimensions: { width: 4.1, depth: 3.4, height: 3.2 },
    rotationY: -0.25,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'aged_timber_wall', 'pilgrim_canvas_tarp', 'crate_wood'],
    landmarkPurpose: 'Canvas-roofed merchant camp beside the eastern causeway fences.',
    futureInteractionHook: 'search_caravan_supplies',
  });

  // ------------------------------------------------------------------
  // 4. ROADSIDE PILGRIM SHRINE (-11.6, 25.0)
  // ------------------------------------------------------------------
  const shrineGroup = new THREE.Group();
  shrineGroup.position.set(-11.6, 0, 25.0);
  shrineGroup.rotation.y = 0.45;
  const plinthGeo = new THREE.BoxGeometry(1.75, 0.55, 1.55);
  plinthGeo.translate(0, 0.275, 0);
  disposables.push(plinthGeo);
  shrineGroup.add(new THREE.Mesh(plinthGeo, weatheredStoneMat));

  const shrineFrame = new THREE.Mesh(doorFrameGeo, stoneSingleMat);
  shrineFrame.position.set(0, 0.55, 0.12);
  shrineFrame.scale.set(0.8, 0.88, 0.85);
  shrineGroup.add(shrineFrame);

  const shrineBackGeo = new THREE.BoxGeometry(1.35, 1.55, 0.65);
  shrineBackGeo.translate(0, 1.32, -0.22);
  disposables.push(shrineBackGeo);
  shrineGroup.add(new THREE.Mesh(shrineBackGeo, mossyStoneMat));

  const shrineRoof = new THREE.Mesh(gableRoofGeo, shingleMat);
  shrineRoof.position.set(0, 2.25, -0.05);
  shrineRoof.scale.set(1.72, 1.05, 1.45);
  shrineRoof.castShadow = true;
  shrineGroup.add(shrineRoof);

  const shrineLantern = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
  shrineLantern.position.set(0, 1.65, 0.28);
  shrineGroup.add(shrineLantern);
  addCandleCluster(shrineGroup, -0.42, 0.55, 0.45, 3);
  const shrineUrn = new THREE.Mesh(urnGeo, urnMat);
  shrineUrn.position.set(0.85, 0, 0.55);
  shrineGroup.add(shrineUrn);
  const shrineLight = new THREE.PointLight(0xffa94d, 22, 14, 1.5);
  shrineLight.position.set(0, 1.9, 0.9);
  shrineGroup.add(shrineLight);
  group.add(shrineGroup);
  colliders.push({
    id: 'pilgrim_shrine',
    objectId: 'pilgrim_roadside_shrine',
    shape: 'obb',
    regionId: 'broken_pilgrim_road',
    x: -11.6,
    z: 25.0,
    halfWidth: 0.92,
    halfDepth: 0.8,
    rotationY: 0.45,
    minX: -12.6,
    maxX: -10.6,
    minZ: 24.0,
    maxZ: 26.0,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'pilgrim_roadside_shrine',
    name: 'Roadside Pilgrim Shrine',
    regionId: 'broken_pilgrim_road',
    category: 'shrine',
    position: { x: -11.6, y: 0, z: 25.0 },
    dimensions: { width: 1.9, depth: 1.6, height: 3.0 },
    rotationY: 0.45,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'mossy_grave_stone', 'wood_shingle_roof'],
    landmarkPurpose: 'Candlelit stone wayshrine offering sanctuary at the western path end.',
    futureInteractionHook: 'pray_at_shrine',
  });

  // ------------------------------------------------------------------
  // 5. BROKEN WATCH POST (-6.5, 35.8)
  // ------------------------------------------------------------------
  const watchPost = new THREE.Group();
  watchPost.position.set(-6.5, 0, 35.8);
  watchPost.rotation.y = 0.2;
  const wpBaseGeo = new THREE.BoxGeometry(2.5, 0.85, 2.5);
  wpBaseGeo.translate(0, 0.425, 0);
  disposables.push(wpBaseGeo);
  const wpBase = new THREE.Mesh(wpBaseGeo, weatheredStoneMat);
  wpBase.castShadow = true;
  watchPost.add(wpBase);

  const wpPostGeo = new THREE.BoxGeometry(0.18, 1.35, 0.18);
  wpPostGeo.translate(0, 1.52, 0);
  disposables.push(wpPostGeo);
  for (const [px, pz, broken] of [
    [-0.95, -0.95, false],
    [0.95, -0.95, false],
    [-0.95, 0.95, false],
    [0.95, 0.95, true],
  ] as Array<[number, number, boolean]>) {
    const p = new THREE.Mesh(wpPostGeo, agedTimberMat);
    p.position.set(px, 0, pz);
    if (broken) {
      p.scale.y = 0.52;
      p.rotation.z = -0.22;
    }
    watchPost.add(p);
  }
  const wpRoof = new THREE.Mesh(assets.getGeometry('pilgrim_rest_awning')!, shingleMat);
  wpRoof.position.set(-0.2, 2.15, 0);
  wpRoof.scale.set(0.85, 0.85, 0.92);
  wpRoof.rotation.z = -0.14;
  watchPost.add(wpRoof);
  const wpLantern = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
  wpLantern.position.set(0.95, 1.95, -0.95);
  watchPost.add(wpLantern);
  group.add(watchPost);
  colliders.push({
    id: 'pilgrim_watch_post',
    objectId: 'pilgrim_watch_post',
    shape: 'obb',
    regionId: 'broken_pilgrim_road',
    x: -6.5,
    z: 35.8,
    halfWidth: 1.25,
    halfDepth: 1.25,
    rotationY: 0.2,
    minX: -7.8,
    maxX: -5.2,
    minZ: 34.5,
    maxZ: 37.1,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'pilgrim_watch_post',
    name: 'Broken Pilgrim Watch Post',
    regionId: 'broken_pilgrim_road',
    category: 'defense',
    position: { x: -6.5, y: 0, z: 35.8 },
    dimensions: { width: 2.5, depth: 2.5, height: 2.85 },
    rotationY: 0.2,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'aged_timber_wall', 'wood_shingle_roof'],
    landmarkPurpose: 'Half-collapsed sentry outpost overseeing the mine and bridge fork.',
  });

  // ------------------------------------------------------------------
  // 6. OLD PILGRIM MONUMENT (9.0, 35.4)
  // ------------------------------------------------------------------
  const monument = new THREE.Group();
  monument.position.set(9.0, 0, 35.4);
  monument.rotation.y = -0.15;
  const monBody = new THREE.Mesh(assets.getGeometry('pilgrim_monument_body')!, weatheredStoneMat);
  monBody.castShadow = true;
  monument.add(monBody);
  const monPlaque = new THREE.Mesh(plaqueGeo, plaqueMat);
  monPlaque.position.set(0, 1.32, 0.44);
  monPlaque.scale.set(0.75, 0.75, 1);
  monument.add(monPlaque);
  addCandleCluster(monument, -0.55, 0.34, 0.58, 2);
  const monRubble = new THREE.Mesh(rubbleGeo, mossyStoneMat);
  monRubble.position.set(0.95, 0, 0.72);
  monument.add(monRubble);
  group.add(monument);
  colliders.push({
    id: 'pilgrim_old_monument',
    objectId: 'pilgrim_old_monument',
    shape: 'obb',
    regionId: 'broken_pilgrim_road',
    x: 9.0,
    z: 35.4,
    halfWidth: 0.95,
    halfDepth: 0.95,
    rotationY: -0.15,
    minX: 8.0,
    maxX: 10.0,
    minZ: 34.4,
    maxZ: 36.4,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'pilgrim_old_monument',
    name: 'Old Pilgrim Monument',
    regionId: 'broken_pilgrim_road',
    category: 'monument',
    position: { x: 9.0, y: 0, z: 35.4 },
    dimensions: { width: 1.8, depth: 1.8, height: 3.0 },
    rotationY: -0.15,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'cemetery_plaque', 'mossy_grave_stone'],
    landmarkPurpose: 'Weatherworn roadside pillar memorializing travelers of the old causeway.',
  });

  // ------------------------------------------------------------------
  // 7. TRAVEL REST SHELTER (-14.5, 37.2)
  // ------------------------------------------------------------------
  const restShelter = new THREE.Group();
  restShelter.position.set(-14.5, 0, 37.2);
  restShelter.rotation.y = 0.35;
  const restBaseGeo = new THREE.BoxGeometry(2.8, 0.22, 2.4);
  restBaseGeo.translate(0, 0.11, 0);
  disposables.push(restBaseGeo);
  restShelter.add(new THREE.Mesh(restBaseGeo, weatheredStoneMat));
  const restPostGeo = new THREE.BoxGeometry(0.18, 1.7, 0.18);
  restPostGeo.translate(0, 1.05, 0);
  disposables.push(restPostGeo);
  for (const [px, pz] of [[-1.1, -0.95], [1.1, -0.95], [-1.1, 0.95], [1.1, 0.95]]) {
    const rp = new THREE.Mesh(restPostGeo, agedTimberMat);
    rp.position.set(px, 0, pz);
    restShelter.add(rp);
  }
  const restAwning = new THREE.Mesh(assets.getGeometry('pilgrim_rest_awning')!, shingleMat);
  restAwning.position.set(0, 1.9, 0);
  restAwning.castShadow = true;
  restShelter.add(restAwning);
  const restBench = new THREE.Mesh(benchGeo, stoneSingleMat);
  restBench.position.set(0, 0.22, 0.1);
  restBench.scale.set(0.85, 0.85, 0.85);
  restShelter.add(restBench);
  group.add(restShelter);
  colliders.push({
    id: 'pilgrim_rest_shelter',
    objectId: 'pilgrim_rest_shelter',
    shape: 'obb',
    regionId: 'broken_pilgrim_road',
    x: -14.5,
    z: 37.2,
    halfWidth: 1.4,
    halfDepth: 1.2,
    rotationY: 0.35,
    minX: -16.0,
    maxX: -13.0,
    minZ: 35.9,
    maxZ: 38.5,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'pilgrim_rest_shelter',
    name: 'Traveler Rest Shelter',
    regionId: 'broken_pilgrim_road',
    category: 'shelter',
    position: { x: -14.5, y: 0, z: 37.2 },
    dimensions: { width: 2.8, depth: 2.4, height: 2.5 },
    rotationY: 0.35,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'aged_timber_wall', 'wood_shingle_roof'],
    landmarkPurpose: 'Timber waystation shelter along the western mine fork.',
  });

  // ------------------------------------------------------------------
  // 8. ABANDONED CARTS, WAGON, RUIN WALLS, MILESTONES & SIGNPOST
  // ------------------------------------------------------------------
  const buildRuinedCart = (cx: number, cz: number, rot: number, id: string, withRibs = false) => {
    const cart = new THREE.Group();
    cart.position.set(cx, 0, cz);
    cart.rotation.y = rot;

    const bedGeo = new THREE.BoxGeometry(2.0, 0.22, 2.9);
    disposables.push(bedGeo);
    const bed = new THREE.Mesh(bedGeo, woodMat);
    bed.position.y = 0.62;
    bed.rotation.z = 0.16;
    bed.castShadow = true;
    cart.add(bed);

    const sideGeo = new THREE.BoxGeometry(0.16, 0.68, 2.8);
    disposables.push(sideGeo);
    const sideL = new THREE.Mesh(sideGeo, woodMat);
    sideL.position.set(-0.92, 0.98, 0);
    sideL.rotation.z = 0.16;
    const sideR = new THREE.Mesh(sideGeo, woodMat);
    sideR.position.set(0.92, 0.88, 0);
    sideR.rotation.z = 0.22;
    cart.add(sideL, sideR);

    if (withRibs) {
      const hoopGeo = new THREE.BoxGeometry(1.9, 0.12, 0.12);
      disposables.push(hoopGeo);
      for (const hz of [-0.9, 0, 0.9]) {
        const hoop = new THREE.Mesh(hoopGeo, woodMat);
        hoop.position.set(0, 1.65, hz);
        hoop.rotation.z = 0.14;
        cart.add(hoop);
      }
    }

    const w1 = new THREE.Mesh(wheelSpokedGeo, propsAtlasMat);
    w1.position.set(-1.05, 0.02, 0.72);
    w1.rotation.y = Math.PI / 2;
    const w2 = new THREE.Mesh(wheelSpokedGeo, propsAtlasMat);
    w2.position.set(1.18, 0.08, -0.78);
    w2.rotation.x = Math.PI / 2 - 0.15;
    cart.add(w1, w2);

    const spilledCrate = new THREE.Mesh(equipCrateGeo, crateMat);
    spilledCrate.position.set(1.4, 0, 1.1);
    spilledCrate.rotation.y = 0.4;
    spilledCrate.scale.set(0.75, 0.7, 0.75);
    cart.add(spilledCrate);

    group.add(cart);
    colliders.push({
      id,
      objectId: id,
      shape: 'obb',
      regionId: 'broken_pilgrim_road',
      x: cx,
      z: cz,
      halfWidth: 1.2,
      halfDepth: 1.5,
      rotationY: rot,
      minX: cx - 1.5,
      maxX: cx + 1.5,
      minZ: cz - 1.5,
      maxZ: cz + 1.5,
      tag: 'prop',
    });
  };

  buildRuinedCart(-9.5, 29, 0.45, 'pilgrim_cart_1');
  buildRuinedCart(10.5, 31.5, -0.7, 'pilgrim_cart_2');
  buildRuinedCart(12.2, 26.5, 0.85, 'pilgrim_broken_wagon', true);

  const pilgrimChest = new THREE.Mesh(chestGeo, chestMat);
  pilgrimChest.position.set(10.6, 0, 26.4);
  pilgrimChest.rotation.y = 0.6;
  pilgrimChest.castShadow = true;
  const pilgrimUrn = new THREE.Mesh(urnGeo, urnMat);
  pilgrimUrn.position.set(-8.1, 0, 28.4);
  pilgrimUrn.rotation.z = 0.55;
  group.add(pilgrimChest, pilgrimUrn);

  const ruinWallGeo = new THREE.BoxGeometry(3.2, 1.55, 0.75);
  ruinWallGeo.translate(0, 0.775, 0);
  disposables.push(ruinWallGeo);
  const ruin1 = new THREE.Mesh(ruinWallGeo, stoneMat);
  ruin1.position.set(-6.5, 0, 21.2);
  ruin1.rotation.y = 0.2;
  ruin1.castShadow = true;
  const ruin2 = new THREE.Mesh(ruinWallGeo, stoneMat);
  ruin2.position.set(6.8, 0, 32.5);
  ruin2.rotation.y = -0.35;
  ruin2.castShadow = true;
  group.add(ruin1, ruin2);
  colliders.push(
    {
      id: 'pilgrim_ruin_1',
      objectId: 'pilgrim_ruin_1',
      shape: 'obb',
      regionId: 'broken_pilgrim_road',
      x: -6.5,
      z: 21.2,
      halfWidth: 1.6,
      halfDepth: 0.4,
      rotationY: 0.2,
      minX: -8.2,
      maxX: -4.8,
      minZ: 20.5,
      maxZ: 21.9,
      tag: 'ruin',
    },
    {
      id: 'pilgrim_ruin_2',
      objectId: 'pilgrim_ruin_2',
      shape: 'obb',
      regionId: 'broken_pilgrim_road',
      x: 6.8,
      z: 32.5,
      halfWidth: 1.6,
      halfDepth: 0.4,
      rotationY: -0.35,
      minX: 5.1,
      maxX: 8.5,
      minZ: 31.8,
      maxZ: 33.2,
      tag: 'ruin',
    }
  );

  for (const [mx, mz] of [[-2.9, 21.2], [3.2, 34.6], [-15.8, 30.0]]) {
    const ms = new THREE.Mesh(milestoneGeo, stoneSingleMat);
    ms.position.set(mx, 0, mz);
    ms.rotation.y = 0.2;
    ms.castShadow = true;
    group.add(ms);
  }

  const signGroup = new THREE.Group();
  signGroup.position.set(4.5, 0, 26);
  const signPostGeo = new THREE.BoxGeometry(0.24, 2.3, 0.24);
  signPostGeo.translate(0, 1.15, 0);
  disposables.push(signPostGeo);
  signGroup.add(new THREE.Mesh(signPostGeo, woodMat));

  const armW = new THREE.Mesh(signArrowGeo, propsAtlasMat);
  armW.position.set(-0.48, 1.72, 0.14);
  armW.rotation.y = Math.PI - 0.15;
  const armE = new THREE.Mesh(signArrowGeo, propsAtlasMat);
  armE.position.set(0.48, 1.38, -0.08);
  armE.rotation.y = 0.25;
  signGroup.add(armW, armE);

  const signLantern = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
  signLantern.position.set(0, 2.42, 0);
  signGroup.add(signLantern);
  group.add(signGroup);
  colliders.push({
    id: 'pilgrim_signpost',
    objectId: 'pilgrim_signpost',
    shape: 'circle',
    regionId: 'broken_pilgrim_road',
    x: 4.5,
    z: 26.0,
    radius: 0.4,
    minX: 4.0,
    maxX: 5.0,
    minZ: 25.5,
    maxZ: 26.5,
    tag: 'prop',
  });
}
