import * as THREE from 'three';
import { AssetManager } from '../core/AssetManager';
import { ColliderBox, Vec2 } from '../data/types';
import {
  OUTER_WORLD_POLYGON,
  sampleSpline2D,
  WORLD_JUNCTIONS,
  WORLD_ROADS,
} from '../data/worldLayout';
import { applyRenderOrder, RENDER_ORDER } from '../rendering/RenderOrder';

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pointToSegmentDist(px: number, pz: number, a: Vec2, b: Vec2): number {
  const vx = b.x - a.x;
  const vz = b.z - a.z;
  const wx = px - a.x;
  const wz = pz - a.z;
  const lenSq = vx * vx + vz * vz;
  if (lenSq <= 1e-6) return Math.hypot(wx, wz);
  const t = Math.max(0, Math.min(1, (wx * vx + wz * vz) / lenSq));
  return Math.hypot(px - (a.x + t * vx), pz - (a.z + t * vz));
}

export class PropsInstancer {
  static build(
    scene: THREE.Scene,
    assets: AssetManager,
    colliders: ColliderBox[]
  ): THREE.Group {
    const group = new THREE.Group();
    group.name = 'InstancedProps';
    const rand = seededRand(9091);

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    // Pre-sample road spines once for strict clearance enforcement
    const roadPolylines = WORLD_ROADS.map((r) => ({
      halfW: r.width * 0.5,
      pts: sampleSpline2D(r.points, 8),
    }));

    const isClearOfRoads = (x: number, z: number, extraPad = 0.75): boolean => {
      for (const j of WORLD_JUNCTIONS) {
        if (Math.hypot(x - j.position.x, z - j.position.z) < j.radius + extraPad) {
          return false;
        }
      }
      for (const road of roadPolylines) {
        const minDist = road.halfW + extraPad;
        for (let i = 0; i < road.pts.length - 1; i++) {
          if (pointToSegmentDist(x, z, road.pts[i], road.pts[i + 1]) < minDist) {
            return false;
          }
        }
      }
      return true;
    };

    const stoneMat = assets.getMaterial('stone_brick')!;
    const gravestonesMat = assets.getMaterial('gravestones_atlas')!;
    const mossStoneMat = assets.getMaterial('moss_stone')!;
    const graveSoilMat = assets.getMaterial('grave_soil')!;
    const vegMat = assets.getMaterial('vegetation_atlas')!;
    const mushroomMat = assets.getMaterial('vegetation_mushroom')!;
    const twigsMat = assets.getMaterial('tree_twigs_alpha')!;
    const decalsMat = assets.getMaterial('ground_decals_atlas')!;
    const barkMat = assets.getMaterial('dead_bark')!;
    const mossyBarkMat = assets.getMaterial('mossy_bark')!;
    const ironMat = assets.getMaterial('iron_forged')!;

    // --------------------------------------------------------------------
    // 1. OLD CEMETERY INTENTIONAL BURIAL CLUSTERS (Slabs, Tall Monuments, Crosses, Mounds, Flowers)
    // --------------------------------------------------------------------
    const intactGraves: Array<[number, number, number, boolean]> = [
      // Cluster A: North-East Cemetery rows (clearly East of main_cemetery_to_chapel)
      [-19.2, -9.0, 0.05, false], [-21.4, -7.8, -0.04, true], [-31.2, -8.8, 0.09, false],
      [-18.2, -13.0, -0.06, true], [-30.4, -13.4, 0.07, false], [-32.8, -11.5, 0.08, true],
      [-35.2, -10.8, -0.07, false],
      // Cluster B: North-West Cemetery plots (near Warden Mausoleum)
      [-49.5, -10.5, 0.08, true], [-53.0, -10.2, -0.06, false], [-56.8, -9.2, 0.05, true],
      [-50.2, -6.2, -0.09, false], [-54.0, -5.8, 0.04, false], [-57.5, -5.5, -0.05, true],
      // Cluster C: South-East Cemetery rows (south of main road, clear of ossuary path)
      [-20.5, 6.2, 0.05, false], [-24.0, 6.6, -0.08, true], [-27.2, 6.4, 0.09, false],
      [-21.2, 11.4, -0.07, true], [-24.8, 11.8, 0.05, false], [-27.8, 12.2, -0.05, false],
      // Cluster D: South-West Cemetery rows (clear of trail_cem_south_loop & sec_cem_west_tomb)
      [-36.5, 5.2, -0.05, true], [-40.2, 5.4, 0.08, false], [-44.0, 5.8, -0.06, true],
      [-37.2, 15.2, 0.06, false], [-41.4, 15.6, -0.08, true], [-45.5, 15.4, 0.05, false],
      // Cluster E: Outer edge & Chapel flank plots
      [-59.2, -0.5, 0.08, false], [-58.8, 8.8, -0.07, true], [-46.5, -24.0, 0.05, false],
      [-34.2, -24.5, -0.08, true], [-11.5, -34.2, 0.06, false], [19.5, -34.2, -0.05, true],
    ];

    const brokenGraves: Array<[number, number, number]> = [
      [-38.2, -4.4, 0.28], [-35.2, -16.2, -0.32], [-44.5, -6.2, 0.24],
      [-51.5, -18.5, -0.26], [-37.0, 17.4, 0.35], [-54.8, 10.8, -0.29],
      [-19.5, -14.5, 0.25], [-58.0, -16.0, -0.22], [22.2, -10.8, 0.28],
      [26.2, 11.4, -0.24], [-13.5, 21.8, 0.22], [12.5, 22.8, -0.27],
    ];

    const stoneCrosses: Array<[number, number, number]> = [
      [-20.0, -10.8, 0.08], [-30.6, -11.2, -0.14], [-51.8, -8.2, 0.12],
      [-55.2, -8.0, -0.18], [-22.6, 8.8, 0.09], [-26.0, 9.0, -0.16],
      [-38.8, 7.6, 0.11], [-42.6, 7.8, -0.15], [-47.8, -22.2, 0.14],
      [-35.8, -22.2, -0.11], [-10.2, -32.2, 0.08], [18.2, -32.2, -0.09],
    ];

    const standardGraves = intactGraves.filter((g) => !g[3]);
    const tallGraves = intactGraves.filter((g) => g[3]);

    const slabGeo = assets.getGeometry('gravestone_slab')!;
    const tallGeo = assets.getGeometry('gravestone_tall')!;
    const capGeo = assets.getGeometry('gravestone_cap')!;
    const brokenGeo = assets.getGeometry('gravestone_broken')!;
    const crossUpGeo = assets.getGeometry('cross_upright')!;
    const crossBarGeo = assets.getGeometry('cross_bar')!;
    const moundGeo = assets.getGeometry('grave_mound')!;
    const borderGeo = assets.getGeometry('grave_border')!;
    const flowerGeo = assets.getGeometry('flower_cluster')!;

    const slabs = new THREE.InstancedMesh(slabGeo, gravestonesMat, standardGraves.length);
    const caps = new THREE.InstancedMesh(capGeo, gravestonesMat, standardGraves.length);
    const tallSlabs = new THREE.InstancedMesh(tallGeo, gravestonesMat, tallGraves.length);
    const broken = new THREE.InstancedMesh(brokenGeo, gravestonesMat, brokenGraves.length);
    const mounds = new THREE.InstancedMesh(moundGeo, graveSoilMat, intactGraves.length);
    const borders = new THREE.InstancedMesh(borderGeo, gravestonesMat, intactGraves.length);
    const flowers = new THREE.InstancedMesh(flowerGeo, vegMat, Math.ceil(intactGraves.length * 0.65));

    slabs.castShadow = true;
    slabs.receiveShadow = true;
    tallSlabs.castShadow = true;
    tallSlabs.receiveShadow = true;
    broken.castShadow = true;
    borders.receiveShadow = true;

    standardGraves.forEach(([gx, gz, tilt], i) => {
      const s = 0.88 + rand() * 0.24;
      const sy = s * (0.92 + rand() * 0.22);
      dummy.position.set(gx, 0, gz);
      dummy.rotation.set(tilt * 0.4, (rand() - 0.5) * 0.22, tilt);
      dummy.scale.set(s, sy, s);
      dummy.updateMatrix();
      slabs.setMatrixAt(i, dummy.matrix);

      dummy.position.set(gx, 1.22 * sy, gz);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);

      const tint = 0.84 + rand() * 0.2;
      color.setRGB(tint, tint, tint * 1.04);
      slabs.setColorAt(i, color);
      caps.setColorAt(i, color);

      colliders.push({
        id: `grave_${i}`,
        minX: gx - 0.5,
        maxX: gx + 0.5,
        minZ: gz - 0.36,
        maxZ: gz + 0.36,
        tag: 'gravestone',
      });
    });

