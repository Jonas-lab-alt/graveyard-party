# Collision Detection & Resolution Response (Phase 1.4.2)

## Architecture (`src/systems/CollisionSystem.ts`)
`CollisionSystem` performs continuous 2D XZ-plane collision detection and smooth sliding resolution against static entries from `CollisionRegistry`. Movement collision never uses `THREE.Raycaster` or per-frame physics object creation.

## Resolution Pipeline (`resolveCircleMovement`)
1. **Swept Broadphase Query**: Queries `CollisionRegistry.queryNearby(...)` once over the swept bounding box covering `[start, start + desiredDisplacement]` expanded by `radius + 0.35`.
2. **Adaptive Substepping**: Splits displacement into `max(1, config.collisionSubsteps, ceil(moveDist / max(0.14, radius * 0.4)))` steps so fast movement or `dt` spikes up to `0.05s` cannot tunnel through thin fences or walls.
3. **Iterative Narrow-Phase Solver**: Runs up to `3` projection passes per substep over the candidate set:
   - **Circle vs Circle**: Exact squared-distance check; pushes out along radial normal `(cx - x, cz - z) / dist`.
   - **Circle vs AABB**: Clamps circle center to `[minX..maxX, minZ..maxZ]`; pushes along vector from closest point (with minimum-axis interior fallback).
   - **Circle vs OBB**: Transforms circle center into OBB local XZ space via inverse `R_y(-rotationY)` (`localX = relX * cosR - relZ * sinR`, `localZ = relX * sinR + relZ * cosR`), clamps to `[-halfWidth..halfWidth, -halfDepth..halfDepth]`, and rotates the contact normal and point back to world space via `R_y(+rotationY)`.
   - **Circle vs Segment**: Projects circle center onto segment `[A, B]` clamped to `t ∈ [0, 1]` and enforces `radius + segment.thickness` separation.
4. **Plateau Containment**: Enforces `clampPointToPolygon(cx, cz, OUTER_WORLD_POLYGON, 1.25)` at every substep as a guaranteed outer safety net alongside explicit `CollisionLayer.BOUNDARY` cliff edge segments.
5. **Wall Sliding & Corner Convergence**: Because depenetration removes only the normal penetration component per pass while preserving tangential displacement across `3` iterative passes, the player slides smoothly along angled OBB walls, curved fence rings, AABB corners, and converging multi-collider corridors without jitter or snagging.

## Debug Telemetry (`CollisionDebugSnapshot`)
Each frame populates a preallocated `CollisionDebugSnapshot` containing:
- `collided`: `boolean`
- `contactCount`: number of active contacts (up to `16` preallocated slots)
- `contacts[]`: `{ colliderId, pointX, pointZ, normalX, normalZ, penetration }`
- `blockedDirX`, `blockedDirZ`: normalized opposing direction vector rendered as a red indicator arrow in Debug Mode.
