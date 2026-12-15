import * as THREE from 'three';
import {
  CameraBounds,
  CameraConfig,
  CameraDebugSnapshot,
  CameraMode,
  DEFAULT_CAMERA_CONFIG,
} from './CameraConfig';

export class CameraManager {
  readonly camera: THREE.OrthographicCamera;
  private config: CameraConfig;

  private targetObject: THREE.Object3D | null = null;

  // Continuous internal tracking state (never quantized so motion stays silky smooth)
  private targetX = 0;
  private targetZ = 4.6;
  private deadZoneAnchorX = 0;
  private deadZoneAnchorZ = 4.25;
  private focusX = 0;
  private focusZ = 4.25;

  // Final snapped transform written to camera
  private snappedX = 0;
  private snappedZ = 4.25;

  private zoom: number;
  private frustumWidth: number;
  private frustumHeight: number;
  private readonly sinPitch: number;

  // Cached boundary & pixel-step values (recomputed only when zoom/bounds/viewport change)
  private clampBounds: CameraBounds = { minX: -48, maxX: 48, minZ: -40, maxZ: 38 };
  private visibleHalfWidth = 20;
  private visibleHalfDepth = 13.95;
  private pixelStepX = 0.0625;
  private pixelStepZ = 0.0775;

  // Pre-allocated scratch objects to ensure zero per-frame heap allocations
  private readonly _targetWorldPos = new THREE.Vector3();
  private readonly _projVec = new THREE.Vector3();

  private readonly debugSnapshot: CameraDebugSnapshot = {
    mode: 'follow',
    zoom: 1.0,
    targetX: 0,
    targetZ: 0,
    desiredFocusX: 0,
    desiredFocusZ: 0,
    focusX: 0,
    focusZ: 0,
    snappedX: 0,
    snappedZ: 0,
    offsetX: 0,
    offsetZ: 0,
    pixelStepX: 0.0625,
    pixelStepZ: 0.0775,
    deadZoneEnabled: true,
    deadZoneWorldHalfX: 1.75,
    deadZoneWorldHalfZ: 1.395,
    deadZoneScreenRect: { x: 0, y: 0, width: 0, height: 0 },
    targetScreenPos: { x: 320, y: 180 },
    centerScreenPos: { x: 320, y: 180 },
    visibleBounds: { minX: 0, maxX: 0, minZ: 0, maxZ: 0 },
    clampBounds: { minX: 0, maxX: 0, minZ: 0, maxZ: 0 },
    worldBounds: { minX: 0, maxX: 0, minZ: 0, maxZ: 0 },
    clampedLeft: false,
    clampedRight: false,
    clampedTop: false,
    clampedBottom: false,
  };

  constructor(initialConfig: Partial<CameraConfig> = {}) {
    this.config = {
      ...DEFAULT_CAMERA_CONFIG,
      ...initialConfig,
      worldBounds: {
        ...DEFAULT_CAMERA_CONFIG.worldBounds,
        ...(initialConfig.worldBounds ?? {}),
      },
    };

    const rigDist = Math.hypot(this.config.rigOffsetY, this.config.rigOffsetZ);
    this.sinPitch = this.config.rigOffsetY / (rigDist || 1);

    this.zoom = THREE.MathUtils.clamp(
      this.config.defaultZoom,
      this.config.minZoom,
      this.config.maxZoom
    );
    this.frustumHeight = this.config.baseFrustumHeight;
    this.frustumWidth =
      this.frustumHeight * (this.config.logicalWidth / this.config.logicalHeight);

    this.camera = new THREE.OrthographicCamera(
      -this.frustumWidth * 0.5,
      this.frustumWidth * 0.5,
      this.frustumHeight * 0.5,
      -this.frustumHeight * 0.5,
      this.config.near,
      this.config.far
    );
    this.camera.zoom = this.zoom;
    this.camera.updateProjectionMatrix();

    this.recomputeCachedMetrics();
    this.applyTransform();
  }

  /** Attach an Object3D target whose world transform drives camera follow (decoupled from input). */
  setTarget(target: THREE.Object3D | null): void {
    this.targetObject = target;
    if (target) {
      this.readTargetPosition();
    }
  }

  setMode(mode: CameraMode): void {
    this.config.cameraMode = mode;
  }

  getMode(): CameraMode {
    return this.config.cameraMode;
  }

  getConfig(): Readonly<CameraConfig> {
    return this.config;
  }

  updateConfig(patch: Partial<CameraConfig>): void {
    const prevWorldBounds = this.config.worldBounds;
    this.config = {
      ...this.config,
      ...patch,
      worldBounds: patch.worldBounds ? { ...patch.worldBounds } : prevWorldBounds,
    };
    this.setZoom(this.zoom);
    this.recomputeCachedMetrics();
  }