    tallGraves.forEach(([gx, gz, tilt], i) => {
      const s = 0.92 + rand() * 0.2;
      dummy.position.set(gx, 0, gz);
      dummy.rotation.set(tilt * 0.3, (rand() - 0.5) * 0.18, tilt);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      tallSlabs.setMatrixAt(i, dummy.matrix);

      const tint = 0.84 + rand() * 0.2;
      color.setRGB(tint * 0.96, tint, tint * 1.05);
      tallSlabs.setColorAt(i, color);

      colliders.push({
        id: `grave_tall_${i}`,
        minX: gx - 0.54,
        maxX: gx + 0.54,
        minZ: gz - 0.38,
        maxZ: gz + 0.38,
        tag: 'gravestone',
      });
    });

    // Raised grave mounds + carved stone burial curbs + wilted pixel flower cards
    let flowerIdx = 0;
    intactGraves.forEach(([gx, gz], i) => {
      const yaw = (rand() - 0.5) * 0.12;
      dummy.position.set(gx, 0, gz + 0.92);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(0.95, 0.9 + rand() * 0.28, 0.95);
      dummy.updateMatrix();
      mounds.setMatrixAt(i, dummy.matrix);

      dummy.scale.set(0.98, 1, 0.98);
      dummy.updateMatrix();
      borders.setMatrixAt(i, dummy.matrix);

      if (flowerIdx < flowers.count && i % 3 !== 1) {
        dummy.position.set(gx + (rand() - 0.5) * 0.36, 0.12, gz + 0.58);
        dummy.rotation.set(0, rand() * Math.PI, 0);
        const fs = 0.85 + rand() * 0.4;
        dummy.scale.set(fs, fs, fs);
        dummy.updateMatrix();
        flowers.setMatrixAt(flowerIdx++, dummy.matrix);
      }
    });

