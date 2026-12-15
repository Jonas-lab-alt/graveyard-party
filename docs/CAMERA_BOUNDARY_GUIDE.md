# Camera Boundary & Clamping Guide

## Data-Driven World Bounds
Rather than relying on hardcoded camera focus limits, `CameraConfig` derives `DEFAULT_WORLD_BOUNDS` directly from `OUTER_WORLD_POLYGON` in `src/data/worldLayout.ts` via `computePolygonBounds(OUTER_WORLD_POLYGON, 1.5)`:
- Plateau polygon spans `X ∈ [-66, 66]` (`132` units) and `Z ∈ [-53, 50]` (`103` units).
- With `boundaryMargin = 1.5` (framing the rocky plateau cliff bevel cleanly), `worldBounds` equals:
  - `minX: -67.5`, `maxX: 67.5` (`width = 135`)
  - `minZ: -54.5`, `maxZ: 51.5` (`depth = 106`)

## Orthographic Frustum & Ground Projection Footprint
Because the orthographic camera is tilted at pitch $\theta = \arctan(30 / 22) \approx 53.75^\circ$:
1. **Horizontal visible half-width**:
   $$\text{halfWidth} = \frac{\text{FRUSTUM\_WIDTH} \cdot 0.5}{\text{zoom}} = \frac{20}{\text{zoom}}$$
2. **Ground-plane visible half-depth along Z**:
   Orthographic rays travel parallel to $(0, -\sin\theta, -\cos\theta)$. Intersecting a view-space vertical offset $\pm H_{\text{view}}/2$ with the $y = 0$ ground plane gives:
   $$\text{halfDepth} = \frac{(\text{FRUSTUM\_HEIGHT} \cdot 0.5) / \text{zoom}}{\sin\theta} \approx \frac{13.9508}{\text{zoom}}$$

## Dynamic Clamp Range Calculation
Whenever `zoom`, `worldBounds`, or viewport aspect updates, `CameraManager.recomputeCachedMetrics()` computes:
```ts
clampMinX = worldBounds.minX + visibleHalfWidth;
clampMaxX = worldBounds.maxX - visibleHalfWidth;
clampMinZ = worldBounds.minZ + visibleHalfDepth;
clampMaxZ = worldBounds.maxZ - visibleHalfDepth;
```
- **At `zoom = 1.0`**: `clampX ∈ [-47.5, 47.5]`, `clampZ ∈ [-40.55, 37.55]`.
- **At `zoom = 0.72` (max zoom-out)**: `clampX ∈ [-39.72, 39.72]`, `clampZ ∈ [-35.12, 32.12]`, automatically tightening focus limits so zooming out never exposes empty abyss void past world borders.
- **Small-Axis Centering Fallback**: If `worldSpan <= visibleSpan` on either axis (`clampMin > clampMax`), the camera automatically centers on `(worldMin + worldMax) * 0.5` for that axis.

## Dead Zone + Boundary Interaction
Both the `deadZoneAnchor` and `focus` are clamped against `clampBounds`. Consequently, when the player walks into a clamped boundary and later turns back toward the world center, the camera waits naturally for the player to traverse the dead zone before gliding back—with zero sudden snaps or invisible off-map anchor lag.
