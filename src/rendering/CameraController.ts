import * as THREE from 'three';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from './RendererSetup';

// Exact 16 pixels per world unit at 640x360 logical resolution
const FRUSTUM_HEIGHT = 22.5;
const FRUSTUM_WIDTH = FRUSTUM_HEIGHT * (LOGICAL_WIDTH / LOGICAL_HEIGHT); // 40.0
const PIXEL_WORLD_UNIT = FRUSTUM_WIDTH / LOGICAL_WIDTH; // 0.0625

const CAMERA_OFFSET_Y = 30;
const CAMERA_OFFSET_Z = 22;

const CAM_BOUNDS = {
  minX: -52,
  maxX: 52,
  minZ: -44,
  maxZ: 42,
};

export class CameraController {
  readonly camera: THREE.OrthographicCamera;
  private focusX = 0;
  private focusZ = 4.5;
  private zoom = 1.0;

  constructor() {
    this.camera = new THREE.OrthographicCamera(
      -FRUSTUM_WIDTH / 2,
      FRUSTUM_WIDTH / 2,
      FRUSTUM_HEIGHT / 2,
      -FRUSTUM_HEIGHT / 2,
      0.5,
      140
    );
    this.applyTransform();
  }

  snapTo(x: number, z: number): void {
    this.focusX = THREE.MathUtils.clamp(x, CAM_BOUNDS.minX, CAM_BOUNDS.maxX);
    this.focusZ = THREE.MathUtils.clamp(z, CAM_BOUNDS.minZ, CAM_BOUNDS.maxZ);
    this.applyTransform();
  }

  setZoom(nextZoom: number): void {
    this.zoom = THREE.MathUtils.clamp(nextZoom, 0.72, 1.35);
    this.camera.zoom = this.zoom;
    this.camera.updateProjectionMatrix();
  }

  getZoom(): number {
    return this.zoom;
  }

  follow(targetX: number, targetZ: number, dt: number): void {
    const clampedX = THREE.MathUtils.clamp(targetX, CAM_BOUNDS.minX, CAM_BOUNDS.maxX);
    const clampedZ = THREE.MathUtils.clamp(targetZ, CAM_BOUNDS.minZ, CAM_BOUNDS.maxZ);

    this.focusX = THREE.MathUtils.damp(this.focusX, clampedX, 8.5, dt);
    this.focusZ = THREE.MathUtils.damp(this.focusZ, clampedZ, 8.5, dt);
    this.applyTransform();
  }

  updateTitlePan(elapsed: number): void {
    // Gentle scenic showcase around Soul Forge Hearth and nearby landmarks
    this.focusX = Math.sin(elapsed * 0.22) * 5.5;
    this.focusZ = 1.5 + Math.cos(elapsed * 0.18) * 3.0;
    this.applyTransform();
  }

  private applyTransform(): void {
    // Pixel-grid snapping prevents texel shimmer during camera movement
    const snapX = Math.round(this.focusX / PIXEL_WORLD_UNIT) * PIXEL_WORLD_UNIT;
    const snapZ = Math.round(this.focusZ / PIXEL_WORLD_UNIT) * PIXEL_WORLD_UNIT;

    this.camera.position.set(snapX, CAMERA_OFFSET_Y, snapZ + CAMERA_OFFSET_Z);
    this.camera.lookAt(snapX, 0, snapZ);
  }
}
