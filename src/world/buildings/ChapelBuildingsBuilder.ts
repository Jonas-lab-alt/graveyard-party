import * as THREE from 'three';
import { BuildingAssetRegistry } from '../../assets/buildings/BuildingAssetRegistry';
import { BuildingBuildContext } from './BuildingBuilderContext';
import { RENDER_ORDER } from '../../rendering/RenderOrder';

export function buildForgottenChapelBuildings(ctx: BuildingBuildContext): void {
  const { group, assets, disposables, colliders, lockedBarriers, addCandleCluster, addCandelabra } = ctx;

  const stoneMat = assets.getMaterial('stone_brick_tiled')!;
  const stoneSingleMat = assets.getMaterial('stone_brick')!;
  const weatheredStoneMat = assets.getMaterial('weathered_stone_wall')!;
  const mossyStoneMat = assets.getMaterial('mossy_grave_stone')!;
  const roofMat = assets.getMaterial('roof_slate')!;
  const mossyRoofMat = assets.getMaterial('mossy_roof_slate')!;
  const woodMat = assets.getMaterial('wood_plank')!;
  const runeDoorMat = assets.getMaterial('rune_door')!;
  const windowMat = assets.getMaterial('chapel_window')!;
  const roseWindowMat = assets.getMaterial('chapel_rose_window')!;
  const barrierMat = assets.getMaterial('lock_barrier')!;
  const archReliefMat = assets.getMaterial('gothic_arch_relief')!;
  const urnMat = assets.getMaterial('urn_clay')!;
  const cobwebMat = assets.getMaterial('cobweb_alpha')!;
  const rootMat = assets.getMaterial('root_gnarled')!;
  const decalsMat = assets.getMaterial('ground_decals_atlas')!;
  const lanternWarmMat = assets.getMaterial('lantern_warm')!;

  const benchGeo = assets.getGeometry('bench_stone')!;
  const ruinedPillarGeo = assets.getGeometry('pillar_ruined')!;
  const crossUpGeo = assets.getGeometry('cross_upright')!;
  const crossBarGeo = assets.getGeometry('cross_bar')!;
  const urnGeo = assets.getGeometry('urn_pot')!;
  const cobwebGeo = assets.getGeometry('cobweb_plane')!;
  const archPanelGeo = assets.getGeometry('arch_panel')!;
  const rubbleGeo = assets.getGeometry('rubble_brick')!;
  const rootGeo = assets.getGeometry('root_tendril')!;
  const buttressGeo = assets.getGeometry('gothic_buttress')!;
  const gargoyleGeo = assets.getGeometry('gargoyle_sculpted')!;
  const statueHoodedBodyGeo = assets.getGeometry('statue_hooded_body')!;
  const statueHoodedHeadGeo = assets.getGeometry('statue_hooded_head')!;
  const decalGlassGeo = assets.getGeometry('decal_glass')!;
  const lanternGlassGeo = assets.getGeometry('lantern_glass')!;
  const hipRoofGeo = assets.getGeometry('bldg_hip_roof_unit')!;

  // ------------------------------------------------------------------
  // 1. MAIN GOTHIC CHAPEL & COURTYARD (North: 4, -39)
  // ------------------------------------------------------------------
  const chapel = new THREE.Group();
  chapel.position.set(4, 0, -39);

  const courtyardWallGeo = new THREE.BoxGeometry(3.8, 1.35, 0.75);
  courtyardWallGeo.translate(0, 0.675, 0);
  disposables.push(courtyardWallGeo);
  for (const wx of [-7.5, 7.5]) {
    const cw = new THREE.Mesh(courtyardWallGeo, weatheredStoneMat);
    cw.position.set(wx, 0, 8.8);
    cw.castShadow = true;
    chapel.add(cw);
    colliders.push({
      id: `chapel_courtyard_wall_${wx}`,
      objectId: `chapel_courtyard_wall_${wx}`,
      shape: 'aabb',
      regionId: 'forgotten_chapel',
      minX: 4 + wx - 1.9,
      maxX: 4 + wx + 1.9,
      minZ: -39 + 8.8 - 0.38,
      maxZ: -39 + 8.8 + 0.38,
      tag: 'fence',
    });
  }
  for (const px of [-9.4, 9.4]) {
    const pillar = new THREE.Mesh(ruinedPillarGeo, stoneSingleMat);
    pillar.position.set(px, 0, 8.6);
    pillar.castShadow = true;
    chapel.add(pillar);
    colliders.push({
      id: `chapel_courtyard_pillar_${px}`,
      objectId: `chapel_courtyard_pillar_${px}`,
      shape: 'circle',
      regionId: 'forgotten_chapel',
      x: 4 + px,
      z: -39 + 8.6,
      radius: 0.45,
      minX: 4 + px - 0.45,
      maxX: 4 + px + 0.45,
      minZ: -39 + 8.6 - 0.45,
      maxZ: -39 + 8.6 + 0.45,
      tag: 'ruin',
    });
  }

  // Statue Gallery: Sculpted Hooded Statues framing the courtyard approach
  const plinthGeo = new THREE.BoxGeometry(1.15, 0.9, 1.15);
  plinthGeo.translate(0, 0.45, 0);
  disposables.push(plinthGeo);
  for (const sx of [-4.2, 4.2]) {
    const statue = new THREE.Group();
    statue.position.set(sx, 0, 8.6);
    const body = new THREE.Mesh(statueHoodedBodyGeo, stoneSingleMat);
    body.position.y = 0.9;
    body.castShadow = true;
    const head = new THREE.Mesh(statueHoodedHeadGeo, stoneSingleMat);
    head.position.y = 2.28;
    head.castShadow = true;
    statue.add(new THREE.Mesh(plinthGeo, stoneSingleMat), body, head);
    chapel.add(statue);
    colliders.push({
      id: `chapel_statue_${sx}`,
      objectId: 'chapel_statue_gallery',
      shape: 'aabb',
      regionId: 'forgotten_chapel',
      minX: 4 + sx - 0.65,
      maxX: 4 + sx + 0.65,
      minZ: -39 + 8.6 - 0.65,
      maxZ: -39 + 8.6 + 0.65,
      tag: 'building',
    });
  }
  BuildingAssetRegistry.registerFootprint({
    id: 'chapel_statue_gallery',
    name: 'Chapel Courtyard Statue Gallery',
    regionId: 'forgotten_chapel',
    category: 'monument',
    position: { x: 4, y: 0, z: -30.4 },
    dimensions: { width: 10.5, depth: 2.0, height: 2.9 },
    rotationY: 0,
    colliderTag: 'building',
    materials: ['stone_brick', 'weathered_stone_wall', 'gothic_arch_relief'],
    landmarkPurpose: 'Paired hooded stone saints guarding the sealed chapel forecourt.',
  });

  // Stone benches flanking outside of courtyard road
  for (const bx of [-4.3, 4.3]) {
    const bench = new THREE.Mesh(benchGeo, stoneSingleMat);
    bench.position.set(bx, 0, 6.2);
    bench.rotation.y = bx < 0 ? 0.25 : -0.25;
    bench.castShadow = true;
    chapel.add(bench);
    colliders.push({
      id: `chapel_bench_${bx}`,
      objectId: `chapel_bench_${bx}`,
      shape: 'obb',
      regionId: 'forgotten_chapel',
      x: 4 + bx,
      z: -39 + 6.2,
      halfWidth: 0.85,
      halfDepth: 0.4,
      rotationY: bx < 0 ? 0.25 : -0.25,
      minX: 4 + bx - 0.9,
      maxX: 4 + bx + 0.9,
      minZ: -39 + 6.2 - 0.45,
      maxZ: -39 + 6.2 + 0.45,
      tag: 'prop',
    });
  }

  // 4-step stone staircase leading up to chapel plinth
  for (let s = 0; s < 4; s++) {
    const stepGeo = new THREE.BoxGeometry(5.8 - s * 0.35, 0.25, 1.0);
    stepGeo.translate(0, 0.125 + s * 0.22, 6.6 - s * 0.85);
    disposables.push(stepGeo);
    const step = new THREE.Mesh(stepGeo, stoneMat);
    step.receiveShadow = true;
    chapel.add(step);
  }

  // Raised chapel plinth
  const chapelBaseGeo = new THREE.BoxGeometry(12.2, 0.9, 8.6);
  chapelBaseGeo.translate(0, 0.45, 0);
  disposables.push(chapelBaseGeo);
  chapel.add(new THREE.Mesh(chapelBaseGeo, weatheredStoneMat));

  // Ancient Religious Shrine with Tabernacle Canopy (-3.4, 0.9, 3.6)
  const altarGroup = new THREE.Group();
  altarGroup.position.set(-3.4, 0.9, 3.6);
  const altarBaseGeo = new THREE.BoxGeometry(1.25, 0.52, 0.95);
  altarBaseGeo.translate(0, 0.26, 0);
  disposables.push(altarBaseGeo);
  altarGroup.add(new THREE.Mesh(altarBaseGeo, stoneSingleMat));
  const altarCrossUp = new THREE.Mesh(crossUpGeo, stoneSingleMat);
  altarCrossUp.position.y = 0.52;
  const altarCrossBar = new THREE.Mesh(crossBarGeo, stoneSingleMat);
  altarCrossBar.position.y = 1.34;
  const shrineCanopy = new THREE.Mesh(assets.getGeometry('chapel_shrine_canopy')!, mossyRoofMat);
  shrineCanopy.castShadow = true;
  altarGroup.add(altarCrossUp, altarCrossBar, shrineCanopy);
  chapel.add(altarGroup);
  BuildingAssetRegistry.registerFootprint({
    id: 'chapel_ancient_shrine',
    name: 'Ancient Religious Shrine',
    regionId: 'forgotten_chapel',
    category: 'shrine',
    position: { x: 0.6, y: 0.9, z: -35.4 },
    dimensions: { width: 1.75, depth: 1.45, height: 2.65 },
    rotationY: 0,
    colliderTag: 'building',
    materials: ['stone_brick', 'mossy_roof_slate'],
    landmarkPurpose: 'Canopied Gothic altar shrine on the western chapel terrace.',
  });

  // Main Gothic Nave
  const naveGeo = new THREE.BoxGeometry(8.6, 4.1, 6.2);
  naveGeo.translate(0, 2.95, -0.6);
  disposables.push(naveGeo);
  const nave = new THREE.Mesh(naveGeo, stoneMat);
  nave.castShadow = true;
  nave.receiveShadow = true;
  chapel.add(nave);

  // Pitched Slate Roof + Stone Crest Finials
  const roof = new THREE.Mesh(hipRoofGeo, roofMat);
  roof.position.set(0, 4.925, -0.6);
  roof.scale.set((5.8 / 0.76) * 1.1, 2.05 / 0.75, (5.8 / 0.76) * 0.82);
  roof.castShadow = true;
  chapel.add(roof);

  const roofCrest = new THREE.Mesh(assets.getGeometry('chapel_roof_crest')!, stoneSingleMat);
  roofCrest.position.set(0, 6.85, -0.6);
  chapel.add(roofCrest);

  // Damaged timber rafters exposed on east roof slope
  const rafterGeo = new THREE.BoxGeometry(2.4, 0.16, 0.18);
  disposables.push(rafterGeo);
  for (let r = 0; r < 3; r++) {
    const rafter = new THREE.Mesh(rafterGeo, woodMat);
    rafter.position.set(2.3, 5.35 - r * 0.2, -0.8 + r * 0.9);
    rafter.rotation.z = -0.48;
    chapel.add(rafter);
  }

  // Twin Gothic bell towers + spires + gargoyles
  const towerGeo = new THREE.BoxGeometry(2.0, 4.6, 2.1);
  towerGeo.translate(0, 2.3, 0);
  disposables.push(towerGeo);
  for (const tx of [-4.8, 4.8]) {
    const tower = new THREE.Mesh(towerGeo, stoneSingleMat);
    tower.position.set(tx, 0.9, 1.3);
    tower.castShadow = true;
    chapel.add(tower);

    const cap = new THREE.Mesh(hipRoofGeo, mossyRoofMat);
    cap.position.set(tx, 5.5, 1.3);
    cap.scale.set(1.5 / 0.76, 1.6 / 0.75, 1.5 / 0.76);
    chapel.add(cap);

    const gargoyle = new THREE.Mesh(gargoyleGeo, stoneSingleMat);
    gargoyle.position.set(tx, 5.42, 2.38);
    gargoyle.castShadow = true;
    chapel.add(gargoyle);
  }

  // Stepped Gothic buttresses bracing the nave sidewalls
  for (const bx of [-4.6, 4.6]) {
    for (const bz of [-0.1, -2.0]) {
      const buttress = new THREE.Mesh(buttressGeo, stoneSingleMat);
      buttress.position.set(bx, 0.9, bz);
      buttress.rotation.y = bx < 0 ? -Math.PI / 2 : Math.PI / 2;
      buttress.castShadow = true;
      chapel.add(buttress);
    }
  }

  // Stained-glass purple lancets + tracery rose window
  const winGeo = new THREE.BoxGeometry(1.05, 2.1, 0.22);
  disposables.push(winGeo);
  for (const wx of [-2.8, 2.8]) {
    const win = new THREE.Mesh(winGeo, windowMat);
    win.position.set(wx, 3.1, 2.65);
    chapel.add(win);
  }
  const roseGeo = new THREE.CylinderGeometry(0.88, 0.88, 0.22, 12);
  roseGeo.rotateX(Math.PI / 2);
  disposables.push(roseGeo);
  const rose = new THREE.Mesh(roseGeo, roseWindowMat);
  rose.position.set(0, 4.65, 2.65);
  chapel.add(rose);

  // Pointed Gothic Porch Arch + Locked Main Entrance & Barrier
  const chapelPorch = new THREE.Mesh(assets.getGeometry('chapel_pointed_porch')!, stoneSingleMat);
  chapelPorch.position.set(0, 0.9, 2.75);
  chapelPorch.castShadow = true;
  chapel.add(chapelPorch);

  const doorGeo = new THREE.BoxGeometry(2.2, 2.55, 0.32);
  disposables.push(doorGeo);
  const chapelDoor = new THREE.Mesh(doorGeo, runeDoorMat);
  chapelDoor.position.set(0, 2.18, 2.65);
  chapel.add(chapelDoor);

  const barrierGeo = new THREE.PlaneGeometry(4.2, 2.9);
  disposables.push(barrierGeo);
  const chapelBarrier = new THREE.Mesh(barrierGeo, barrierMat);
  chapelBarrier.position.set(0, 1.9, 4.1);
  chapelBarrier.renderOrder = RENDER_ORDER.LOCKED_BARRIERS;
  chapel.add(chapelBarrier);
  lockedBarriers.push(chapelBarrier);

  // Broken wing walls
  const wingWallGeo = new THREE.BoxGeometry(4.4, 2.0, 0.9);
  wingWallGeo.translate(0, 1.0, 0);
  disposables.push(wingWallGeo);
  for (const sx of [-8.0, 8.0]) {
    const wing = new THREE.Mesh(wingWallGeo, mossyStoneMat);
    wing.position.set(sx, 0, 2.1);
    wing.castShadow = true;
    chapel.add(wing);
  }

  // Priest tombs flanking chapel grounds
  const priestTombGeo = new THREE.BoxGeometry(1.4, 0.85, 2.2);
  priestTombGeo.translate(0, 0.425, 0);
  disposables.push(priestTombGeo);
  for (const [ptx, ptz] of [[-9.8, 3.8], [9.8, 3.8], [-11.5, 6.2], [11.5, 6.2]]) {
    const tomb = new THREE.Mesh(priestTombGeo, stoneSingleMat);
    tomb.position.set(ptx, 0, ptz);
    tomb.castShadow = true;
    chapel.add(tomb);
    colliders.push({
      id: `priest_tomb_${ptx}_${ptz}`,
      objectId: `priest_tomb_${ptx}_${ptz}`,
      shape: 'aabb',
      regionId: 'forgotten_chapel',
      minX: 4 + ptx - 0.8,
      maxX: 4 + ptx + 0.8,
      minZ: -39 + ptz - 1.2,
      maxZ: -39 + ptz + 1.2,
      tag: 'gravestone',
    });
  }

  // Micro-details
  for (const wx of [-7.5, 7.5]) {
    const panel = new THREE.Mesh(archPanelGeo, archReliefMat);
    panel.position.set(wx, 0, 9.22);
    panel.scale.set(1.1, 0.62, 1);
    chapel.add(panel);
  }
  for (const tx of [-4.8, 4.8]) {
    const towerPanel = new THREE.Mesh(archPanelGeo, archReliefMat);
    towerPanel.position.set(tx, 1.05, 2.38);
    towerPanel.scale.set(0.85, 1.0, 1);
    chapel.add(towerPanel);

    const web = new THREE.Mesh(cobwebGeo, cobwebMat);
    web.position.set(tx + (tx < 0 ? 0.55 : -0.55), 5.05, 2.42);
    web.rotation.z = tx < 0 ? 0 : Math.PI / 2;
    chapel.add(web);
  }

  addCandelabra(chapel, -2.6, 0.9, 4.75);
  addCandelabra(chapel, 2.6, 0.9, 4.75);
  addCandleCluster(chapel, -3.4, 1.42, 3.65, 3);
  addCandleCluster(chapel, 2.1, 0.9, 3.9, 3);

  const chapelUrn = new THREE.Mesh(urnGeo, urnMat);
  chapelUrn.position.set(-2.35, 0.9, 3.4);
  const chapelUrn2 = new THREE.Mesh(urnGeo, urnMat);
  chapelUrn2.position.set(3.6, 0.9, 3.5);
  chapelUrn2.rotation.z = 0.25;
  chapel.add(chapelUrn, chapelUrn2);

  for (const [rx, rz, ry] of [[-6.2, 4.35, 0.6], [6.2, 4.35, -2.5], [-8.8, 8.2, 1.1], [8.8, 8.2, 2.2]]) {
    const root = new THREE.Mesh(rootGeo, rootMat);
    root.position.set(rx, 0.04, rz);
    root.rotation.y = ry;
    chapel.add(root);
  }
  for (const [bx, bz, ry] of [[-6.4, 7.6, 0.3], [6.8, 7.4, -0.5], [-3.1, 7.9, 0.8], [3.3, 7.8, -0.4]]) {
    const rb = new THREE.Mesh(rubbleGeo, stoneSingleMat);
    rb.position.set(bx, 0, bz);
    rb.rotation.y = ry;
    chapel.add(rb);
  }
  for (const [gx, gy, gz, rot] of [[-2.3, 0.915, 3.4, 0.4], [2.4, 0.915, 3.5, -0.8], [-4.9, 0.04, 7.2, 0.2]]) {
    const glassDecal = new THREE.Mesh(decalGlassGeo, decalsMat);
    glassDecal.position.set(gx, gy, gz);
    glassDecal.rotation.y = rot;
    glassDecal.renderOrder = RENDER_ORDER.GROUND_DECALS;
    chapel.add(glassDecal);
  }

  const chapelWarmLight = new THREE.PointLight(0xffb247, 34, 16, 1.45);
  chapelWarmLight.position.set(0, 2.3, 5.1);
  chapel.add(chapelWarmLight);
  const chapelGlow = new THREE.PointLight(0x9a82e8, 22, 19, 1.5);
  chapelGlow.position.set(0, 3.9, 3.2);
  chapel.add(chapelGlow);

  group.add(chapel);
  colliders.push({
    id: 'chapel_main_block',
    objectId: 'forgotten_chapel_main',
    shape: 'aabb',
    regionId: 'forgotten_chapel',
    minX: -6.5,
    maxX: 14.5,
    minZ: -43.8,
    maxZ: -34.4,
    tag: 'locked_gate',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'forgotten_chapel_main',
    name: 'Main Gothic Chapel',
    regionId: 'forgotten_chapel',
    category: 'chapel',
    position: { x: 4, y: 0, z: -39 },
    dimensions: { width: 12.2, depth: 8.6, height: 7.5 },
    rotationY: 0,
    colliderTag: 'locked_gate',
    materials: ['stone_brick_tiled', 'roof_slate', 'chapel_window', 'chapel_rose_window', 'rune_door'],
    landmarkPurpose: 'Twin-towered Gothic sanctuary sealed behind glowing violet wards.',
    futureInteractionHook: 'unlock_chapel_portal',
  });

  // ------------------------------------------------------------------
  // 2. RUINED CHAPEL WING (-11.8, -39.0) - Vaulted Stone Ruin & Collapsed Beams
  // ------------------------------------------------------------------
  const ruinedWing = new THREE.Group();
  ruinedWing.position.set(-11.8, 0, -39.0);
  ruinedWing.rotation.y = 0.08;

  const rwBaseGeo = new THREE.BoxGeometry(5.2, 0.34, 4.2);
  rwBaseGeo.translate(0, 0.17, 0);
  disposables.push(rwBaseGeo);
  ruinedWing.add(new THREE.Mesh(rwBaseGeo, weatheredStoneMat));

  const rwWallBackGeo = new THREE.BoxGeometry(4.8, 2.7, 0.65);
  rwWallBackGeo.translate(0, 1.65, -1.65);
  disposables.push(rwWallBackGeo);
  const rwBack = new THREE.Mesh(rwWallBackGeo, mossyStoneMat);
  rwBack.castShadow = true;
  ruinedWing.add(rwBack);

  const rwSideGeo = new THREE.BoxGeometry(0.65, 2.05, 3.6);
  rwSideGeo.translate(0, 1.3, 0);
  disposables.push(rwSideGeo);
  const rwLeft = new THREE.Mesh(rwSideGeo, weatheredStoneMat);
  rwLeft.position.set(-2.1, 0, 0);
  const rwRight = new THREE.Mesh(rwSideGeo, weatheredStoneMat);
  rwRight.position.set(2.1, 0, -0.35);
  rwRight.scale.set(1, 0.72, 0.75);
  ruinedWing.add(rwLeft, rwRight);

  for (const wx of [-1.2, 1.2]) {
    const rwPanel = new THREE.Mesh(archPanelGeo, archReliefMat);
    rwPanel.position.set(wx, 0.34, -1.28);
    rwPanel.scale.set(0.85, 0.9, 1);
    ruinedWing.add(rwPanel);
  }
  const rwBeamGeo = new THREE.BoxGeometry(4.6, 0.2, 0.24);
  disposables.push(rwBeamGeo);
  const beam1 = new THREE.Mesh(rwBeamGeo, woodMat);
  beam1.position.set(-0.2, 2.35, -0.7);
  beam1.rotation.z = -0.18;
  const beam2 = new THREE.Mesh(rwBeamGeo, woodMat);
  beam2.position.set(0.1, 1.35, 0.8);
  beam2.rotation.set(0.25, 0.3, -0.45);
  ruinedWing.add(beam1, beam2);

  const rwGlass = new THREE.Mesh(decalGlassGeo, decalsMat);
  rwGlass.position.set(0, 0.355, 0.5);
  rwGlass.renderOrder = RENDER_ORDER.GROUND_DECALS;
  const rwRubble = new THREE.Mesh(rubbleGeo, mossyStoneMat);
  rwRubble.position.set(1.3, 0.34, 1.1);
  ruinedWing.add(rwGlass, rwRubble);

  group.add(ruinedWing);
  colliders.push({
    id: 'chapel_ruined_wing',
    objectId: 'forgotten_chapel_ruined_wing',
    shape: 'obb',
    regionId: 'forgotten_chapel',
    x: -11.8,
    z: -39.0,
    halfWidth: 2.6,
    halfDepth: 2.1,
    rotationY: 0.08,
    minX: -14.5,
    maxX: -9.1,
    minZ: -41.2,
    maxZ: -36.8,
    tag: 'ruin',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'forgotten_chapel_ruined_wing',
    name: 'Ruined Chapel Wing',
    regionId: 'forgotten_chapel',
    category: 'ruin',
    position: { x: -11.8, y: 0, z: -39.0 },
    dimensions: { width: 5.2, depth: 4.2, height: 3.1 },
    rotationY: 0.08,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'mossy_grave_stone', 'gothic_arch_relief', 'wood_plank'],
    landmarkPurpose: 'Collapsed vaulted cloister wing strewn with roof timbers and stained glass.',
  });

  // ------------------------------------------------------------------
  // 3. BROKEN BELL TOWER (17.5, -38.8) - Standalone Ruined Belfry
  // ------------------------------------------------------------------
  const bellTower = new THREE.Group();
  bellTower.position.set(17.5, 0, -38.8);
  bellTower.rotation.y = -0.14;

  const btBaseGeo = new THREE.BoxGeometry(3.2, 0.4, 3.2);
  btBaseGeo.translate(0, 0.2, 0);
  disposables.push(btBaseGeo);
  bellTower.add(new THREE.Mesh(btBaseGeo, weatheredStoneMat));

  const btShaftGeo = new THREE.BoxGeometry(2.55, 3.6, 2.55);
  btShaftGeo.translate(0, 2.2, 0);
  disposables.push(btShaftGeo);
  const btShaft = new THREE.Mesh(btShaftGeo, stoneMat);
  btShaft.castShadow = true;
  bellTower.add(btShaft);

  const btCrown = new THREE.Mesh(assets.getGeometry('chapel_broken_tower_crown')!, mossyStoneMat);
  btCrown.position.set(0, 4.0, 0);
  btCrown.castShadow = true;
  bellTower.add(btCrown);

  const btPanel = new THREE.Mesh(archPanelGeo, archReliefMat);
  btPanel.position.set(0, 0.85, 1.3);
  btPanel.scale.set(0.95, 1.1, 1);
  const btWeb = new THREE.Mesh(cobwebGeo, cobwebMat);
  btWeb.position.set(0.75, 3.55, 1.32);
  const btLantern = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
  btLantern.position.set(-1.1, 2.05, 1.35);
  const btRubble = new THREE.Mesh(rubbleGeo, roofMat);
  btRubble.position.set(1.65, 0, 1.15);
  bellTower.add(btPanel, btWeb, btLantern, btRubble);

  group.add(bellTower);
  colliders.push({
    id: 'chapel_broken_bell_tower',
    objectId: 'forgotten_chapel_bell_tower',
    shape: 'obb',
    regionId: 'forgotten_chapel',
    x: 17.5,
    z: -38.8,
    halfWidth: 1.65,
    halfDepth: 1.65,
    rotationY: -0.14,
    minX: 15.8,
    maxX: 19.2,
    minZ: -40.5,
    maxZ: -37.1,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'forgotten_chapel_bell_tower',
    name: 'Broken Bell Tower',
    regionId: 'forgotten_chapel',
    category: 'chapel',
    position: { x: 17.5, y: 0, z: -38.8 },
    dimensions: { width: 3.2, depth: 3.2, height: 5.8 },
    rotationY: -0.14,
    colliderTag: 'building',
    materials: ['stone_brick_tiled', 'weathered_stone_wall', 'mossy_grave_stone', 'roof_slate'],
    landmarkPurpose: 'Shattered stone belfry standing east of the main Gothic chapel.',
  });
}
