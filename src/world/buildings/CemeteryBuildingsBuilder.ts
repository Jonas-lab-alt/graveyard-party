import * as THREE from 'three';
import { BuildingAssetRegistry } from '../../assets/buildings/BuildingAssetRegistry';
import { BuildingBuildContext } from './BuildingBuilderContext';

export function buildOldCemeteryBuildings(ctx: BuildingBuildContext): void {
  const { group, assets, disposables, colliders, addCandleCluster } = ctx;

  const stoneMat = assets.getMaterial('stone_brick_tiled')!;
  const stoneSingleMat = assets.getMaterial('stone_brick')!;
  const mossyStoneMat = assets.getMaterial('mossy_grave_stone')!;
  const weatheredStoneMat = assets.getMaterial('weathered_stone_wall')!;
  const roofMat = assets.getMaterial('roof_slate')!;
  const mossyRoofMat = assets.getMaterial('mossy_roof_slate')!;
  const woodMat = assets.getMaterial('wood_plank')!;
  const agedTimberMat = assets.getMaterial('aged_timber_wall')!;
  const shingleMat = assets.getMaterial('wood_shingle_roof')!;
  const plasterMat = assets.getMaterial('timber_frame_plaster')!;
  const ironMat = assets.getMaterial('iron_forged')!;
  const archReliefMat = assets.getMaterial('gothic_arch_relief')!;
  const gateMat = assets.getMaterial('mausoleum_gate_alpha')!;
  const plaqueMat = assets.getMaterial('cemetery_plaque')!;
  const lanternCyanMat = assets.getMaterial('lantern_cyan')!;
  const lanternWarmMat = assets.getMaterial('lantern_warm')!;
  const urnMat = assets.getMaterial('urn_clay')!;
  const skullMat = assets.getMaterial('skull_bone')!;
  const cobwebMat = assets.getMaterial('cobweb_alpha')!;
  const rootMat = assets.getMaterial('root_gnarled')!;

  const gatePlaneGeo = assets.getGeometry('mausoleum_gate_plane')!;
  const archPanelGeo = assets.getGeometry('arch_panel')!;
  const urnGeo = assets.getGeometry('urn_pot')!;
  const skullGeo = assets.getGeometry('skull_cranium')!;
  const cobwebGeo = assets.getGeometry('cobweb_plane')!;
  const rootGeo = assets.getGeometry('root_tendril')!;
  const plaqueGeo = assets.getGeometry('cemetery_plaque_plane')!;
  const doorFrameGeo = assets.getGeometry('bldg_stone_doorframe')!;
  const hipRoofGeo = assets.getGeometry('bldg_hip_roof_unit')!;
  const steppedPlinthGeo = assets.getGeometry('bldg_stepped_plinth_unit')!;
  const lanternGlassGeo = assets.getGeometry('lantern_glass')!;
  const rubbleGeo = assets.getGeometry('rubble_brick')!;

  // ------------------------------------------------------------------
  // 1. ANCIENT FAMILY MAUSOLEUM (-46, -15) - Portico columns + Pyramid Slate Roof
  // ------------------------------------------------------------------
  const buildFamilyMausoleum = (
    mx: number,
    mz: number,
    ry: number,
    id: string,
    label: string,
    scale = 1.0
  ) => {
    const m = new THREE.Group();
    m.position.set(mx, 0, mz);
    m.rotation.y = ry;
    m.scale.setScalar(scale);

    const baseGeo = new THREE.BoxGeometry(4.6, 0.4, 3.9);
    baseGeo.translate(0, 0.2, 0);
    disposables.push(baseGeo);
    m.add(new THREE.Mesh(baseGeo, mossyStoneMat));

    const bodyGeo = new THREE.BoxGeometry(3.9, 2.55, 3.2);
    bodyGeo.translate(0, 1.65, 0);
    disposables.push(bodyGeo);
    const body = new THREE.Mesh(bodyGeo, stoneMat);
    body.castShadow = true;
    body.receiveShadow = true;
    m.add(body);

    const colGeo = new THREE.CylinderGeometry(0.18, 0.22, 2.35, 6);
    colGeo.translate(0, 1.55, 0);
    disposables.push(colGeo);
    for (const cx of [-1.25, 1.25]) {
      const col = new THREE.Mesh(colGeo, stoneSingleMat);
      col.position.set(cx, 0, 1.72);
      col.castShadow = true;
      m.add(col);
    }

    const mRoof = new THREE.Mesh(hipRoofGeo, mossyRoofMat);
    mRoof.position.set(0, 2.9, 0);
    mRoof.scale.set((3.05 / 0.76) * 1.1, 1.6 / 0.75, (3.05 / 0.76) * 0.9);
    mRoof.castShadow = true;
    m.add(mRoof);

    const mDoor = new THREE.Mesh(gatePlaneGeo, gateMat);
    mDoor.position.set(0, 0.4, 1.63);
    m.add(mDoor);

    const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
    plaque.position.set(0, 2.68, 1.64);
    m.add(plaque);

    const mLantern = new THREE.Mesh(lanternGlassGeo, lanternCyanMat);
    mLantern.position.set(1.48, 2.05, 1.75);
    m.add(mLantern);

    for (const sx of [-1.98, 1.98]) {
      const sidePanel = new THREE.Mesh(archPanelGeo, archReliefMat);
      sidePanel.position.set(sx, 0.4, 0);
      sidePanel.rotation.y = sx < 0 ? -Math.PI / 2 : Math.PI / 2;
      sidePanel.scale.set(0.95, 0.95, 1);
      m.add(sidePanel);

      const mRoot = new THREE.Mesh(rootGeo, rootMat);
      mRoot.position.set(sx, 0.04, 0.6);
      mRoot.rotation.y = sx < 0 ? 0.6 : -2.5;
      m.add(mRoot);
    }

    const mWeb = new THREE.Mesh(cobwebGeo, cobwebMat);
    mWeb.position.set(-1.35, 2.24, 1.66);
    mWeb.scale.set(0.85, 0.85, 1);
    m.add(mWeb);

    addCandleCluster(m, -1.25, 0.4, 1.85, 2);
    const mUrn = new THREE.Mesh(urnGeo, urnMat);
    mUrn.position.set(1.45, 0.4, 1.82);
    const mSkull = new THREE.Mesh(skullGeo, skullMat);
    mSkull.position.set(-1.6, 0.4, 1.85);
    mSkull.rotation.y = 0.4;
    const mCandleLight = new THREE.PointLight(0xffaa44, 12, 9, 1.5);
    mCandleLight.position.set(-1.25, 1.15, 2.15);
    m.add(mUrn, mSkull, mCandleLight);

    group.add(m);
    colliders.push({
      id,
      objectId: id,
      shape: 'obb',
      regionId: 'old_cemetery',
      x: mx,
      z: mz,
      halfWidth: 2.3 * scale,
      halfDepth: 1.95 * scale,
      rotationY: ry,
      minX: mx - 2.3 * scale,
      maxX: mx + 2.3 * scale,
      minZ: mz - 2.0 * scale,
      maxZ: mz + 2.0 * scale,
      tag: 'building',
    });
    BuildingAssetRegistry.registerFootprint({
      id,
      name: label,
      regionId: 'old_cemetery',
      category: 'mausoleum',
      position: { x: mx, y: 0, z: mz },
      dimensions: { width: 4.6 * scale, depth: 3.9 * scale, height: 4.5 * scale },
      rotationY: ry,
      colliderTag: 'building',
      materials: ['stone_brick_tiled', 'mossy_grave_stone', 'mossy_roof_slate', 'mausoleum_gate_alpha'],
      landmarkPurpose: 'Ancient family burial vault overlooking cemetery plots.',
      futureInteractionHook: 'read_mausoleum_plaque',
    });
  };

  buildFamilyMausoleum(-46, -15, 0.14, 'cemetery_mausoleum_n', 'Warden Family Mausoleum', 1.0);
  buildFamilyMausoleum(-31.5, -24, -0.25, 'cemetery_mausoleum_ne', 'Ashen Ridge Mausoleum', 0.92);

  // ------------------------------------------------------------------
  // 2. SUNKEN BARREL-VAULT STONE CRYPT (-55, 4) - Distinct Barrel-Vaulted Silhouette
  // ------------------------------------------------------------------
  const buildBarrelCrypt = (cx: number, cz: number, ry: number, id: string, label: string) => {
    const c = new THREE.Group();
    c.position.set(cx, 0, cz);
    c.rotation.y = ry;

    const plinthGeo = new THREE.BoxGeometry(4.3, 0.35, 3.8);
    plinthGeo.translate(0, 0.175, 0);
    disposables.push(plinthGeo);
    c.add(new THREE.Mesh(plinthGeo, weatheredStoneMat));

    const bodyGeo = new THREE.BoxGeometry(3.6, 1.85, 3.3);
    bodyGeo.translate(0, 1.25, 0);
    disposables.push(bodyGeo);
    const body = new THREE.Mesh(bodyGeo, mossyStoneMat);
    body.castShadow = true;
    body.receiveShadow = true;
    c.add(body);

    const barrelRoof = new THREE.Mesh(assets.getGeometry('cemetery_barrel_roof')!, mossyRoofMat);
    barrelRoof.position.set(0, 2.15, 0);
    barrelRoof.castShadow = true;
    c.add(barrelRoof);

    // Recessed door frame & wrought-iron gate
    const frame = new THREE.Mesh(doorFrameGeo, stoneSingleMat);
    frame.position.set(0, 0.35, 1.68);
    c.add(frame);

    const gate = new THREE.Mesh(gatePlaneGeo, gateMat);
    gate.position.set(0, 0.35, 1.66);
    gate.scale.set(0.88, 0.85, 1);
    c.add(gate);

    const lantern = new THREE.Mesh(lanternGlassGeo, lanternCyanMat);
    lantern.position.set(-1.35, 1.75, 1.82);
    c.add(lantern);

    // Broken masonry stones beside the sunken vault walls
    for (const [rx, rz] of [[-1.95, 1.4], [1.95, -1.2]]) {
      const rb = new THREE.Mesh(rubbleGeo, weatheredStoneMat);
      rb.position.set(rx, 0, rz);
      rb.rotation.y = rx * 0.4;
      c.add(rb);
    }

    addCandleCluster(c, 1.2, 0.35, 1.85, 2);
    group.add(c);
    colliders.push({
      id,
      objectId: id,
      shape: 'obb',
      regionId: 'old_cemetery',
      x: cx,
      z: cz,
      halfWidth: 2.15,
      halfDepth: 1.9,
      rotationY: ry,
      minX: cx - 2.2,
      maxX: cx + 2.2,
      minZ: cz - 1.9,
      maxZ: cz + 1.9,
      tag: 'building',
    });
    BuildingAssetRegistry.registerFootprint({
      id,
      name: label,
      regionId: 'old_cemetery',
      category: 'crypt',
      position: { x: cx, y: 0, z: cz },
      dimensions: { width: 4.3, depth: 3.8, height: 3.45 },
      rotationY: ry,
      colliderTag: 'building',
      materials: ['mossy_grave_stone', 'weathered_stone_wall', 'mossy_roof_slate', 'mausoleum_gate_alpha'],
      landmarkPurpose: 'Low barrel-vaulted family crypt with mossy masonry.',
      futureInteractionHook: 'examine_tomb_door',
    });
  };

  buildBarrelCrypt(-55, 4, 0.42, 'cemetery_mausoleum_w', 'Sunken Ironwright Tomb');
  buildBarrelCrypt(-56.5, 12.6, 0.35, 'cemetery_stone_crypt_sw', 'Old Stone Crypt');

  // ------------------------------------------------------------------
  // 3. OLD BURIAL CHAPEL (-28.0, -19.5) - Small Gothic Chapel with Bell Gablet
  // ------------------------------------------------------------------
  const burialChapel = new THREE.Group();
  burialChapel.position.set(-28.0, 0, -19.5);
  burialChapel.rotation.y = 0.22;

  const bcPlinthGeo = new THREE.BoxGeometry(4.4, 0.36, 5.2);
  bcPlinthGeo.translate(0, 0.18, 0);
  disposables.push(bcPlinthGeo);
  burialChapel.add(new THREE.Mesh(bcPlinthGeo, weatheredStoneMat));

  const bcWallGeo = new THREE.BoxGeometry(3.8, 2.5, 4.5);
  bcWallGeo.translate(0, 1.6, 0);
  disposables.push(bcWallGeo);
  const bcWalls = new THREE.Mesh(bcWallGeo, mossyStoneMat);
  bcWalls.castShadow = true;
  bcWalls.receiveShadow = true;
  burialChapel.add(bcWalls);

  const bcRoof = new THREE.Mesh(assets.getGeometry('cemetery_burial_chapel_roof')!, roofMat);
  bcRoof.position.set(0, 2.82, 0);
  bcRoof.castShadow = true;
  burialChapel.add(bcRoof);

  const bcFrame = new THREE.Mesh(doorFrameGeo, stoneSingleMat);
  bcFrame.position.set(0, 0.36, 2.3);
  const bcGate = new THREE.Mesh(gatePlaneGeo, gateMat);
  bcGate.position.set(0, 0.36, 2.28);
  burialChapel.add(bcFrame, bcGate);

  for (const sx of [-1.95, 1.95]) {
    const panel = new THREE.Mesh(archPanelGeo, archReliefMat);
    panel.position.set(sx, 0.36, 0);
    panel.rotation.y = sx < 0 ? -Math.PI / 2 : Math.PI / 2;
    burialChapel.add(panel);
  }
  const bcLantern = new THREE.Mesh(lanternGlassGeo, lanternCyanMat);
  bcLantern.position.set(1.28, 1.95, 2.42);
  burialChapel.add(bcLantern);
  addCandleCluster(burialChapel, -1.25, 0.36, 2.42, 3);
  const bcLight = new THREE.PointLight(0x2dd4bf, 14, 11, 1.5);
  bcLight.position.set(0, 2.1, 3.0);
  burialChapel.add(bcLight);

  group.add(burialChapel);
  colliders.push({
    id: 'cemetery_burial_chapel',
    objectId: 'cemetery_burial_chapel',
    shape: 'obb',
    regionId: 'old_cemetery',
    x: -28.0,
    z: -19.5,
    halfWidth: 2.2,
    halfDepth: 2.6,
    rotationY: 0.22,
    minX: -30.3,
    maxX: -25.7,
    minZ: -22.2,
    maxZ: -16.8,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'cemetery_burial_chapel',
    name: 'Old Burial Chapel',
    regionId: 'old_cemetery',
    category: 'chapel',
    position: { x: -28.0, y: 0, z: -19.5 },
    dimensions: { width: 4.4, depth: 5.2, height: 4.9 },
    rotationY: 0.22,
    colliderTag: 'building',
    materials: ['mossy_grave_stone', 'weathered_stone_wall', 'roof_slate', 'gothic_arch_relief'],
    landmarkPurpose: 'Weathered funerary chapel with bell gablet overlooking the northern plots.',
  });

  // ------------------------------------------------------------------
  // 4. ABANDONED MORTUARY (-55.2, -20.5) - Timber-and-Stone House with Boarded Shutters
  // ------------------------------------------------------------------
  const mortuary = new THREE.Group();
  mortuary.position.set(-55.2, 0, -20.5);
  mortuary.rotation.y = 0.16;

  const mortBaseGeo = new THREE.BoxGeometry(4.6, 0.35, 3.8);
  mortBaseGeo.translate(0, 0.175, 0);
  disposables.push(mortBaseGeo);
  mortuary.add(new THREE.Mesh(mortBaseGeo, weatheredStoneMat));

  const mortLowerGeo = new THREE.BoxGeometry(4.1, 1.35, 3.3);
  mortLowerGeo.translate(0, 1.025, 0);
  disposables.push(mortLowerGeo);
  mortuary.add(new THREE.Mesh(mortLowerGeo, mossyStoneMat));

  const mortUpperGeo = new THREE.BoxGeometry(4.2, 1.15, 3.4);
  mortUpperGeo.translate(0, 2.275, 0);
  disposables.push(mortUpperGeo);
  const mortUpper = new THREE.Mesh(mortUpperGeo, plasterMat);
  mortUpper.castShadow = true;
  mortuary.add(mortUpper);

  const mortRoof = new THREE.Mesh(assets.getGeometry('bldg_gable_roof_unit')!, shingleMat);
  mortRoof.position.set(0, 2.85, 0);
  mortRoof.scale.set(4.5, 1.75, 3.8);
  mortRoof.castShadow = true;
  mortuary.add(mortRoof);

  const mortDoorGeo = new THREE.BoxGeometry(1.15, 1.85, 0.18);
  mortDoorGeo.translate(0, 1.25, 1.66);
  disposables.push(mortDoorGeo);
  mortuary.add(new THREE.Mesh(mortDoorGeo, agedTimberMat));

  const shutterGeo = new THREE.BoxGeometry(0.75, 0.65, 0.14);
  disposables.push(shutterGeo);
  for (const sx of [-1.25, 1.25]) {
    const sh = new THREE.Mesh(shutterGeo, woodMat);
    sh.position.set(sx, 1.95, 1.74);
    sh.rotation.z = sx < 0 ? 0.08 : -0.12;
    mortuary.add(sh);
  }

  group.add(mortuary);
  colliders.push({
    id: 'cemetery_mortuary',
    objectId: 'cemetery_mortuary',
    shape: 'obb',
    regionId: 'old_cemetery',
    x: -55.2,
    z: -20.5,
    halfWidth: 2.3,
    halfDepth: 1.9,
    rotationY: 0.16,
    minX: -57.6,
    maxX: -52.8,
    minZ: -22.5,
    maxZ: -18.5,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'cemetery_mortuary',
    name: 'Abandoned Mortuary',
    regionId: 'old_cemetery',
    category: 'chapel',
    position: { x: -55.2, y: 0, z: -20.5 },
    dimensions: { width: 4.6, depth: 3.8, height: 4.1 },
    rotationY: 0.16,
    colliderTag: 'building',
    materials: ['mossy_grave_stone', 'timber_frame_plaster', 'wood_shingle_roof', 'aged_timber_wall'],
    landmarkPurpose: 'Half-timbered stone mortuary with boarded windows on the NW burial ridge.',
  });

  // ------------------------------------------------------------------
  // 5. CEMETERY GUARDIAN MONUMENT (-34.2, 8.8) - Upgraded Tiered Ossuary Pedestal & Guardians
  // ------------------------------------------------------------------
  const obeliskGroup = new THREE.Group();
  obeliskGroup.position.set(-34.2, 0, 8.8);
  const obBase1Geo = new THREE.BoxGeometry(2.6, 0.36, 2.6);
  obBase1Geo.translate(0, 0.18, 0);
  disposables.push(obBase1Geo);
  obeliskGroup.add(new THREE.Mesh(obBase1Geo, weatheredStoneMat));

  const obBase2Geo = new THREE.BoxGeometry(1.95, 0.44, 1.95);
  obBase2Geo.translate(0, 0.58, 0);
  disposables.push(obBase2Geo);
  obeliskGroup.add(new THREE.Mesh(obBase2Geo, mossyStoneMat));

  const obShaftGeo = new THREE.CylinderGeometry(0.42, 0.72, 3.2, 4);
  obShaftGeo.rotateY(Math.PI / 4);
  obShaftGeo.translate(0, 2.4, 0);
  disposables.push(obShaftGeo);
  const shaft = new THREE.Mesh(obShaftGeo, stoneSingleMat);
  shaft.castShadow = true;
  obeliskGroup.add(shaft);

  const monPlaque = new THREE.Mesh(plaqueGeo, plaqueMat);
  monPlaque.position.set(0, 1.35, 0.65);
  obeliskGroup.add(monPlaque);

  addCandleCluster(obeliskGroup, 0.85, 0.8, 0.85, 3);
  const obSkull = new THREE.Mesh(skullGeo, skullMat);
  obSkull.position.set(-0.85, 0.8, 0.88);
  obSkull.rotation.y = -0.35;
  const obLight = new THREE.PointLight(0xffaa44, 13, 10, 1.5);
  obLight.position.set(0.8, 1.8, 1.2);
  obeliskGroup.add(obSkull, obLight);
  group.add(obeliskGroup);
  colliders.push({
    id: 'cemetery_ossuary',
    objectId: 'cemetery_guardian_monument',
    shape: 'aabb',
    regionId: 'old_cemetery',
    minX: -35.6,
    maxX: -32.8,
    minZ: 7.4,
    maxZ: 10.2,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'cemetery_guardian_monument',
    name: 'Cemetery Guardian Monument (Pale Ash)',
    regionId: 'old_cemetery',
    category: 'monument',
    position: { x: -34.2, y: 0, z: 8.8 },
    dimensions: { width: 2.6, depth: 2.6, height: 4.0 },
    rotationY: 0,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'mossy_grave_stone', 'stone_brick', 'cemetery_plaque'],
    landmarkPurpose: 'Central ossuary obelisk marking the oldest graves of the frontier.',
    futureInteractionHook: 'read_inscription',
  });

  // ------------------------------------------------------------------
  // 6. MEMORIAL SHRINE (-35.8, 9.2 -> offset to -36.4, 5.2 wait check! Let's place at -36.5, 1.2? No, check roads: -36, 5.5 had minRoadDist 3.81 and no props at -36, 5.5 -> wait -36.5, 5.2 has grave at -36.5, 5.2! Let's put Memorial Shrine at -26.5, 1.6 where main_hearth_to_cemetery is at z=-0.5 -> wait (-26.5, 3.2)!)
  // Let's check: graves in Cluster C start at z=6.2, main_hearth_to_cemetery is at z=-0.5..0.8 (hw=2.05 -> z up to +1.8). So z = 4.0 at x = -25.0 is completely clear of roads and graves!
  // ------------------------------------------------------------------
  const shrine = new THREE.Group();
  shrine.position.set(-25.2, 0, 3.9);
  shrine.rotation.y = -0.18;
  const shBase = new THREE.Mesh(steppedPlinthGeo, weatheredStoneMat);
  shBase.scale.set(2.2, 0.85, 2.2);
  shrine.add(shBase);
  const shPostGeo = new THREE.BoxGeometry(0.24, 1.55, 0.24);
  shPostGeo.translate(0, 0.775, 0);
  disposables.push(shPostGeo);
  for (const [px, pz] of [[-0.78, -0.78], [0.78, -0.78], [-0.78, 0.78], [0.78, 0.78]]) {
    const p = new THREE.Mesh(shPostGeo, stoneSingleMat);
    p.position.set(px, 0.34, pz);
    shrine.add(p);
  }
  const shDome = new THREE.Mesh(assets.getGeometry('cemetery_shrine_dome')!, mossyRoofMat);
  shDome.position.set(0, 1.88, 0);
  shDome.castShadow = true;
  shrine.add(shDome);
  const shTabletGeo = new THREE.BoxGeometry(0.75, 0.95, 0.28);
  shTabletGeo.translate(0, 0.82, -0.15);
  disposables.push(shTabletGeo);
  shrine.add(new THREE.Mesh(shTabletGeo, plaqueMat));
  addCandleCluster(shrine, 0, 0.34, 0.32, 3);
  group.add(shrine);
  colliders.push({
    id: 'cemetery_memorial_shrine',
    objectId: 'cemetery_memorial_shrine',
    shape: 'obb',
    regionId: 'old_cemetery',
    x: -25.2,
    z: 3.9,
    halfWidth: 1.15,
    halfDepth: 1.15,
    rotationY: -0.18,
    minX: -26.4,
    maxX: -24.0,
    minZ: 2.7,
    maxZ: 5.1,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'cemetery_memorial_shrine',
    name: 'Cemetery Memorial Shrine',
    regionId: 'old_cemetery',
    category: 'shrine',
    position: { x: -25.2, y: 0, z: 3.9 },
    dimensions: { width: 2.2, depth: 2.2, height: 3.55 },
    rotationY: -0.18,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'mossy_roof_slate', 'cemetery_plaque'],
    landmarkPurpose: 'Domed roadside memorial pavilion honoring fallen cemetery wardens.',
  });

  // ------------------------------------------------------------------
  // 7. CEMETERY WATCH SHELTER (-20.8, 3.6) - Timber & Stone Caretaker Post
  // ------------------------------------------------------------------
  const watchShelter = new THREE.Group();
  watchShelter.position.set(-20.8, 0, 3.6);
  watchShelter.rotation.y = -0.3;
  const wsBaseGeo = new THREE.BoxGeometry(2.9, 0.28, 2.5);
  wsBaseGeo.translate(0, 0.14, 0);
  disposables.push(wsBaseGeo);
  watchShelter.add(new THREE.Mesh(wsBaseGeo, weatheredStoneMat));

  const wsWallGeo = new THREE.BoxGeometry(2.6, 1.75, 0.22);
  wsWallGeo.translate(0, 1.15, -1.05);
  disposables.push(wsWallGeo);
  watchShelter.add(new THREE.Mesh(wsWallGeo, mossyStoneMat));

  const wsPostGeo = new THREE.BoxGeometry(0.2, 1.75, 0.2);
  wsPostGeo.translate(0, 1.15, 0);
  disposables.push(wsPostGeo);
  for (const px of [-1.1, 1.1]) {
    const p = new THREE.Mesh(wsPostGeo, agedTimberMat);
    p.position.set(px, 0, 0.95);
    watchShelter.add(p);
  }
  const wsRoof = new THREE.Mesh(assets.getGeometry('cemetery_shelter_roof')!, shingleMat);
  wsRoof.position.set(0, 2.02, 0);
  wsRoof.rotation.y = Math.PI / 2;
  wsRoof.castShadow = true;
  watchShelter.add(wsRoof);

  const wsLantern = new THREE.Mesh(lanternGlassGeo, lanternWarmMat);
  wsLantern.position.set(-1.12, 1.65, 1.12);
  watchShelter.add(wsLantern);

  group.add(watchShelter);
  colliders.push({
    id: 'cemetery_watch_shelter',
    objectId: 'cemetery_watch_shelter',
    shape: 'obb',
    regionId: 'old_cemetery',
    x: -20.8,
    z: 3.6,
    halfWidth: 1.45,
    halfDepth: 1.25,
    rotationY: -0.3,
    minX: -22.3,
    maxX: -19.3,
    minZ: 2.3,
    maxZ: 4.9,
    tag: 'building',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'cemetery_watch_shelter',
    name: 'Cemetery Watch Shelter',
    regionId: 'old_cemetery',
    category: 'shelter',
    position: { x: -20.8, y: 0, z: 3.6 },
    dimensions: { width: 2.9, depth: 2.5, height: 2.65 },
    rotationY: -0.3,
    colliderTag: 'building',
    materials: ['weathered_stone_wall', 'mossy_grave_stone', 'aged_timber_wall', 'wood_shingle_roof'],
    landmarkPurpose: 'Weathered caretaker watch post near the eastern cemetery gate.',
  });
}
