import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import { createCrossedCardGeometry, makePixelCanvas, toCrispTexture } from '../pixelCanvas';

export class VegetationAssets {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('vegetation_atlas', this.createVegetationAtlas());
  }

  static registerGeometries(assets: AssetManager): void {
    // Replace spiky cones & dodecahedron blobs with crisp pixel-art crossed-card sprites
    assets.registerGeometry(
      'grass_tuft',
      createCrossedCardGeometry(0.68, 0.56, 0, 0, 4, 2, false)
    );
    assets.registerGeometry(
      'bush_clump',
      createCrossedCardGeometry(1.38, 1.08, 1, 0, 4, 2, true)
    );
    assets.registerGeometry(
      'flower_cluster',
      createCrossedCardGeometry(0.62, 0.52, 2, 0, 4, 2, false)
    );
    assets.registerGeometry(
      'mushroom_cluster_card',
      createCrossedCardGeometry(0.82, 0.72, 3, 0, 4, 2, false)
    );
    assets.registerGeometry(
      'corrupted_moss_card',
      createCrossedCardGeometry(0.95, 0.65, 0, 1, 4, 2, true)
    );
    assets.registerGeometry(
      'fern_card',
      createCrossedCardGeometry(0.92, 0.72, 1, 1, 4, 2, false)
    );
    assets.registerGeometry(
      'briar_card',
      createCrossedCardGeometry(0.72, 0.58, 2, 1, 4, 2, false)
    );

    // Preserve legacy stem/cap geometry keys for compatibility
    const mushroomStem = new THREE.CylinderGeometry(0.08, 0.12, 0.32, 5);
    mushroomStem.translate(0, 0.16, 0);
    assets.registerGeometry('mushroom_stem', mushroomStem);

    const mushroomCap = new THREE.ConeGeometry(0.28, 0.22, 6);
    mushroomCap.translate(0, 0.11, 0);
    assets.registerGeometry('mushroom_cap', mushroomCap);
  }

  // 128x64 transparent pixel-art foliage atlas (4x2 32x32 sprites with crisp dark ink outlines)
  private static createVegetationAtlas(): THREE.CanvasTexture {
    const [canvas, ctx] = makePixelCanvas(128, 64);
    ctx.clearRect(0, 0, 128, 64);

    const outlineStroke = (pixels: Array<[number, number]>, color: string) => {
      ctx.fillStyle = '#080c0d';
      for (const [px, py] of pixels) {
        ctx.fillRect(px - 1, py, 3, 1);
        ctx.fillRect(px, py - 1, 1, 3);
      }
      ctx.fillStyle = color;
      for (const [px, py] of pixels) {
        ctx.fillRect(px, py, 1, 1);
      }
    };

    // (0,0) Dead Grass Tuft Cluster
    const g0 = 0;
    const blades: Array<[number, number, string]> = [];
    const bladeDefs: Array<[number, number, number]> = [
      [8, 30, -4], [11, 30, -2], [15, 30, 0], [19, 30, 2], [23, 30, 4],
    ];
    for (const [bx, by, lean] of bladeDefs) {
      for (let h = 0; h < 14; h++) {
        const px = g0 + bx + Math.round((h / 13) * lean);
        const py = by - h;
        const c = h > 10 ? '#4d6b5e' : h > 5 ? '#31493f' : '#1b2b24';
        blades.push([px, py, c]);
      }
    }
    ctx.fillStyle = '#070b0c';
    for (const [px, py] of blades) {
      ctx.fillRect(px - 1, py, 3, 1);
      ctx.fillRect(px, py - 1, 1, 3);
    }
    for (const [px, py, c] of blades) {
      ctx.fillStyle = c;
      ctx.fillRect(px, py, 1, 1);
    }
    // Ochre dried tips
    ctx.fillStyle = '#6b553b';
    ctx.fillRect(g0 + 5, 17, 1, 2);
    ctx.fillRect(g0 + 26, 18, 1, 2);

    // (1,0) Thorny Bramble Shrub
    const b0 = 32;
    const blobs: Array<[number, number, number, string]> = [
      [16, 22, 10, '#16241f'],
      [10, 24, 7, '#1b2d26'],
      [22, 24, 7, '#182822'],
      [16, 16, 8, '#233a31'],
      [12, 18, 6, '#2d4b3f'],
      [20, 18, 6, '#253f34'],
      [16, 12, 5, '#3b5d4e'],
    ];
    // Dark ink silhouette pass
    ctx.fillStyle = '#070a0b';
    for (const [cx, cy, r] of blobs) {
      for (let y = -r - 1; y <= r + 1; y++) {
        for (let x = -r - 1; x <= r + 1; x++) {
          if (x * x + y * y <= (r + 1) * (r + 1)) {
            ctx.fillRect(b0 + cx + x, cy + y, 1, 1);
          }
        }
      }
    }
    // Foliage cluster fill
    for (const [cx, cy, r, col] of blobs) {
      ctx.fillStyle = col;
      for (let y = -r; y <= r; y++) {
        for (let x = -r; x <= r; x++) {
          if (x * x + y * y <= r * r) {
            ctx.fillRect(b0 + cx + x, cy + y, 1, 1);
          }
        }
      }
    }
    // Gnarled woody thorns protruding
    ctx.fillStyle = '#2d1c14';
    ctx.fillRect(b0 + 14, 24, 4, 7);
    ctx.fillRect(b0 + 6, 16, 4, 2);
    ctx.fillRect(b0 + 22, 15, 4, 2);
    ctx.fillStyle = '#536f62';
    ctx.fillRect(b0 + 13, 10, 3, 2);
    ctx.fillRect(b0 + 18, 12, 2, 1);

    // (2,0) Wilted Grave Flowers
    const f0 = 64;
    const stemPts: Array<[number, number]> = [];
    for (let h = 0; h < 13; h++) {
      stemPts.push([f0 + 12 - Math.floor(h / 4), 30 - h]);
      stemPts.push([f0 + 17, 30 - h]);
      stemPts.push([f0 + 21 + Math.floor(h / 4), 30 - h]);
    }
    outlineStroke(stemPts, '#284034');
    // Drooping lavender-ash petals
    const blooms: Array<[number, number]> = [
      [f0 + 9, 17],
      [f0 + 16, 15],
      [f0 + 23, 18],
    ];
    for (const [bx, by] of blooms) {
      ctx.fillStyle = '#090b0e';
      ctx.fillRect(bx - 3, by - 2, 6, 5);
      ctx.fillStyle = '#5f4970';
      ctx.fillRect(bx - 2, by - 1, 4, 3);
      ctx.fillStyle = '#9c7eb3';
      ctx.fillRect(bx - 1, by - 1, 2, 2);
    }

    // (3,0) Multi-Cap Glowing Purple Soul Mushroom Cluster
    const m0 = 96;
    const shrooms = [
      { cx: m0 + 16, baseY: 30, h: 14, r: 7 },
      { cx: m0 + 9, baseY: 30, h: 9, r: 5 },
      { cx: m0 + 23, baseY: 30, h: 10, r: 5 },
    ];
    // Outlines first
    ctx.fillStyle = '#090810';
    for (const sh of shrooms) {
      ctx.fillRect(sh.cx - 3, sh.baseY - sh.h, 6, sh.h + 1);
      for (let dy = -Math.ceil(sh.r * 0.7); dy <= 1; dy++) {
        for (let dx = -sh.r - 1; dx <= sh.r + 1; dx++) {
          if ((dx * dx) / ((sh.r + 1) ** 2) + (dy * dy) / ((sh.r * 0.75) ** 2) <= 1) {
            ctx.fillRect(sh.cx + dx, sh.baseY - sh.h + dy, 1, 1);
          }
        }
      }
    }
    // Stems & purple caps + glowing pale spots
    for (const sh of shrooms) {
      ctx.fillStyle = '#8b959e';
      ctx.fillRect(sh.cx - 2, sh.baseY - sh.h, 4, sh.h);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(sh.cx - 1, sh.baseY - sh.h + 1, 1, sh.h - 2);

      for (let dy = -Math.ceil(sh.r * 0.65); dy <= 0; dy++) {
        for (let dx = -sh.r; dx <= sh.r; dx++) {
          if ((dx * dx) / (sh.r * sh.r) + (dy * dy) / ((sh.r * 0.68) ** 2) <= 1) {
            ctx.fillStyle = dy < -2 ? '#9333ea' : '#6b21a8';
            ctx.fillRect(sh.cx + dx, sh.baseY - sh.h + dy, 1, 1);
          }
        }
      }
      ctx.fillStyle = '#e9d5ff';
      ctx.fillRect(sh.cx - 2, sh.baseY - sh.h - 2, 2, 1);
      ctx.fillRect(sh.cx + 1, sh.baseY - sh.h - 1, 1, 1);
    }

    // (0,1) Corrupted Purple-Veined Moss Patch
    const c0 = 0;
    const cy0 = 32;
    ctx.fillStyle = '#080b0d';
    ctx.fillRect(c0 + 4, cy0 + 14, 24, 15);
    ctx.fillStyle = '#1b2b25';
    ctx.fillRect(c0 + 5, cy0 + 15, 22, 13);
    ctx.fillStyle = '#294037';
    ctx.fillRect(c0 + 7, cy0 + 16, 16, 8);
    ctx.fillStyle = '#7e22ce';
    ctx.fillRect(c0 + 10, cy0 + 18, 4, 2);
    ctx.fillRect(c0 + 18, cy0 + 21, 5, 2);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(c0 + 11, cy0 + 18, 2, 1);
    ctx.fillRect(c0 + 20, cy0 + 21, 2, 1);

    // (1,1) Dead Gothic Forest Fern Clump
    const fe0 = 32;
    const feY0 = 32;
    const fernPts: Array<[number, number]> = [];
    for (let i = 0; i < 16; i++) {
      fernPts.push([fe0 + 16 - Math.floor(i * 0.7), feY0 + 29 - i]);
      fernPts.push([fe0 + 16 + Math.floor(i * 0.7), feY0 + 29 - i]);
      fernPts.push([fe0 + 16, feY0 + 29 - i]);
    }
    outlineStroke(fernPts, '#2b4739');
    ctx.fillStyle = '#426a57';
    ctx.fillRect(fe0 + 10, feY0 + 16, 3, 2);
    ctx.fillRect(fe0 + 20, feY0 + 17, 3, 2);
    ctx.fillRect(fe0 + 15, feY0 + 13, 2, 3);

    // (2,1) Pilgrim Dry Scrub Briar
    const br0 = 64;
    const brY0 = 32;
    const briarPts: Array<[number, number]> = [];
    for (let i = 0; i < 12; i++) {
      briarPts.push([br0 + 11 - Math.floor(i * 0.5), brY0 + 30 - i]);
      briarPts.push([br0 + 16, brY0 + 30 - i]);
      briarPts.push([br0 + 21 + Math.floor(i * 0.5), brY0 + 30 - i]);
    }
    outlineStroke(briarPts, '#4f3f30');
    ctx.fillStyle = '#6b5641';
    ctx.fillRect(br0 + 6, brY0 + 19, 2, 2);
    ctx.fillRect(br0 + 15, brY0 + 18, 2, 2);
    ctx.fillRect(br0 + 24, brY0 + 20, 2, 2);

    return toCrispTexture(canvas, 1, 1, true, true, true);
  }
}
