import * as THREE from 'three';
import { BuildingAssetRegistry } from '../../assets/buildings/BuildingAssetRegistry';
import { BuildingBuildContext } from './BuildingBuilderContext';
import { RENDER_ORDER } from '../../rendering/RenderOrder';

export function buildSealedCryptBuildings(ctx: BuildingBuildContext): void {
  const { group, assets, disposables, colliders, lockedBarriers, addCandleCluster, addCandelabra } = ctx;

  const stoneMat = assets.getMaterial('stone_brick_tiled')!;
  const stoneSingleMat = assets.getMaterial('stone_brick')!;
  const weatheredStoneMat = assets.getMaterial('weathered_stone_wall')!;
  const mossyStoneMat = assets.getMaterial('mossy_grave_stone')!;
  const roofMat = assets.getMaterial('roof_slate')!;
  const mossyRoofMat = assets.getMaterial('mossy_roof_slate')!;
  const cliffMat = assets.getMaterial('cliff_rock')!;
  const runeDoorMat = assets.getMaterial('rune_door')!;
  const runeStoneMat = assets.getMaterial('ancient_rune_stone')!;
  const crystalPurpleMat = assets.getMaterial('crystal_purple')!;
  const barrierMat = assets.getMaterial('lock_barrier')!;
  const ironMat = assets.getMaterial('iron_forged')!;
  const archReliefMat = assets.getMaterial('gothic_arch_relief')!;
  const gateMat = assets.getMaterial('mausoleum_gate_alpha')!;
  const lanternPurpleMat = assets.getMaterial('lantern_purple')!;
  const urnMat = assets.getMaterial('urn_clay')!;
  const skullMat = assets.getMaterial('skull_bone')!;
  const cobwebMat = assets.getMaterial('cobweb_alpha')!;
  const rootMat = assets.getMaterial('root_gnarled')!;
  const decalsMat = assets.getMaterial('ground_decals_atlas')!;

  const ruinedPillarGeo = assets.getGeometry('pillar_ruined')!;
  const brazierGeo = assets.getGeometry('brazier_bowl')!;
  const rockGeo = assets.getGeometry('rock_chunk')!;
  const crystalClusterGeo = assets.getGeometry('crystal_cluster')!;
  const urnGeo = assets.getGeometry('urn_pot')!;
  const skullGeo = assets.getGeometry('skull_cranium')!;
  const cobwebGeo = assets.getGeometry('cobweb_plane')!;
  const archPanelGeo = assets.getGeometry('arch_panel')!;
  const rootGeo = assets.getGeometry('root_tendril')!;
  const rubbleGeo = assets.getGeometry('rubble_brick')!;
  const gatePlaneGeo = assets.getGeometry('mausoleum_gate_plane')!;
  const statueHoodedBodyGeo = assets.getGeometry('statue_hooded_body')!;
  const statueHoodedHeadGeo = assets.getGeometry('statue_hooded_head')!;
  const decalRuneGeo = assets.getGeometry('decal_rune')!;
  const lanternGlassGeo = assets.getGeometry('lantern_glass')!;
  const hipRoofGeo = assets.getGeometry('bldg_hip_roof_unit')!;

  // ------------------------------------------------------------------
  // 1. GRAND SEALED CRYPT & BURIAL HALL ENTRANCE (-40, -41)
  // ------------------------------------------------------------------
  const crypt = new THREE.Group();
  crypt.position.set(-40, 0, -41);

  for (const [cx, cy, cz, sx, sy, sz] of [
    [0, 1.8, -1.8, 3.2, 2.2, 2.0],
    [-3.4, 1.2, -1.2, 2.2, 1.5, 1.7],
    [3.4, 1.2, -1.2, 2.2, 1.5, 1.7],
  ]) {
    const crag = new THREE.Mesh(rockGeo, cliffMat);
    crag.position.set(cx, cy, cz);
    crag.scale.set(sx, sy, sz);
    crag.rotation.y = cx * 0.25;
    crag.castShadow = true;
    crag.receiveShadow = true;
    crypt.add(crag);
  }
  for (const [px, py, pz, rz] of [[-4.8, 1.4, 0.2, 0.35], [4.8, 1.3, 0.3, -0.38]]) {
    const pCrystal = new THREE.Mesh(crystalClusterGeo, crystalPurpleMat);
    pCrystal.position.set(px, py, pz);
    pCrystal.rotation.z = rz;
    pCrystal.scale.set(0.85, 0.95, 0.85);
    crypt.add(pCrystal);
  }

  // Tomb facade + cornice + triangular carved pediment gable
  const cryptFacadeGeo = new THREE.BoxGeometry(6.4, 3.8, 2.6);
  cryptFacadeGeo.translate(0, 1.9, 1.0);
  disposables.push(cryptFacadeGeo);
  const cryptFacade = new THREE.Mesh(cryptFacadeGeo, stoneMat);
  cryptFacade.castShadow = true;
  crypt.add(cryptFacade);

  const corniceGeo = new THREE.BoxGeometry(7.0, 0.45, 3.0);
  corniceGeo.translate(0, 3.95, 1.0);
  disposables.push(corniceGeo);
  crypt.add(new THREE.Mesh(corniceGeo, roofMat));

  const pediment = new THREE.Mesh(assets.getGeometry('crypt_pediment_gable')!, mossyRoofMat);
  pediment.position.set(0, 4.18, 1.0);
  pediment.castShadow = true;
  crypt.add(pediment);

  // Carved Burial Hall Frame + Columns + Locked Rune Doors
  const hallFrame = new THREE.Mesh(assets.getGeometry('crypt_hall_frame')!, runeStoneMat);
  hallFrame.position.set(0, 0.45, 2.38);
  crypt.add(hallFrame);

  const cryptColGeo = new THREE.CylinderGeometry(0.28, 0.34, 3.6, 8);
  cryptColGeo.translate(0, 1.8, 0);
  disposables.push(cryptColGeo);
  for (const cx of [-2.25, 2.25]) {
    const col = new THREE.Mesh(cryptColGeo, stoneSingleMat);
    col.position.set(cx, 0, 2.48);
    col.castShadow = true;
    crypt.add(col);
  }

  const doorGeo = new THREE.BoxGeometry(2.2, 2.55, 0.32);
  disposables.push(doorGeo);
  const cryptDoor = new THREE.Mesh(doorGeo, runeDoorMat);
  cryptDoor.position.set(0, 1.75, 2.38);
  crypt.add(cryptDoor);

  const barrierGeo = new THREE.PlaneGeometry(4.2, 2.9);
  disposables.push(barrierGeo);
  const cryptBarrier = new THREE.Mesh(barrierGeo, barrierMat);
  cryptBarrier.position.set(0, 1.75, 3.3);
  cryptBarrier.renderOrder = RENDER_ORDER.LOCKED_BARRIERS;
  crypt.add(cryptBarrier);
  lockedBarriers.push(cryptBarrier);

  // 4-step stone staircase
  for (let s = 0; s < 4; s++) {
    const stGeo = new THREE.BoxGeometry(4.8 - s * 0.25, 0.24, 0.95);
    stGeo.translate(0, 0.12 + s * 0.2, 5.9 - s * 0.85);
    disposables.push(stGeo);
    const step = new THREE.Mesh(stGeo, stoneMat);
    step.receiveShadow = true;
    crypt.add(step);
  }

  // Flanking mini-mausoleum alcoves
  const alcoveGeo = new THREE.BoxGeometry(2.6, 2.4, 2.2);
  alcoveGeo.translate(0, 1.2, 0);
  disposables.push(alcoveGeo);
  for (const ax of [-5.0, 5.0]) {
    const alc = new THREE.Mesh(alcoveGeo, weatheredStoneMat);
    alc.position.set(ax, 0, 2.2);
    alc.castShadow = true;
    crypt.add(alc);

    const alcRoof = new THREE.Mesh(hipRoofGeo, roofMat);
    alcRoof.position.set(ax, 2.4, 2.2);
    alcRoof.scale.set(2.0 / 0.76, 1.1 / 0.75, 2.0 / 0.76);
    crypt.add(alcRoof);

    const orb = new THREE.Mesh(lanternGlassGeo, lanternPurpleMat);
    orb.position.set(ax * 0.72, 2.65, 3.35);
    crypt.add(orb);
  }

  // Guardian Statues & Purple Rune Braziers
  const plinthGeo = new THREE.BoxGeometry(1.15, 0.9, 1.15);
  plinthGeo.translate(0, 0.45, 0);
  disposables.push(plinthGeo);
  for (const gx of [-3.1, 3.1]) {
    const guardian = new THREE.Group();
    guardian.position.set(gx, 0, 4.4);
    const gBody = new THREE.Mesh(statueHoodedBodyGeo, stoneSingleMat);
    gBody.position.y = 0.9;
    gBody.castShadow = true;
    const gHead = new THREE.Mesh(statueHoodedHeadGeo, stoneSingleMat);
    gHead.position.y = 2.28;
    gHead.castShadow = true;
    guardian.add(new THREE.Mesh(plinthGeo, stoneSingleMat), gBody, gHead);
    crypt.add(guardian);
    colliders.push({
      id: `crypt_guardian_${gx}`,
      objectId: `crypt_guardian_${gx}`,
      shape: 'aabb',
      regionId: 'sealed_crypt',
      minX: -40 + gx - 0.6,
      maxX: -40 + gx + 0.6,
      minZ: -41 + 4.4 - 0.6,
      maxZ: -41 + 4.4 + 0.6,
      tag: 'building',
    });

    const brazier = new THREE.Group();
    brazier.position.set(gx * 0.9, 0, 6.7);
    const basePillar = new THREE.Mesh(ruinedPillarGeo, stoneSingleMat);
    basePillar.scale.set(0.65, 0.48, 0.65);
    const bowl = new THREE.Mesh(brazierGeo, ironMat);
    bowl.position.y = 0.88;
    const flame = new THREE.Mesh(lanternGlassGeo, lanternPurpleMat);
    flame.position.y = 1.08;
    brazier.add(basePillar, bowl, flame);
    crypt.add(brazier);
    colliders.push({
      id: `crypt_brazier_${gx}`,
      objectId: `crypt_brazier_${gx}`,
      shape: 'circle',
      regionId: 'sealed_crypt',
      x: -40 + gx * 0.9,
      z: -41 + 6.7,
      radius: 0.42,
      minX: -40 + gx * 0.9 - 0.42,
      maxX: -40 + gx * 0.9 + 0.42,
      minZ: -41 + 6.7 - 0.42,
      maxZ: -41 + 6.7 + 0.42,
      tag: 'prop',
    });
  }

  // Carved Rune Pillars flanking the crypt plaza
  const runePillarGeo = assets.getGeometry('crypt_rune_pillar')!;
  for (const [rx, rz] of [[-4.4, 7.6], [4.4, 7.6], [-6.8, 5.2], [6.8, 5.2]]) {
    const rp = new THREE.Mesh(runePillarGeo, runeStoneMat);
    rp.position.set(rx, 0, rz);
    rp.castShadow = true;
    crypt.add(rp);
    const runeSlab = new THREE.Mesh(decalRuneGeo, decalsMat);
    runeSlab.position.set(rx, 0.038, rz);
    runeSlab.renderOrder = RENDER_ORDER.GROUND_DECALS;
    crypt.add(runeSlab);
    colliders.push({
      id: `crypt_rune_pillar_${rx}_${rz}`,
      objectId: 'sealed_crypt_rune_pillars',
      shape: 'circle',
      regionId: 'sealed_crypt',
      x: -40 + rx,
      z: -41 + rz,
      radius: 0.52,
      minX: -40 + rx - 0.52,
      maxX: -40 + rx + 0.52,
      minZ: -41 + rz - 0.52,
      maxZ: -41 + rz + 0.52,
      tag: 'building',
    });
  }
  BuildingAssetRegistry.registerFootprint({
    id: 'sealed_crypt_rune_pillars',
    name: 'Sealed Crypt Rune Pillars',
    regionId: 'sealed_crypt',
    category: 'monument',
    position: { x: -40, y: 0, z: -34.2 },
    dimensions: { width: 13.6, depth: 3.4, height: 3.45 },
    rotationY: 0,
    colliderTag: 'building',
    materials: ['ancient_rune_stone', 'ground_decals_atlas'],
    landmarkPurpose: 'Runic ward pillars channeling arcane seal energy around the crypt plaza.',
  });

  // Ruined courtyard walls
  const courtyardWallGeo = new THREE.BoxGeometry(3.8, 1.35, 0.75);
  courtyardWallGeo.translate(0, 0.675, 0);
  disposables.push(courtyardWallGeo);
  for (const ox of [-7.2, 7.2]) {
    const cWall = new THREE.Mesh(courtyardWallGeo, weatheredStoneMat);
    cWall.position.set(ox, 0, 7.1);
    cWall.scale.set(0.8, 0.9, 0.85);
    crypt.add(cWall);
    colliders.push({
      id: `crypt_courtyard_${ox}`,
      objectId: `crypt_courtyard_${ox}`,
      shape: 'aabb',
      regionId: 'sealed_crypt',
      minX: -40 + ox - 1.52,
      maxX: -40 + ox + 1.52,
      minZ: -41 + 6.75,
      maxZ: -41 + 7.45,
      tag: 'fence',
    });
  }

  for (const ax of [-5.0, 5.0]) {
    const alcPanel = new THREE.Mesh(archPanelGeo, archReliefMat);
    alcPanel.position.set(ax, 0.15, 3.35);
    alcPanel.scale.set(0.95, 0.92, 1);
    crypt.add(alcPanel);

    const alcWeb = new THREE.Mesh(cobwebGeo, cobwebMat);
    alcWeb.position.set(ax + (ax < 0 ? 0.65 : -0.65), 2.15, 3.38);
    alcWeb.rotation.z = ax < 0 ? 0 : Math.PI / 2;
    crypt.add(alcWeb);

    const alcRoot = new THREE.Mesh(rootGeo, rootMat);
    alcRoot.position.set(ax, 0.04, 3.55);
    alcRoot.rotation.y = ax < 0 ? 0.5 : -2.6;
    crypt.add(alcRoot);
  }

  addCandelabra(crypt, -2.05, 0.12, 6.2);
  addCandelabra(crypt, 2.05, 0.12, 6.2);
  addCandleCluster(crypt, -1.65, 0.4, 3.65, 3);
  addCandleCluster(crypt, 1.65, 0.4, 3.65, 3);

  for (const [sx, sy, sz, ry] of [[-2.45, 0, 6.5, 0.35], [2.55, 0, 6.45, -0.45], [-1.8, 0, 6.85, 0.8], [1.85, 0, 6.9, -0.9]]) {
    const sk = new THREE.Mesh(skullGeo, skullMat);
    sk.position.set(sx, sy, sz);
    sk.rotation.y = ry;
    crypt.add(sk);
  }
  const cryptUrn = new THREE.Mesh(urnGeo, urnMat);
  cryptUrn.position.set(-2.9, 0, 5.5);
  const cryptUrn2 = new THREE.Mesh(urnGeo, urnMat);
  cryptUrn2.position.set(2.9, 0, 5.5);
  crypt.add(cryptUrn, cryptUrn2);

  const cryptWarmLight = new THREE.PointLight(0xffb247, 28, 14, 1.45);
  cryptWarmLight.position.set(0, 1.9, 6.0);
  crypt.add(cryptWarmLight);
  const cryptLight = new THREE.PointLight(0x9333ea, 28, 17, 1.5);
  cryptLight.position.set(0, 2.8, 3.6);
  crypt.add(cryptLight);

  group.add(crypt);
  colliders.push({
    id: 'sealed_crypt_block',
    objectId: 'sealed_crypt_main',
    shape: 'aabb',
    regionId: 'sealed_crypt',
    minX: -46.5,
    maxX: -33.5,
    minZ: -45,
    maxZ: -37.2,
    tag: 'locked_gate',
  });
  BuildingAssetRegistry.registerFootprint({
    id: 'sealed_crypt_main',
    name: 'Grand Sealed Crypt & Burial Hall',
    regionId: 'sealed_crypt',
    category: 'crypt',
    position: { x: -40, y: 0, z: -41 },
    dimensions: { width: 12.6, depth: 7.5, height: 5.75 },
    rotationY: 0,
    colliderTag: 'locked_gate',
    materials: ['stone_brick_tiled', 'ancient_rune_stone', 'rune_door', 'mossy_roof_slate'],
    landmarkPurpose: 'Cliffside grand tomb housing ancient necromantic wards and sealed doors.',
    futureInteractionHook: 'unlock_crypt_doors',
  });

  // ------------------------------------------------------------------
  // 2. FLANKING CLIFFSIDE ANCIENT MAUSOLEUMS (-51.2, -39.5) & (-28.8, -39.5)
  // ------------------------------------------------------------------
  const buildSideCryptVault = (vx: number, vz: number, ry: number, id: string, label: string) => {
    const v = new THREE.Group();
    v.position.set(vx, 0, vz);
    v.rotation.y = ry;

    const vBaseGeo = new THREE.BoxGeometry(3.8, 0.34, 3.2);
    vBaseGeo.translate(0, 0.17, 0);
    disposables.push(vBaseGeo);
    v.add(new THREE.Mesh(vBaseGeo, weatheredStoneMat));

    const vBodyGeo = new THREE.BoxGeometry(3.2, 2.15, 2.7);
    vBodyGeo.translate(0, 1.4, 0);
    disposables.push(vBodyGeo);
    const vBody = new THREE.Mesh(vBodyGeo, mossyStoneMat);
    vBody.castShadow = true;
    v.add(vBody);

    const vPed = new THREE.Mesh(assets.getGeometry('crypt_pediment_gable')!, roofMat);
    vPed.position.set(0, 2.48, 0);
    vPed.scale.set(0.49, 0.72, 0.98);
    vPed.castShadow = true;
    v.add(vPed);

    const vGate = new THREE.Mesh(gatePlaneGeo, gateMat);
    vGate.position.set(0, 0.34, 1.38);
    vGate.scale.set(0.85, 0.85, 1);
    const vRubble = new THREE.Mesh(rubbleGeo, weatheredStoneMat);
    vRubble.position.set(1.55, 0, 1.25);
    const vOrb = new THREE.Mesh(lanternGlassGeo, lanternPurpleMat);
    vOrb.position.set(-1.1, 1.85, 1.45);
    v.add(vGate, vRubble, vOrb);

    group.add(v);
    colliders.push({
      id,
      objectId: id,
      shape: 'obb',
      regionId: 'sealed_crypt',
      x: vx,
      z: vz,
      halfWidth: 1.9,
      halfDepth: 1.6,
      rotationY: ry,
      minX: vx - 1.9,
      maxX: vx + 1.9,
      minZ: vz - 1.6,
      maxZ: vz + 1.6,
      tag: 'building',
    });
    BuildingAssetRegistry.registerFootprint({
      id,
      name: label,
      regionId: 'sealed_crypt',
      category: 'mausoleum',
      position: { x: vx, y: 0, z: vz },
      dimensions: { width: 3.8, depth: 3.2, height: 3.6 },
      rotationY: ry,
      colliderTag: 'building',
      materials: ['weathered_stone_wall', 'mossy_grave_stone', 'roof_slate', 'mausoleum_gate_alpha'],
      landmarkPurpose: 'Flanking cliffside burial vault guarding the outer crypt terraces.',
    });
  };

  buildSideCryptVault(-51.2, -39.5, 0.28, 'sealed_crypt_vault_west', 'Western Cliff Mausoleum');
  buildSideCryptVault(-28.8, -39.5, -0.28, 'sealed_crypt_vault_east', 'Eastern Ruined Crypt Vault');
}