  setWorldBounds(bounds: CameraBounds): void {
    this.config.worldBounds = { ...bounds };
    this.recomputeCachedMetrics();
    this.applyClampToFocus();
    this.applyTransform();
  }

  /** Called on viewport resize to keep orthographic projection bounds and caches valid. */
  onViewportResize(_viewportWidth: number, _viewportHeight: number): void {
    const nextWidth =
      this.frustumHeight * (this.config.logicalWidth / this.config.logicalHeight);
    if (Math.abs(nextWidth - this.frustumWidth) > 1e-6) {
      this.frustumWidth = nextWidth;
      this.camera.left = -this.frustumWidth * 0.5;
      this.camera.right = this.frustumWidth * 0.5;
      this.camera.top = this.frustumHeight * 0.5;
      this.camera.bottom = -this.frustumHeight * 0.5;
    }
    this.camera.updateProjectionMatrix();
    this.recomputeCachedMetrics();
    this.applyTransform();
  }

  setZoom(nextZoom: number): void {
    const clamped = THREE.MathUtils.clamp(nextZoom, this.config.minZoom, this.config.maxZoom);
    if (Math.abs(clamped - this.zoom) < 1e-6 && Math.abs(this.camera.zoom - clamped) < 1e-6) {
      return;
    }
    this.zoom = clamped;
    this.camera.zoom = this.zoom;
    this.camera.updateProjectionMatrix();
    this.recomputeCachedMetrics();
    this.applyClampToFocus();
    this.applyTransform();
  }

  getZoom(): number {
    return this.zoom;
  }

  /** Immediately centers camera on target (or explicit coords), respecting world boundary clamping. */
  snapTo(x?: number, z?: number): void {
    if (typeof x === 'number' && typeof z === 'number') {
      this.targetX = x;
      this.targetZ = z;
    } else if (this.targetObject) {
      this.readTargetPosition();
    }

    const desiredX = this.targetX + this.config.followOffsetX;
    const desiredZ = this.targetZ + this.config.followOffsetZ;

    this.deadZoneAnchorX = desiredX;
    this.deadZoneAnchorZ = desiredZ;
    this.focusX = desiredX;
    this.focusZ = desiredZ;

    this.applyClampToFocus();
    this.deadZoneAnchorX = this.focusX;
    this.deadZoneAnchorZ = this.focusZ;
    this.applyTransform();
  }

  /** Main per-frame update for active gameplay & title showcase modes. */
  update(dt: number, elapsed: number): void {
    if (this.config.cameraMode === 'title_pan') {
      this.updateTitlePan(elapsed);
      return;
    }

    if (this.config.cameraMode === 'locked' || !this.config.followEnabled) {
      this.applyTransform();
      return;
    }

    if (this.targetObject) {
      this.readTargetPosition();
    }

    const desiredX = this.targetX + this.config.followOffsetX;
    const desiredZ = this.targetZ + this.config.followOffsetZ;

    // 1. Update dead-zone anchor (in world coordinates derived from zoom-scaled logical pixels)
    if (this.config.deadZoneEnabled) {
      const halfDeadX = this.getDeadZoneWorldHalfX();
      const halfDeadZ = this.getDeadZoneWorldHalfZ();

      const dx = desiredX - this.deadZoneAnchorX;
      const dz = desiredZ - this.deadZoneAnchorZ;

      if (dx > halfDeadX) {
        this.deadZoneAnchorX = desiredX - halfDeadX;
      } else if (dx < -halfDeadX) {
        this.deadZoneAnchorX = desiredX + halfDeadX;
      }

      if (dz > halfDeadZ) {
        this.deadZoneAnchorZ = desiredZ - halfDeadZ;
      } else if (dz < -halfDeadZ) {
        this.deadZoneAnchorZ = desiredZ + halfDeadZ;
      }
    } else {
      this.deadZoneAnchorX = desiredX;
      this.deadZoneAnchorZ = desiredZ;
    }

    // 2. Clamp desired anchor to world camera boundaries before damping so boundary approaches glide cleanly
    let clampedTargetX = this.deadZoneAnchorX;
    let clampedTargetZ = this.deadZoneAnchorZ;
    if (this.config.cameraBoundsEnabled) {
      clampedTargetX = THREE.MathUtils.clamp(
        clampedTargetX,
        this.clampBounds.minX,
        this.clampBounds.maxX
      );
      clampedTargetZ = THREE.MathUtils.clamp(
        clampedTargetZ,
        this.clampBounds.minZ,
        this.clampBounds.maxZ
      );
      // Keep dead-zone anchor bounded at world edges so turning around responds cleanly after crossing dead zone
      this.deadZoneAnchorX = clampedTargetX;
      this.deadZoneAnchorZ = clampedTargetZ;
    }

    // 3. Delta-time-independent exponential smoothing: alpha = 1 - exp(-lambda * dt)
    const safeDt = Math.max(0, dt);
    const alpha = 1 - Math.exp(-this.config.followSmoothing * safeDt);
    this.focusX += (clampedTargetX - this.focusX) * alpha;
    this.focusZ += (clampedTargetZ - this.focusZ) * alpha;

    // 4. Optional max follow lag clamp so camera never falls excessively behind
    if (this.config.maxFollowLag > 0) {
      const lagX = clampedTargetX - this.focusX;
      const lagZ = clampedTargetZ - this.focusZ;
      const lagDist = Math.hypot(lagX, lagZ);
      if (lagDist > this.config.maxFollowLag) {
        const excess = lagDist - this.config.maxFollowLag;
        this.focusX += (lagX / lagDist) * excess;
        this.focusZ += (lagZ / lagDist) * excess;
      }
    }

    this.applyClampToFocus();
    this.applyTransform();
  }

