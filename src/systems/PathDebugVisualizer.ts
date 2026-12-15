import * as THREE from 'three';
import { PathType, WORLD_PATHS, WORLD_POIS } from '../data/pathNetwork';
import { sampleSpline2D, WORLD_JUNCTIONS } from '../data/worldLayout';
import { RENDER_ORDER } from '../rendering/RenderOrder';

const PATH_DEBUG_Y = 0.64;
const RING_SEGMENTS = 20;

const PATH_TYPE_COLORS: Record<PathType, number> = {
  primary: 0x38bdf8,
  secondary: 0xfbbf24,
  trail: 0x4ade80,
};

/**
 * Optional debug visualization overlay for the world path network:
 * - Primary routes (sky blue)
 * - Secondary routes (amber)
 * - Exploration trails (emerald)
 * - Road junctions & transitions (crisp white/orange markers)
 * - Accessible POIs (teal diamonds) & locked POIs (magenta diamonds)
 *
 * Completely separate from gameplay terrain textures and hidden/zero-cost when inactive.
 */
export class PathDebugVisualizer {
  readonly group = new THREE.Group();
  private readonly disposables: Array<{ dispose: () => void }> = [];

  private built = false;
  private enabled = false;

  constructor(scene: THREE.Scene) {
    this.group.name = 'PathDebugOverlay';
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
      positions.push(ax, PATH_DEBUG_Y, az, bx, PATH_DEBUG_Y, bz);
      colors.push(c.r, c.g, c.b, c.r, c.g, c.b);
    };

    const pushDiamond = (cx: number, cz: number, r: number) => {
      pushSeg(cx, cz - r, cx + r, cz);
      pushSeg(cx + r, cz, cx, cz + r);
      pushSeg(cx, cz + r, cx - r, cz);
      pushSeg(cx - r, cz, cx, cz - r);
    };

    // 1. Path centerlines and subtle width shoulder ticks
    for (const path of WORLD_PATHS) {
      c.setHex(PATH_TYPE_COLORS[path.pathType]);
      const pts = sampleSpline2D(path.points, 8);
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        pushSeg(a.x, a.z, b.x, b.z);
      }

      // Start/end anchor nodes + region-transition marker
      const start = path.startPoint;
      const end = path.endPoint;
      if (path.connectedRegionIds.length > 1) {
        c.setHex(0xf97316);
        const mid = pts[Math.floor(pts.length * 0.5)];
        if (mid) {
          pushSeg(mid.x - 0.65, mid.z, mid.x + 0.65, mid.z);
          pushSeg(mid.x, mid.z - 0.65, mid.x, mid.z + 0.65);
        }
      }
      c.setHex(PATH_TYPE_COLORS[path.pathType]);
      pushDiamond(start.x, start.z, 0.45);
      pushDiamond(end.x, end.z, 0.45);
    }

    // 2. Road junction rings
    c.setHex(0xf8fafc);
    for (const j of WORLD_JUNCTIONS) {
      for (let i = 0; i < RING_SEGMENTS; i++) {
        const a0 = (i / RING_SEGMENTS) * Math.PI * 2;
        const a1 = ((i + 1) / RING_SEGMENTS) * Math.PI * 2;
        pushSeg(
          j.position.x + Math.cos(a0) * j.radius,
          j.position.z + Math.sin(a0) * j.radius,
          j.position.x + Math.cos(a1) * j.radius,
          j.position.z + Math.sin(a1) * j.radius
        );
      }
    }

    // 3. POI approach markers (teal = accessible, magenta = locked entrance/interior)
    for (const poi of WORLD_POIS) {
      c.setHex(poi.isLocked ? 0xe879f9 : 0x2dd4bf);
      pushDiamond(poi.approachPoint.x, poi.approachPoint.z, 0.6);
      pushSeg(
        poi.approachPoint.x,
        poi.approachPoint.z,
        poi.position.x,
        poi.position.z
      );
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthTest: false,
    });
    const lines = new THREE.LineSegments(geo, mat);
    lines.renderOrder = RENDER_ORDER.PARTICLES + 3;
    this.group.add(lines);
    this.disposables.push(geo, mat);
  }

  dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
