import * as THREE from 'three';
import { AssetManager } from '../../core/AssetManager';
import { BuildingAssetRegistry } from '../buildings/BuildingAssetRegistry';
import { BuildingAssets } from './buildings/BuildingAssets';
import { CemeteryAssets } from './cemetery/CemeteryAssets';
import { GravestoneAssets } from './gravestones/GravestoneAssets';
import { MiningAssets } from './mining/MiningAssets';
import { makePixelCanvas, toCrispTexture } from './pixelCanvas';
import { PropAssets } from './props/PropAssets';
import { RoadAssets } from './roads/RoadAssets';
import { RuinAssets } from './ruins/RuinAssets';
import { TerrainAssets } from './terrain/TerrainAssets';
import { TreeAssets } from './trees/TreeAssets';
import { VegetationAssets } from './vegetation/VegetationAssets';

export class EnvironmentAssetRegistry {
  static registerTextures(assets: AssetManager): void {
    TerrainAssets.registerTextures(assets);
    RoadAssets.registerTextures(assets);
    VegetationAssets.registerTextures(assets);
    TreeAssets.registerTextures(assets);
    GravestoneAssets.registerTextures(assets);
    CemeteryAssets.registerTextures(assets);
    BuildingAssets.registerTextures(assets);
    MiningAssets.registerTextures(assets);
    PropAssets.registerTextures(assets);
    BuildingAssetRegistry.registerTextures(assets);

    // Hero pixel-art character textures
    assets.registerTexture('player_face', this.createPlayerFace());
    assets.registerTexture('player_apron', this.createPlayerApron());
    assets.registerTexture('player_tunic', this.createPlayerTunic());
    assets.registerTexture('player_helmet', this.createPlayerHelmet());
  }

  static registerGeometries(assets: AssetManager): void {
    TerrainAssets.registerGeometries(assets);
    VegetationAssets.registerGeometries(assets);
    TreeAssets.registerGeometries(assets);
    GravestoneAssets.registerGeometries(assets);
    CemeteryAssets.registerGeometries(assets);
    BuildingAssets.registerGeometries(assets);
    RuinAssets.registerGeometries(assets);
    MiningAssets.registerGeometries(assets);
    PropAssets.registerGeometries(assets);
    BuildingAssetRegistry.registerGeometries(assets);
  }

  private static createPlayerFace(): THREE.CanvasTexture {
    const size = 16;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0c1012';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#29353c';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#485d66';
    ctx.fillRect(1, 1, 14, 2);
    ctx.fillStyle = '#0b0e11';
    ctx.fillRect(3, 5, 10, 6);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(4, 7, 3, 2);
    ctx.fillRect(9, 7, 3, 2);
    ctx.fillStyle = '#a5f3fc';
    ctx.fillRect(5, 7, 1, 1);
    ctx.fillRect(10, 7, 1, 1);
    ctx.fillStyle = '#182024';
    ctx.fillRect(2, 12, 12, 2);
    ctx.fillStyle = '#607985';
    ctx.fillRect(3, 12, 1, 1);
    ctx.fillRect(12, 12, 1, 1);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createPlayerApron(): THREE.CanvasTexture {
    const size = 16;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0c1012';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#212a30';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#120b08';
    ctx.fillRect(2, 1, 12, 14);
    ctx.fillStyle = '#7c3f20';
    ctx.fillRect(3, 2, 10, 12);
    ctx.fillStyle = '#a65830';
    ctx.fillRect(4, 2, 8, 2);
    ctx.fillStyle = '#14171a';
    ctx.fillRect(2, 9, 12, 3);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(7, 9, 2, 2);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(7, 9, 1, 1);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createPlayerTunic(): THREE.CanvasTexture {
    const size = 16;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0c1012';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#242f36';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#384852';
    ctx.fillRect(1, 1, 14, 2);
    ctx.fillStyle = '#171f24';
    ctx.fillRect(1, 9, 14, 2);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createPlayerHelmet(): THREE.CanvasTexture {
    const size = 16;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0c1012';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#2b373e';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#4c616b';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillStyle = '#182024';
    ctx.fillRect(7, 2, 2, 12);
    return toCrispTexture(canvas, 1, 1, true);
  }
}
