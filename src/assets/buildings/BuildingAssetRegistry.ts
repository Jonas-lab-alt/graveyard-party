import { AssetManager } from '../../core/AssetManager';
import { BlacksmithBuildings } from './blacksmith/BlacksmithBuildings';
import { CemeteryBuildings } from './cemetery/CemeteryBuildings';
import { ChapelBuildings } from './chapel/ChapelBuildings';
import { CryptBuildings } from './crypt/CryptBuildings';
import { GroveBuildings } from './grove/GroveBuildings';
import { MineBuildings } from './mine/MineBuildings';
import { PilgrimRoadBuildings } from './pilgrim_road/PilgrimRoadBuildings';
import { BuildingShared } from './shared/BuildingShared';
import { BuildingFootprint } from './types';

export class BuildingAssetRegistry {
  private static footprints: BuildingFootprint[] = [];

  static registerTextures(assets: AssetManager): void {
    BuildingShared.registerTextures(assets);
    BlacksmithBuildings.registerTextures(assets);
    CemeteryBuildings.registerTextures(assets);
    GroveBuildings.registerTextures(assets);
    PilgrimRoadBuildings.registerTextures(assets);
    ChapelBuildings.registerTextures(assets);
    CryptBuildings.registerTextures(assets);
    MineBuildings.registerTextures(assets);
  }

  static registerGeometries(assets: AssetManager): void {
    BuildingShared.registerGeometries(assets);
    BlacksmithBuildings.registerGeometries(assets);
    CemeteryBuildings.registerGeometries(assets);
    GroveBuildings.registerGeometries(assets);
    PilgrimRoadBuildings.registerGeometries(assets);
    ChapelBuildings.registerGeometries(assets);
    CryptBuildings.registerGeometries(assets);
    MineBuildings.registerGeometries(assets);
  }

  static clearFootprints(): void {
    this.footprints = [];
  }

  static registerFootprint(entry: BuildingFootprint): void {
    this.footprints.push(entry);
  }

  static getFootprints(): readonly BuildingFootprint[] {
    return this.footprints;
  }
}
