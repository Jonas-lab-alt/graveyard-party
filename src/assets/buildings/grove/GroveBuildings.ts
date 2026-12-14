import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import { makePixelCanvas, mergeBufferGeometries, seededRand, toCrispTexture } from '../../environment/pixelCanvas';

export class GroveBuildings {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('hollow_bark_tex', this.createHollowBarkTex());
    assets.registerTexture('grove_thatch_moss', this.createGroveThatchMoss());
  }

  static registerGeometries(assets: AssetManager): void {
    // Monumental Ancient Hollow Tree (flared root buttresses + split hollow archway trunk + upper broken limbs)
    const parts: THREE.BufferGeometry[] = [];
    const pillarL = new THREE.CylinderGeometry(0.58, 0.85, 3.6, 7);
    pillarL.rotateZ(-0.08);
    pillarL.translate(-0.82, 1.8, 0);
    parts.push(pillarL);

    const pillarR = new THREE.CylinderGeometry(0.55, 0.82, 3.4, 7);
    pillarR.rotateZ(0.08);
    pillarR.translate(0.82, 1.7, 0);
    parts.push(pillarR);

    const backWall = new THREE.CylinderGeometry(0.92, 1.15, 3.5, 7);
    backWall.translate(0, 1.75, -0.58);
    parts.push(backWall);

    const upperCrown = new THREE.CylinderGeometry(0.85, 1.28, 1.45, 7);
    upperCrown.translate(0, 3.85, -0.15);
    parts.push(upperCrown);

    // 4 heavy gnarled buttress roots fanning out onto ground
    for (let r = 0; r < 4; r++) {
      const a = (r * Math.PI) / 2 + 0.55;
      const root = new THREE.ConeGeometry(0.38, 1.75, 5);
      root.rotateZ(Math.PI / 2 - 0.34);
      root.rotateY(a);
      root.translate(Math.cos(a) * 1.15, 0.42, Math.sin(a) * 1.15);
      parts.push(root);
    }
    assets.registerGeometry('grove_hollow_tree_trunk', mergeBufferGeometries(parts));

    // Corrupted Root Altar stepped organic stone dais + split rune monolith
    const dais1 = new THREE.CylinderGeometry(2.1, 2.35, 0.28, 7);
    dais1.translate(0, 0.14, 0);
    const dais2 = new THREE.CylinderGeometry(1.5, 1.7, 0.26, 7);
    dais2.translate(0, 0.41, 0);
    assets.registerGeometry('grove_altar_dais', mergeBufferGeometries([dais1, dais2]));

    const shardA = new THREE.CylinderGeometry(0.32, 0.65, 2.75, 5);
    shardA.rotateZ(0.06);
    shardA.translate(-0.22, 1.9, 0);
    const shardB = new THREE.CylinderGeometry(0.24, 0.48, 2.05, 5);
    shardB.rotateZ(-0.14);
    shardB.translate(0.36, 1.55, 0.08);
    assets.registerGeometry('grove_altar_monolith', mergeBufferGeometries([shardA, shardB]));

    // Woodland shelter curved bark-thatch roof
    const sShape = new THREE.Shape();
    sShape.moveTo(-1.85, 0);
    sShape.lineTo(0, 1.15);
    sShape.lineTo(1.85, 0);
    sShape.lineTo(1.62, -0.15);
    sShape.lineTo(0, 0.92);
    sShape.lineTo(-1.62, -0.15);
    sShape.closePath();
    const sRoof = new THREE.ExtrudeGeometry(sShape, { depth: 3.1, bevelEnabled: false });
    sRoof.translate(0, 0, -1.55);
    assets.registerGeometry('grove_shelter_roof', sRoof);
  }

  private static createHollowBarkTex(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(1501);
    ctx.fillStyle = '#0e0a09';
    ctx.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 6) {
      ctx.fillStyle = x % 12 === 0 ? '#2b1e1a' : '#201613';
      ctx.fillRect(x + 1, 0, 4, size);
      ctx.fillStyle = '#3d2c25';
      ctx.fillRect(x + 1, 0, 1, size);
      // Moss & purple lichen clusters
      if (rand() > 0.45) {
        ctx.fillStyle = '#1e3c2f';
        ctx.fillRect(x + 1, Math.floor(rand() * 44), 3, 8);
      }
      if (rand() > 0.68) {
        ctx.fillStyle = '#6d28d9';
        ctx.fillRect(x + 2, Math.floor(rand() * 48), 2, 3);
      }
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createGroveThatchMoss(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#101412';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < 32; y += 6) {
      const off = (y / 6) % 2 === 0 ? 0 : 4;
      for (let x = 0; x < 32; x += 8) {
        const sx = (x + off) % 32;
        ctx.fillStyle = (x + y) % 12 === 0 ? '#213a2d' : '#2f271e';
        ctx.fillRect(sx, y + 1, 7, 4);
        ctx.fillStyle = '#345844';
        ctx.fillRect(sx, y + 1, 5, 1);
      }
    }
    return toCrispTexture(canvas, 1, 1, true);
  }
}
