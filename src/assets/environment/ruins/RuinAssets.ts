import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import { mergeBufferGeometries } from '../pixelCanvas';

export class RuinAssets {
  static registerGeometries(assets: AssetManager): void {
    // Stepped ruined pillar (plinth + shaft + broken top collar)
    const pBase = new THREE.BoxGeometry(0.88, 0.24, 0.88);
    pBase.translate(0, 0.12, 0);
    const pShaft = new THREE.BoxGeometry(0.68, 1.42, 0.68);
    pShaft.translate(0, 0.95, 0);
    const pTop = new THREE.BoxGeometry(0.78, 0.2, 0.78);
    pTop.translate(0, 1.76, 0);
    assets.registerGeometry(
      'pillar_ruined',
      mergeBufferGeometries([pBase, pShaft, pTop])
    );

    // Carved milestone obelisk marker
    const mBase = new THREE.BoxGeometry(0.54, 0.18, 0.44);
    mBase.translate(0, 0.09, 0);
    const mShaft = new THREE.BoxGeometry(0.4, 0.76, 0.32);
    mShaft.translate(0, 0.56, 0);
    const mCap = new THREE.ConeGeometry(0.26, 0.22, 4);
    mCap.rotateY(Math.PI / 4);
    mCap.translate(0, 1.05, 0);
    assets.registerGeometry(
      'milestone_carved',
      mergeBufferGeometries([mBase, mShaft, mCap])
    );

    const benchStone = new THREE.BoxGeometry(1.7, 0.48, 0.56);
    benchStone.translate(0, 0.24, 0);
    assets.registerGeometry('bench_stone', benchStone);

    const rubbleBrick = new THREE.BoxGeometry(0.52, 0.16, 0.28);
    rubbleBrick.translate(0, 0.08, 0);
    assets.registerGeometry('rubble_brick', rubbleBrick);
  }
}
