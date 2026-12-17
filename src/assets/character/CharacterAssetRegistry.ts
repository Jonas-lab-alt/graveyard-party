import { AssetManager } from '../../core/AssetManager';
import { CharacterGeometryFactory } from './CharacterGeometryFactory';
import { CharacterMaterialFactory } from './CharacterMaterialFactory';
import { CharacterTextureGenerator } from './CharacterTextureGenerator';
import { CHARACTER_TEXTURE_KEYS, CHARACTER_TEXTURE_SPECS } from './characterConfig';

export class CharacterAssetRegistry {
  static registerTextures(assets: AssetManager): void {
    CharacterTextureGenerator.registerTextures(assets);
  }

  static registerGeometries(assets: AssetManager): void {
    CharacterGeometryFactory.registerGeometries(assets);
  }

  static registerMaterials(assets: AssetManager): void {
    CharacterMaterialFactory.registerMaterials(assets);
  }

  static getTextureMetadata(): Record<
    string,
    { sourcePath: string; category: string; region: string; worldDimensions: string }
  > {
    const out: Record<
      string,
      { sourcePath: string; category: string; region: string; worldDimensions: string }
    > = {};

    for (const key of Object.values(CHARACTER_TEXTURE_KEYS)) {
      const spec = CHARACTER_TEXTURE_SPECS[key];
      out[key] = {
        sourcePath: 'src/assets/character/CharacterTextureGenerator.ts',
        category: 'character',
        region: 'player_entity',
        worldDimensions: spec.description,
      };
    }

    return out;
  }
}
