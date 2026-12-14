import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import { makePixelCanvas, mergeBufferGeometries, toCrispTexture } from '../pixelCanvas';

export class CemeteryAssets {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('mausoleum_gate_alpha', this.createMausoleumGateAlpha());
  }

  static registerGeometries(assets: AssetManager): void {
    // Cloaked gothic statue torso (tapered robe + shoulder mantle + folded hands)
    const lowerRobe = new THREE.CylinderGeometry(0.32, 0.44, 1.05, 6);
    lowerRobe.translate(0, 0.525, 0);
    const shoulders = new THREE.BoxGeometry(0.74, 0.42, 0.46);
    shoulders.translate(0, 1.22, 0);
    const arms = new THREE.BoxGeometry(0.46, 0.34, 0.36);
    arms.translate(0, 1.04, 0.16);
    assets.registerGeometry(
      'statue_hooded_body',
      mergeBufferGeometries([lowerRobe, shoulders, arms])
    );

    // Sculpted hooded cowl head
    const cowlBack = new THREE.BoxGeometry(0.42, 0.48, 0.44);
    cowlBack.translate(0, 0.24, 0);
    const cowlPeak = new THREE.ConeGeometry(0.28, 0.26, 4);
    cowlPeak.rotateY(Math.PI / 4);
    cowlPeak.translate(0, 0.56, 0);
    assets.registerGeometry(
      'statue_hooded_head',
      mergeBufferGeometries([cowlBack, cowlPeak])
    );

    // Wrought-iron mausoleum gate plane
    const gatePlane = new THREE.PlaneGeometry(1.36, 2.05);
    gatePlane.translate(0, 1.025, 0);
    assets.registerGeometry('mausoleum_gate_plane', gatePlane);
  }

  // 32x32 Wrought-iron crypt/mausoleum gate with spear bars & crossbars
  private static createMausoleumGateAlpha(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.clearRect(0, 0, size, size);

    // Dark recessed interior behind iron bars
    ctx.fillStyle = '#080b0d';
    ctx.fillRect(3, 4, 26, 28);

    // Outer wrought-iron frame
    ctx.fillStyle = '#182024';
    ctx.fillRect(2, 3, 28, 29);
    ctx.fillStyle = '#070a0b';
    ctx.fillRect(5, 6, 22, 26);

    // Vertical iron spear bars
    for (const bx of [8, 13, 18, 23]) {
      ctx.fillStyle = '#29353c';
      ctx.fillRect(bx, 4, 2, 28);
      ctx.fillStyle = '#4c5f6b';
      ctx.fillRect(bx, 4, 1, 28);
      // Spear tip
      ctx.fillStyle = '#738894';
      ctx.fillRect(bx, 2, 2, 2);
    }

    // Horizontal iron crossbars + rivets
    for (const by of [9, 18, 27]) {
      ctx.fillStyle = '#1b2428';
      ctx.fillRect(3, by, 26, 3);
      ctx.fillStyle = '#3b4a52';
      ctx.fillRect(3, by, 26, 1);
    }

    // Padlock / cross emblem at center
    ctx.fillStyle = '#536773';
    ctx.fillRect(14, 15, 4, 5);
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(15, 17, 2, 2);

    return toCrispTexture(canvas, 1, 1, true, true, true);
  }
}