    brokenGraves.forEach(([bx, bz, tilt], i) => {
      const s = 0.85 + rand() * 0.25;
      dummy.position.set(bx, 0, bz);
      dummy.rotation.set(tilt * 0.5, (rand() - 0.5) * 0.6, tilt);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      broken.setMatrixAt(i, dummy.matrix);

      colliders.push({
        id: `grave_broken_${i}`,
        minX: bx - 0.46,
        maxX: bx + 0.46,
        minZ: bz - 0.32,
        maxZ: bz + 0.32,
        tag: 'gravestone',
      });
    });

    // Stone Crosses
    const crossUps = new THREE.InstancedMesh(crossUpGeo, gravestonesMat, stoneCrosses.length);
    const crossBars = new THREE.InstancedMesh(crossBarGeo, gravestonesMat, stoneCrosses.length);
    crossUps.castShadow = true;
    stoneCrosses.forEach(([cx, cz, tilt], i) => {
      const s = 0.9 + rand() * 0.2;
      const ry = (rand() - 0.5) * 0.3;
      dummy.position.set(cx, 0, cz);
      dummy.rotation.set(tilt * 0.3, ry, tilt);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      crossUps.setMatrixAt(i, dummy.matrix);

      dummy.position.set(cx - Math.sin(tilt) * 0.84 * s, 0.84 * s, cz);
      dummy.rotation.set(tilt * 0.3, ry, tilt);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      crossBars.setMatrixAt(i, dummy.matrix);

      colliders.push({
        id: `grave_cross_${i}`,
        minX: cx - 0.38,
        maxX: cx + 0.38,
        minZ: cz - 0.32,
        maxZ: cz + 0.32,
        tag: 'gravestone',
      });
    });

    [slabs, caps, tallSlabs, broken, mounds, borders, flowers, crossUps, crossBars].forEach((im) => {
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere();
    });
    group.add(slabs, caps, tallSlabs, broken, mounds, borders, flowers, crossUps, crossBars);

    // --------------------------------------------------------------------
    // 2. TWISTED DEAD TREES (Varied Heights) + EXPOSED ROOTS + FALLEN LOGS
    // --------------------------------------------------------------------
    type TreeSize = 'short' | 'med' | 'tall';
    const treeCoords: Array<[number, number, boolean, TreeSize]> = [
      // Mourning Grove (dense twisted woods with varied heights & exposed roots)
      [21.2, -11.5, true, 'tall'], [31.0, -13.8, true, 'med'], [36.5, -15.2, true, 'tall'],
      [44.2, -14.2, true, 'short'], [52.2, -11.2, true, 'tall'], [58.0, -4.2, true, 'med'],
      [22.5, 8.8, true, 'med'], [28.2, 9.2, true, 'short'], [38.2, -6.2, true, 'tall'],
      [47.2, -5.2, true, 'med'], [55.2, 3.8, true, 'tall'], [48.2, 12.2, true, 'short'],
      [57.2, 11.2, true, 'tall'], [52.2, 20.2, true, 'med'], [42.0, 24.2, true, 'tall'],
      [26.0, 21.0, true, 'short'], [60.0, 16.5, true, 'med'], [41.2, 20.5, true, 'short'],
      [29.5, -20.5, true, 'med'], [34.5, -19.8, true, 'tall'], [20.2, 16.8, true, 'med'],
      [14.2, 24.0, true, 'short'], [41.5, 9.2, true, 'med'], [50.0, 3.5, true, 'short'],
      // Old Cemetery, Crypt, Chapel & Mine outskirts
      [-21.5, -26.8, false, 'med'], [-34.5, -20.5, false, 'tall'], [-50.5, -22.2, false, 'tall'],
      [-59.2, -12.2, false, 'med'], [-60.0, 12.2, false, 'tall'], [-49.2, 17.2, false, 'med'],
      [-21.8, 17.2, false, 'short'], [-51.2, -35.2, false, 'tall'], [-29.0, -35.2, false, 'med'],
      [-14.2, -44.2, false, 'tall'], [20.2, -42.0, false, 'med'],
      [-56.2, 24.8, false, 'tall'], [-58.0, 35.8, false, 'med'], [-30.2, 44.2, false, 'short'],
      [14.2, 42.2, false, 'med'],
    ];

    const trunkMedGeo = assets.getGeometry('tree_trunk')!;
    const trunkShortGeo = assets.getGeometry('tree_trunk_short')!;
    const trunkTallGeo = assets.getGeometry('tree_trunk_tall')!;
    const branchGeo = assets.getGeometry('tree_branch')!;
    const rootGeo = assets.getGeometry('tree_root')!;
    const twigsGeo = assets.getGeometry('tree_twigs_card')!;

    const medTrees = treeCoords.filter((t) => t[3] === 'med');
    const shortTrees = treeCoords.filter((t) => t[3] === 'short');
    const tallTrees = treeCoords.filter((t) => t[3] === 'tall');

