import * as THREE from 'three';
import { AssetManager } from '../core/AssetManager';
import {
  RoadSpline,
  sampleSpline2D,
  WORLD_JUNCTIONS,
  WORLD_ROADS,
} from '../data/worldLayout';
import { Vec2 } from '../data/types';
import { RENDER_ORDER } from '../rendering/RenderOrder';

function createSplineRibbonGeometry(spline: RoadSpline): THREE.BufferGeometry {
  const subdivs = spline.points.length <= 2 ? 4 : 10;
  const rawPts = sampleSpline2D(spline.points, subdivs);

  const findJunctionAt = (p: Vec2) =>
    WORLD_JUNCTIONS.find((j) => Math.hypot(p.x - j.position.x, p.z - j.position.z) < j.radius * 0.75);

  let pts: Vec2[] = rawPts.map((p) => ({ x: p.x, z: p.z }));

  // Trim any non-dirt road tip that starts or ends at a dirt junction so stone does not poke into the dirt plaza
  if (pts.length >= 4) {
    const startJ = findJunctionAt(pts[0]);
    if (startJ && startJ.style === 'dirt' && spline.style !== 'dirt') {
      const trimR = startJ.radius * 0.72;
      let idx = 0;
      while (
        idx < pts.length - 2 &&
        Math.hypot(pts[idx].x - startJ.position.x, pts[idx].z - startJ.position.z) < trimR
      ) {
        idx++;
      }
      pts = pts.slice(Math.max(0, idx - 1));
    }

    const endJ = findJunctionAt(pts[pts.length - 1]);
    if (endJ && endJ.style === 'dirt' && spline.style !== 'dirt') {
      const trimR = endJ.radius * 0.72;
      let idx = pts.length - 1;
      while (
        idx > 1 &&
        Math.hypot(pts[idx].x - endJ.position.x, pts[idx].z - endJ.position.z) < trimR
      ) {
        idx--;
      }
      pts = pts.slice(0, Math.min(pts.length, idx + 2));
    }
  }

  // Only extend tips into a junction circle when appropriate (avoid rectangular overhangs on open trail seams)
  if (pts.length >= 2) {
    const startJ = findJunctionAt(pts[0]);
    if (startJ && !(startJ.style === 'dirt' && spline.style !== 'dirt')) {
      const dx0 = pts[1].x - pts[0].x;
      const dz0 = pts[1].z - pts[0].z;
      const len0 = Math.hypot(dx0, dz0) || 1;
      pts[0] = { x: pts[0].x - (dx0 / len0) * 0.4, z: pts[0].z - (dz0 / len0) * 0.4 };
    }

    const last = pts.length - 1;
    const endJ = findJunctionAt(pts[last]);
    if (endJ && !(endJ.style === 'dirt' && spline.style !== 'dirt')) {
      const dx1 = pts[last].x - pts[last - 1].x;
      const dz1 = pts[last].z - pts[last - 1].z;
      const len1 = Math.hypot(dx1, dz1) || 1;
      pts[last] = {
        x: pts[last].x + (dx1 / len1) * 0.4,
        z: pts[last].z + (dz1 / len1) * 0.4,
      };
    }
  }

  const count = pts.length;
  const positions = new Float32Array(count * 2 * 3);
  const normals = new Float32Array(count * 2 * 3);
  const uvs = new Float32Array(count * 2 * 2);
  const indices: number[] = [];

  let cumulativeDist = 0;
  for (let i = 0; i < count; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const curr = pts[i];
    const next = pts[Math.min(count - 1, i + 1)];

    if (i > 0) {
      cumulativeDist += Math.hypot(curr.x - pts[i - 1].x, curr.z - pts[i - 1].z);
    }

    let tx = next.x - prev.x;
    let tz = next.z - prev.z;
    const tLen = Math.hypot(tx, tz) || 1;
    tx /= tLen;
    tz /= tLen;

    // Right-hand perpendicular vector in XZ so (L_i, R_i, L_{i+1}) produces +Y normal
    const rx = -tz;
    const rz = tx;

    // Subtle organic width variation on trails/stone paths
    const wobble =
      spline.tier === 'trail'
        ? Math.sin(cumulativeDist * 0.65 + i) * 0.14
        : spline.tier === 'secondary'
        ? Math.sin(cumulativeDist * 0.45) * 0.08
        : 0;
    const halfW = spline.width * 0.5 + wobble;

    const lx = curr.x - rx * halfW;
    const lz = curr.z - rz * halfW;
    const rpx = curr.x + rx * halfW;
    const rpz = curr.z + rz * halfW;

    const vIdxL = i * 2;
    const vIdxR = i * 2 + 1;

    positions[vIdxL * 3] = lx;
    positions[vIdxL * 3 + 1] = 0;
    positions[vIdxL * 3 + 2] = lz;

    positions[vIdxR * 3] = rpx;
    positions[vIdxR * 3 + 1] = 0;
    positions[vIdxR * 3 + 2] = rpz;

    normals[vIdxL * 3 + 1] = 1;
    normals[vIdxR * 3 + 1] = 1;

    const vCoord = cumulativeDist * 0.24;
    uvs[vIdxL * 2] = 0;
    uvs[vIdxL * 2 + 1] = vCoord;
    uvs[vIdxR * 2] = 1;
    uvs[vIdxR * 2 + 1] = vCoord;

    if (i < count - 1) {
      const nextL = (i + 1) * 2;
      const nextR = (i + 1) * 2 + 1;
      indices.push(vIdxL, vIdxR, nextL);
      indices.push(vIdxR, nextR, nextL);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

export class RoadNetworkBuilder {
  static build(
    group: THREE.Group,
    assets: AssetManager,
    disposables: THREE.BufferGeometry[]
  ): void {
    const cobbleMat = assets.getMaterial('cobble_road')!;
    const stoneTrailMat = assets.getMaterial('stone_trail')!;
    const dirtRoadMat = assets.getMaterial('dirt_path')!;
    const junctionCobbleMat = assets.getMaterial('junction_cobble')!;
    const junctionDirtMat = assets.getMaterial('junction_dirt')!;

    // 1. Curved spline road ribbons
    for (const spline of WORLD_ROADS) {
      const roadGeo = createSplineRibbonGeometry(spline);
      disposables.push(roadGeo);

      const mat =
        spline.style === 'cobble'
          ? cobbleMat
          : spline.style === 'stone_trail'
          ? stoneTrailMat
          : dirtRoadMat;

      const yOffset =
        spline.style === 'cobble' ? 0.072 : spline.style === 'stone_trail' ? 0.062 : 0.054;
      const roadMesh = new THREE.Mesh(roadGeo, mat);
      roadMesh.position.y = yOffset;
      roadMesh.receiveShadow = true;
      roadMesh.renderOrder =
        spline.style === 'cobble'
          ? RENDER_ORDER.ROAD_COBBLE
          : spline.style === 'stone_trail'
          ? RENDER_ORDER.ROAD_TRAIL
          : RENDER_ORDER.ROAD_DIRT;
      roadMesh.name = `Road_${spline.id}`;
      group.add(roadMesh);
    }

    // 2. Designed circular road intersections (unify multi-road crossings cleanly)
    const jPlaneGeo = new THREE.PlaneGeometry(1, 1);
    jPlaneGeo.rotateX(-Math.PI / 2);
    disposables.push(jPlaneGeo);

    for (const junction of WORLD_JUNCTIONS) {
      const isCobble = junction.style === 'cobble';
      const jMesh = new THREE.Mesh(
        jPlaneGeo,
        isCobble ? junctionCobbleMat : junctionDirtMat
      );
      const size = junction.radius * 2.15;
      jMesh.scale.set(size, 1, size);
      jMesh.position.set(
        junction.position.x,
        isCobble ? 0.075 : 0.064,
        junction.position.z
      );
      jMesh.rotation.y = (junction.position.x * 0.37 + junction.position.z * 0.19) % (Math.PI * 2);
      jMesh.receiveShadow = true;
      jMesh.renderOrder = RENDER_ORDER.JUNCTION;
      jMesh.name = `Junction_${junction.id}`;
      group.add(jMesh);
    }

    // 3. Instanced flat curb stones scattered along main cobble edges for worn stone detailing
    const curbGeo = assets.getGeometry('stone_curb')!;
    const stoneMat = assets.getMaterial('stone_brick')!;

    const curbPlacements: Array<{ x: number; z: number; ry: number; s: number }> = [];
    for (const spline of WORLD_ROADS) {
      if (spline.style !== 'cobble') continue;
      const pts = sampleSpline2D(spline.points, 8);
      for (let i = 2; i < pts.length - 2; i += 3) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const next = pts[i + 1];
        // Skip if near a junction center so curb stones never block crossing paths
        const nearJunction = WORLD_JUNCTIONS.some(
          (j) => Math.hypot(curr.x - j.position.x, curr.z - j.position.z) < j.radius + 1.0
        );
        if (nearJunction || Math.hypot(curr.x, curr.z) < 11.2) continue;

        const tx = next.x - prev.x;
        const tz = next.z - prev.z;
        const len = Math.hypot(tx, tz) || 1;
        const nx = -tz / len;
        const nz = tx / len;
        const side = i % 2 === 0 ? 1 : -1;
        const offset = spline.width * 0.48 * side;

        curbPlacements.push({
          x: curr.x + nx * offset,
          z: curr.z + nz * offset,
          ry: Math.atan2(tx, tz) + (side * 0.15),
          s: 0.8 + ((i * 17) % 5) * 0.12,
        });
      }
    }

    if (curbPlacements.length > 0) {
      const curbs = new THREE.InstancedMesh(curbGeo, stoneMat, curbPlacements.length);
      curbs.receiveShadow = true;
      curbs.renderOrder = RENDER_ORDER.ROAD_CURBS;
      const dummy = new THREE.Object3D();
      curbPlacements.forEach((c, idx) => {
        dummy.position.set(c.x, 0.05, c.z);
        dummy.rotation.set(0, c.ry, 0);
        dummy.scale.set(c.s, 1, c.s);
        dummy.updateMatrix();
        curbs.setMatrixAt(idx, dummy.matrix);
      });
      curbs.instanceMatrix.needsUpdate = true;
      curbs.computeBoundingSphere();
      group.add(curbs);
    }
  }
}
