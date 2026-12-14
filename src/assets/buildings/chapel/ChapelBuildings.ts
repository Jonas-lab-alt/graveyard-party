import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import { mergeBufferGeometries } from '../../environment/pixelCanvas';

export class ChapelBuildings {
  static registerTextures(_assets: AssetManager): void {
    // Reuses stone_brick, roof_slate, mossy_roof_slate, gothic_arch_relief, chapel_window, chapel_rose_window
  }

  static registerGeometries(assets: AssetManager): void {
    // Pointed Gothic Entrance Porch Arch framing the chapel main doorway
    const colL = new THREE.BoxGeometry(0.46, 2.7, 0.56);
    colL.translate(-1.38, 1.35, 0);
    const colR = new THREE.BoxGeometry(0.46, 2.7, 0.56);
    colR.translate(1.38, 1.35, 0);
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-1.72, 2.65);
    gableShape.lineTo(0, 3.72);
    gableShape.lineTo(1.72, 2.65);
    gableShape.lineTo(1.22, 2.65);
    gableShape.lineTo(0, 3.32);
    gableShape.lineTo(-1.22, 2.65);
    gableShape.closePath();
    const gable = new THREE.ExtrudeGeometry(gableShape, { depth: 0.62, bevelEnabled: false });
    gable.translate(0, 0, -0.31);
    assets.registerGeometry(
      'chapel_pointed_porch',
      mergeBufferGeometries([colL, colR, gable])
    );

    // Ornate stone ridge cresting finial along chapel nave roof
    const crestBase = new THREE.BoxGeometry(0.42, 0.35, 5.4);
    crestBase.translate(0, 0.175, 0);
    const c1 = new THREE.ConeGeometry(0.22, 0.68, 4);
    c1.rotateY(Math.PI / 4);
    c1.translate(0, 0.65, 2.1);
    const c2 = new THREE.ConeGeometry(0.22, 0.68, 4);
    c2.rotateY(Math.PI / 4);
    c2.translate(0, 0.65, -2.1);
    assets.registerGeometry('chapel_roof_crest', mergeBufferGeometries([crestBase, c1, c2]));

    // Jagged broken bell tower crown (for standalone Broken Bell Tower landmark)
    const wallW = new THREE.BoxGeometry(0.45, 1.45, 2.2);
    wallW.translate(-0.92, 0.725, 0);
    const wallN = new THREE.BoxGeometry(2.2, 1.1, 0.45);
    wallN.translate(0, 0.55, -0.92);
    const wallE = new THREE.BoxGeometry(0.45, 0.65, 1.5);
    wallE.translate(0.92, 0.325, -0.35);
    const brokenSpire = new THREE.BoxGeometry(0.42, 0.6, 0.42);
    brokenSpire.translate(-0.92, 1.72, -0.92);
    assets.registerGeometry(
      'chapel_broken_tower_crown',
      mergeBufferGeometries([wallW, wallN, wallE, brokenSpire])
    );

    // Ancient Shrine Tabernacle Canopy (for courtyard religious shrine)
    const sPostL = new THREE.BoxGeometry(0.24, 1.65, 0.24);
    sPostL.translate(-0.72, 0.825, 0.45);
    const sPostR = new THREE.BoxGeometry(0.24, 1.65, 0.24);
    sPostR.translate(0.72, 0.825, 0.45);
    const sPostBL = new THREE.BoxGeometry(0.24, 1.65, 0.24);
    sPostBL.translate(-0.72, 0.825, -0.45);
    const sPostBR = new THREE.BoxGeometry(0.24, 1.65, 0.24);
    sPostBR.translate(0.72, 0.825, -0.45);
    const sCap = new THREE.ConeGeometry(1.28, 0.95, 4);
    sCap.rotateY(Math.PI / 4);
    sCap.translate(0, 2.12, 0);
    assets.registerGeometry(
      'chapel_shrine_canopy',
      mergeBufferGeometries([sPostL, sPostR, sPostBL, sPostBR, sCap])
    );
  }
}