    const medMesh = new THREE.InstancedMesh(trunkMedGeo, mossyBarkMat, medTrees.length);
    const shortMesh = new THREE.InstancedMesh(trunkShortGeo, barkMat, shortTrees.length);
    const tallMesh = new THREE.InstancedMesh(trunkTallGeo, mossyBarkMat, tallTrees.length);
    const branches = new THREE.InstancedMesh(branchGeo, barkMat, treeCoords.length * 3);
    const twigsCards = new THREE.InstancedMesh(twigsGeo, twigsMat, treeCoords.length);
    const rootTrees = treeCoords.filter((t) => t[2]);
    const roots = new THREE.InstancedMesh(rootGeo, mossyBarkMat, rootTrees.length * 3);

    [medMesh, shortMesh, tallMesh, branches].forEach((m) => {
      m.castShadow = true;
    });

    let medIdx = 0;
    let shortIdx = 0;
    let tallIdx = 0;
    let rootIdx = 0;

    treeCoords.forEach(([tx, tz, hasExposedRoots, size], i) => {
      const s = 0.88 + rand() * 0.3;
      const ry = rand() * Math.PI * 2;
      dummy.position.set(tx, 0, tz);
      dummy.rotation.set((rand() - 0.5) * 0.16, ry, (rand() - 0.5) * 0.16);
      dummy.scale.set(s, s * (0.95 + rand() * 0.18), s);
      dummy.updateMatrix();

      const shade = 0.78 + rand() * 0.32;
      color.setRGB(shade, shade * 0.96, shade * 1.02);

      if (size === 'short') {
        shortMesh.setMatrixAt(shortIdx, dummy.matrix);
        shortMesh.setColorAt(shortIdx++, color);
      } else if (size === 'tall') {
        tallMesh.setMatrixAt(tallIdx, dummy.matrix);
        tallMesh.setColorAt(tallIdx++, color);
      } else {
        medMesh.setMatrixAt(medIdx, dummy.matrix);
        medMesh.setColorAt(medIdx++, color);
      }

      const branchBaseY = size === 'short' ? 1.65 : size === 'tall' ? 3.15 : 2.35;
      for (let b = 0; b < 3; b++) {
        const bAngle = ry + (b * Math.PI * 2) / 3 + 0.4;
        dummy.position.set(tx, branchBaseY * s + b * 0.24, tz);
        dummy.rotation.set(0.72 + rand() * 0.28, bAngle, 0.2);
        dummy.scale.set(s * 0.88, s * (0.78 + rand() * 0.3), s * 0.88);
        dummy.updateMatrix();
        branches.setMatrixAt(i * 3 + b, dummy.matrix);
      }

      // Gnarled pixel twigs & hanging moss canopy card at tree crown
      const crownY = size === 'short' ? 1.85 : size === 'tall' ? 3.35 : 2.55;
      dummy.position.set(tx, crownY * s, tz);
      dummy.rotation.set(0, ry + 0.5, 0);
      dummy.scale.set(s * 1.08, s, s * 1.08);
      dummy.updateMatrix();
      twigsCards.setMatrixAt(i, dummy.matrix);

      if (hasExposedRoots) {
        for (let r = 0; r < 3; r++) {
          const rAngle = ry + (r * Math.PI * 2) / 3 + 0.3;
          dummy.position.set(tx, 0.04, tz);
          dummy.rotation.set(0, rAngle, 0);
          dummy.scale.set(s * (0.9 + rand() * 0.35), s, s);
          dummy.updateMatrix();
          roots.setMatrixAt(rootIdx++, dummy.matrix);
        }
      }

      colliders.push({
        id: `tree_${i}`,
        objectId: `tree_${i}`,
        shape: 'circle',
        x: tx,
        z: tz,
        radius: 0.58 * Math.min(1.15, s),
        minX: tx - 0.65,
        maxX: tx + 0.65,
        minZ: tz - 0.65,
        maxZ: tz + 0.65,
        tag: 'tree',
      });
    });