  updateTitlePan(elapsed: number): void {
    this.focusX = Math.sin(elapsed * 0.22) * 5.5;
    this.focusZ = 1.5 + Math.cos(elapsed * 0.18) * 3.0;
    this.applyClampToFocus();
    this.applyTransform();
  }

  /** Builds a zero-allocation debug snapshot for developer debug mode only. */
  getDebugSnapshot(): Readonly<CameraDebugSnapshot> {
    this.camera.updateMatrixWorld();

    const snap = this.debugSnapshot;
    snap.mode = this.config.cameraMode;
    snap.zoom = this.zoom;
    snap.targetX = this.targetX;
    snap.targetZ = this.targetZ;
    snap.desiredFocusX = this.deadZoneAnchorX;
    snap.desiredFocusZ = this.deadZoneAnchorZ;
    snap.focusX = this.focusX;
    snap.focusZ = this.focusZ;
    snap.snappedX = this.snappedX;
    snap.snappedZ = this.snappedZ;
    snap.offsetX = this.targetX - this.focusX;
    snap.offsetZ = this.targetZ - this.focusZ;
    snap.pixelStepX = this.pixelStepX;
    snap.pixelStepZ = this.pixelStepZ;
    snap.deadZoneEnabled = this.config.deadZoneEnabled;

    const halfDeadX = this.getDeadZoneWorldHalfX();
    const halfDeadZ = this.getDeadZoneWorldHalfZ();
    snap.deadZoneWorldHalfX = halfDeadX;
    snap.deadZoneWorldHalfZ = halfDeadZ;

    // Project dead zone box around deadZoneAnchor (exact live mathematical dead-zone envelope)
    const dzCenterX = this.deadZoneAnchorX - this.config.followOffsetX;
    const dzCenterZ = this.deadZoneAnchorZ - this.config.followOffsetZ;
    this.projectWorldToLogical(dzCenterX - halfDeadX, 0, dzCenterZ - halfDeadZ);
    const leftPx = this._projVec.x;
    const topPx = this._projVec.y;
    this.projectWorldToLogical(dzCenterX + halfDeadX, 0, dzCenterZ + halfDeadZ);
    const rightPx = this._projVec.x;
    const bottomPx = this._projVec.y;

    snap.deadZoneScreenRect.x = Math.min(leftPx, rightPx);
    snap.deadZoneScreenRect.y = Math.min(topPx, bottomPx);
    snap.deadZoneScreenRect.width = Math.abs(rightPx - leftPx);
    snap.deadZoneScreenRect.height = Math.abs(bottomPx - topPx);

    this.projectWorldToLogical(this.targetX, 0, this.targetZ);
    snap.targetScreenPos.x = this._projVec.x;
    snap.targetScreenPos.y = this._projVec.y;

    this.projectWorldToLogical(this.snappedX, 0, this.snappedZ);
    snap.centerScreenPos.x = this._projVec.x;
    snap.centerScreenPos.y = this._projVec.y;

    snap.visibleBounds.minX = this.snappedX - this.visibleHalfWidth;
    snap.visibleBounds.maxX = this.snappedX + this.visibleHalfWidth;
    snap.visibleBounds.minZ = this.snappedZ - this.visibleHalfDepth;
    snap.visibleBounds.maxZ = this.snappedZ + this.visibleHalfDepth;

    snap.clampBounds.minX = this.clampBounds.minX;
    snap.clampBounds.maxX = this.clampBounds.maxX;
    snap.clampBounds.minZ = this.clampBounds.minZ;
    snap.clampBounds.maxZ = this.clampBounds.maxZ;

    snap.worldBounds.minX = this.config.worldBounds.minX;
    snap.worldBounds.maxX = this.config.worldBounds.maxX;
    snap.worldBounds.minZ = this.config.worldBounds.minZ;
    snap.worldBounds.maxZ = this.config.worldBounds.maxZ;

    const eps = 0.05;
    snap.clampedLeft = this.config.cameraBoundsEnabled && this.focusX <= this.clampBounds.minX + eps;
    snap.clampedRight = this.config.cameraBoundsEnabled && this.focusX >= this.clampBounds.maxX - eps;
    snap.clampedTop = this.config.cameraBoundsEnabled && this.focusZ <= this.clampBounds.minZ + eps;
    snap.clampedBottom = this.config.cameraBoundsEnabled && this.focusZ >= this.clampBounds.maxZ - eps;

    return snap;
  }

