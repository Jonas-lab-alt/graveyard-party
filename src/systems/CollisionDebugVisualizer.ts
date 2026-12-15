import * as THREE from 'three';
import { PlayerCollider } from '../entities/PlayerCollider';
import { RENDER_ORDER } from '../rendering/RenderOrder';
import { CollisionRegistry } from './CollisionRegistry';
import { CollisionDebugSnapshot, StaticCollider } from './collision/CollisionTypes';

const DEBUG_Y = 0.52;
const CIRCLE_SEGMENTS = 24;
const MAX_CONTACT_MARKERS = 16;

const TAG_COLORS: Record<string, number> = {
  building: 0xf59e0b,
  ruin: 0xfbbf24,
  fence: 0xfacc15,
  locked_gate: 0xc084fc,
  tree: 0x2dd4bf,
  gravestone: 0x38bdf8,
  rock: 0x60a5fa,
  prop: 0x94a3b8,
  boundary: 0xf87171,
  cliff: 0xf87171,
};

/**
 * Lightweight debug overlay visualizing:
 * - Player ground footprint circle collider
 * - Static world collider boundaries (Circle, AABB, OBB, Segment)
 * - Active collision contact points
 * - Blocked movement direction vector
 *
 * Hidden and zero-cost during normal gameplay; static geometry is built lazily once.
 */
export class CollisionDebugVisualizer {
  readonly group = new THREE.Group();
  private readonly registry: CollisionRegistry;
  private readonly disposables: Array<{ dispose: () => void }> = [];

  private builtStatic = false;
  private enabled = false;

  private playerRing: THREE.LineLoop | null = null;
  private blockedArrow: THREE.Line | null = null;
  private blockedPositions: Float32Array | null = null;
  private contactMarkers: THREE.Mesh[] = [];

  constructor(scene: THREE.Scene, registry: CollisionRegistry) {
    this.registry = registry;
    this.group.name = 'CollisionDebugOverlay';
    this.group.visible = false;
    scene.add(this.group);
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (enabled && !this.builtStatic) {
      this.buildOnce();
    }
    this.group.visible = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  update(
    playerX: number,
    playerZ: number,
    collider: PlayerCollider,
    snapshot: CollisionDebugSnapshot
  ): void {
    if (!this.enabled || !this.builtStatic) return;

    const cx = playerX + collider.offsetX;
    const cz = playerZ + collider.offsetZ;

    if (this.playerRing) {
      this.playerRing.visible = collider.enabled;
      this.playerRing.position.set(cx, DEBUG_Y, cz);
      this.playerRing.scale.set(collider.radius, 1, collider.radius);
    }

    // Contact points from reusable pool
    for (let i = 0; i < this.contactMarkers.length; i++) {
      const marker = this.contactMarkers[i];
      if (i < snapshot.contactCount) {
        const c = snapshot.contacts[i];
        marker.visible = true;
        marker.position.set(c.pointX, DEBUG_Y + 0.04, c.pointZ);
      } else {
        marker.visible = false;
      }
    }

    // Blocked movement direction vector
    if (this.blockedArrow && this.blockedPositions) {
      if (
        snapshot.collided &&
        (Math.abs(snapshot.blockedDirX) > 1e-4 || Math.abs(snapshot.blockedDirZ) > 1e-4)
      ) {
        this.blockedArrow.visible = true;
        const len = collider.radius + 0.9;
        this.blockedPositions[0] = cx;
        this.blockedPositions[1] = DEBUG_Y + 0.05;
        this.blockedPositions[2] = cz;
        this.blockedPositions[3] = cx + snapshot.blockedDirX * len;
        this.blockedPositions[4] = DEBUG_Y + 0.05;
        this.blockedPositions[5] = cz + snapshot.blockedDirZ * len;
        this.blockedArrow.geometry.attributes.position.needsUpdate = true;
      } else {
        this.blockedArrow.visible = false;
      }
    }
  }

  private buildOnce(): void {
    this.builtStatic = true;

    // 1. Batched static collider boundaries (single draw call using vertex colors)
    const positions: number[] = [];
    const colors: number[] = [];
    const color = new THREE.Color();

    for (const col of this.registry.getAll()) {
      color.setHex(TAG_COLORS[col.tag] ?? 0x94a3b8);
      this.appendColliderOutline(col, color, positions, colors);
    }

    const staticGeo = new THREE.BufferGeometry();
    staticGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    staticGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const staticMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthTest: false,
    });
    const staticLines = new THREE.LineSegments(staticGeo, staticMat);
    staticLines.renderOrder = RENDER_ORDER.PARTICLES + 1;
    this.group.add(staticLines);
    this.disposables.push(staticGeo, staticMat);

