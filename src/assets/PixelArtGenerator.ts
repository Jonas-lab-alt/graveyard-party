import { AssetManager } from '../core/AssetManager';
import { EnvironmentAssetRegistry } from './environment/EnvironmentAssetRegistry';

export class PixelArtGenerator {
  static generateAll(assets: AssetManager): void {
    EnvironmentAssetRegistry.registerTextures(assets);
  }
}
