import { AssetManager } from '../core/AssetManager';
import { CharacterAssetRegistry } from './character/CharacterAssetRegistry';
import { EnvironmentAssetRegistry } from './environment/EnvironmentAssetRegistry';

export class PixelArtGenerator {
  static generateAll(assets: AssetManager): void {
    EnvironmentAssetRegistry.registerTextures(assets);
    CharacterAssetRegistry.registerTextures(assets);
  }
}
