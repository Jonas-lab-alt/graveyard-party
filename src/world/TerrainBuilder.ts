import * as THREE from 'three';
import { AssetManager } from '../core/AssetManager';
import { WORLD_REGIONS } from '../data/regions';
import { Vec2 } from '../data/types';
import { FLOATING_ABYSS_ISLETS, OUTER_WORLD_POLYGON } from '../data/worldLayout';
import { RENDER_ORDER } from '../rendering/RenderOrder';
import { RoadNetworkBuilder } from './RoadNetworkBuilder';

function pushTriXZ(
  positions: number[],
  uvs: number[],
  fades: number[],
  ax: number,
  az: number,
  fa: number,
  bx: number,
  bz: number,
  fb: number,
  cx: number,
  cz: number,
  fc: number
): void {
  // Ensure cross((B-A), (C-A)).y >= 0 so every terrain triangle faces +Y
  const abx = bx - ax;
  const abz = bz - az;
  const acx = cx - ax;
  const acz = cz - az;
  const crossY = abz * acx - abx * acz;

  const uvScale = 0.06;
  if (crossY >= 0) {
    positions.push(ax, 0, az, bx, 0, bz, cx, 0, cz);
    uvs.push(ax * uvScale, az * uvScale, bx * uvScale, bz * uvScale, cx * uvScale, cz * uvScale);
    fades.push(fa, fb, fc);
  } else {
    positions.push(ax, 0, az, cx, 0, cz, bx, 0, bz);
    uvs.push(ax * uvScale, az * uvScale, cx * uvScale, cz * uvScale, bx * uvScale, bz * uvScale);
    fades.push(fa, fc, fb);
  }
}

function buildDitheredRegionGeometry(polygon: Vec2[], skirtDepth: number): THREE.BufferGeometry {
  let cx = 0;
  let cz = 0;
  for (const p of polygon) {
    cx += p.x;
    cz += p.z;
  }
  cx /= polygon.length;
  cz /= polygon.length;

  // Inset inner ring from polygon edge so outer ring stays strictly inside cliff plateau
  const innerRing: Vec2[] = polygon.map((p) => {
    const dx = p.x - cx;
    const dz = p.z - cz;
    const dist = Math.hypot(dx, dz) || 1;
    const inset = Math.min(skirtDepth, dist * 0.35);
    const scale = (dist - inset) / dist;
    return { x: cx + dx * scale, z: cz + dz * scale };
  });

  const positions: number[] = [];
  const uvs: number[] = [];
  const fades: number[] = [];

  for (let i = 0; i < polygon.length; i++) {
    const next = (i + 1) % polygon.length;
    const inA = innerRing[i];
    const inB = innerRing[next];
    const outA = polygon[i];
    const outB = polygon[next];

    // Solid interior fan triangle (aEdgeFade = 1.0)
    pushTriXZ(positions, uvs, fades, cx, cz, 1.0, inA.x, inA.z, 1.0, inB.x, inB.z, 1.0);

    // Outer pixel-dither skirt quad (1.0 -> 0.0)
    pushTriXZ(positions, uvs, fades, inA.x, inA.z, 1.0, outA.x, outA.z, 0.0, outB.x, outB.z, 0.0);
    pushTriXZ(positions, uvs, fades, inA.x, inA.z, 1.0, outB.x, outB.z, 0.0, inB.x, inB.z, 1.0);
  }

  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.Float32BufferAttribute(positions, 3);
  const normals = new Float32Array(posAttr.count * 3);
  for (let i = 0; i < posAttr.count; i++) {
    normals[i * 3 + 1] = 1;
  }
  geo.setAttribute('position', posAttr);
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('aEdgeFade', new THREE.Float32BufferAttribute(fades, 1));
  return geo;
}

