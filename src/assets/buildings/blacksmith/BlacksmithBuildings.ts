import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import { makePixelCanvas, mergeBufferGeometries, toCrispTexture } from '../../environment/pixelCanvas';

export class BlacksmithBuildings {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('forge_sign_emblem', this.createForgeSignEmblem());
  }

  static registerGeometries(assets: AssetManager): void {
    // Tapered stone chimney flue + iron smoke cowling hood
    const flue = new THREE.CylinderGeometry(0.56, 0.78, 2.5, 4);
    flue.rotateY(Math.PI / 4);
    flue.translate(0, 1.25, 0);
    const collar = new THREE.BoxGeometry(1.38, 0.24, 1.38);
    collar.translate(0, 2.55, 0);
    assets.registerGeometry('forge_chimney_stack', mergeBufferGeometries([flue, collar]));

    // Open-gable blacksmith workshop roof shelter (spans over hearth rear without hiding furnace mouth)
    const shape = new THREE.Shape();
    shape.moveTo(-2.35, 0);
    shape.lineTo(0, 1.35);
    shape.lineTo(2.35, 0);
    shape.lineTo(2.05, -0.18);
    shape.lineTo(0, 1.05);
    shape.lineTo(-2.05, -0.18);
    shape.closePath();
    const canopy = new THREE.ExtrudeGeometry(shape, { depth: 2.75, bevelEnabled: false });
    canopy.translate(0, 0, -1.375);
    assets.registerGeometry('forge_workshop_canopy', canopy);

    // Wood storage shed sloped lean-to roof
    const shedShape = new THREE.Shape();
    shedShape.moveTo(-1.35, 0);
    shedShape.lineTo(1.35, 0.48);
    shedShape.lineTo(1.35, 0.34);
    shedShape.lineTo(-1.35, -0.14);
    shedShape.closePath();
    const shedRoof = new THREE.ExtrudeGeometry(shedShape, { depth: 1.85, bevelEnabled: false });
    shedRoof.translate(0, 0, -0.925);
    assets.registerGeometry('forge_shed_roof', shedRoof);

    // Defensive gate overhead lintel arch (spans 5.6u road entrance at high clearance)
    const beam = new THREE.BoxGeometry(6.2, 0.42, 0.72);
    beam.translate(0, 3.25, 0);
    const crown = new THREE.BoxGeometry(2.2, 0.36, 0.86);
    crown.translate(0, 3.62, 0);
    const spikeL = new THREE.ConeGeometry(0.14, 0.45, 4);
    spikeL.translate(-2.4, 3.68, 0);
    const spikeR = new THREE.ConeGeometry(0.14, 0.45, 4);
    spikeR.translate(2.4, 3.68, 0);
    assets.registerGeometry(
      'forge_gate_arch',
      mergeBufferGeometries([beam, crown, spikeL, spikeR])
    );

    // Watch post pitched watch-hut roof
    const watchCap = new THREE.ConeGeometry(1.45, 1.05, 4);
    watchCap.rotateY(Math.PI / 4);
    watchCap.translate(0, 0.525, 0);
    assets.registerGeometry('forge_watch_roof', watchCap);

    // Anvil repair bench sign emblem plane
    const emblem = new THREE.PlaneGeometry(0.85, 0.85);
    assets.registerGeometry('forge_emblem_plane', emblem);
  }

  private static createForgeSignEmblem(): THREE.CanvasTexture {
    const size = 24;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.clearRect(0, 0, size, size);
    // Dark iron shield plaque with glowing orange anvil glyph
    ctx.fillStyle = '#0e1316';
    ctx.fillRect(2, 2, 20, 20);
    ctx.fillStyle = '#29353c';
    ctx.fillRect(3, 3, 18, 18);
    ctx.fillStyle = '#4c5e69';
    ctx.fillRect(3, 3, 18, 2);
    // Glowing orange anvil icon
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(6, 9, 12, 3);
    ctx.fillRect(16, 9, 3, 2);
    ctx.fillRect(9, 12, 6, 3);
    ctx.fillRect(7, 15, 10, 3);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(7, 9, 9, 1);
    return toCrispTexture(canvas, 1, 1, true, true, true);
  }
}