    // 2. Unit circle loop for PlayerCollider (scaled by radius at runtime)
    const ringPts: number[] = [];
    for (let i = 0; i < CIRCLE_SEGMENTS; i++) {
      const a = (i / CIRCLE_SEGMENTS) * Math.PI * 2;
      ringPts.push(Math.cos(a), 0, Math.sin(a));
    }
    const ringGeo = new THREE.BufferGeometry();
    ringGeo.setAttribute('position', new THREE.Float32BufferAttribute(ringPts, 3));
    const ringMat = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      depthTest: false,
    });
    this.playerRing = new THREE.LineLoop(ringGeo, ringMat);
    this.playerRing.renderOrder = RENDER_ORDER.PARTICLES + 2;
    this.group.add(this.playerRing);
    this.disposables.push(ringGeo, ringMat);

    // 3. Blocked movement direction line
    this.blockedPositions = new Float32Array(6);
    const blockedGeo = new THREE.BufferGeometry();
    blockedGeo.setAttribute('position', new THREE.BufferAttribute(this.blockedPositions, 3));
    const blockedMat = new THREE.LineBasicMaterial({
      color: 0xef4444,
      depthTest: false,
    });
    this.blockedArrow = new THREE.Line(blockedGeo, blockedMat);
    this.blockedArrow.visible = false;
    this.blockedArrow.renderOrder = RENDER_ORDER.PARTICLES + 3;
    this.group.add(this.blockedArrow);
    this.disposables.push(blockedGeo, blockedMat);

    // 4. Preallocated contact point marker pool
    const markerGeo = new THREE.PlaneGeometry(0.24, 0.24);
    markerGeo.rotateX(-Math.PI / 2);
    const markerMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      depthTest: false,
      side: THREE.DoubleSide,
    });
    this.disposables.push(markerGeo, markerMat);

    for (let i = 0; i < MAX_CONTACT_MARKERS; i++) {
      const marker = new THREE.Mesh(markerGeo, markerMat);
      marker.visible = false;
      marker.renderOrder = RENDER_ORDER.PARTICLES + 3;
      this.group.add(marker);
      this.contactMarkers.push(marker);
    }
  }

  private appendColliderOutline(
    col: StaticCollider,
    color: THREE.Color,
    positions: number[],
    colors: number[]
  ): void {
    const pushSeg = (ax: number, az: number, bx: number, bz: number) => {
      positions.push(ax, DEBUG_Y, az, bx, DEBUG_Y, bz);
      colors.push(color.r, color.g, color.b, color.r, color.g, color.b);
    };

    if (col.type === 'circle') {
      const segs = 16;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        pushSeg(
          col.x + Math.cos(a0) * col.radius,
          col.z + Math.sin(a0) * col.radius,
          col.x + Math.cos(a1) * col.radius,
          col.z + Math.sin(a1) * col.radius
        );
      }
      return;
    }

    if (col.type === 'aabb') {
      pushSeg(col.minX, col.minZ, col.maxX, col.minZ);
      pushSeg(col.maxX, col.minZ, col.maxX, col.maxZ);
      pushSeg(col.maxX, col.maxZ, col.minX, col.maxZ);
      pushSeg(col.minX, col.maxZ, col.minX, col.minZ);
      return;
    }

    if (col.type === 'obb') {
      const hw = col.halfWidth;
      const hd = col.halfDepth;
      const toWorld = (lx: number, lz: number): [number, number] => [
        col.x + lx * col.cosR + lz * col.sinR,
        col.z - lx * col.sinR + lz * col.cosR,
      ];
      const [x0, z0] = toWorld(-hw, -hd);
      const [x1, z1] = toWorld(hw, -hd);
      const [x2, z2] = toWorld(hw, hd);
      const [x3, z3] = toWorld(-hw, hd);
      pushSeg(x0, z0, x1, z1);
      pushSeg(x1, z1, x2, z2);
      pushSeg(x2, z2, x3, z3);
      pushSeg(x3, z3, x0, z0);
      return;
    }

    // segment
    pushSeg(col.ax, col.az, col.bx, col.bz);
  }

  dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
