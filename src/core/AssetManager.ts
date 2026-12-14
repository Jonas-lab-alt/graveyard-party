import * as THREE from 'three';

export class AssetManager {
  private textures = new Map<string, THREE.Texture>();
  private materials = new Map<string, THREE.Material>();
  private geometries = new Map<string, THREE.BufferGeometry>();

  registerTexture(key: string, tex: THREE.Texture): THREE.Texture {
    this.textures.set(key, tex);
    return tex;
  }

  getTexture(key: string): THREE.Texture | undefined {
    return this.textures.get(key);
  }

  registerMaterial<T extends THREE.Material>(key: string, mat: T): T {
    this.materials.set(key, mat);
    return mat;
  }

  getMaterial(key: string): THREE.Material | undefined {
    return this.materials.get(key);
  }

  registerGeometry<T extends THREE.BufferGeometry>(key: string, geo: T): T {
    this.geometries.set(key, geo);
    return geo;
  }

  getGeometry(key: string): THREE.BufferGeometry | undefined {
    return this.geometries.get(key);
  }

  getAssetCount(): number {
    return this.textures.size + this.materials.size + this.geometries.size;
  }

  disposeAll(): void {
    this.geometries.forEach((g) => g.dispose());
    this.geometries.clear();

    this.materials.forEach((m) => m.dispose());
    this.materials.clear();

    this.textures.forEach((t) => t.dispose());
    this.textures.clear();
  }
}
