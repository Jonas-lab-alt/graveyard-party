# Camera System Architecture (`Phase 1.4.1`)

## Overview
**Graveyard Blacksmith: Soul-Forger** uses a modular **2.5D Top-Down Orthographic Camera System** built on `THREE.OrthographicCamera` and targeted at a fixed `640x360` logical pixel-art framebuffer.

The camera system is separated into three focused modules:
- `src/rendering/CameraConfig.ts` — Centralized, typed configuration (`CameraConfig`), world bounds derivation (`computePolygonBounds`), and debug snapshot contracts (`CameraDebugSnapshot`).
- `src/rendering/CameraManager.ts` — Runtime camera controller managing target tracking, exponential smoothing, zoom-scaled dead zone, world boundary clamping, pixel-grid alignment, and resize/zoom projection updates.
- `src/ui/CameraDebugOverlay.tsx` — Developer-only SVG visual overlay aligned 1:1 with the `640x360` render canvas, rendered exclusively when `debugMode === true`.

## Coordinate & Perspective Conventions
- **World Plane**: Ground lies on `XZ` (`Y` is vertical height).
- **Camera Rig**: Positioned at `(snappedX, 30, snappedZ + 22)` looking at `(snappedX, 0, snappedZ)`.
- **Pitch Angle**: $\theta = \arctan(30 / 22) \approx 53.75^\circ$, giving $\sin\theta \approx 0.8064$.
- **Base Frustum**: `40.0 x 22.5` world units (`left = -20, right = 20, top = 11.25, bottom = -11.25`), producing exactly **16 pixels per world unit** horizontally at `zoom = 1.0`.

## Target Tracking & Separation of Concerns
- `WorldScene` attaches `this.player.group` (`THREE.Object3D`) via `cameraManager.setTarget(player.group)`.
- `CameraManager` reads the target's world coordinates directly (`targetObject.position` / `getWorldPosition`) into a pre-allocated `_targetWorldPos` vector—completely decoupled from `InputManager` or `PlayerEntity` movement/collision logic.
- Switching targets (e.g., cutscenes or inspect focus) requires only `cameraManager.setTarget(otherObject3D)`.

## Camera Modes
- `'follow'` — Active gameplay mode with dead zone, world boundary clamping, exponential follow, and pixel alignment.
- `'title_pan'` — Gentle figure-eight showcase orbit around Soul Forge Hearth on the title screen.
- `'locked'` — Holds current focus without tracking target updates.

## Delta-Time-Independent Smooth Follow
Camera focus updates using exponential damping:
$$\alpha = 1 - e^{-\lambda \cdot \Delta t}$$
`focus += (clampedTarget - focus) * alpha`

Because $\alpha$ scales exponentially with $\Delta t$ (`followSmoothing = 8.5`), follow responsiveness remains consistent across 30Hz, 60Hz, 120Hz+, and software-WebGL frame rates. Optional `maxFollowLag` prevents the camera from falling excessively behind during sudden spikes.

## Performance Characteristics
- **Zero Per-Frame Heap Allocations**: Uses module/instance-scoped `_targetWorldPos`, `_projVec`, `clampBounds`, and `debugSnapshot` objects.
- **Cached Derived Metrics**: `pixelStepX`, `pixelStepZ`, `visibleHalfWidth`, `visibleHalfDepth`, and `clampBounds` are recomputed only when zoom, world bounds, or viewport dimensions change.
- **Single Animation Loop**: Driven directly by `Engine.startLoop()` before `renderer.render()`.
