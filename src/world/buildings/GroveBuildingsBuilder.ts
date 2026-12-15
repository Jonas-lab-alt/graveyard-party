import * as THREE from 'three';
import { BuildingAssetRegistry } from '../../assets/buildings/BuildingAssetRegistry';
import { BuildingBuildContext } from './BuildingBuilderContext';

export function buildMourningGroveBuildings(ctx: BuildingBuildContext): void {
  const { group, assets, disposables, colliders, addCandleCluster } = ctx;

  const hollowBarkMat = assets.getMaterial('hollow_bark_tex')!;
  const mossyBarkMat = assets.getMaterial('mossy_bark')!;
  const barkMat = assets.getMaterial('dead_bark')!;
  const rootMat = assets.getMaterial('root_gnarled')!;
  const mossyStoneMat = assets.getMaterial('mossy_grave_stone')!;
  const weatheredStoneMat = assets.getMaterial('weathered_stone_wall')!;
  const stoneSingleMat = assets.getMaterial('stone_brick')!;
  const agedTimberMat = assets.getMaterial('aged_timber_wall')!;
  const woodMat = assets.getMaterial('wood_plank')!;
  const groveThatchMat = assets.getMaterial('grove_thatch_moss')!;
  const runeStoneMat = assets.getMaterial('ancient_rune_stone')!;
  const twigsMat = assets.getMaterial('tree_twigs_alpha')!;
  const vegMat = assets.getMaterial('vegetation_atlas')!;
  const mushroomMat = assets.getMaterial('vegetation_mushroom')!;
  const lanternPurpleMat = assets.getMaterial('lantern_purple')!;
  const lanternCyanMat = assets.getMaterial('lantern_cyan')!;
  const lanternWarmMat = assets.getMaterial('lantern_warm')!;

  const rootGeo = assets.getGeometry('root_tendril')!;
  const twigsGeo = assets.getGeometry('tree_twigs_card')!;
  const mushroomGeo = assets.getGeometry('mushroom_cluster_card')!;
  const mossCardGeo = assets.getGeometry('corrupted_moss_card')!;
  const crateGeo = assets.getGeometry('unit_box_bottom')!;
  const lanternGlassGeo = assets.getGeometry('lantern_glass')!;
  const ruinedPillarGeo = assets.getGeometry('pillar_ruined')!;

  // ------------------------------------------------------------------
  // 1. ANCIENT HOLLOW TREE (40.5, -11.5) - Monumental Split Trunk & Soul Glow
  // ------------------------------------------------------------------
  const hollowTree = new THREE.Group();
  hollowTree.position.set(40.5, 0, -11.5);
  hollowTree.rotation.y = 0.25;

  const trunkMesh = new THREE.Mesh(assets.getGeometry('grove_hollow_tree_trunk')!, hollowBarkMat);
  trunkMesh.castShadow = true;
  trunkMesh.receiveShadow = true;
  hollowTree.add(trunkMesh);

  // Crown crooked twig cards & glowing hollow interior lantern soul-wisp
  const canopy = new THREE.Mesh(twigsGeo, twigsMat);
  canopy.position.set(0, 4.1, 0);
  canopy.scale.set(1.65, 1.45, 1.65);
  hollowTree.add(canopy);

  const hollowOrb = new THREE.Mesh(lanternGlassGeo, lanternPurpleMat);
  hollowOrb.position.set(0, 1.25, 0.25);
  hollowOrb.scale.set(1.1, 1.35, 1.1);
  hollowTree.add(hollowOrb);

  for (const [mx, mz] of [[-1.35, 0.85], [1.4, 0.75], [-0.95, -1.25]]) {
    const mush = new THREE.Mesh(mushroomGeo, mushroomMat);
    mush.position.set(mx, 0, mz);
    hollowTree.add(mush);
  }
  const hollowLight = new THREE.PointLight(0xa855f7, 18, 13, 1.5);
  hollowLight.position.set(0, 1.6, 0.9);
  hollowTree.add(hollowLight);

  group.add(hollowTree);
  colliders.push({
    id: 'grove_hollow_tree',
    objectId: 'grove_hollow_tree',
    shape: 'circle',
    regionId: 'mourning_grove',
    x: 40.5,
    z: -11.5,
    radius: 1.6,
    minX: 38.9,
    maxX: 42.1,
    minZ: -13.1,
    maxZ: -9.9,
    tag: 'tree',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'grove_hollow_tree',
    name: 'Ancient Hollow Tree',
    regionId: 'mourning_grove',
    category: 'monument',
    position: { x: 40.5, y: 0, z: -11.5 },
    dimensions: { width: 3.2, depth: 3.2, height: 5.2 },
    rotationY: 0.25,
    colliderTag: 'building',
    materials: ['hollow_bark_tex', 'tree_twigs_alpha', 'vegetation_mushroom'],
    landmarkPurpose: 'Colossal split-trunk woodland landmark housing lingering purple soul-wisps.',
  });

  // ------------------------------------------------------------------
  // 2. CORRUPTED ROOT ALTAR (45, 3) - Upgraded Whispering Rune Stone Landmark
  // ------------------------------------------------------------------
  const rootAltar = new THREE.Group();
  rootAltar.position.set(45, 0, 3);

  const dais = new THREE.Mesh(assets.getGeometry('grove_altar_dais')!, mossyStoneMat);
  dais.receiveShadow = true;
  rootAltar.add(dais);

  const monolith = new THREE.Mesh(assets.getGeometry('grove_altar_monolith')!, runeStoneMat);
  monolith.castShadow = true;
  rootAltar.add(monolith);

  // Coiling gnarled roots climbing up the dais around the rune stone
  for (let r = 0; r < 5; r++) {
    const a = (r * Math.PI * 2) / 5 + 0.3;
    const tr = new THREE.Mesh(rootGeo, rootMat);
    tr.position.set(Math.cos(a) * 1.18, 0.16, Math.sin(a) * 1.18);
    tr.rotation.y = a;
    tr.scale.set(0.95, 1.15, 0.95);
    rootAltar.add(tr);
  }
  for (const [mx, mz] of [[-1.65, 1.1], [1.6, 1.2], [0.2, -1.75]]) {
    const mush = new THREE.Mesh(mushroomGeo, mushroomMat);
    mush.position.set(mx, 0, mz);
    rootAltar.add(mush);
  }
  const groveLight = new THREE.PointLight(0x8b5cf6, 24, 19, 1.5);
  groveLight.position.set(0, 2.3, 0.4);
  rootAltar.add(groveLight);

  group.add(rootAltar);
  colliders.push({
    id: 'grove_monolith',
    objectId: 'grove_corrupted_root_altar',
    shape: 'circle',
    regionId: 'mourning_grove',
    x: 45,
    z: 3,
    radius: 1.7,
    minX: 43.3,
    maxX: 46.7,
    minZ: 1.3,
    maxZ: 4.7,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'grove_corrupted_root_altar',
    name: 'Corrupted Root Altar (Whispering Rune Stone)',
    regionId: 'mourning_grove',
    category: 'shrine',
    position: { x: 45, y: 0, z: 3 },
    dimensions: { width: 4.2, depth: 4.2, height: 3.3 },
    rotationY: 0,
    colliderTag: 'building',
    materials: ['mossy_grave_stone', 'ancient_rune_stone', 'root_gnarled', 'vegetation_mushroom'],
    landmarkPurpose: 'Root-bound rune altar pulsing with corrupted soul energy.',
    futureInteractionHook: 'touch_rune_stone',
  });

  // ------------------------------------------------------------------
  // 3. FORGOTTEN FOREST SHRINE (47.5, 7.2) - Organic Crescent Dry-Stone & Timber Canopy
  // ------------------------------------------------------------------
  const forestShrine = new THREE.Group();
  forestShrine.position.set(47.5, 0, 7.2);
  forestShrine.rotation.y = -0.45;

  const fsPlinthGeo = new THREE.CylinderGeometry(1.75, 1.95, 0.3, 7);
  fsPlinthGeo.translate(0, 0.15, 0);
  disposables.push(fsPlinthGeo);
  forestShrine.add(new THREE.Mesh(fsPlinthGeo, weatheredStoneMat));

  const fsWallGeo = new THREE.BoxGeometry(2.3, 1.45, 0.45);
  fsWallGeo.translate(0, 1.025, -0.78);
  disposables.push(fsWallGeo);
  forestShrine.add(new THREE.Mesh(fsWallGeo, mossyStoneMat));

  const fsPostGeo = new THREE.BoxGeometry(0.2, 1.75, 0.2);
  fsPostGeo.translate(0, 1.15, 0);
  disposables.push(fsPostGeo);
  for (const px of [-0.95, 0.95]) {
    const p = new THREE.Mesh(fsPostGeo, barkMat);
    p.position.set(px, 0, 0.65);
    forestShrine.add(p);
  }

  const fsRoof = new THREE.Mesh(assets.getGeometry('grove_shelter_roof')!, groveThatchMat);
  fsRoof.position.set(0, 1.92, 0);
  fsRoof.scale.set(0.85, 0.85, 0.72);
  fsRoof.castShadow = true;
  forestShrine.add(fsRoof);

  const fsLantern = new THREE.Mesh(lanternGlassGeo, lanternCyanMat);
  fsLantern.position.set(0, 2.0, 0.75);
  forestShrine.add(fsLantern);

  const mossPatch = new THREE.Mesh(mossCardGeo, vegMat);
  mossPatch.position.set(-1.1, 0, 0.9);
  forestShrine.add(mossPatch);

  addCandleCluster(forestShrine, 0, 0.3, -0.25, 3);
  group.add(forestShrine);
  colliders.push({
    id: 'grove_forest_shrine',
    objectId: 'grove_forest_shrine',
    shape: 'circle',
    regionId: 'mourning_grove',
    x: 47.5,
    z: 7.2,
    radius: 1.75,
    minX: 45.8,
    maxX: 49.2,
    minZ: 5.5,
    maxZ: 8.9,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'grove_forest_shrine',
    name: 'Forgotten Forest Shrine',
    regionId: 'mourning_grove',
    category: 'shrine',
    position: { x: 47.5, y: 0, z: 7.2 },
    dimensions: { width: 3.6, depth: 3.6, height: 2.9 },
    rotationY: -0.45,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'mossy_grave_stone', 'grove_thatch_moss'],
    landmarkPurpose: 'Moss-draped woodland sanctuary tucked beside the eastern grove paths.',
  });

  // ------------------------------------------------------------------
  // 4. RUINED WATCHTOWER (24.8, -11.8) - Fieldstone & Timber Forest Tower Base
  // ------------------------------------------------------------------
  const tower = new THREE.Group();
  tower.position.set(24.8, 0, -11.8);
  tower.rotation.y = -0.2;

  const twBaseGeo = new THREE.BoxGeometry(3.2, 0.4, 3.2);
  twBaseGeo.translate(0, 0.2, 0);
  disposables.push(twBaseGeo);
  tower.add(new THREE.Mesh(twBaseGeo, weatheredStoneMat));

  const twBodyGeo = new THREE.BoxGeometry(2.6, 2.35, 2.6);
  twBodyGeo.translate(0, 1.575, 0);
  disposables.push(twBodyGeo);
  const twBody = new THREE.Mesh(twBodyGeo, mossyStoneMat);
  twBody.castShadow = true;
  twBody.receiveShadow = true;
  tower.add(twBody);

  const twDeckGeo = new THREE.BoxGeometry(2.95, 0.2, 2.95);
  disposables.push(twDeckGeo);
  const twDeck = new THREE.Mesh(twDeckGeo, agedTimberMat);
  twDeck.position.y = 2.82;
  tower.add(twDeck);

  // Broken parapet walls & dangling timber frame on upper landing
  const twParaGeo = new THREE.BoxGeometry(2.65, 0.85, 0.34);
  disposables.push(twParaGeo);
  const pN = new THREE.Mesh(twParaGeo, weatheredStoneMat);
  pN.position.set(0, 3.32, -1.2);
  const pW = new THREE.Mesh(twParaGeo, weatheredStoneMat);
  pW.position.set(-1.2, 3.18, 0);
  pW.rotation.y = Math.PI / 2;
  pW.scale.set(0.75, 0.72, 1);
  tower.add(pN, pW);

  const twBeamGeo = new THREE.BoxGeometry(0.22, 1.35, 0.22);
  disposables.push(twBeamGeo);
  const b1 = new THREE.Mesh(twBeamGeo, woodMat);
  b1.position.set(-1.15, 3.55, 1.15);
  const b2 = new THREE.Mesh(twBeamGeo, woodMat);
  b2.position.set(1.15, 3.4, -1.15);
  b2.rotation.z = 0.24;
  tower.add(b1, b2);

  const twRoot = new THREE.Mesh(rootGeo, rootMat);
  twRoot.position.set(1.35, 0.04, 1.1);
  twRoot.rotation.y = -0.8;
  tower.add(twRoot);

  const twLantern = new THREE.Mesh(lanternGlassGeo, lanternPurpleMat);
  twLantern.position.set(-1.15, 4.28, 1.15);
  tower.add(twLantern);

  group.add(tower);
  colliders.push({
    id: 'grove_watchtower',
    objectId: 'grove_ruined_watchtower',
    shape: 'obb',
    regionId: 'mourning_grove',
    x: 24.8,
    z: -11.8,
    halfWidth: 1.32,
    halfDepth: 1.32,
    rotationY: -0.2,
    minX: 23.4,
    maxX: 26.2,
    minZ: -13.2,
    maxZ: -10.4,
    tag: 'ruin',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'grove_ruined_watchtower',
    name: 'Ruined Forest Watchtower',
    regionId: 'mourning_grove',
    category: 'ruin',
    position: { x: 24.8, y: 0, z: -11.8 },
    dimensions: { width: 3.2, depth: 3.2, height: 4.3 },
    rotationY: -0.2,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'mossy_grave_stone', 'aged_timber_wall'],
    landmarkPurpose: 'Collapsed woodland lookout post guarding the northwestern grove approach.',
  });

  // ------------------------------------------------------------------
  // 5. ABANDONED WOODLAND SHELTER (35.0, 10.2) - Bark-Thatch Shelter & Abandoned Crate
  // ------------------------------------------------------------------
  const woodShelter = new THREE.Group();
  woodShelter.position.set(35.0, 0, 10.2);
  woodShelter.rotation.y = 0.35;

  const shStoneBaseGeo = new THREE.BoxGeometry(3.4, 0.24, 3.0);
  shStoneBaseGeo.translate(0, 0.12, 0);
  disposables.push(shStoneBaseGeo);
  woodShelter.add(new THREE.Mesh(shStoneBaseGeo, weatheredStoneMat));

  const shPostGeo = new THREE.BoxGeometry(0.22, 1.75, 0.22);
  shPostGeo.translate(0, 1.05, 0);
  disposables.push(shPostGeo);
  for (const [px, pz] of [[-1.3, -1.15], [1.3, -1.15], [-1.3, 1.15], [1.3, 1.15]]) {
    const p = new THREE.Mesh(shPostGeo, mossyBarkMat);
    p.position.set(px, 0, pz);
    woodShelter.add(p);
  }

  const shBackGeo = new THREE.BoxGeometry(2.8, 1.4, 0.2);
  shBackGeo.translate(0, 0.92, -1.2);
  disposables.push(shBackGeo);
  woodShelter.add(new THREE.Mesh(shBackGeo, agedTimberMat));

  const shRoof = new THREE.Mesh(assets.getGeometry('grove_shelter_roof')!, groveThatchMat);
  shRoof.position.set(0, 1.85, 0);
  shRoof.castShadow = true;
  woodShelter.add(shRoof);

  const shCrate = new THREE.Mesh(crateGeo, assets.getMaterial('crate_wood')!);
  shCrate.position.set(-0.75, 0.24, 0.45);
  shCrate.scale.set(0.75, 0.65, 0.75);
  const shLantern = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
  shLantern.position.set(1.32, 1.65, 1.25);
  woodShelter.add(shCrate, shLantern);

  group.add(woodShelter);
  colliders.push({
    id: 'grove_woodland_shelter',
    objectId: 'grove_woodland_shelter',
    shape: 'obb',
    regionId: 'mourning_grove',
    x: 35.0,
    z: 10.2,
    halfWidth: 1.7,
    halfDepth: 1.5,
    rotationY: 0.35,
    minX: 33.2,
    maxX: 36.8,
    minZ: 8.6,
    maxZ: 11.8,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'grove_woodland_shelter',
    name: 'Abandoned Woodland Shelter',
    regionId: 'mourning_grove',
    category: 'shelter',
    position: { x: 35.0, y: 0, z: 10.2 },
    dimensions: { width: 3.4, depth: 3.0, height: 3.0 },
    rotationY: 0.35,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'mossy_bark', 'aged_timber_wall', 'grove_thatch_moss'],
    landmarkPurpose: 'Overgrown timber forest shelter along the southern Mourning Grove trail.',
  });

  // ------------------------------------------------------------------
  // 6. OVERGROWN SANCTUARY ARCH (35, 18) + Ruined Forest Shrine Pillars
  // ------------------------------------------------------------------
  const archGroup = new THREE.Group();
  archGroup.position.set(35, 0, 18);
  archGroup.rotation.y = 0.08;
  const archColGeo = new THREE.BoxGeometry(0.92, 3.05, 0.92);
  archColGeo.translate(0, 1.525, 0);
  disposables.push(archColGeo);
  const aL = new THREE.Mesh(archColGeo, mossyStoneMat);
  aL.position.x = -2.5;
  aL.castShadow = true;
  const aR = new THREE.Mesh(archColGeo, mossyStoneMat);
  aR.position.x = 2.5;
  aR.castShadow = true;
  const aTopGeo = new THREE.BoxGeometry(6.1, 0.68, 1.05);
  disposables.push(aTopGeo);
  const aTop = new THREE.Mesh(aTopGeo, weatheredStoneMat);
  aTop.position.y = 3.22;
  aTop.castShadow = true;
  const aRoot = new THREE.Mesh(rootGeo, rootMat);
  aRoot.position.set(-2.5, 0.05, 0.45);
  archGroup.add(aL, aR, aTop, aRoot);
  group.add(archGroup);
  colliders.push(
    {
      id: 'grove_arch_l',
      objectId: 'grove_sanctuary_arch',
      shape: 'obb',
      regionId: 'mourning_grove',
      x: 32.51,
      z: 18.2,
      halfWidth: 0.5,
      halfDepth: 0.5,
      rotationY: 0.08,
      minX: 32.0,
      maxX: 33.0,
      minZ: 17.6,
      maxZ: 18.6,
      tag: 'ruin',
    },
    {
      id: 'grove_arch_r',
      objectId: 'grove_sanctuary_arch',
      shape: 'obb',
      regionId: 'mourning_grove',
      x: 37.49,
      z: 17.8,
      halfWidth: 0.5,
      halfDepth: 0.5,
      rotationY: 0.08,
      minX: 37.0,
      maxX: 38.0,
      minZ: 17.4,
      maxZ: 18.4,
      tag: 'ruin',
    }
  );
  BuildingAssetRegistry.registerFootprint({
    id: 'grove_sanctuary_arch',
    name: 'Overgrown Sanctuary Arch',
    regionId: 'mourning_grove',
    category: 'ruin',
    position: { x: 35, y: 0, z: 18 },
    dimensions: { width: 6.1, depth: 1.05, height: 3.55 },
    rotationY: 0.08,
    colliderTag: 'building',
    materials: ['mossy_grave_stone', 'weathered_stone_wall', 'root_gnarled'],
    landmarkPurpose: 'Moss-covered stone trail gateway spanning the south grove path.',
    futureInteractionHook: 'inspect_ruins',
  });

  for (const [rx, rz] of [[49.5, -5.5], [55.5, 13.5]]) {
    const rp = new THREE.Mesh(ruinedPillarGeo, stoneSingleMat);
    rp.position.set(rx, 0, rz);
    rp.rotation.set(0.08, rx, -0.06);
    rp.castShadow = true;
    group.add(rp);
    colliders.push({
      id: `grove_ruin_pillar_${rx}`,
      objectId: `grove_ruin_pillar_${rx}`,
      shape: 'circle',
      regionId: 'mourning_grove',
      x: rx,
      z: rz,
      radius: 0.5,
      minX: rx - 0.5,
      maxX: rx + 0.5,
      minZ: rz - 0.5,
      maxZ: rz + 0.5,
      tag: 'ruin',
    });
  }
}
