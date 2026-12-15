# Camera Configuration Guide

All camera tuning parameters live in `src/rendering/CameraConfig.ts` under `DEFAULT_CAMERA_CONFIG` (`CameraConfig` interface) and can also be updated at runtime via `cameraManager.updateConfig(partial)`.

## Reference Parameters

| Parameter | Default | Unit | Description |
| :--- | :--- | :--- | :--- |
| `baseFrustumHeight` | `22.5` | world units | Orthographic frustum height at `zoom = 1.0`. Width is `baseFrustumHeight * (640 / 360) = 40.0`. |
| `logicalWidth` / `logicalHeight` | `640` / `360` | px | Internal WebGL pixel-art render target dimensions. |
| `rigOffsetY` / `rigOffsetZ` | `30` / `22` | world units | Vertical and Z offset from ground look-at point (preserves ~53.75° 2.5D top-down angle). |
| `near` / `far` | `0.5` / `140` | world units | Orthographic clipping planes. |
| `followEnabled` | `true` | boolean | Enables/disables target following. |
| `cameraMode` | `'follow'` | `'follow' \| 'title_pan' \| 'locked'` | Active camera behavior mode. |
| `followSmoothing` | `8.5` | `1 / s` | Exponential damping coefficient ($\lambda$). Higher = snappier tracking. |
| `followOffsetX` / `followOffsetZ` | `0` / `-0.35` | world units | Subtle framing bias relative to player position (`-0.35` gives slight northern headroom for landmarks). |
| `maxFollowLag` | `12.0` | world units | Maximum distance camera focus may lag behind target (`0` disables lag cap). |
| `defaultZoom` | `1.0` | multiplier | Initial orthographic camera zoom. |
| `minZoom` / `maxZoom` | `0.72` / `1.35` | multiplier | Allowed mouse-wheel zoom range. |
| `deadZoneEnabled` | `true` | boolean | Enables/disables screen-space dead zone envelope. |
| `deadZoneWidth` / `deadZoneHeight` | `56` / `36` | logical px | Dead zone box width/height in `640x360` screen space; converted to world units dynamically by `zoom`. |
| `cameraBoundsEnabled` | `true` | boolean | Enables/disables world boundary clamping. |
| `boundaryMargin` | `1.5` | world units | Extra cliff-rim margin outside `OUTER_WORLD_POLYGON` extrema. |
| `worldBounds` | `[-67.5..67.5, -54.5..51.5]` | world units | Outer world AABB derived via `computePolygonBounds(OUTER_WORLD_POLYGON, 1.5)`. |
| `pixelSnappingEnabled` | `true` | boolean | Snaps camera position/lookAt to exact zoom-scaled screen pixel grid increments. |

## Common Runtime Adjustments
```ts
// Zoom via Engine / CameraManager
engine.getCameraManager().setZoom(1.2);

// Disable dead zone for strict locked tracking
engine.getCameraManager().updateConfig({ deadZoneEnabled: false });

// Override world bounds dynamically for an interior or sub-region
engine.getCameraManager().setWorldBounds({ minX: -24, maxX: 24, minZ: -18, maxZ: 18 });
```
