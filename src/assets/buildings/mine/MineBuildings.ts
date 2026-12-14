import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import { makePixelCanvas, mergeBufferGeometries, toCrispTexture } from '../../environment/pixelCanvas';

export class MineBuildings {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('corrugated_iron_roof', this.createCorrugatedIronRoof());
  }

  static registerGeometries(assets: AssetManager): void {
    // Timber A-frame Hoist Tower (headframe posts + crossbeams + overhead pulley gallows)
    const parts: THREE.BufferGeometry[] = [];
    for (const sx of [-1.05, 1.05]) {
      const legF = new THREE.BoxGeometry(0.24, 4.3, 0.24);
      legF.rotateX(-0.18);
      legF.translate(sx, 2.1, 0.45);
      parts.push(legF);

      const legB = new THREE.BoxGeometry(0.24, 4.3, 0.24);
      legB.rotateX(0.18);
      legB.translate(sx, 2.1, -0.45);
      parts.push(legB);
    }
    const crossMid = new THREE.BoxGeometry(2.45, 0.22, 1.15);
    crossMid.translate(0, 2.35, 0);
    parts.push(crossMid);

    const topBeam = new THREE.BoxGeometry(2.55, 0.3, 0.55);
    topBeam.translate(0, 4.18, 0);
    parts.push(topBeam);

    const hoistHood = new THREE.BoxGeometry(2.75, 0.16, 1.35);
    hoistHood.translate(0, 4.42, 0);
    parts.push(hoistHood);

    assets.registerGeometry('mine_hoist_frame', mergeBufferGeometries(parts));

    // Spoked iron hoist pulley sheave wheel
    const rim = new THREE.TorusGeometry(0.56, 0.08, 6, 12);
    const hub = new THREE.CylinderGeometry(0.14, 0.14, 0.24, 8);
    hub.rotateX(Math.PI / 2);
    const spoke1 = new THREE.BoxGeometry(1.06, 0.08, 0.08);
    const spoke2 = new THREE.BoxGeometry(0.08, 1.06, 0.08);
    assets.registerGeometry(
      'mine_hoist_wheel',
      mergeBufferGeometries([rim, hub, spoke1, spoke2])
    );

    // Sloped corrugated-iron ore shed roof
    const shedShape = new THREE.Shape();
    shedShape.moveTo(-2.1, 0);
    shedShape.lineTo(2.1, 0.82);
    shedShape.lineTo(2.1, 0.66);
    shedShape.lineTo(-2.1, -0.16);
    shedShape.closePath();
    const shedRoof = new THREE.ExtrudeGeometry(shedShape, { depth: 3.4, bevelEnabled: false });
    shedRoof.translate(0, 0, -1.7);
    assets.registerGeometry('mine_shed_roof', shedRoof);

    // Pitched mining warehouse roof
    const whShape = new THREE.Shape();
    whShape.moveTo(-2.45, 0);
    whShape.lineTo(0, 1.35);
    whShape.lineTo(2.45, 0);
    whShape.closePath();
    const whRoof = new THREE.ExtrudeGeometry(whShape, { depth: 3.9, bevelEnabled: false });
    whRoof.translate(0, 0, -1.95);
    assets.registerGeometry('mine_warehouse_roof', whRoof);

    // Ore chute trough + iron bucket
    const chuteBody = new THREE.BoxGeometry(1.1, 0.34, 2.2);
    chuteBody.rotateX(0.38);
    chuteBody.translate(0, 0.95, 0.7);
    assets.registerGeometry('mine_ore_chute', chuteBody);

    const bucket = new THREE.CylinderGeometry(0.32, 0.24, 0.56, 8);
    bucket.translate(0, 0.28, 0);
    assets.registerGeometry('mine_ore_bucket', bucket);
  }

  private static createCorrugatedIronRoof(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0e1316';
    ctx.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? '#2b363d' : '#1f282e';
      ctx.fillRect(x, 0, 3, size);
      ctx.fillStyle = '#475963';
      ctx.fillRect(x, 0, 1, size);
    }
    // Rust patches along metal seams
    ctx.fillStyle = '#5c311f';
    ctx.fillRect(4, 6, 7, 5);
    ctx.fillRect(18, 18, 8, 6);
    ctx.fillRect(9, 24, 5, 4);
    ctx.fillStyle = '#12171a';
    ctx.fillRect(0, 15, size, 2);
    return toCrispTexture(canvas, 1, 1, true);
  }
}
