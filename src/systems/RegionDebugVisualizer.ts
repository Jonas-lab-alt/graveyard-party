import * as THREE from 'three';
import { RegionAccessState } from '../data/types';
import { RENDER_ORDER } from '../rendering/RenderOrder';
import { RegionManager } from './RegionManager';

const REGION_DEBUG_Y = 0.58;
const RING_SEGMENTS = 28;

const ACCESS_COLORS: Record<RegionAccessState, number> = {
  safe_hub: 0xfbbf24,
  explorable: 0x2dd4bf,
  locked: 0xc084fc,
};

/**
 * Lightweight debug visualization for region polygon boundaries and locked-entrance
 * proximity radii. Built lazily on first debug toggle; hidden and zero-cost otherwise.
 */
export class RegionDebugVisualizer {
  readonly group = new THREE.Group();
  private readonly regionManager: RegionManager;
  private readonly disposables: Array<{ dispose: () => void }> = [];

  private built = false;
  private enabled = false;

  constructor(scene: THREE.Scene, regionManager: RegionManager) {
    this.regionManager = regionManager;
    this.group.name = 'RegionDebugOverlay';
    this.group.visible = false;
    scene.add(this.group);
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (enabled && !this.built) {
      this.buildOnce();
    }
    this.group.visible = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private buildOnce(): void {
    this.built = true;

    const positions: number[] = [];
    const colors: number[] = [];
    const c = new THREE.Color();

    const pushSeg = (ax: number, az: number, bx: number, bz: number) => {
      positions.push(ax, REGION_DEBUG_Y, az, bx, REGION_DEBUG_Y, bz);
      colors.push(c.r, c.g, c.b, c.r, c.g, c.b);
    };

    for (const region of this.regionManager.getAllRegions()) {
      c.setHex(ACCESS_COLORS[region.accessState]);
      const poly = region.polygon;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i];
        const b = poly[(i + 1) % poly.length];
        pushSeg(a.x, a.z, b.x, b.z);
      }

      if (region.lockedEntrance) {
        c.setHex(0xe879f9);
        const ent = region.lockedEntrance;
        for (let i = 0; i < RING_SEGMENTS; i++) {
          const a0 = (i / RING_SEGMENTS) * Math.PI * 2;
          const a1 = ((i + 1) / RING_SEGMENTS) * Math.PI * 2;
          pushSeg(
            ent.position.x + Math.cos(a0) * ent.proximityRadius,
            ent.position.z + Math.sin(a0) * ent.proximityRadius,
            ent.position.x + Math.cos(a1) * ent.proximityRadius,
            ent.position.z + Math.sin(a1) * ent.proximityRadius
          );
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.68,
      depthTest: false,
    });
    const lines = new THREE.LineSegments(geo, mat);
    lines.renderOrder = RENDER_ORDER.PARTICLES + 2;
    this.group.add(lines);
    this.disposables.push(geo, mat);
  }

  dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
