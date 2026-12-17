import * as THREE from 'three';
import { AssetManager } from '../../core/AssetManager';
import { applyGothicPixelShader } from '../MaterialLibrary';
import { CHARACTER_MATERIAL_KEYS, CHARACTER_TEXTURE_KEYS } from './characterConfig';
import { SHADOWBOUND_COLOR_HEX } from './characterPalette';

export class CharacterMaterialFactory {
  static registerMaterials(assets: AssetManager): void {
    const tex = (key: string): THREE.Texture => {
      const found = assets.getTexture(key);
      if (!found) {
        throw new Error(`CharacterMaterialFactory: missing texture "${key}"`);
      }
      return found;
    };

    const registerIfAbsent = <T extends THREE.Material>(key: string, mat: T): T => {
      if (assets.hasMaterial(key)) {
        return assets.getMaterial(key) as T;
      }
      return assets.registerMaterial(key, mat);
    };

    registerIfAbsent(
      CHARACTER_MATERIAL_KEYS.hood,
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex(CHARACTER_TEXTURE_KEYS.hood),
          roughness: 0.88,
          metalness: 0.05,
        }),
        { enableInkRim: true, stepStrength: 0.46 }
      )
    );

    registerIfAbsent(
      CHARACTER_MATERIAL_KEYS.face,
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex(CHARACTER_TEXTURE_KEYS.face),
          emissive: 0xffffff,
          emissiveMap: tex(CHARACTER_TEXTURE_KEYS.faceEmissive),
          emissiveIntensity: 0.9,
          roughness: 0.92,
          metalness: 0.02,
        }),
        { enableInkRim: true, stepStrength: 0.46 }
      )
    );

    registerIfAbsent(
      CHARACTER_MATERIAL_KEYS.tunicCloak,
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex(CHARACTER_TEXTURE_KEYS.cloak),
          roughness: 0.9,
          metalness: 0.04,
        }),
        { enableInkRim: true, stepStrength: 0.46 }
      )
    );

    registerIfAbsent(
      CHARACTER_MATERIAL_KEYS.tunic,
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex(CHARACTER_TEXTURE_KEYS.tunic),
          roughness: 0.88,
          metalness: 0.05,
        }),
        { enableInkRim: true, stepStrength: 0.46 }
      )
    );

    registerIfAbsent(
      CHARACTER_MATERIAL_KEYS.apronBelt,
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex(CHARACTER_TEXTURE_KEYS.apron),
          roughness: 0.78,
          metalness: 0.12,
        }),
        { enableInkRim: true, stepStrength: 0.45 }
      )
    );

    registerIfAbsent(
      CHARACTER_MATERIAL_KEYS.ironArmor,
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex(CHARACTER_TEXTURE_KEYS.iron),
          roughness: 0.64,
          metalness: 0.3,
        }),
        { enableInkRim: true, stepStrength: 0.44 }
      )
    );

    registerIfAbsent(
      CHARACTER_MATERIAL_KEYS.cursedArm,
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex(CHARACTER_TEXTURE_KEYS.cursedArm),
          emissive: 0xffffff,
          emissiveMap: tex(CHARACTER_TEXTURE_KEYS.cursedArmEmissive),
          emissiveIntensity: 0.82,
          roughness: 0.58,
          metalness: 0.18,
        }),
        { enableInkRim: true, stepStrength: 0.44 }
      )
    );

    registerIfAbsent(
      CHARACTER_MATERIAL_KEYS.hammer,
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex(CHARACTER_TEXTURE_KEYS.hammer),
          roughness: 0.6,
          metalness: 0.32,
        }),
        { enableInkRim: true, stepStrength: 0.44 }
      )
    );

    registerIfAbsent(
      CHARACTER_MATERIAL_KEYS.trousers,
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex(CHARACTER_TEXTURE_KEYS.trousers),
          roughness: 0.92,
          metalness: 0.04,
        }),
        { enableInkRim: true, stepStrength: 0.46 }
      )
    );

    registerIfAbsent(
      CHARACTER_MATERIAL_KEYS.boots,
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex(CHARACTER_TEXTURE_KEYS.boots),
          roughness: 0.82,
          metalness: 0.08,
        }),
        { enableInkRim: true, stepStrength: 0.45 }
      )
    );

    registerIfAbsent(
      CHARACTER_MATERIAL_KEYS.leatherTrim,
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          color: SHADOWBOUND_COLOR_HEX.wornLeather,
          roughness: 0.8,
          metalness: 0.08,
        }),
        { enableInkRim: true, stepStrength: 0.45 }
      )
    );
  }
}
