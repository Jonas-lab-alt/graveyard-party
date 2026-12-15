import * as THREE from 'three';
import {
  CAMERA_BOUNDARY_CONFIG,
  LOCKED_ENTRANCES,
  WORLD_BOUNDARY_SEGMENTS,
  WORLD_PLATEAU_EDGE_MARGIN,
} from '../data/worldBoundaries';
import { OUTER_WORLD_POLYGON } from '../data/worldLayout';
import { PlayerCollider } from '../entities/PlayerCollider';
import { RENDER_ORDER } from '../rendering/RenderOrder';
import { CollisionRegistry } from './CollisionRegistry';
import { CollisionDebugSnapshot, StaticCollider } from './collision/CollisionTypes';

const DEBUG_Y = 0.52;
const CIRCLE_SEGMENTS = 24;
const RING_SEGMENTS = 28;
const MAX_CONTACT_MARKERS = 16;

const TAG_COLORS: Record<string, number> = {
  building: 0xf59e0b,
  ruin: 0xfbbf24,
  fence: 0xf59e0b,
  locked_gate: 0xfacc15,
  tree: 0x2dd4bf,
  gravestone: 0x38bdf8,
  rock: 0x60a5fa,
  prop: 0x94a3b8,
  boundary: 0xef4444,
  cliff: 0xef4444,
};

/**
 * Unified debug overlay visualizing:
 * - Player ground footprint circle collider (cyan) & active contact markers (rose)
 * - Accessible inner playable contour (green)
 * - Restricted outer perimeter boundary segments & Boundary IDs (red)
 * - Locked entrance barriers, proximity rings & Locked Entrance IDs (yellow)
 * - Camera boundary extent & live camera viewport footprint (blue)
 * - Static world collider outlines
 *
 * Hidden and zero-cost during normal gameplay; static geometry & labels are built lazily once.
 */
export class CollisionDebugVisualizer {
  readonly group = new THREE.Group();
  private readonly registry: CollisionRegistry;
  private readonly disposables: Array<{ dispose: () => void }> = [];

  private builtStatic = false;
  private enabled = false;

