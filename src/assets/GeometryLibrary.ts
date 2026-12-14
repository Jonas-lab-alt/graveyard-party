import { AssetManager } from '../core/AssetManager';
import { EnvironmentAssetRegistry } from './environment/EnvironmentAssetRegistry';

export class GeometryLibrary {
  static buildAll(assets: AssetManager): void {
    EnvironmentAssetRegistry.registerGeometries(assets);
  }
}
