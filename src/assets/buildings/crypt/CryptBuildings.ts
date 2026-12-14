import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import { mergeBufferGeometries } from '../../environment/pixelCanvas';

export class CryptBuildings {
  static registerTextures(_assets: AssetManager): void {
    // Uses ancient_rune_stone, weathered_stone_wall, stone_brick, rune_door, mossy_roof_slate
  }

  static registerGeometries(assets: AssetManager): void {
    // Triangular carved pediment gable crowning the Grand Sealed Crypt
    const pedShape = new THREE.Shape();
    pedShape.moveTo(-3.6, 0);
    pedShape.lineTo(0, 1.55);
    pedShape.lineTo(3.6, 0);
    pedShape.closePath();
    const ped = new THREE.ExtrudeGeometry(pedShape, { depth: 2.8, bevelEnabled: false });
    ped.translate(0, 0, -1.4);
    assets.registerGeometry('crypt_pediment_gable', ped);

    // Tall carved Rune Pillar (stepped plinth + octagonal rune shaft + cap)
    const rBase = new THREE.BoxGeometry(0.95, 0.34, 0.95);
    rBase.translate(0, 0.17, 0);
    const rShaft = new THREE.CylinderGeometry(0.32, 0.38, 2.35, 6);
    rShaft.translate(0, 1.515, 0);
    const rCollar = new THREE.BoxGeometry(0.86, 0.24, 0.86);
    rCollar.translate(0, 2.8, 0);
    const rCap = new THREE.ConeGeometry(0.44, 0.55, 4);
    rCap.rotateY(Math.PI / 4);
    rCap.translate(0, 3.19, 0);
    assets.registerGeometry(
      'crypt_rune_pillar',
      mergeBufferGeometries([rBase, rShaft, rCollar, rCap])
    );

    // Burial Hall Entrance Arch Frame (flanking carved piers + overhanging lintel)
    const pierL = new THREE.BoxGeometry(0.58, 2.85, 0.65);
    pierL.translate(-1.55, 1.425, 0);
    const pierR = new THREE.BoxGeometry(0.58, 2.85, 0.65);
    pierR.translate(1.55, 1.425, 0);
    const archLint = new THREE.BoxGeometry(3.85, 0.52, 0.78);
    archLint.translate(0, 3.1, 0);
    assets.registerGeometry(
      'crypt_hall_frame',
      mergeBufferGeometries([pierL, pierR, archLint])
    );
  }
}
