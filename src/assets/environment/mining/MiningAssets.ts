import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import { makePixelCanvas, mergeBufferGeometries, seededRand, toCrispTexture } from '../pixelCanvas';

export class MiningAssets {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('crystal_blue', this.createCrystalBlue());
    assets.registerTexture('crystal_purple', this.createCrystalPurple());
    assets.registerTexture('mineral_ore_rock', this.createMineralOreRock());
  }

  static registerGeometries(assets: AssetManager): void {
    // Single shard (legacy key)
    const crystalShard = new THREE.ConeGeometry(0.3, 1.25, 5);
    crystalShard.translate(0, 0.625, 0);
    assets.registerGeometry('crystal_shard', crystalShard);

    // Multi-shard faceted crystal cluster (3 angled prismatic shards rising from a cluster)
    const sMain = new THREE.ConeGeometry(0.28, 1.32, 5);
    sMain.translate(0, 0.66, 0);
    const sLeft = new THREE.ConeGeometry(0.21, 0.95, 5);
    sLeft.rotateZ(0.36);
    sLeft.rotateY(0.4);
    sLeft.translate(-0.26, 0.45, 0.08);
    const sRight = new THREE.ConeGeometry(0.19, 0.85, 5);
    sRight.rotateZ(-0.42);
    sRight.rotateX(0.22);
    sRight.translate(0.25, 0.4, -0.08);
    const sFront = new THREE.ConeGeometry(0.15, 0.65, 5);
    sFront.rotateX(0.38);
    sFront.translate(0.05, 0.3, 0.22);
    assets.registerGeometry(
      'crystal_cluster',
      mergeBufferGeometries([sMain, sLeft, sRight, sFront])
    );

    const rockChunk = new THREE.DodecahedronGeometry(0.85, 0);
    rockChunk.translate(0, 0.52, 0);
    assets.registerGeometry('rock_chunk', rockChunk);

    // Flanged iron minecart wheel
    const wheelRim = new THREE.CylinderGeometry(0.24, 0.24, 0.12, 8);
    wheelRim.rotateZ(Math.PI / 2);
    const wheelFlange = new THREE.CylinderGeometry(0.28, 0.28, 0.04, 8);
    wheelFlange.rotateZ(Math.PI / 2);
    wheelFlange.translate(0.05, 0, 0);
    assets.registerGeometry(
      'minecart_wheel',
      mergeBufferGeometries([wheelRim, wheelFlange])
    );

    // Detailed curved pickaxe head + shovel blade
    const pickCenter = new THREE.BoxGeometry(0.22, 0.12, 0.14);
    const pickLeft = new THREE.ConeGeometry(0.065, 0.28, 4);
    pickLeft.rotateZ(Math.PI / 2 + 0.18);
    pickLeft.translate(-0.22, -0.03, 0);
    const pickRight = new THREE.ConeGeometry(0.065, 0.28, 4);
    pickRight.rotateZ(-Math.PI / 2 - 0.18);
    pickRight.translate(0.22, -0.03, 0);
    assets.registerGeometry(
      'pickaxe_head',
      mergeBufferGeometries([pickCenter, pickLeft, pickRight])
    );

    const shovelNeck = new THREE.BoxGeometry(0.08, 0.14, 0.06);
    shovelNeck.translate(0, 0.16, 0);
    const shovelBlade = new THREE.BoxGeometry(0.26, 0.28, 0.05);
    assets.registerGeometry(
      'shovel_blade',
      mergeBufferGeometries([shovelNeck, shovelBlade])
    );
  }

  private static createCrystalBlue(): THREE.CanvasTexture {
    const size = 16;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#083344';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(4, 1, 8, 10);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(6, 2, 3, 6);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(7, 3, 1, 3);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createCrystalPurple(): THREE.CanvasTexture {
    const size = 16;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#2e1065';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#7e22ce';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(4, 1, 8, 10);
    ctx.fillStyle = '#e9d5ff';
    ctx.fillRect(6, 2, 3, 6);
    ctx.fillStyle = '#faf5ff';
    ctx.fillRect(7, 3, 1, 3);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createMineralOreRock(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(905);
    ctx.fillStyle = '#141a1e';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        ctx.fillStyle = rand() > 0.5 ? '#202930' : '#182026';
        ctx.fillRect(x, y, 4, 4);
      }
    }
    // Embedded cyan/iron ore veins
    for (let i = 0; i < 9; i++) {
      const ox = Math.floor(rand() * 24) + 3;
      const oy = Math.floor(rand() * 24) + 3;
      ctx.fillStyle = i % 3 === 0 ? '#38bdf8' : '#7ea2b8';
      ctx.fillRect(ox, oy, 3, 2);
      ctx.fillStyle = '#0c1114';
      ctx.fillRect(ox - 1, oy + 2, 4, 1);
    }
    return toCrispTexture(canvas, 1, 1, true);
  }
}
