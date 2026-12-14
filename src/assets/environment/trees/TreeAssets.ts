import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import {
  createCrossedCardGeometry,
  makePixelCanvas,
  seededRand,
  toCrispTexture,
} from '../pixelCanvas';

export class TreeAssets {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('dead_bark', this.createDeadBark());
    assets.registerTexture('mossy_bark', this.createMossyBark());
    assets.registerTexture('tree_twigs_alpha', this.createTwigsAlpha());
  }

  static registerGeometries(assets: AssetManager): void {
    const treeTrunk = new THREE.CylinderGeometry(0.24, 0.58, 3.4, 7);
    treeTrunk.translate(0, 1.7, 0);
    assets.registerGeometry('tree_trunk', treeTrunk);

    const treeTrunkShort = new THREE.CylinderGeometry(0.2, 0.48, 2.35, 7);
    treeTrunkShort.translate(0, 1.175, 0);
    assets.registerGeometry('tree_trunk_short', treeTrunkShort);

    const treeTrunkTall = new THREE.CylinderGeometry(0.26, 0.64, 4.35, 7);
    treeTrunkTall.translate(0, 2.175, 0);
    assets.registerGeometry('tree_trunk_tall', treeTrunkTall);

    const treeBranch = new THREE.CylinderGeometry(0.06, 0.21, 1.8, 5);
    treeBranch.translate(0, 0.9, 0);
    assets.registerGeometry('tree_branch', treeBranch);

    const treeRoot = new THREE.CylinderGeometry(0.08, 0.26, 1.55, 5);
    treeRoot.rotateZ(Math.PI / 2 - 0.35);
    treeRoot.translate(0.56, 0.2, 0);
    assets.registerGeometry('tree_root', treeRoot);

    const fallenLog = new THREE.CylinderGeometry(0.24, 0.29, 2.8, 6);
    fallenLog.rotateZ(Math.PI / 2);
    fallenLog.translate(0, 0.22, 0);
    assets.registerGeometry('fallen_log', fallenLog);

    const rootTendril = new THREE.CylinderGeometry(0.045, 0.14, 1.65, 5);
    rootTendril.rotateZ(Math.PI / 2 - 0.22);
    rootTendril.translate(0.65, 0.12, 0);
    assets.registerGeometry('root_tendril', rootTendril);

    // Gnarled dead twig & hanging moss canopy card placed on tree crowns
    assets.registerGeometry(
      'tree_twigs_card',
      createCrossedCardGeometry(2.1, 1.45, 0, 0, 1, 1, false)
    );
  }

  private static createDeadBark(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(721);
    ctx.fillStyle = '#18110d';
    ctx.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 2) {
      ctx.fillStyle = x % 4 === 0 ? '#322218' : '#110b08';
      ctx.fillRect(x, 0, 1, size);
    }
    for (let i = 0; i < 14; i++) {
      const kx = Math.floor(rand() * 28) + 2;
      const ky = Math.floor(rand() * 24) + 2;
      ctx.fillStyle = '#473021';
      ctx.fillRect(kx, ky, 2, 5);
      ctx.fillStyle = '#0d0806';
      ctx.fillRect(kx + 1, ky + 1, 1, 3);
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createMossyBark(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#17110d';
    ctx.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 2) {
      ctx.fillStyle = x % 4 === 0 ? '#2f2017' : '#100b08';
      ctx.fillRect(x, 0, 1, size);
    }
    ctx.fillStyle = '#1b3125';
    ctx.fillRect(2, 16, 10, 16);
    ctx.fillRect(18, 20, 11, 12);
    ctx.fillStyle = '#2b4a39';
    ctx.fillRect(4, 18, 5, 8);
    ctx.fillRect(20, 22, 6, 5);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createTwigsAlpha(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.clearRect(0, 0, size, size);

    const drawBranch = (x0: number, y0: number, x1: number, y1: number) => {
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= steps; i++) {
        const px = Math.round(x0 + ((x1 - x0) * i) / steps);
        const py = Math.round(y0 + ((y1 - y0) * i) / steps);
        ctx.fillStyle = '#090707';
        ctx.fillRect(px - 1, py - 1, 3, 3);
      }
      for (let i = 0; i <= steps; i++) {
        const px = Math.round(x0 + ((x1 - x0) * i) / steps);
        const py = Math.round(y0 + ((y1 - y0) * i) / steps);
        ctx.fillStyle = i < steps * 0.5 ? '#352318' : '#4a3222';
        ctx.fillRect(px, py, 1, 1);
      }
    };

    // Crooked gothic twigs radiating from center-bottom
    drawBranch(16, 30, 6, 12);
    drawBranch(16, 30, 25, 11);
    drawBranch(11, 21, 3, 18);
    drawBranch(10, 18, 9, 7);
    drawBranch(21, 20, 28, 17);
    drawBranch(20, 18, 22, 6);

    // Hanging muted moss wisps
    ctx.fillStyle = '#1f362b';
    ctx.fillRect(6, 13, 2, 5);
    ctx.fillRect(25, 12, 2, 6);
    ctx.fillRect(10, 9, 2, 4);
    ctx.fillStyle = '#2d4c3d';
    ctx.fillRect(6, 14, 1, 3);
    ctx.fillRect(25, 13, 1, 4);

    return toCrispTexture(canvas, 1, 1, true, true, true);
  }
}
