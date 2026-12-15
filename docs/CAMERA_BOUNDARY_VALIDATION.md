# Camera Boundary Validation — Phase 1.4.5

## 1. Configuration (`CAMERA_BOUNDARY_CONFIG`)

Defined in `/src/data/worldBoundaries.ts` and consumed by `CameraController` (`/src/rendering/CameraController.ts`):

- **World Bounds**: `X: [-66, 66]`, `Z: [-53, 50]`
- **Camera Focus Clamp Extent (`CAM_BOUNDS`)**:
  - `minX: -52`, `maxX: 52`
  - `minZ: -44`, `maxZ: 42`
- **Orthographic Frustum & Zoom**:
  - Logical viewport: `40.0 × 22.5` world units (`640 × 360` at `16 px/unit`, pixel-grid snap `0.0625u`).
  - Zoom range: `[0.72, 1.35]`, default `1.0`.
  - Follow damping: `THREE.MathUtils.damp(..., 8.5, dt)` applied after clamping the target coordinates.

## 2. Edge & Locked Gate Clamping Behavior

- **North Edge (`z = -51.75`)**: Camera focus clamps at `z = -44.0`, keeping the northern chapel ridge framed inside the plateau without showing empty abyss margins above the cliff.
- **South Edge (`z = 48.73`)**: Camera focus clamps at `z = 42.0`.
- **East Edge (`x = 64.12`)**: Camera focus clamps at `x = 52.0`.
- **West Edge (`x = -64.71`)**: Camera focus clamps at `x = -52.0`.
- **Locked Entrances**: Approaching `chapel_portal_entrance` (`z = -33.8`), `crypt_doors_entrance` (`(-40, -36.8)`), and `mine_tunnel_entrance` (`(-46, 36.2)`) keeps camera focus stable inside `CAM_BOUNDS` with no jitter or unintended zoom drift.
- **Extreme Snap Clamping**: Targets at `(±80, ±80)` clamp strictly to `(±52, -44 / 42)`, and `setZoom(0.5)` / `setZoom(2.0)` clamp strictly to `0.72` / `1.35`.

## 3. Blue Debug Visualization

When debug mode is active (`KeyG`, `F3`, or HUD Debug button), `CollisionDebugVisualizer` draws:
- Static Blue rectangle (`0x3b82f6`) for `CAM_BOUNDS` (`[-52..52] × [-44..42]`) with label `CAM_BOUNDS [-52..52, -44..42]`.
- Dynamic Blue rectangle (`0x60a5fa`) tracking the live `(focusX, focusZ)` frustum footprint scaled by `1 / zoom`.
