import { AssetManager } from '../core/AssetManager';
import { CharacterAssetRegistry } from './character/CharacterAssetRegistry';
import { EnvironmentAssetRegistry } from './environment/EnvironmentAssetRegistry';

export class GeometryLibrary {
  static buildAll(assets: AssetManager): void {
    EnvironmentAssetRegistry.registerGeometries(assets);
    CharacterAssetRegistry.registerGeometries(assets);
  }
}
