import { AssetManager } from '../../core/AssetManager';
import { BuildingAssetRegistry } from '../buildings/BuildingAssetRegistry';
import { BuildingAssets } from './buildings/BuildingAssets';
import { CemeteryAssets } from './cemetery/CemeteryAssets';
import { GravestoneAssets } from './gravestones/GravestoneAssets';
import { MiningAssets } from './mining/MiningAssets';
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
}
