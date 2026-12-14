import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import { drawBeveledFlagstone, makePixelCanvas, seededRand, toCrispTexture } from '../pixelCanvas';

export class RoadAssets {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('cobble_road', this.createCobbleRoad());
    assets.registerTexture('cobble_forge', this.createCobbleForge());
    assets.registerTexture('stone_trail', this.createStoneTrail());
    assets.registerTexture('dirt_path', this.createDirtPath());
    assets.registerTexture('junction_cobble', this.createJunctionDisc('cobble'));
    assets.registerTexture('junction_dirt', this.createJunctionDisc('dirt'));
  }

  private static createCobbleRoad(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(404);
    ctx.clearRect(0, 0, size, size);

    ctx.fillStyle = '#111616';
    ctx.fillRect(7, 0, 50, size);

    const stoneShades = ['#283836', '#2f413e', '#222f2e', '#364a47'];
    for (let row = 0; row < 8; row++) {
      const y = row * 8;
      const stagger = (row % 2) * 5;
      let cx = 6 - stagger;
      while (cx < 58) {
        const w = 8 + Math.floor(rand() * 5);
        const sx = Math.max(4, cx);
        const ex = Math.min(60, cx + w);
        const sw = ex - sx;
        if (sw >= 5) {
          if (sx < 7 && rand() > 0.58) {
            cx += w + 1;
            continue;
          }
          if (ex > 57 && rand() > 0.58) {
            cx += w + 1;
            continue;
          }
          const base = stoneShades[Math.floor(rand() * stoneShades.length)];
          drawBeveledFlagstone(
            ctx,
            sx,
            y,
            sw,
            8,
            base,
            '#455d59',
            '#182120',
            '#0d1112',
            rand,
            '#1a2e25'
          );
        }
        cx += w;
      }
    }

    for (let i = 0; i < 14; i++) {
      const left = rand() > 0.5;
      const px = left ? 2 + Math.floor(rand() * 4) : 58 + Math.floor(rand() * 4);
      const py = Math.floor(rand() * 60);
      ctx.fillStyle = '#2d3d3b';
      ctx.fillRect(px, py, 3, 2);
    }

    return toCrispTexture(canvas, 1, 1, true, true, false);
  }

  private static createStoneTrail(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(433);
    ctx.clearRect(0, 0, size, size);

    ctx.fillStyle = '#121717';
    ctx.fillRect(10, 0, 44, size);

    for (let y = 0; y < size; y += 4) {
      const lW = 2 + Math.floor(rand() * 4);
      const rW = 2 + Math.floor(rand() * 4);
      ctx.fillStyle = rand() > 0.45 ? '#1b2b23' : '#182221';
      ctx.fillRect(10 - lW, y, lW, 4);
      ctx.fillRect(54, y, rW, 4);
    }

    for (let row = 0; row < 6; row++) {
      const y = row * 10 + 1;
      for (let col = 0; col < 3; col++) {
        const x = 12 + col * 14 + Math.floor((rand() - 0.5) * 3);
        const w = 10 + Math.floor(rand() * 3);
        const h = 7 + Math.floor(rand() * 2);
        drawBeveledFlagstone(
          ctx,
          x,
          y,
          w,
          h,
          rand() > 0.45 ? '#2e3f3d' : '#253332',
          '#415855',
          '#182221',
          '#0d1212',
          rand,
          '#1a2e25'
        );
      }
    }
    return toCrispTexture(canvas, 1, 1, true, true, false);
  }

  private static createDirtPath(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(488);
    ctx.clearRect(0, 0, size, size);

    for (let y = 0; y < size; y += 2) {
      const leftEdge = 7 + Math.floor(Math.sin(y * 0.25) * 2 + rand() * 4);
      const rightEdge = 57 - Math.floor(Math.cos(y * 0.22) * 2 + rand() * 4);
      ctx.fillStyle = '#2f221a';
      ctx.fillRect(leftEdge, y, rightEdge - leftEdge, 2);
    }

    ctx.fillStyle = '#3d2c21';
    ctx.fillRect(16, 0, 10, size);
    ctx.fillRect(38, 0, 10, size);

    for (let i = 0; i < 18; i++) {
      const px = 12 + Math.floor(rand() * 36);
      const py = Math.floor(rand() * 60);
      ctx.fillStyle = rand() > 0.5 ? '#4a3628' : '#241913';
      ctx.fillRect(px, py, 5, 3);
    }
    for (let i = 0; i < 8; i++) {
      const px = 10 + Math.floor(rand() * 42);
      const py = Math.floor(rand() * 60);
      ctx.fillStyle = '#3b2a1e';
      ctx.fillRect(px, py, 3, 2);
    }
    return toCrispTexture(canvas, 1, 1, true, true, false);
  }

  private static createJunctionDisc(style: 'cobble' | 'dirt'): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(style === 'cobble' ? 611 : 612);
    ctx.clearRect(0, 0, size, size);

    const cx = 31.5;
    const cy = 31.5;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const angle = Math.atan2(y - cy, x - cx);
        const jitter = Math.sin(angle * 7) * 2.2 + Math.cos(angle * 11) * 1.4;
        const dist = Math.hypot(x - cx, y - cy);
        if (dist <= 27 + jitter) {
          if (style === 'cobble') {
            const ring = Math.floor(dist / 6);
            const seg = Math.floor(((angle + Math.PI) / (Math.PI * 2)) * (6 + ring * 3));
            const seam =
              dist % 6 < 1 || ((angle + Math.PI) * (6 + ring * 3)) % (Math.PI * 2) < 0.35;
            ctx.fillStyle = seam
              ? '#0e1313'
              : (ring + seg) % 2 === 0
              ? '#2e3f3d'
              : '#253433';
          } else {
            ctx.fillStyle = dist < 18 ? '#3b2b20' : '#2e2119';
          }
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    if (style === 'cobble') {
      for (let i = 0; i < 16; i++) {
        const a = rand() * Math.PI * 2;
        const r = 4 + rand() * 19;
        const px = Math.floor(cx + Math.cos(a) * r);
        const py = Math.floor(cy + Math.sin(a) * r);
        ctx.fillStyle = '#405754';
        ctx.fillRect(px, py, 3, 2);
      }
    }
    return toCrispTexture(canvas, 1, 1, true, true, true);
  }

  private static createCobbleForge(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(505);
    ctx.fillStyle = '#0e1112';
    ctx.fillRect(0, 0, size, size);

    for (let row = 0; row < 4; row++) {
      const y = row * 16;
      const offset = (row % 2) * 8;
      for (let col = 0; col < 4; col++) {
        const x = (col * 16 + offset) % size;
        const warm = rand() > 0.55;
        drawBeveledFlagstone(
          ctx,
          x,
          y,
          16,
          16,
          warm ? '#3c2b26' : '#2b3938',
          warm ? '#5a4035' : '#405452',
          warm ? '#261b18' : '#1b2424',
          '#0e1112',
          rand
        );
      }
    }
    return toCrispTexture(canvas, 1, 1, true);
  }
}