    [medMesh, shortMesh, tallMesh, branches, twigsCards, roots].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
    });
    group.add(medMesh, shortMesh, tallMesh, branches, twigsCards, roots);

    // Fallen Tree Trunks in Mourning Grove & Forest Edges
    const fallenLogs: Array<[number, number, number]> = [
      [35.2, -3.5, 0.45],
      [42.8, 13.8, -0.65],
      [50.2, -1.8, 0.28],
      [25.5, 13.5, -0.35],
      [39.0, -18.5, 0.8],
      [-55.2, 20.5, 0.5],
    ];
    const logGeo = assets.getGeometry('fallen_log')!;
    const logs = new THREE.InstancedMesh(logGeo, barkMat, fallenLogs.length);
    logs.castShadow = true;
    fallenLogs.forEach(([lx, lz, ry], i) => {
      const logScaleX = 0.95 + rand() * 0.25;
      dummy.position.set(lx, 0, lz);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(logScaleX, 1, 1);
      dummy.updateMatrix();
      logs.setMatrixAt(i, dummy.matrix);
      const hw = 1.35 * logScaleX;
      colliders.push({
        id: `fallen_log_${i}`,
        objectId: `fallen_log_${i}`,
        shape: 'obb',
        x: lx,
        z: lz,
        halfWidth: hw,
        halfDepth: 0.34,
        rotationY: ry,
        minX: lx - hw,
        maxX: lx + hw,
        minZ: lz - hw,
        maxZ: lz + hw,
        tag: 'tree',
      });
    });
    logs.instanceMatrix.needsUpdate = true;
    logs.computeBoundingSphere();
    group.add(logs);

    // --------------------------------------------------------------------
    // 3. MAGICAL GLOWING MUSHROOM CLUSTERS (Pixel-Art Crossed Cards in Mourning Grove)
    // --------------------------------------------------------------------
    const mushroomSpots: Array<[number, number]> = [
      [22.5, -8.2], [23.1, -7.8], [22.8, -7.2],
      [31.0, 5.8], [31.5, 6.4], [30.4, 6.2],
      [38.8, -5.2], [39.4, -4.5], [38.3, -4.4],
      [43.2, 5.2], [43.8, 4.7], [46.2, 1.8], [46.8, 2.4],
      [51.0, 9.8], [51.6, 10.4], [50.4, 10.5],
      [40.0, 21.2], [40.6, 21.8], [32.2, 15.6],
      [26.2, -15.2], [54.2, -9.2], [48.8, 19.2],
      [35.8, -3.1], [42.4, 13.4], [49.8, -1.5],
    ];
    const mushroomCardGeo = assets.getGeometry('mushroom_cluster_card')!;
    const mushrooms = new THREE.InstancedMesh(
      mushroomCardGeo,
      mushroomMat,
      mushroomSpots.length
    );
    mushroomSpots.forEach(([mx, mz], i) => {
      const s = 0.85 + rand() * 0.55;
      dummy.position.set(mx, 0, mz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      mushrooms.setMatrixAt(i, dummy.matrix);
    });
    mushrooms.instanceMatrix.needsUpdate = true;
    mushrooms.computeBoundingSphere();
    group.add(mushrooms);

    // --------------------------------------------------------------------
    // 4. BLUE MINERAL CRYSTAL CLUSTERS (Forgotten Mine Southwest, Clear of Roads)
    // --------------------------------------------------------------------
    const rawCrystalSpots: Array<[number, number]> = [
      [-51.2, 33.8], [-52.2, 34.8], [-50.6, 35.6], [-41.2, 31.2], [-40.2, 32.0],
      [-53.2, 41.2], [-52.2, 42.5], [-44.2, 44.2], [-36.2, 43.2], [-35.2, 44.2],
      [-55.2, 31.0], [-54.2, 32.0], [-47.2, 30.0], [-33.2, 43.5], [-32.2, 44.5],
      [-53.2, 28.0], [-38.2, 45.0], [-41.2, 45.0],
    ];
    const crystalSpots = rawCrystalSpots.filter(([cx, cz]) => isClearOfRoads(cx, cz, 0.85));

    const crystalGeo = assets.getGeometry('crystal_cluster')!;
    const crystalMat = assets.getMaterial('crystal_blue')!;
    const crystals = new THREE.InstancedMesh(crystalGeo, crystalMat, crystalSpots.length);

    crystalSpots.forEach(([cx, cz], i) => {
      const s = 0.72 + rand() * 0.5;
      dummy.position.set(cx, 0, cz);
      dummy.rotation.set((rand() - 0.5) * 0.2, rand() * Math.PI * 2, (rand() - 0.5) * 0.2);
      dummy.scale.set(s, s * (0.88 + rand() * 0.35), s);
      dummy.updateMatrix();
      crystals.setMatrixAt(i, dummy.matrix);

      colliders.push({
        id: `crystal_${i}`,
        objectId: `crystal_${i}`,
        shape: 'circle',
        regionId: 'forgotten_mine',
        x: cx,
        z: cz,
        radius: 0.54,
        minX: cx - 0.54,
        maxX: cx + 0.54,
        minZ: cz - 0.54,
        maxZ: cz + 0.54,
        tag: 'rock',
      });
    });
    crystals.instanceMatrix.needsUpdate = true;
    crystals.computeBoundingSphere();
    group.add(crystals);

    // --------------------------------------------------------------------
    // 5. REGION LANTERN POSTS (Warm Amber, Spectral Cyan, Muted Purple)
    // --------------------------------------------------------------------
    const postGeo = assets.getGeometry('fence_post')!;
    const glassGeo = assets.getGeometry('lantern_glass')!;

    const warmLanterns: Array<[number, number]> = [
      [3.5, 19], [-3.5, 19], [3.5, 34], [-3.5, 34], [-3.5, 44], [3.5, 44],
      [-21, 31], [-34, 32.8], [14, 34],
    ];
    const cyanLanterns: Array<[number, number]> = [
      [-19.0, -3.3], [-25.0, -3.4], [-43.0, 2.7], [-41.8, -11.4], [-49.5, -0.2], [-28.0, 10.0],
    ];
    const purpleLanterns: Array<[number, number]> = [
      [19.0, -2.5], [25.2, -3.0], [38.0, -8.0], [40.0, 12.0], [-37.0, -33.0], [-43.0, -33.0],
      [-0.8, -31.2], [9.0, -30.6], [23.6, -23.4], [-13.6, -22.2],
    ];

    const buildLanternBatch = (
      coords: Array<[number, number]>,
      mat: THREE.Material,
      prefix: string
    ) => {
      const posts = new THREE.InstancedMesh(postGeo, ironMat, coords.length);
      const globes = new THREE.InstancedMesh(glassGeo, mat, coords.length);
      coords.forEach(([lx, lz], i) => {
        dummy.position.set(lx, 0, lz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.62, 1.32, 0.62);
        dummy.updateMatrix();
        posts.setMatrixAt(i, dummy.matrix);

        dummy.position.set(lx, 1.8, lz);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        globes.setMatrixAt(i, dummy.matrix);

        if (isClearOfRoads(lx, lz, 0.25)) {
          colliders.push({
            id: `lantern_${prefix}_${i}`,
            objectId: `lantern_${prefix}_${i}`,
            shape: 'circle',
            x: lx,
            z: lz,
            radius: 0.24,
            minX: lx - 0.24,
            maxX: lx + 0.24,
            minZ: lz - 0.24,
            maxZ: lz + 0.24,
            tag: 'prop',
          });
        }
      });
      posts.instanceMatrix.needsUpdate = true;
      globes.instanceMatrix.needsUpdate = true;
      posts.computeBoundingSphere();
      globes.computeBoundingSphere();
      group.add(posts, globes);
    };

    buildLanternBatch(warmLanterns, assets.getMaterial('lantern_warm')!, 'warm');
    buildLanternBatch(cyanLanterns, assets.getMaterial('lantern_cyan')!, 'cyan');
    buildLanternBatch(purpleLanterns, assets.getMaterial('lantern_purple')!, 'purple');

    // --------------------------------------------------------------------
    // 6. BROKEN FENCES (Pilgrim Road & Cemetery Borders)
    // --------------------------------------------------------------------
    const fenceLines: Array<[number, number, number]> = [
      [-6.5, 19, 0], [-9.2, 19, 0.08], [-12, 19.2, -0.12],
      [6.5, 19, 0], [9.2, 19.1, -0.09], [12, 19, 0.06],
      [-5.5, 44.5, 0.12], [-8.3, 44.5, -0.08],
      [6.2, 43, -0.1], [9.0, 42.8, 0.14],
      [-16.5, -13.5, 0.25], [-18.5, -15.2, 0.2],
      [-48.5, -17.5, -0.1], [-51.5, -17.3, 0.12],
      [-19, 14.5, 0.05], [-22, 14.7, -0.08],
    ];
    const railGeo = assets.getGeometry('fence_rail')!;
    const fenceRails = new THREE.InstancedMesh(railGeo, ironMat, fenceLines.length * 2);
    const fencePosts = new THREE.InstancedMesh(postGeo, stoneMat, fenceLines.length);

    fenceLines.forEach(([fx, fz, ry], i) => {
      dummy.position.set(fx, 0, fz);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(0.85, 0.85, 0.85);
      dummy.updateMatrix();
      fencePosts.setMatrixAt(i, dummy.matrix);

      dummy.position.set(fx + 1.0, 0.82, fz);
      dummy.scale.set(1.1, 1, 1);
      dummy.updateMatrix();
      fenceRails.setMatrixAt(i * 2, dummy.matrix);

      dummy.position.set(fx + 1.0, 0.4, fz);
      dummy.updateMatrix();
      fenceRails.setMatrixAt(i * 2 + 1, dummy.matrix);

      colliders.push({
        id: `fence_line_${i}`,
        objectId: `fence_line_${i}`,
        shape: 'obb',
        x: fx + 0.85,
        z: fz,
        halfWidth: 1.25,
        halfDepth: 0.24,
        rotationY: ry,
        minX: fx - 0.5,
        maxX: fx + 2.1,
        minZ: fz - 0.45,
        maxZ: fz + 0.45,
        tag: 'fence',
      });
    });
    fencePosts.instanceMatrix.needsUpdate = true;
    fenceRails.instanceMatrix.needsUpdate = true;
    fencePosts.computeBoundingSphere();
    fenceRails.computeBoundingSphere();
    group.add(fencePosts, fenceRails);

    // --------------------------------------------------------------------
    // 7. PERIMETER CLIFF BOULDERS, ROADSIDE DEBRIS, THORNY BUSHES & GRASS TUFTS
    // --------------------------------------------------------------------
    const rockGeo = assets.getGeometry('rock_chunk')!;
    const cliffMat = assets.getMaterial('cliff_rock')!;
    const rimRocks: Array<[number, number, number]> = [];
    for (let i = 0; i < OUTER_WORLD_POLYGON.length; i++) {
      const a = OUTER_WORLD_POLYGON[i];
      const b = OUTER_WORLD_POLYGON[(i + 1) % OUTER_WORLD_POLYGON.length];
      for (const t of [0.22, 0.55, 0.85]) {
        const rx = a.x + (b.x - a.x) * t;
        const rz = a.z + (b.z - a.z) * t;
        if (Math.abs(rx) < 3.5 && rz > 44) continue;
        rimRocks.push([rx, rz, 0.9 + rand() * 0.85]);
      }
    }
    const rocks = new THREE.InstancedMesh(rockGeo, cliffMat, rimRocks.length);
    rocks.castShadow = true;
    rocks.receiveShadow = true;
    rimRocks.forEach(([rx, rz, sc], i) => {
      dummy.position.set(rx, -0.15, rz);
      dummy.rotation.set(rand() * 0.4, rand() * Math.PI * 2, rand() * 0.4);
      dummy.scale.set(sc * 1.2, sc * 0.85, sc);
      dummy.updateMatrix();
      rocks.setMatrixAt(i, dummy.matrix);

      if (isClearOfRoads(rx, rz, 0.8)) {
        const rockR = sc * 0.72;
        colliders.push({
          id: `rim_rock_${i}`,
          objectId: `rim_rock_${i}`,
          shape: 'circle',
          x: rx,
          z: rz,
          radius: rockR,
          minX: rx - rockR,
          maxX: rx + rockR,
          minZ: rz - rockR,
          maxZ: rz + rockR,
          tag: 'rock',
        });
      }
    });
    rocks.instanceMatrix.needsUpdate = true;
    rocks.computeBoundingSphere();
    group.add(rocks);

    // Thorny bramble bushes framing Mourning Grove & Cemetery borders (pixel crossed cards, road-cleared)
    const bushCoords: Array<[number, number]> = [];
    for (let i = 0; i < 65; i++) {
      const bx = i < 42 ? 17 + rand() * 44 : -59 + rand() * 42;
      const bz = i < 42 ? -18 + rand() * 44 : -26 + rand() * 42;
      if (Math.hypot(bx, bz) < 15.5) continue;
      if (!isClearOfRoads(bx, bz, 0.85)) continue;
      bushCoords.push([bx, bz]);
    }
    const bushGeo = assets.getGeometry('bush_clump')!;
    const bushes = new THREE.InstancedMesh(bushGeo, vegMat, bushCoords.length);
    bushCoords.forEach(([bx, bz], i) => {
      const s = 0.82 + rand() * 0.48;
      dummy.position.set(bx, 0, bz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      bushes.setMatrixAt(i, dummy.matrix);
    });
    bushes.instanceMatrix.needsUpdate = true;
    bushes.computeBoundingSphere();
    group.add(bushes);

    // Dead ferns & corrupted vine moss in Mourning Grove + Pilgrim Road dry briars
    const fernCoords: Array<[number, number]> = [];
    for (let i = 0; i < 42; i++) {
      const fx = 18 + rand() * 42;
      const fz = -17 + rand() * 40;
      if (!isClearOfRoads(fx, fz, 0.6)) continue;
      fernCoords.push([fx, fz]);
    }
    const fernGeo = assets.getGeometry('fern_card')!;
    const ferns = new THREE.InstancedMesh(fernGeo, vegMat, fernCoords.length);
    fernCoords.forEach(([fx, fz], i) => {
      const s = 0.8 + rand() * 0.45;
      dummy.position.set(fx, 0, fz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      ferns.setMatrixAt(i, dummy.matrix);
    });
    ferns.instanceMatrix.needsUpdate = true;
    ferns.computeBoundingSphere();
    group.add(ferns);

    const briarCoords: Array<[number, number]> = [];
    for (let i = 0; i < 36; i++) {
      const bx = -22 + rand() * 44;
      const bz = 17 + rand() * 27;
      if (!isClearOfRoads(bx, bz, 0.55)) continue;
      briarCoords.push([bx, bz]);
    }
    const briarGeo = assets.getGeometry('briar_card')!;
    const briars = new THREE.InstancedMesh(briarGeo, vegMat, briarCoords.length);
    briarCoords.forEach(([bx, bz], i) => {
      const s = 0.8 + rand() * 0.45;
      dummy.position.set(bx, 0, bz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      briars.setMatrixAt(i, dummy.matrix);
    });
    briars.instanceMatrix.needsUpdate = true;
    briars.computeBoundingSphere();
    group.add(briars);

    const mossCardCoords: Array<[number, number]> = [];
    for (let i = 0; i < 30; i++) {
      const mx = i < 20 ? 20 + rand() * 38 : -48 + rand() * 18;
      const mz = i < 20 ? -16 + rand() * 38 : -38 + rand() * 14;
      if (!isClearOfRoads(mx, mz, 0.65)) continue;
      mossCardCoords.push([mx, mz]);
    }
    const mossCardGeo = assets.getGeometry('corrupted_moss_card')!;
    const mossCards = new THREE.InstancedMesh(mossCardGeo, vegMat, mossCardCoords.length);
    mossCardCoords.forEach(([mx, mz], i) => {
      const s = 0.85 + rand() * 0.4;
      dummy.position.set(mx, 0, mz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      mossCards.setMatrixAt(i, dummy.matrix);
    });
    mossCards.instanceMatrix.needsUpdate = true;
    mossCards.computeBoundingSphere();
    group.add(mossCards);

    // Small mossy stones & road rubble beside road shoulders (strictly off walkable ribbons)
    const mossStoneCoords: Array<[number, number]> = [];
    for (let i = 0; i < 95; i++) {
      const mx = (rand() - 0.5) * 112;
      const mz = (rand() - 0.5) * 88;
      if (Math.hypot(mx, mz) < 15.2) continue;
      if (!isClearOfRoads(mx, mz, 0.5)) continue;
      mossStoneCoords.push([mx, mz]);
    }
    const mossStones = new THREE.InstancedMesh(rockGeo, mossStoneMat, mossStoneCoords.length);
    mossStoneCoords.forEach(([mx, mz], i) => {
      const s = 0.25 + rand() * 0.35;
      dummy.position.set(mx, -0.05, mz);
      dummy.rotation.set(rand() * 0.3, rand() * Math.PI * 2, rand() * 0.3);
      dummy.scale.set(s * 1.3, s * 0.6, s);
      dummy.updateMatrix();
      mossStones.setMatrixAt(i, dummy.matrix);
    });
    mossStones.instanceMatrix.needsUpdate = true;
    mossStones.computeBoundingSphere();
    group.add(mossStones);

    // Dead grass tufts (pixel-art crossed cards, strictly road-cleared)
    const grassCoords: Array<[number, number]> = [];
    for (let i = 0; i < 240; i++) {
      const gx = i < 95 ? 17 + rand() * 45 : (rand() - 0.5) * 116;
      const gz = i < 95 ? -19 + rand() * 46 : (rand() - 0.5) * 88;
      if (Math.hypot(gx, gz) < 14.8) continue;
      if (!isClearOfRoads(gx, gz, 0.45)) continue;
      grassCoords.push([gx, gz]);
    }
    const grassGeo = assets.getGeometry('grass_tuft')!;
    const grass = new THREE.InstancedMesh(grassGeo, vegMat, grassCoords.length);
    grassCoords.forEach(([gx, gz], i) => {
      const s = 0.78 + rand() * 0.52;
      dummy.position.set(gx, 0, gz);
      dummy.rotation.set(0, rand() * Math.PI, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      grass.setMatrixAt(i, dummy.matrix);
    });
    grass.instanceMatrix.needsUpdate = true;
    grass.computeBoundingSphere();
    group.add(grass);

    // Loose gothic rubble stone bricks around ruins, graves, & road shoulders (strictly off roads)
    const rubbleCoords: Array<[number, number]> = [];
    for (let i = 0; i < 85; i++) {
      const rx = (rand() - 0.5) * 110;
      const rz = (rand() - 0.5) * 86;
      if (Math.hypot(rx, rz) < 15.5) continue;
      if (!isClearOfRoads(rx, rz, 0.55)) continue;
      rubbleCoords.push([rx, rz]);
    }
    const rubbleGeo = assets.getGeometry('rubble_brick')!;
    const rubbles = new THREE.InstancedMesh(rubbleGeo, stoneMat, rubbleCoords.length);
    rubbleCoords.forEach(([rx, rz], i) => {
      const s = 0.7 + rand() * 0.6;
      dummy.position.set(rx, 0, rz);
      dummy.rotation.set((rand() - 0.5) * 0.15, rand() * Math.PI * 2, (rand() - 0.5) * 0.15);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      rubbles.setMatrixAt(i, dummy.matrix);
    });
    rubbles.instanceMatrix.needsUpdate = true;
    rubbles.computeBoundingSphere();
    group.add(rubbles);

    // Creeping gnarled roots near Mourning Grove & Cemetery borders (road-cleared)
    const rootCoords: Array<[number, number]> = [];
    for (let i = 0; i < 36; i++) {
      const rx = i < 24 ? 19 + rand() * 40 : -56 + rand() * 36;
      const rz = i < 24 ? -16 + rand() * 38 : -26 + rand() * 38;
      if (Math.hypot(rx, rz) < 15.8) continue;
      if (!isClearOfRoads(rx, rz, 0.75)) continue;
      rootCoords.push([rx, rz]);
    }
    const tendrilGeo = assets.getGeometry('root_tendril')!;
    const tendrilMat = assets.getMaterial('root_gnarled')!;
    const rootBatch = new THREE.InstancedMesh(tendrilGeo, tendrilMat, rootCoords.length);
    rootCoords.forEach(([rx, rz], i) => {
      const s = 0.75 + rand() * 0.5;
      dummy.position.set(rx, 0.02, rz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      rootBatch.setMatrixAt(i, dummy.matrix);
    });
    rootBatch.instanceMatrix.needsUpdate = true;
    rootBatch.computeBoundingSphere();
    group.add(rootBatch);

    // Ground surface variation decals (moss patches, cracked slate, leaf litter, puddles)
    const spawnDecals = (
      geoKey: string,
      count: number,
      xRange: [number, number],
      zRange: [number, number]
    ) => {
      const coords: Array<[number, number]> = [];
      for (let i = 0; i < count * 2 && coords.length < count; i++) {
        const dx = xRange[0] + rand() * (xRange[1] - xRange[0]);
        const dz = zRange[0] + rand() * (zRange[1] - zRange[0]);
        if (Math.hypot(dx, dz) < 14.5) continue;
        if (!isClearOfRoads(dx, dz, 0.55)) continue;
        coords.push([dx, dz]);
      }
      if (coords.length === 0) return;
      const geo = assets.getGeometry(geoKey)!;
      const mesh = new THREE.InstancedMesh(geo, decalsMat, coords.length);
      coords.forEach(([dx, dz], i) => {
        const s = 0.8 + rand() * 0.55;
        dummy.position.set(dx, 0.036, dz);
        dummy.rotation.set(0, rand() * Math.PI * 2, 0);
        dummy.scale.set(s, 1, s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.renderOrder = RENDER_ORDER.GROUND_DECALS;
      group.add(mesh);
    };

    applyRenderOrder(group, RENDER_ORDER.STATIC_PROPS);

    spawnDecals('decal_moss', 34, [-58, 58], [-38, 38]);
    spawnDecals('decal_cracks', 28, [-56, 56], [-42, 42]);
    spawnDecals('decal_leaves', 32, [16, 58], [-22, 28]);
    spawnDecals('decal_puddle', 14, [-48, 48], [-32, 40]);

    scene.add(group);
    return group;
  }
}
