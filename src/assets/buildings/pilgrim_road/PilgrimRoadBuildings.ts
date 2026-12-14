import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import { makePixelCanvas, mergeBufferGeometries, toCrispTexture } from '../../environment/pixelCanvas';

export class PilgrimRoadBuildings {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('pilgrim_canvas_tarp', this.createPilgrimCanvasTarp());
  }

  static registerGeometries(assets: AssetManager): void {
    // Caravan shelter pitched timber-and-tarp canopy
    const canopyShape = new THREE.Shape();
    canopyShape.moveTo(-2.1, 0);
    canopyShape.lineTo(0, 1.1);
    canopyShape.lineTo(2.1, 0);
    canopyShape.lineTo(1.88, -0.14);
    canopyShape.lineTo(0, 0.9);
    canopyShape.lineTo(-1.88, -0.14);
    canopyShape.closePath();
    const canopy = new THREE.ExtrudeGeometry(canopyShape, { depth: 3.4, bevelEnabled: false });
    canopy.translate(0, 0, -1.7);
    assets.registerGeometry('pilgrim_caravan_canopy', canopy);

    // Ruined toll gate overhead beam & iron portcullis arch (spans 6.6u road clearance)
    const beam = new THREE.BoxGeometry(7.2, 0.38, 0.56);
    beam.translate(0, 2.95, 0);
    const leftStub = new THREE.BoxGeometry(2.6, 0.48, 0.7);
    leftStub.rotateZ(0.06);
    leftStub.translate(-2.3, 3.28, 0);
    const rightBroken = new THREE.BoxGeometry(1.75, 0.42, 0.66);
    rightBroken.rotateZ(-0.14);
    rightBroken.translate(2.6, 3.18, 0);
    assets.registerGeometry(
      'pilgrim_toll_lintel',
      mergeBufferGeometries([beam, leftStub, rightBroken])
    );

    // Pilgrim monument stepped stone column & weathered lantern crown
    const mBase1 = new THREE.BoxGeometry(1.8, 0.34, 1.8);
    mBase1.translate(0, 0.17, 0);
    const mBase2 = new THREE.BoxGeometry(1.25, 0.32, 1.25);
    mBase2.translate(0, 0.5, 0);
    const mShaft = new THREE.CylinderGeometry(0.32, 0.46, 2.1, 6);
    mShaft.translate(0, 1.71, 0);
    const mCap = new THREE.BoxGeometry(0.86, 0.24, 0.86);
    mCap.translate(0, 2.86, 0);
    assets.registerGeometry(
      'pilgrim_monument_body',
      mergeBufferGeometries([mBase1, mBase2, mShaft, mCap])
    );

    // Compact lean-to travel rest awning
    const restShape = new THREE.Shape();
    restShape.moveTo(-1.4, 0);
    restShape.lineTo(1.4, 0.45);
    restShape.lineTo(1.4, 0.32);
    restShape.lineTo(-1.4, -0.13);
    restShape.closePath();
    const restRoof = new THREE.ExtrudeGeometry(restShape, { depth: 2.4, bevelEnabled: false });
    restRoof.translate(0, 0, -1.2);
    assets.registerGeometry('pilgrim_rest_awning', restRoof);
  }

  private static createPilgrimCanvasTarp(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#181410';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < 32; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? '#5c4b37' : '#4a3c2c';
      ctx.fillRect(1, y + 1, 30, 6);
      ctx.fillStyle = '#756149';
      ctx.fillRect(1, y + 1, 30, 1);
      // Stitched seams & moss weather patches
      ctx.fillStyle = '#2d251b';
      ctx.fillRect(15, y + 1, 2, 6);
    }
    ctx.fillStyle = '#213629';
    ctx.fillRect(4, 20, 8, 6);
    ctx.fillRect(20, 6, 7, 5);
    return toCrispTexture(canvas, 1, 1, true);
  }
}
