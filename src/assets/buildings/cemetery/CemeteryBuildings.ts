import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import { makePixelCanvas, mergeBufferGeometries, toCrispTexture } from '../../environment/pixelCanvas';

export class CemeteryBuildings {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('cemetery_plaque', this.createCemeteryPlaque());
  }

  static registerGeometries(assets: AssetManager): void {
    // Barrel-vaulted sunken crypt roof (distinct silhouette from pyramid mausoleum)
    const barrel = new THREE.CylinderGeometry(1.75, 1.85, 3.6, 8, 1, false, 0, Math.PI);
    barrel.rotateZ(Math.PI / 2);
    barrel.rotateY(Math.PI / 2);
    barrel.scale(1.05, 0.72, 1.0);
    barrel.translate(0, 0, 0);
    assets.registerGeometry('cemetery_barrel_roof', barrel);

    // Burial chapel steep Gothic gable roof + small broken bell gablet
    const shape = new THREE.Shape();
    shape.moveTo(-2.2, 0);
    shape.lineTo(0, 1.75);
    shape.lineTo(2.2, 0);
    shape.closePath();
    const chapelRoof = new THREE.ExtrudeGeometry(shape, { depth: 4.8, bevelEnabled: false });
    chapelRoof.translate(0, 0, -2.4);
    const bellGable = new THREE.BoxGeometry(0.95, 1.25, 0.42);
    bellGable.translate(0, 2.05, 2.15);
    assets.registerGeometry(
      'cemetery_burial_chapel_roof',
      mergeBufferGeometries([chapelRoof, bellGable])
    );

    // Domed memorial shrine cap
    const domeBase = new THREE.CylinderGeometry(1.15, 1.25, 0.25, 8);
    domeBase.translate(0, 0.125, 0);
    const domeCap = new THREE.SphereGeometry(1.05, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5);
    domeCap.translate(0, 0.24, 0);
    const finial = new THREE.ConeGeometry(0.22, 0.55, 4);
    finial.rotateY(Math.PI / 4);
    finial.translate(0, 1.48, 0);
    assets.registerGeometry(
      'cemetery_shrine_dome',
      mergeBufferGeometries([domeBase, domeCap, finial])
    );

    // Damaged lean-to watch shelter roof
    const leanShape = new THREE.Shape();
    leanShape.moveTo(-1.6, 0);
    leanShape.lineTo(1.6, 0.55);
    leanShape.lineTo(1.6, 0.4);
    leanShape.lineTo(-1.6, -0.15);
    leanShape.closePath();
    const leanRoof = new THREE.ExtrudeGeometry(leanShape, { depth: 2.6, bevelEnabled: false });
    leanRoof.translate(0, 0, -1.3);
    assets.registerGeometry('cemetery_shelter_roof', leanRoof);

    // Plaque plane for family mausoleums & monuments
    assets.registerGeometry('cemetery_plaque_plane', new THREE.PlaneGeometry(0.95, 0.45));
  }

  private static createCemeteryPlaque(): THREE.CanvasTexture {
    const size = 24;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0d1112';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#293736';
    ctx.fillRect(1, 2, 22, 20);
    ctx.fillStyle = '#405452';
    ctx.fillRect(1, 2, 22, 2);
    // Carved burial inscription lines
    ctx.fillStyle = '#141c1b';
    ctx.fillRect(4, 7, 16, 2);
    ctx.fillRect(6, 11, 12, 2);
    ctx.fillRect(5, 15, 14, 2);
    return toCrispTexture(canvas, 1, 1, true);
  }
}
