import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import {
  drawBeveledFlagstone,
  makePixelCanvas,
  mergeBufferGeometries,
  seededRand,
  toCrispTexture,
} from '../../environment/pixelCanvas';

export class BuildingShared {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('weathered_stone_wall', this.createWeatheredStoneWall());
    assets.registerTexture('mossy_grave_stone', this.createMossyGraveStone());
    assets.registerTexture('aged_timber_wall', this.createAgedTimberWall());
    assets.registerTexture('timber_frame_plaster', this.createTimberFramePlaster());
    assets.registerTexture('wood_shingle_roof', this.createWoodShingleRoof());
    assets.registerTexture('mossy_roof_slate', this.createMossyRoofSlate());
    assets.registerTexture('rusted_iron_trim', this.createRustedIronTrim());
    assets.registerTexture('ancient_rune_stone', this.createAncientRuneStone());
  }

  static registerGeometries(assets: AssetManager): void {
    // Reusable stepped stone plinth foundation (2-tier bevel)
    const plinthLow = new THREE.BoxGeometry(1.0, 0.2, 1.0);
    plinthLow.translate(0, 0.1, 0);
    const plinthTop = new THREE.BoxGeometry(0.9, 0.2, 0.9);
    plinthTop.translate(0, 0.3, 0);
    assets.registerGeometry(
      'bldg_stepped_plinth_unit',
      mergeBufferGeometries([plinthLow, plinthTop])
    );

    // Modular pitched gable roof unit (1u width x 1u depth, pitch height 0.7u)
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-0.56, 0);
    roofShape.lineTo(0, 0.68);
    roofShape.lineTo(0.56, 0);
    roofShape.closePath();
    const gableRoof = new THREE.ExtrudeGeometry(roofShape, {
      depth: 1.0,
      bevelEnabled: false,
    });
    gableRoof.translate(0, 0, -0.5);
    assets.registerGeometry('bldg_gable_roof_unit', gableRoof);

    // Modular hipped pyramid roof unit
    const hipRoof = new THREE.ConeGeometry(0.76, 0.75, 4);
    hipRoof.rotateY(Math.PI / 4);
    hipRoof.translate(0, 0.375, 0);
    assets.registerGeometry('bldg_hip_roof_unit', hipRoof);

    // Bracketed timber beam post with knee brace
    const post = new THREE.BoxGeometry(0.24, 2.2, 0.24);
    post.translate(0, 1.1, 0);
    const cap = new THREE.BoxGeometry(0.34, 0.18, 0.34);
    cap.translate(0, 2.15, 0);
    assets.registerGeometry('bldg_timber_post', mergeBufferGeometries([post, cap]));

    // Carved stone arch doorway frame (reusable across shrines, chapels, mausoleums)
    const jambL = new THREE.BoxGeometry(0.32, 1.75, 0.38);
    jambL.translate(-0.76, 0.875, 0);
    const jambR = new THREE.BoxGeometry(0.32, 1.75, 0.38);
    jambR.translate(0.76, 0.875, 0);
    const lintel = new THREE.BoxGeometry(1.94, 0.34, 0.44);
    lintel.translate(0, 1.92, 0);
    const keystone = new THREE.BoxGeometry(0.42, 0.44, 0.48);
    keystone.translate(0, 1.98, 0.02);
    assets.registerGeometry(
      'bldg_stone_doorframe',
      mergeBufferGeometries([jambL, jambR, lintel, keystone])
    );
  }

  private static createWeatheredStoneWall(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(1401);
    ctx.fillStyle = '#0c1111';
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
          rand() > 0.5 ? '#2b3938' : '#222e2d',
          '#3f5350',
          '#151e1d',
          '#0c1111',
          rand,
          '#1d3529'
        );
      }
    }
    // Weathered vertical stain streaks (no noisy speckle)
    ctx.fillStyle = '#16241f';
    ctx.fillRect(14, 0, 2, 22);
    ctx.fillRect(46, 32, 2, 24);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createMossyGraveStone(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(1402);
    ctx.fillStyle = '#0c1111';
    ctx.fillRect(0, 0, size, size);

    for (let row = 0; row < 4; row++) {
      const y = row * 16;
      const shift = (row % 2) * 12;
      for (let col = 0; col < 3; col++) {
        const x = (col * 22 + shift) % size;
        drawBeveledFlagstone(
          ctx,
          x,
          y,
          22,
          16,
          rand() > 0.4 ? '#283635' : '#1f2b2a',
          '#3a4f4d',
          '#141c1b',
          '#0c1111',
          rand,
          '#234031'
        );
      }
    }
    // Rich mossy clusters clinging near mortar lines
    for (const [mx, my, mw, mh] of [
      [4, 12, 12, 4],
      [34, 28, 14, 5],
      [18, 46, 16, 4],
      [48, 56, 12, 4],
    ]) {
      ctx.fillStyle = '#1b3629';
      ctx.fillRect(mx, my, mw, mh);
      ctx.fillStyle = '#2d5440';
      ctx.fillRect(mx + 2, my, mw - 4, 2);
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createAgedTimberWall(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#110a07';
    ctx.fillRect(0, 0, size, size);
    for (let col = 0; col < 4; col++) {
      const x = col * 8;
      ctx.fillStyle = col % 2 === 0 ? '#3f281b' : '#352116';
      ctx.fillRect(x + 1, 0, 6, size);
      ctx.fillStyle = '#573725';
      ctx.fillRect(x + 1, 0, 1, size);
      ctx.fillStyle = '#24160e';
      ctx.fillRect(x + 6, 0, 1, size);
      // Wood grain knot
      ctx.fillStyle = '#1d110b';
      ctx.fillRect(x + 3, 6 + col * 6, 2, 3);
    }
    // Horizontal brace beam with iron rivets
    ctx.fillStyle = '#1a120d';
    ctx.fillRect(0, 13, size, 5);
    ctx.fillStyle = '#4e3121';
    ctx.fillRect(0, 14, size, 3);
    ctx.fillStyle = '#5c6b73';
    for (const rx of [3, 11, 19, 27]) {
      ctx.fillRect(rx, 15, 2, 1);
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createTimberFramePlaster(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    // Aged muted parchment/ash plaster framed by dark oak beams
    ctx.fillStyle = '#333638';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#45494a';
    ctx.fillRect(3, 3, 26, 26);
    ctx.fillStyle = '#2b2e30';
    ctx.fillRect(10, 16, 12, 12);
    // Timber frame outline & diagonal cross beam
    ctx.fillStyle = '#120b08';
    ctx.fillRect(0, 0, size, 4);
    ctx.fillRect(0, 28, size, 4);
    ctx.fillRect(0, 0, 4, size);
    ctx.fillRect(28, 0, 4, size);
    ctx.fillStyle = '#3b2519';
    ctx.fillRect(1, 1, size - 2, 2);
    ctx.fillRect(1, 29, size - 2, 2);
    ctx.fillRect(1, 1, 2, size - 2);
    ctx.fillRect(29, 1, 2, size - 2);
    for (let i = 4; i < 28; i++) {
      ctx.fillStyle = '#120b08';
      ctx.fillRect(i, i, 3, 3);
      ctx.fillStyle = '#4a2f20';
      ctx.fillRect(i, i, 2, 2);
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createWoodShingleRoof(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#110b08';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < 32; y += 8) {
      const off = (y / 8) % 2 === 0 ? 0 : 4;
      for (let x = 0; x < 32; x += 8) {
        const sx = (x + off) % 32;
        ctx.fillStyle = (x + y) % 16 === 0 ? '#42291c' : '#362116';
        ctx.fillRect(sx, y + 1, 7, 6);
        ctx.fillStyle = '#5c3a28';
        ctx.fillRect(sx, y + 1, 7, 1);
        ctx.fillStyle = '#1c3326';
        if ((x + y) % 24 === 0) ctx.fillRect(sx + 1, y + 5, 4, 2);
      }
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createMossyRoofSlate(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0c1012';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < 32; y += 8) {
      const off = (y / 8) % 2 === 0 ? 0 : 4;
      for (let x = 0; x < 32; x += 8) {
        const sx = (x + off) % 32;
        ctx.fillStyle = '#202c2d';
        ctx.fillRect(sx, y + 1, 7, 6);
        ctx.fillStyle = '#334748';
        ctx.fillRect(sx, y + 1, 7, 1);
        if ((x * 3 + y) % 24 === 0) {
          ctx.fillStyle = '#244535';
          ctx.fillRect(sx + 1, y + 4, 5, 2);
        }
      }
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createRustedIronTrim(): THREE.CanvasTexture {
    const size = 16;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0d1114';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#283137';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#5e3422';
    ctx.fillRect(2, 5, 5, 4);
    ctx.fillRect(9, 10, 4, 3);
    ctx.fillStyle = '#4f6069';
    ctx.fillRect(1, 1, 14, 2);
    ctx.fillStyle = '#14191c';
    ctx.fillRect(3, 3, 2, 2);
    ctx.fillRect(11, 3, 2, 2);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createAncientRuneStone(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0b0f11';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#1f2b2b';
    ctx.fillRect(2, 2, 28, 28);
    ctx.fillStyle = '#324544';
    ctx.fillRect(2, 2, 28, 2);
    ctx.fillRect(2, 2, 2, 28);
    // Etched glowing violet runes
    ctx.fillStyle = '#6d28d9';
    ctx.fillRect(7, 8, 18, 2);
    ctx.fillRect(15, 8, 2, 16);
    ctx.fillRect(9, 22, 14, 2);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(11, 14, 10, 2);
    ctx.fillStyle = '#e9d5ff';
    ctx.fillRect(15, 14, 2, 2);
    return toCrispTexture(canvas, 1, 1, true);
  }
}
