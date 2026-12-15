import { Vec2 } from '../data/types';
import { OUTER_WORLD_POLYGON } from '../data/worldLayout';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from './RendererSetup';

export type CameraMode = 'follow' | 'title_pan' | 'locked';

export interface CameraBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface CameraConfig {
  /** Base orthographic frustum height in world units at zoom = 1.0 */
  baseFrustumHeight: number;
  /** Logical pixel render target dimensions */
  logicalWidth: number;
  logicalHeight: number;
  /** Camera offset relative to ground look-at focus (preserves 2.5D top-down angle) */
  rigOffsetY: number;
  rigOffsetZ: number;
  /** Orthographic clipping planes */
  near: number;
  far: number;

  /** Target tracking & smoothing */
  followEnabled: boolean;
  cameraMode: CameraMode;
  /** Exponential damping coefficient (higher = tighter follow, delta-time independent) */
  followSmoothing: number;
  /** Subtle framing offset in world XZ applied relative to the tracked target */
  followOffsetX: number;
  followOffsetZ: number;
  /** Maximum distance (world units) camera focus may lag behind target (0 = unlimited) */
  maxFollowLag: number;

  /** Zoom parameters */
  defaultZoom: number;
  minZoom: number;
  maxZoom: number;

  /** Dead zone defined in logical screen pixels (scaled dynamically by camera zoom) */
  deadZoneEnabled: boolean;
  deadZoneWidth: number;
  deadZoneHeight: number;

  /** World boundary clamping */
  cameraBoundsEnabled: boolean;
  /** Margin outside polygon extrema (world units) so outer cliff rim remains nicely framed */
  boundaryMargin: number;
  worldBounds: CameraBounds;

  /** Pixel-perfect movement alignment */
  pixelSnappingEnabled: boolean;
}

export interface CameraDebugSnapshot {
  mode: CameraMode;
  zoom: number;
  targetX: number;
  targetZ: number;
  desiredFocusX: number;
  desiredFocusZ: number;
  focusX: number;
  focusZ: number;
  snappedX: number;
  snappedZ: number;
  offsetX: number;
  offsetZ: number;
  pixelStepX: number;
  pixelStepZ: number;
  deadZoneEnabled: boolean;
  deadZoneWorldHalfX: number;
  deadZoneWorldHalfZ: number;
  /** Dead zone bounds projected in logical screen pixels (0..640, 0..360) */
  deadZoneScreenRect: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  /** Player target projected into logical screen pixels (0..640, 0..360) */
  targetScreenPos: {
    x: number;
    y: number;
  };
  /** Camera center projected into logical screen pixels (0..640, 0..360) */
  centerScreenPos: {
    x: number;
    y: number;
  };
  visibleBounds: CameraBounds;
  clampBounds: CameraBounds;
  worldBounds: CameraBounds;
  clampedLeft: boolean;
  clampedRight: boolean;
  clampedTop: boolean;
  clampedBottom: boolean;
}

export function computePolygonBounds(polygon: readonly Vec2[], margin = 0): CameraBounds {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (let i = 0; i < polygon.length; i++) {
    const pt = polygon[i];
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.z < minZ) minZ = pt.z;
    if (pt.z > maxZ) maxZ = pt.z;
  }

  return {
    minX: minX - margin,
    maxX: maxX + margin,
    minZ: minZ - margin,
    maxZ: maxZ + margin,
  };
}

// Derived directly from OUTER_WORLD_POLYGON (X: [-66, 66], Z: [-53, 50]) + 1.5u cliff bezel margin
export const DEFAULT_WORLD_BOUNDS: CameraBounds = computePolygonBounds(OUTER_WORLD_POLYGON, 1.5);

export const DEFAULT_CAMERA_CONFIG: CameraConfig = {
  baseFrustumHeight: 22.5,
  logicalWidth: LOGICAL_WIDTH,
  logicalHeight: LOGICAL_HEIGHT,
  rigOffsetY: 30,
  rigOffsetZ: 22,
  near: 0.5,
  far: 140,

  followEnabled: true,
  cameraMode: 'follow',
  followSmoothing: 8.5,
  followOffsetX: 0,
  followOffsetZ: -0.35,
  maxFollowLag: 12.0,

  defaultZoom: 1.0,
  minZoom: 0.72,
  maxZoom: 1.35,

  // 56x36 logical pixels at 640x360 (~8.75% width x 10% height), scaled dynamically with zoom
  deadZoneEnabled: true,
  deadZoneWidth: 56,
  deadZoneHeight: 36,

  cameraBoundsEnabled: true,
  boundaryMargin: 1.5,
  worldBounds: { ...DEFAULT_WORLD_BOUNDS },

  pixelSnappingEnabled: true,
};