  private playerRing: THREE.LineLoop | null = null;
  private cameraViewportLoop: THREE.LineLoop | null = null;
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
    snapshot: CollisionDebugSnapshot,
    cameraFocusX = playerX,
    cameraFocusZ = playerZ,
    cameraZoom = 1.0
  ): void {
    if (!this.enabled || !this.builtStatic) return;

    const cx = playerX + collider.offsetX;
    const cz = playerZ + collider.offsetZ;

    if (this.playerRing) {
      this.playerRing.visible = collider.enabled;
      this.playerRing.position.set(cx, DEBUG_Y, cz);
      this.playerRing.scale.set(collider.radius, 1, collider.radius);
    }

    if (this.cameraViewportLoop) {
      const safeZoom = Math.max(0.25, cameraZoom);
      const halfW = CAMERA_BOUNDARY_CONFIG.cameraExtent.frustumWidth / (2 * safeZoom);
      const halfH = CAMERA_BOUNDARY_CONFIG.cameraExtent.frustumHeight / (2 * safeZoom);
      this.cameraViewportLoop.position.set(cameraFocusX, DEBUG_Y + 0.03, cameraFocusZ);
      this.cameraViewportLoop.scale.set(halfW, 1, halfH);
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

    // 2. Boundary & Barrier validation layer (Green = accessible, Red = perimeter, Yellow = locked, Blue = camera)
    this.buildBoundaryOverlay();

    // 3. Unit circle loop for PlayerCollider (scaled by radius at runtime)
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

    // 4. Unit rectangle loop for live Camera viewport footprint (Blue)
    const camRectPts = [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1];
    const camRectGeo = new THREE.BufferGeometry();
    camRectGeo.setAttribute('position', new THREE.Float32BufferAttribute(camRectPts, 3));
    const camRectMat = new THREE.LineBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.9,
      depthTest: false,
    });
    this.cameraViewportLoop = new THREE.LineLoop(camRectGeo, camRectMat);
    this.cameraViewportLoop.renderOrder = RENDER_ORDER.PARTICLES + 3;
    this.group.add(this.cameraViewportLoop);
    this.disposables.push(camRectGeo, camRectMat);

    // 5. Blocked movement direction line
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

    // 6. Preallocated contact point marker pool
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

  private buildBoundaryOverlay(): void {
    const positions: number[] = [];
    const colors: number[] = [];
    const c = new THREE.Color();
    const y = DEBUG_Y + 0.03;

    const pushSeg = (ax: number, az: number, bx: number, bz: number) => {
      positions.push(ax, y, az, bx, y, bz);
      colors.push(c.r, c.g, c.b, c.r, c.g, c.b);
    };

    // A. GREEN (0x22c55e): Accessible inner playable contour (plateau inset by edge margin)
    c.setHex(0x22c55e);
    const n = OUTER_WORLD_POLYGON.length;
    const insetVertices = OUTER_WORLD_POLYGON.map((v, i) => {
      const prev = OUTER_WORLD_POLYGON[(i - 1 + n) % n];
      const next = OUTER_WORLD_POLYGON[(i + 1) % n];
      const n1 = this.inwardNormal(prev.x, prev.z, v.x, v.z);
      const n2 = this.inwardNormal(v.x, v.z, next.x, next.z);
      let nx = n1.x + n2.x;
      let nz = n1.z + n2.z;
      const len = Math.hypot(nx, nz) || 1;
      nx /= len;
      nz /= len;
      return {
        x: v.x + nx * WORLD_PLATEAU_EDGE_MARGIN,
        z: v.z + nz * WORLD_PLATEAU_EDGE_MARGIN,
      };
    });
    for (let i = 0; i < insetVertices.length; i++) {
      const a = insetVertices[i];
      const b = insetVertices[(i + 1) % insetVertices.length];
      pushSeg(a.x, a.z, b.x, b.z);
    }

    // B. RED (0xef4444): Restricted outer perimeter segments + Boundary ID labels
    c.setHex(0xef4444);
    for (const seg of WORLD_BOUNDARY_SEGMENTS) {
      const { ax, az, bx, bz } = seg.coordinates;
      pushSeg(ax, az, bx, bz);

      const midX = (ax + bx) * 0.5;
      const midZ = (az + bz) * 0.5;
      const normal = this.inwardNormal(ax, az, bx, bz);
      const idxLabel = seg.id.replace('world_cliff_boundary_', 'B');
      this.addDebugLabel(
        `${idxLabel} (${seg.regionId})`,
        midX + normal.x * 2.2,
        DEBUG_Y + 0.85,
        midZ + normal.z * 2.2,
        '#fca5a5',
        '#7f1d1d',
        4.6
      );
    }

    // C. YELLOW (0xfacc15): Locked entrance barriers, crossbars, proximity rings & IDs
    for (const ent of LOCKED_ENTRANCES) {
      const b = ent.colliderBounds;
      c.setHex(0xfacc15);
      pushSeg(b.minX, b.minZ, b.maxX, b.minZ);
      pushSeg(b.maxX, b.minZ, b.maxX, b.maxZ);
      pushSeg(b.maxX, b.maxZ, b.minX, b.maxZ);
      pushSeg(b.minX, b.maxZ, b.minX, b.minZ);
      // Cross-brace lines inside locked footprint
      pushSeg(b.minX, b.minZ, b.maxX, b.maxZ);
      pushSeg(b.maxX, b.minZ, b.minX, b.maxZ);

      // Proximity inspection ring
      c.setHex(0xfde047);
      for (let i = 0; i < RING_SEGMENTS; i++) {
        const a0 = (i / RING_SEGMENTS) * Math.PI * 2;
        const a1 = ((i + 1) / RING_SEGMENTS) * Math.PI * 2;
        pushSeg(
          ent.position.x + Math.cos(a0) * ent.interactionRadius,
          ent.position.z + Math.sin(a0) * ent.interactionRadius,
          ent.position.x + Math.cos(a1) * ent.interactionRadius,
          ent.position.z + Math.sin(a1) * ent.interactionRadius
        );
      }

      this.addDebugLabel(
        `LOCKED: ${ent.id}`,
        ent.position.x,
        DEBUG_Y + 1.15,
        ent.position.z,
        '#fef08a',
        '#713f12',
        6.0
      );
    }

    // D. BLUE (0x3b82f6): Camera clamp extent rectangle + label
    c.setHex(0x3b82f6);
    const cam = CAMERA_BOUNDARY_CONFIG.cameraExtent;
    pushSeg(cam.minX, cam.minZ, cam.maxX, cam.minZ);
    pushSeg(cam.maxX, cam.minZ, cam.maxX, cam.maxZ);
    pushSeg(cam.maxX, cam.maxZ, cam.minX, cam.maxZ);
    pushSeg(cam.minX, cam.maxZ, cam.minX, cam.minZ);
    this.addDebugLabel(
      `CAM_BOUNDS [${cam.minX}..${cam.maxX}, ${cam.minZ}..${cam.maxZ}]`,
      0,
      DEBUG_Y + 0.95,
      cam.minZ + 1.2,
      '#93c5fd',
      '#1e3a8a',
      7.2
    );

    const boundaryGeo = new THREE.BufferGeometry();
    boundaryGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    boundaryGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const boundaryMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthTest: false,
    });
    const boundaryLines = new THREE.LineSegments(boundaryGeo, boundaryMat);
    boundaryLines.name = 'BoundaryValidationLines';
    boundaryLines.renderOrder = RENDER_ORDER.PARTICLES + 3;
    this.group.add(boundaryLines);
    this.disposables.push(boundaryGeo, boundaryMat);
  }

  private inwardNormal(ax: number, az: number, bx: number, bz: number): { x: number; z: number } {
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz) || 1;
    let nx = -dz / len;
    let nz = dx / len;
    const midX = (ax + bx) * 0.5;
    const midZ = (az + bz) * 0.5;
    // Flip if pointing away from world center (0, 0)
    if (nx * -midX + nz * -midZ < 0) {
      nx = -nx;
      nz = -nz;
    }
    return { x: nx, z: nz };
  }

  private addDebugLabel(
    text: string,
    x: number,
    y: number,
    z: number,
    fgColor: string,
    bgColor: string,
    worldWidth: number
  ): void {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 48;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bgColor;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(0, 4, canvas.width, canvas.height - 8);
      ctx.globalAlpha = 1.0;
      ctx.strokeStyle = fgColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 6, canvas.width - 4, canvas.height - 12);
      ctx.fillStyle = fgColor;
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(x, y, z);
    sprite.scale.set(worldWidth, worldWidth * (canvas.height / canvas.width), 1);
    sprite.renderOrder = RENDER_ORDER.PARTICLES + 4;
    this.group.add(sprite);
    this.disposables.push(texture, mat);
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
