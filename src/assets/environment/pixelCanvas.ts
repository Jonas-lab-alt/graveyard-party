import * as THREE from 'three';

export function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function makePixelCanvas(
  width: number,
  height = width
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

export function toCrispTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
  clampU = false,
  clampV = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = clampU ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clampV ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function drawBeveledFlagstone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  highlight: string,
  shadow: string,
  grout: string,
  rand: () => number,
  mossColor?: string
): void {
  ctx.fillStyle = grout;
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = base;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);

  ctx.fillStyle = highlight;
  ctx.fillRect(x + 1, y + 1, w - 3, 1);
  ctx.fillRect(x + 1, y + 1, 1, h - 3);

  ctx.fillStyle = shadow;
  ctx.fillRect(x + 2, y + h - 2, w - 3, 1);
  ctx.fillRect(x + w - 2, y + 2, 1, h - 3);

  if (rand() > 0.62) {
    ctx.fillStyle = grout;
    ctx.fillRect(x + w - 2, y + 1, 1, 1);
    ctx.fillStyle = shadow;
    ctx.fillRect(x + w - 3, y + 2, 1, 1);
  }

  if (rand() > 0.55 && w >= 12) {
    const cx = x + 4 + Math.floor(rand() * (w - 8));
    const cy = y + 3 + Math.floor(rand() * Math.max(2, h - 8));
    ctx.fillStyle = grout;
    ctx.fillRect(cx, cy, 2, 1);
    ctx.fillRect(cx + 1, cy + 1, 2, 1);
    ctx.fillRect(cx + 2, cy + 2, 1, 1);
  }

  if (mossColor && rand() > 0.58) {
    const mx = x + 2 + Math.floor(rand() * Math.max(2, w - 7));
    ctx.fillStyle = mossColor;
    ctx.fillRect(mx, y + h - 2, 4, 2);
    ctx.fillRect(mx + 1, y + h - 3, 2, 1);
  }
}

export function getAtlasUVBounds(
  col: number,
  row: number,
  cols: number,
  rows: number,
  texW = 128,
  texH = 64
): { u0: number; u1: number; v0: number; v1: number } {
  const padU = 0.35 / texW;
  const padV = 0.35 / texH;
  const u0 = col / cols + padU;
  const u1 = (col + 1) / cols - padU;
  const v1 = 1 - row / rows - padV;
  const v0 = 1 - (row + 1) / rows + padV;
  return { u0, u1, v0, v1 };
}

export function remapGeometryUVsToAtlas(
  geo: THREE.BufferGeometry,
  col: number,
  row: number,
  cols: number,
  rows: number,
  texW = 128,
  texH = 64,
  vertexStart = 0,
  vertexEnd?: number
): void {
  const uv = geo.attributes.uv;
  if (!uv) return;
  const { u0, u1, v0, v1 } = getAtlasUVBounds(col, row, cols, rows, texW, texH);
  const end = vertexEnd ?? uv.count;
  for (let i = vertexStart; i < end; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    uv.setXY(i, u0 + u * (u1 - u0), v0 + v * (v1 - v0));
  }
  uv.needsUpdate = true;
}

export function createAtlasPlaneGeometry(
  width: number,
  height: number,
  col: number,
  row: number,
  cols = 4,
  rows = 2,
  horizontalXZ = false
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height);
  remapGeometryUVsToAtlas(geo, col, row, cols, rows, cols * 32, rows * 32);
  if (horizontalXZ) {
    geo.rotateX(-Math.PI / 2);
  } else {
    geo.translate(0, height * 0.5, 0);
  }
  return geo;
}

export function mergeBufferGeometries(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let totalVerts = 0;
  let totalIndices = 0;

  for (const g of geos) {
    totalVerts += g.attributes.position.count;
    if (g.index) {
      totalIndices += g.index.count;
    } else {
      totalIndices += g.attributes.position.count;
    }
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = new Uint32Array(totalIndices);

  let vertOffset = 0;
  let idxOffset = 0;

  for (const g of geos) {
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;
    const count = pos.count;

    for (let i = 0; i < count; i++) {
      positions[(vertOffset + i) * 3] = pos.getX(i);
      positions[(vertOffset + i) * 3 + 1] = pos.getY(i);
      positions[(vertOffset + i) * 3 + 2] = pos.getZ(i);

      if (norm) {
        normals[(vertOffset + i) * 3] = norm.getX(i);
        normals[(vertOffset + i) * 3 + 1] = norm.getY(i);
        normals[(vertOffset + i) * 3 + 2] = norm.getZ(i);
      } else {
        normals[(vertOffset + i) * 3 + 1] = 1;
      }

      if (uv) {
        uvs[(vertOffset + i) * 2] = uv.getX(i);
        uvs[(vertOffset + i) * 2 + 1] = uv.getY(i);
      }
    }

    if (g.index) {
      const idx = g.index;
      for (let i = 0; i < idx.count; i++) {
        indices[idxOffset + i] = idx.getX(i) + vertOffset;
      }
      idxOffset += idx.count;
    } else {
      for (let i = 0; i < count; i++) {
        indices[idxOffset + i] = vertOffset + i;
      }
      idxOffset += count;
    }

    vertOffset += count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  return merged;
}

export function createCrossedCardGeometry(
  width: number,
  height: number,
  col: number,
  row: number,
  cols = 4,
  rows = 2,
  includeTopTilt = false
): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  const p1 = createAtlasPlaneGeometry(width, height, col, row, cols, rows, false);
  p1.rotateY(Math.PI / 4);
  parts.push(p1);

  const p2 = createAtlasPlaneGeometry(width, height, col, row, cols, rows, false);
  p2.rotateY(-Math.PI / 4);
  parts.push(p2);

  if (includeTopTilt) {
    const p3 = createAtlasPlaneGeometry(width * 0.92, height * 0.92, col, row, cols, rows, false);
    p3.rotateX(-0.55);
    p3.translate(0, height * 0.14, 0);
    parts.push(p3);
  }

  return mergeBufferGeometries(parts);
}

export function createAtlasBoxGeometry(
  w: number,
  h: number,
  d: number,
  frontCol: number,
  frontRow: number,
  sideCol: number,
  sideRow: number,
  cols = 4,
  rows = 2,
  bottomOrigin = true
): THREE.BufferGeometry {
  const box = new THREE.BoxGeometry(w, h, d);
  // BoxGeometry vertex layout: 4 verts per face: 0:+X, 1:-X, 2:+Y, 3:-Y, 4:+Z, 5:-Z
  remapGeometryUVsToAtlas(box, sideCol, sideRow, cols, rows, cols * 32, rows * 32, 0, 16);
  remapGeometryUVsToAtlas(box, frontCol, frontRow, cols, rows, cols * 32, rows * 32, 16, 24);
  if (bottomOrigin) {
    box.translate(0, h * 0.5, 0);
  }
  return box;
}
