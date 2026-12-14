import * as THREE from 'three';
import { AssetManager } from '../core/AssetManager';
import { PALETTE } from '../assets/Palette';

interface ParticlePool {
  points: THREE.Points;
  positions: Float32Array;
  basePositions: Float32Array;
  speeds: Float32Array;
  count: number;
  mode: 'embers' | 'smoke' | 'wisps' | 'motes' | 'crystals' | 'dust';
}

export class AtmosphereEffects {
  private readonly pools: ParticlePool[] = [];
  private readonly disposables: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly group = new THREE.Group();

  constructor(scene: THREE.Scene, assets: AssetManager) {
    this.group.name = 'AtmosphereEffects';

    // 1. Forge Hearth Embers
    this.createPool('embers', 30, PALETTE.forgeAmber, 0.22, (i) => ({
      x: Math.sin(i * 12.9898) * 0.5 * 4.4,
      y: 0.6 + (i % 7) * 0.45,
      z: -1.8 + Math.cos(i * 78.233) * 0.5 * 3.5,
      speed: 0.8 + (i % 5) * 0.22,
    }));

    // 2. Forge Chimney Smoke Plume
    this.createPool('smoke', 18, 0x4b4863, 0.48, (i) => ({
      x: Math.sin(i * 4.1) * 0.35,
      y: 5.7 + (i % 9) * 0.55,
      z: -2.75 + Math.cos(i * 3.7) * 0.35,
      speed: 1.05 + (i % 4) * 0.2,
    }));

    // 3. Mourning Grove, Chapel & NW Sealed Crypt Purple Soul Lights (focused near landmarks/mushrooms)
    this.createPool('wisps', 46, PALETTE.arcaneMagenta, 0.25, (i) => {
      if (i > 34) {
        return {
          x: -46 + (i % 6) * 2.4,
          y: 0.7 + (i % 4) * 0.5,
          z: -42 + (i % 4) * 2.2,
          speed: 0.65 + (i % 4) * 0.14,
        };
      }
      if (i > 27) {
        return {
          x: -3 + (i % 5) * 3.5,
          y: 0.8 + (i % 4) * 0.55,
          z: -39 + (i % 4) * 2.8,
          speed: 0.6 + (i % 3) * 0.15,
        };
      }
      return {
        x: 22 + ((i * 7) % 36),
        y: 0.65 + (i % 4) * 0.5,
        z: -14 + ((i * 11) % 34),
        speed: 0.6 + (i % 5) * 0.15,
      };
    });

    // 4. Old Cemetery Spectral Teal Soul Motes
    this.createPool('motes', 36, PALETTE.spectralTeal, 0.22, (i) => ({
      x: -58 + ((i * 9) % 40),
      y: 0.6 + (i % 5) * 0.45,
      z: -22 + ((i * 13) % 36),
      speed: 0.55 + (i % 4) * 0.14,
    }));

    // 5. Forgotten Mine Crystal Shimmer Dust
    this.createPool('crystals', 26, PALETTE.crystalBlue, 0.24, (i) => ({
      x: -54 + ((i * 5) % 24),
      y: 0.5 + (i % 4) * 0.6,
      z: 27 + ((i * 7) % 20),
      speed: 0.7 + (i % 3) * 0.18,
    }));

    // 6. Broken Pilgrim Road Warm Ash & Road Dust Motes
    this.createPool('dust', 22, 0xd4c29a, 0.18, (i) => ({
      x: -14 + ((i * 5) % 28),
      y: 0.45 + (i % 4) * 0.4,
      z: 18 + ((i * 7) % 26),
      speed: 0.48 + (i % 3) * 0.12,
    }));

    // 7. Distant Moon Disc
    const moonTex = assets.getTexture('moon_disc');
    if (moonTex) {
      const moonGeo = new THREE.PlaneGeometry(7.5, 7.5);
      this.disposables.push(moonGeo);
      const moonMat = new THREE.MeshBasicMaterial({
        map: moonTex,
        transparent: true,
        depthWrite: false,
        fog: false,
      });
      this.materials.push(moonMat);
      const moon = new THREE.Mesh(moonGeo, moonMat);
      moon.position.set(76, 18, -58);
      moon.lookAt(0, 0, 0);
      this.group.add(moon);
    }

    scene.add(this.group);
  }

  private createPool(
    mode: ParticlePool['mode'],
    count: number,
    color: number,
    size: number,
    initFn: (idx: number) => { x: number; y: number; z: number; speed: number }
  ): void {
    const positions = new Float32Array(count * 3);
    const basePositions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const p = initFn(i);
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;

      basePositions[i * 3] = p.x;
      basePositions[i * 3 + 1] = p.y;
      basePositions[i * 3 + 2] = p.z;
      speeds[i] = p.speed;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.disposables.push(geo);

    const mat = new THREE.PointsMaterial({
      color,
      size,
      sizeAttenuation: true,
      transparent: true,
      opacity: mode === 'smoke' ? 0.42 : mode === 'dust' ? 0.58 : 0.85,
      depthWrite: false,
    });
    this.materials.push(mat);

    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    this.group.add(points);

    this.pools.push({ points, positions, basePositions, speeds, count, mode });
  }

  update(elapsed: number, dt: number): void {
    for (const pool of this.pools) {
      const { positions, basePositions, speeds, count, mode } = pool;
      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        if (mode === 'embers' || mode === 'smoke') {
          positions[idx + 1] += speeds[i] * dt;
          positions[idx] =
            basePositions[idx] +
            Math.sin(elapsed * 2.2 + i) * (mode === 'smoke' ? 0.55 : 0.35);
          positions[idx + 2] =
            basePositions[idx + 2] + Math.cos(elapsed * 1.8 + i) * 0.25;
          const maxH = mode === 'smoke' ? 10.8 : 4.4;
          const minH = mode === 'smoke' ? 5.7 : 0.5;
          if (positions[idx + 1] > maxH) {
            positions[idx + 1] = minH;
          }
        } else {
          positions[idx] =
            basePositions[idx] + Math.sin(elapsed * speeds[i] + i * 1.7) * 1.1;
          positions[idx + 1] =
            basePositions[idx + 1] + Math.sin(elapsed * 1.5 + i) * 0.45;
          positions[idx + 2] =
            basePositions[idx + 2] + Math.cos(elapsed * speeds[i] * 0.8 + i) * 0.9;
        }
      }
      pool.points.geometry.attributes.position.needsUpdate = true;
    }
  }

  dispose(): void {
    this.disposables.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
  }
}
