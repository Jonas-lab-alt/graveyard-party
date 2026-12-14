import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import {
  drawBeveledFlagstone,
  makePixelCanvas,
  mergeBufferGeometries,
  seededRand,
  toCrispTexture,
} from '../pixelCanvas';

export class BuildingAssets {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('stone_brick', this.createStoneBrick());
    assets.registerTexture('gothic_arch_relief', this.createGothicArchRelief());
    assets.registerTexture('cliff_rock', this.createCliffRock());
    assets.registerTexture('roof_slate', this.createRoofSlate());
    assets.registerTexture('rune_door', this.createRuneDoor());
    assets.registerTexture('chapel_window', this.createChapelWindow());
    assets.registerTexture('chapel_rose_window', this.createChapelRoseWindow());
    assets.registerTexture('forge_fire', this.createForgeFire());
    assets.registerTexture('quench_water', this.createQuenchWater());
  }

  static registerGeometries(assets: AssetManager): void {
    const archPanel = new THREE.BoxGeometry(1.75, 2.05, 0.14);
    archPanel.translate(0, 1.025, 0);
    assets.registerGeometry('arch_panel', archPanel);

    // Stepped Gothic stone buttress for Forgotten Chapel nave walls
    const butBase = new THREE.BoxGeometry(0.68, 1.6, 0.95);
    butBase.translate(0, 0.8, 0);
    const butMid = new THREE.BoxGeometry(0.56, 1.6, 0.68);
    butMid.translate(0, 2.4, -0.1);
    const butCap = new THREE.ConeGeometry(0.36, 0.72, 4);
    butCap.rotateY(Math.PI / 4);
    butCap.translate(0, 3.55, -0.1);
    assets.registerGeometry(
      'gothic_buttress',
      mergeBufferGeometries([butBase, butMid, butCap])
    );

    // Sculpted Winged Stone Gargoyle perched on chapel towers
    const perch = new THREE.BoxGeometry(0.56, 0.18, 0.64);
    perch.translate(0, 0.09, 0);
    const body = new THREE.BoxGeometry(0.36, 0.46, 0.44);
    body.translate(0, 0.38, 0);
    const head = new THREE.BoxGeometry(0.28, 0.26, 0.32);
    head.translate(0, 0.68, 0.12);
    const hornL = new THREE.ConeGeometry(0.06, 0.22, 4);
    hornL.rotateX(-0.35);
    hornL.translate(-0.1, 0.86, 0.12);
    const hornR = new THREE.ConeGeometry(0.06, 0.22, 4);
    hornR.rotateX(-0.35);
    hornR.translate(0.1, 0.86, 0.12);
    const wingL = new THREE.BoxGeometry(0.52, 0.42, 0.08);
    wingL.rotateZ(0.38);
    wingL.rotateY(-0.3);
    wingL.translate(-0.36, 0.56, -0.1);
    const wingR = new THREE.BoxGeometry(0.52, 0.42, 0.08);
    wingR.rotateZ(-0.38);
    wingR.rotateY(0.3);
    wingR.translate(0.36, 0.56, -0.1);
    assets.registerGeometry(
      'gargoyle_sculpted',
      mergeBufferGeometries([perch, body, head, hornL, hornR, wingL, wingR])
    );
  }

  private static createStoneBrick(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(606);
    ctx.fillStyle = '#0d1212';
    ctx.fillRect(0, 0, size, size);

    for (let row = 0; row < 4; row++) {
      const y = row * 16;
      const shift = (row % 2) * 16;
      for (let col = 0; col < 2; col++) {
        const x = (col * 32 + shift) % size;
        drawBeveledFlagstone(
          ctx,
          x,
          y,
          32,
          16,
          rand() > 0.5 ? '#2c3d3b' : '#243231',
          '#415855',
          '#17201f',
          '#0d1212',
          rand,
          '#1b3328'
        );
      }
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createGothicArchRelief(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0d1212';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#293836';
    ctx.fillRect(2, 2, 60, 60);
    ctx.fillStyle = '#405754';
    ctx.fillRect(2, 2, 60, 2);
    ctx.fillRect(2, 2, 2, 60);
    ctx.fillStyle = '#182120';
    ctx.fillRect(2, 60, 60, 2);
    ctx.fillRect(60, 2, 2, 60);

    ctx.fillStyle = '#141c1c';
    ctx.fillRect(8, 8, 48, 48);
    ctx.fillStyle = '#0d1212';
    ctx.fillRect(8, 8, 48, 2);

    for (const ax of [12, 27, 42]) {
      ctx.fillStyle = '#0b1010';
      ctx.fillRect(ax, 18, 10, 34);
      ctx.fillRect(ax + 2, 14, 6, 4);
      ctx.fillRect(ax + 4, 12, 2, 2);

      ctx.fillStyle = '#334744';
      ctx.fillRect(ax - 1, 18, 1, 34);
      ctx.fillStyle = '#425b57';
      ctx.fillRect(ax + 10, 18, 1, 34);
      ctx.fillRect(ax + 1, 13, 2, 3);
    }

    for (const mx of [15, 30, 45]) {
      ctx.fillStyle = '#283735';
      ctx.fillRect(mx, 53, 4, 4);
      ctx.fillStyle = '#3e5450';
      ctx.fillRect(mx, 53, 4, 1);
    }

    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createCliffRock(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(707);
    ctx.fillStyle = '#0b1011';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 8) {
      for (let x = 0; x < size; x += 8) {
        const v = rand();
        ctx.fillStyle = v > 0.65 ? '#243130' : v > 0.3 ? '#1b2525' : '#131a1a';
        ctx.fillRect(x, y, 8, 8);
        if (v > 0.68) {
          ctx.fillStyle = '#344745';
          ctx.fillRect(x, y, 8, 2);
        }
      }
    }
    for (let i = 0; i < 6; i++) {
      const cx = Math.floor(rand() * 56) + 4;
      ctx.fillStyle = '#090d0e';
      ctx.fillRect(cx, 0, 2, size);
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createRoofSlate(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0c1012';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < 32; y += 8) {
      const off = (y / 8) % 2 === 0 ? 0 : 4;
      for (let x = 0; x < 32; x += 8) {
        const sx = (x + off) % 32;
        ctx.fillStyle = '#202b2c';
        ctx.fillRect(sx, y + 1, 7, 6);
        ctx.fillStyle = '#334546';
        ctx.fillRect(sx, y + 1, 7, 1);
        ctx.fillStyle = '#141c1d';
        ctx.fillRect(sx, y + 6, 7, 1);
      }
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createRuneDoor(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0c1012';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#232e30';
    ctx.fillRect(2, 2, 13, 28);
    ctx.fillRect(17, 2, 13, 28);
    ctx.fillStyle = '#3a4d4f';
    ctx.fillRect(2, 2, 13, 2);
    ctx.fillRect(17, 2, 13, 2);
    ctx.fillStyle = '#080b0c';
    ctx.fillRect(15, 0, 2, 32);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(6, 7, 5, 2);
    ctx.fillRect(8, 7, 1, 8);
    ctx.fillRect(6, 13, 5, 2);
    ctx.fillRect(21, 7, 5, 2);
    ctx.fillRect(23, 7, 1, 8);
    ctx.fillRect(21, 13, 5, 2);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(12, 17, 8, 6);
    ctx.fillStyle = '#f3e8ff';
    ctx.fillRect(15, 19, 2, 2);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createChapelWindow(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0f1416';
    ctx.fillRect(0, 0, size, size);
    // Pointed gothic tracery frame
    ctx.fillStyle = '#293836';
    ctx.fillRect(2, 2, 28, 28);
    ctx.fillStyle = '#6b21a8';
    ctx.fillRect(5, 5, 22, 22);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(8, 7, 16, 18);
    ctx.fillStyle = '#e9d5ff';
    ctx.fillRect(12, 9, 8, 14);
    // Iron lead mullions
    ctx.fillStyle = '#141a1c';
    ctx.fillRect(15, 4, 2, 24);
    ctx.fillRect(5, 15, 22, 2);
    ctx.fillRect(5, 22, 22, 1);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createChapelRoseWindow(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#141c1c';
    ctx.fillRect(0, 0, size, size);
    const cx = 15.5;
    const cy = 15.5;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const d = Math.hypot(x - cx, y - cy);
        const a = Math.atan2(y - cy, x - cx);
        if (d < 14) {
          const spoke = Math.abs(Math.sin(a * 4)) < 0.16 || Math.abs(d - 8) < 1.1;
          ctx.fillStyle = spoke
            ? '#182122'
            : d < 4
            ? '#f3e8ff'
            : d < 9
            ? '#c084fc'
            : '#7e22ce';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createForgeFire(): THREE.CanvasTexture {
    const size = 16;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(2, 3, 12, 12);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(4, 5, 8, 10);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(6, 8, 4, 7);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(7, 11, 2, 4);
    // Cast-iron hearth grate bars over coals
    ctx.fillStyle = '#14171a';
    ctx.fillRect(4, 0, 2, 16);
    ctx.fillRect(10, 0, 2, 16);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createQuenchWater(): THREE.CanvasTexture {
    const size = 16;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0c2733';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#164e63';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(3, 4, 5, 1);
    ctx.fillRect(8, 10, 4, 1);
    ctx.fillStyle = '#a5f3fc';
    ctx.fillRect(4, 4, 2, 1);
    return toCrispTexture(canvas, 1, 1, true);
  }
}