export class TerrainBuilder {
  static build(
    scene: THREE.Scene,
    assets: AssetManager,
    disposables: THREE.BufferGeometry[]
  ): THREE.Group {
    const group = new THREE.Group();
    group.name = 'TerrainGroup';

    // 1. Extruded organic plateau with rocky cliff walls dropping into the abyss
    const plateauShape = new THREE.Shape();
    OUTER_WORLD_POLYGON.forEach((pt, idx) => {
      if (idx === 0) plateauShape.moveTo(pt.x, -pt.z);
      else plateauShape.lineTo(pt.x, -pt.z);
    });
    plateauShape.closePath();

    const plateauGeo = new THREE.ExtrudeGeometry(plateauShape, {
      depth: 8.5,
      bevelEnabled: true,
      bevelThickness: 0.45,
      bevelSize: 0.55,
      bevelSegments: 2,
    });
    plateauGeo.rotateX(-Math.PI / 2);
    // depth (8.5) + bevelThickness (0.45) = 8.95 -> top plateau face sits cleanly at Y = 0
    plateauGeo.translate(0, -8.95, 0);

    const pos = plateauGeo.attributes.position;
    const uv = plateauGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      if (vy > -0.15) {
        uv.setXY(i, vx * 0.08, vz * 0.08);
      } else {
        uv.setXY(i, (vx + vz) * 0.12, vy * 0.18);
      }
    }
    uv.needsUpdate = true;
    disposables.push(plateauGeo);

    const groundMat = assets.getMaterial('ground_dirt')!;
    const cliffMat = assets.getMaterial('cliff_rock')!;
    const plateauMesh = new THREE.Mesh(plateauGeo, [groundMat, cliffMat]);
    plateauMesh.receiveShadow = true;
    plateauMesh.renderOrder = RENDER_ORDER.GROUND_BASE;
    group.add(plateauMesh);

    // 2. Region-specific terrain overlays with Bayer pixel-dithered borders (zero sharp seams)
    for (let idx = 0; idx < WORLD_REGIONS.length; idx++) {
      const region = WORLD_REGIONS[idx];
      const mat = assets.getMaterial(region.environment.groundMaterialKey);
      if (!mat) continue;

      const skirtDepth = region.id === 'soul_forge_hearth' ? 2.6 : 4.2;
      const geo = buildDitheredRegionGeometry(region.polygon, skirtDepth);
      disposables.push(geo);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = region.id === 'soul_forge_hearth' ? 0.045 : 0.015 + idx * 0.004;
      mesh.receiveShadow = true;
      mesh.renderOrder = RENDER_ORDER.GROUND_REGION;
      group.add(mesh);
    }

    // 3. Curved spline road network, junction plazas, and curb stones
    RoadNetworkBuilder.build(group, assets, disposables);

    // 4. Floating abyss islets around outer cliff chasm (instanced for minimal draw calls)
    if (FLOATING_ABYSS_ISLETS.length > 0) {
      const isletGeo = new THREE.CylinderGeometry(1.1, 0.35, 3.2, 6);
      const capGeo = new THREE.CylinderGeometry(1.05, 1.1, 0.25, 6);
      disposables.push(isletGeo, capGeo);

      const isletBases = new THREE.InstancedMesh(isletGeo, cliffMat, FLOATING_ABYSS_ISLETS.length);
      const isletCaps = new THREE.InstancedMesh(capGeo, groundMat, FLOATING_ABYSS_ISLETS.length);
      isletBases.renderOrder = RENDER_ORDER.GROUND_BASE;
      isletCaps.renderOrder = RENDER_ORDER.GROUND_BASE;

      const dummy = new THREE.Object3D();
      FLOATING_ABYSS_ISLETS.forEach((islet, i) => {
        dummy.position.set(islet.x, islet.y, islet.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(islet.scale, islet.scale * 0.75, islet.scale * 0.85);
        dummy.updateMatrix();
        isletBases.setMatrixAt(i, dummy.matrix);

        dummy.position.set(islet.x, islet.y + islet.scale * 0.75 * 1.6, islet.z);
        dummy.scale.set(islet.scale, 1, islet.scale * 0.85);
        dummy.updateMatrix();
        isletCaps.setMatrixAt(i, dummy.matrix);
      });

      isletBases.instanceMatrix.needsUpdate = true;
      isletCaps.instanceMatrix.needsUpdate = true;
      isletBases.computeBoundingSphere();
      isletCaps.computeBoundingSphere();
      group.add(isletBases, isletCaps);
    }

    scene.add(group);
    return group;
  }
}
