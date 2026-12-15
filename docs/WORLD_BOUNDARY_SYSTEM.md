# World Boundary System — Phase 1.4.5

## 1. Architecture Overview

The World Boundary System keeps player movement and camera framing cleanly contained within the playable dark-fantasy graveyard plateau while preserving the semi-open world silhouette of **Graveyard Blacksmith: Soul-Forger**.

Instead of a coarse rectangular box, the outer perimeter combines two synchronized layers derived from `OUTER_WORLD_POLYGON` (`/src/data/worldLayout.ts`):

1. **15 Segment Colliders (`world_cliff_boundary_0..14`)**:
   - Defined in `WORLD_BOUNDARY_SEGMENTS` (`/src/data/worldBoundaries.ts`) with `thickness = 0.72` and `CollisionLayer.BOUNDARY`.
   - Registered into `CollisionRegistry` by `WorldManager.buildOuterCliffColliders()` (`/src/world/WorldManager.ts`).
2. **Continuous Substepped Polygon Containment (`world_cliff_polygon`)**:
   - Enforced on every adaptive substep inside `CollisionSystem.resolveCircleMovement()` (`/src/systems/CollisionSystem.ts`) via `clampPointToPolygon(cx, cz, OUTER_WORLD_POLYGON, WORLD_PLATEAU_EDGE_MARGIN)`.
   - Uses `WORLD_PLATEAU_EDGE_MARGIN = 1.25` world units so the player collider (`radius = 0.52`) stops smoothly inside the cliff rim without clipping over drop-offs or getting caught outside vertices.

## 2. World Perimeter Regions

The 15 cliff-edge segments span an irregular polygon approximately `132` units wide (`X: -66 .. 66`) and `103` units deep (`Z: -53 .. 50`):

- **North Edge (`B1..B3`)**: `sealed_crypt` (`(-55,-48) -> (-28,-53)`) and `forgotten_chapel` (`(-28,-53) -> (4,-53) -> (26,-49)`).
- **East Edge (`B4..B7`)**: `mourning_grove` (`(26,-49) -> (54,-26) -> (66,-6) -> (64,24) -> (44,38)`).
- **South Edge (`B8..B10`)**: `broken_pilgrim_road` (`(44,38) -> (20,49) -> (0,50) -> (-24,49)`).
- **West Edge (`B11..B14, B0`)**: `forgotten_mine` (`(-24,49) -> (-58,47) -> (-64,24)`) and `old_cemetery` (`(-64,24) -> (-66,-2) -> (-64,-26) -> (-55,-48)`).

## 3. Startup & Runtime Validation

`WorldBoundaryValidator` (`/src/systems/WorldBoundaryValidator.ts`) runs at `WorldScene` initialization and verifies:
- All `15` `world_cliff_boundary_*` segment colliders are registered, enabled, and carry `CollisionLayer.BOUNDARY`.
- All `3` locked entrance barriers match `LOCKED_ENTRANCES` bounds, `locked_gate` tags, and `RegionDefinition.lockedEntrance` entries.
- `CAMERA_BOUNDARY_CONFIG` clamping is enabled and strictly contained inside `worldBounds`.

Results are exposed through `WorldScene.getBoundaryDiagnostics()` and `Engine.getBoundaryDiagnostics()`.

## 4. Debug Overlay Integration

When debug mode is toggled (`KeyG`, `F3`, or the HUD bug button via `debug:toggled`), `CollisionDebugVisualizer` (`/src/systems/CollisionDebugVisualizer.ts`) lazily constructs and displays:
- **Green (`0x22c55e`)**: Accessible inner playable contour (`OUTER_WORLD_POLYGON` inset by `1.25u`).
- **Red (`0xef4444`)**: Outer perimeter segments and world-space Boundary ID labels (`B0..B14`).
- **Yellow (`0xfacc15`)**: Locked entrance barriers, crossbars, proximity rings, and Locked Entrance IDs.
- **Blue (`0x3b82f6` / `0x60a5fa`)**: `CAM_BOUNDS` rectangle and live camera viewport footprint.

All debug objects remain hidden and zero-cost during normal gameplay.
