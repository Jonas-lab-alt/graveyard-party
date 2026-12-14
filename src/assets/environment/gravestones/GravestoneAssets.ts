import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import {
  createAtlasBoxGeometry,
  drawBeveledFlagstone,
  makePixelCanvas,
  mergeBufferGeometries,
  seededRand,
  toCrispTexture,
} from '../pixelCanvas';

export class GravestoneAssets {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('gravestones_atlas', this.createGravestonesAtlas());
  }

  static registerGeometries(assets: AssetManager): void {
    // (0,0) Carved arched headstone slab + stepped stone plinth
    const slabPlinth = createAtlasBoxGeometry(1.02, 0.2, 0.44, 3, 1, 3, 1);
    const slabBody = createAtlasBoxGeometry(0.86, 1.05, 0.3, 0, 0, 3, 1);
    slabBody.translate(0, 0.2, 0);
    assets.registerGeometry('gravestone_slab', mergeBufferGeometries([slabPlinth, slabBody]));

    // (1,0) Tall rune-carved monument obelisk + stepped base
    const tallBase = createAtlasBoxGeometry(1.12, 0.24, 0.5, 3, 1, 3, 1);
    const tallBody = createAtlasBoxGeometry(0.94, 1.4, 0.34, 1, 0, 3, 1);
    tallBody.translate(0, 0.24, 0);
    assets.registerGeometry('gravestone_tall', mergeBufferGeometries([tallBase, tallBody]));

    // Carved gothic crown cap
    assets.registerGeometry(
      'gravestone_cap',
      createAtlasBoxGeometry(0.68, 0.22, 0.32, 3, 0, 3, 1)
    );

    // (2,0) Snapped broken gravestone with jagged weathered face
    const brkBase = createAtlasBoxGeometry(0.96, 0.16, 0.4, 3, 1, 3, 1);
    const brkBody = createAtlasBoxGeometry(0.82, 0.58, 0.3, 2, 0, 3, 1);
    brkBody.translate(0, 0.16, 0);
    assets.registerGeometry('gravestone_broken', mergeBufferGeometries([brkBase, brkBody]));

    // Celtic cross pieces mapped cleanly to weathered cross stone cell (3,0)
    assets.registerGeometry(
      'cross_upright',
      createAtlasBoxGeometry(0.24, 1.24, 0.18, 3, 0, 3, 1)
    );
    assets.registerGeometry(
      'cross_bar',
      createAtlasBoxGeometry(0.72, 0.18, 0.18, 3, 0, 3, 1)
    );

    // Grave mound + stone burial border curb
    const graveMound = new THREE.BoxGeometry(0.96, 0.18, 1.56);
    graveMound.translate(0, 0.09, 0);
    assets.registerGeometry('grave_mound', graveMound);

    const curbLeft = createAtlasBoxGeometry(0.14, 0.18, 1.72, 3, 1, 3, 1);
    curbLeft.translate(-0.54, 0, 0);
    const curbRight = createAtlasBoxGeometry(0.14, 0.18, 1.72, 3, 1, 3, 1);
    curbRight.translate(0.54, 0, 0);
    const curbFoot = createAtlasBoxGeometry(1.22, 0.18, 0.14, 3, 1, 3, 1);
    curbFoot.translate(0, 0, 0.82);
    assets.registerGeometry(
      'grave_border',
      mergeBufferGeometries([curbLeft, curbRight, curbFoot])
    );
  }

  // 128x64 Gravestone Pixel Atlas (4x2 32x32 cells)
  private static createGravestonesAtlas(): THREE.CanvasTexture {
    const [canvas, ctx] = makePixelCanvas(128, 64);
    const rand = seededRand(818);
    ctx.fillStyle = '#0c1111';
    ctx.fillRect(0, 0, 128, 64);

    // Helper for carved stone slab base
    const drawSlabFrame = (x0: number, y0: number, brokenTop = false) => {
      ctx.fillStyle = '#0a0e0e';
      ctx.fillRect(x0, y0, 32, 32);
      ctx.fillStyle = '#2a3938';
      ctx.fillRect(x0 + 2, y0 + (brokenTop ? 8 : 2), 28, brokenTop ? 22 : 28);
      ctx.fillStyle = '#3f5553';
      ctx.fillRect(x0 + 2, y0 + (brokenTop ? 8 : 2), 28, 2);
      ctx.fillRect(x0 + 2, y0 + (brokenTop ? 8 : 2), 2, brokenTop ? 22 : 28);
      ctx.fillStyle = '#182221';
      ctx.fillRect(x0 + 3, y0 + 28, 27, 2);
      ctx.fillRect(x0 + 28, y0 + (brokenTop ? 10 : 4), 2, brokenTop ? 20 : 26);
    };

    // (0,0) Carved Arched Headstone + epitaph lines + skull medallion
    drawSlabFrame(0, 0);
    ctx.fillStyle = '#141c1c';
    ctx.fillRect(7, 6, 18, 18);
    ctx.fillStyle = '#364b49';
    ctx.fillRect(8, 7, 16, 1);
    // Tiny carved skull emblem
    ctx.fillStyle = '#657c79';
    ctx.fillRect(14, 9, 4, 3);
    ctx.fillStyle = '#111616';
    ctx.fillRect(15, 10, 1, 1);
    ctx.fillRect(17, 10, 1, 1);
    // Epitaph lines
    ctx.fillStyle = '#1b2626';
    ctx.fillRect(10, 15, 12, 1);
    ctx.fillRect(11, 18, 10, 1);
    ctx.fillRect(12, 21, 8, 1);
    // Creeping moss at bottom
    ctx.fillStyle = '#1d362b';
    ctx.fillRect(3, 26, 9, 4);
    ctx.fillRect(20, 27, 7, 3);

    // (1,0) Tall Rune Monument with faint arcane sigil & bevel border
    drawSlabFrame(32, 0);
    ctx.fillStyle = '#192323';
    ctx.fillRect(38, 5, 20, 22);
    ctx.fillStyle = '#475f5c';
    ctx.fillRect(38, 5, 20, 1);
    ctx.fillStyle = '#5e4582';
    ctx.fillRect(47, 8, 2, 14);
    ctx.fillRect(43, 12, 10, 2);
    ctx.fillRect(44, 18, 8, 1);
    ctx.fillStyle = '#8b6bc2';
    ctx.fillRect(47, 11, 2, 3);

    // (2,0) Snapped Broken Slab with diagonal fracture & moss
    drawSlabFrame(64, 0, true);
    ctx.fillStyle = '#0a0e0e';
    ctx.fillRect(64 + 14, 7, 16, 4);
    ctx.fillRect(64 + 21, 10, 9, 4);
    ctx.fillStyle = '#3f5553';
    ctx.fillRect(64 + 3, 8, 11, 2);
    ctx.fillRect(64 + 14, 11, 7, 2);
    ctx.fillStyle = '#1b2626';
    ctx.fillRect(64 + 8, 18, 13, 1);
    ctx.fillRect(64 + 10, 21, 9, 1);
    ctx.fillStyle = '#223d30';
    ctx.fillRect(64 + 4, 24, 10, 6);

    // (3,0) Carved Cross Stone / Finial Bevel Face
    drawSlabFrame(96, 0);
    ctx.fillStyle = '#3a4f4d';
    ctx.fillRect(108, 6, 8, 20);
    ctx.fillRect(102, 11, 20, 6);
    ctx.fillStyle = '#182120';
    ctx.fillRect(111, 8, 2, 16);
    ctx.fillRect(104, 13, 16, 2);

    // (0,1)..(2,1) Alternate weathered plaque & ashlar borders + (3,1) plain weathered stone side/curb
    for (let col = 0; col < 4; col++) {
      const bx = col * 32;
      drawBeveledFlagstone(
        ctx,
        bx,
        32,
        32,
        32,
        col === 3 ? '#283635' : '#243231',
        '#3d524f',
        '#161f1e',
        '#0c1010',
        rand,
        '#1b3328'
      );
      if (col < 3) {
        ctx.fillStyle = '#151e1e';
        ctx.fillRect(bx + 6, 38, 20, 20);
        ctx.fillStyle = '#364b49';
        ctx.fillRect(bx + 7, 39, 18, 1);
      }
    }

    return toCrispTexture(canvas, 1, 1, true, true, true);
  }
}