  private readTargetPosition(): void {
    if (!this.targetObject) return;
    if (this.targetObject.parent && !this.targetObject.parent.parent) {
      this.targetX = this.targetObject.position.x;
      this.targetZ = this.targetObject.position.z;
      return;
    }
    this.targetObject.getWorldPosition(this._targetWorldPos);
    this.targetX = this._targetWorldPos.x;
    this.targetZ = this._targetWorldPos.z;
  }

  private getDeadZoneWorldHalfX(): number {
    return (this.config.deadZoneWidth * 0.5) * this.pixelStepX;
  }

  private getDeadZoneWorldHalfZ(): number {
    return (this.config.deadZoneHeight * 0.5) * this.pixelStepZ;
  }

  private recomputeCachedMetrics(): void {
    this.pixelStepX = (this.frustumWidth / this.config.logicalWidth) / this.zoom;
    const pixelStepViewY = (this.frustumHeight / this.config.logicalHeight) / this.zoom;
    this.pixelStepZ = pixelStepViewY / this.sinPitch;

    this.visibleHalfWidth = (this.frustumWidth * 0.5) / this.zoom;
    this.visibleHalfDepth = ((this.frustumHeight * 0.5) / this.zoom) / this.sinPitch;

    const wb = this.config.worldBounds;
    const minClampX = wb.minX + this.visibleHalfWidth;
    const maxClampX = wb.maxX - this.visibleHalfWidth;
    if (minClampX <= maxClampX) {
      this.clampBounds.minX = minClampX;
      this.clampBounds.maxX = maxClampX;
    } else {
      const midX = (wb.minX + wb.maxX) * 0.5;
      this.clampBounds.minX = midX;
      this.clampBounds.maxX = midX;
    }

    const minClampZ = wb.minZ + this.visibleHalfDepth;
    const maxClampZ = wb.maxZ - this.visibleHalfDepth;
    if (minClampZ <= maxClampZ) {
      this.clampBounds.minZ = minClampZ;
      this.clampBounds.maxZ = maxClampZ;
    } else {
      const midZ = (wb.minZ + wb.maxZ) * 0.5;
      this.clampBounds.minZ = midZ;
      this.clampBounds.maxZ = midZ;
    }
  }

  private applyClampToFocus(): void {
    if (!this.config.cameraBoundsEnabled) return;
    this.focusX = THREE.MathUtils.clamp(this.focusX, this.clampBounds.minX, this.clampBounds.maxX);
    this.focusZ = THREE.MathUtils.clamp(this.focusZ, this.clampBounds.minZ, this.clampBounds.maxZ);
  }

  private applyTransform(): void {
    if (this.config.pixelSnappingEnabled) {
      this.snappedX = Math.round(this.focusX / this.pixelStepX) * this.pixelStepX;
      this.snappedZ = Math.round(this.focusZ / this.pixelStepZ) * this.pixelStepZ;
    } else {
      this.snappedX = this.focusX;
      this.snappedZ = this.focusZ;
    }

    this.camera.position.set(
      this.snappedX,
      this.config.rigOffsetY,
      this.snappedZ + this.config.rigOffsetZ
    );
    this.camera.lookAt(this.snappedX, 0, this.snappedZ);
  }

  private projectWorldToLogical(wx: number, wy: number, wz: number): void {
    this._projVec.set(wx, wy, wz).project(this.camera);
    this._projVec.x = (this._projVec.x * 0.5 + 0.5) * this.config.logicalWidth;
    this._projVec.y = (-this._projVec.y * 0.5 + 0.5) * this.config.logicalHeight;
  }
}
