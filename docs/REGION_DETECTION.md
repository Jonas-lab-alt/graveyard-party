# Region Detection & Boundary Stability

## Detection Pipeline (`RegionDetector`)
Implemented in `src/systems/region/RegionDetector.ts` using pure XZ math with zero raycasting and zero per-frame object allocations:

1. **Priority-Sorted Scan (`resolveRawRegion`)**:
   - Iterates `sortedRegions` in descending `priority` order.
   - Performs an O(1) XZ bounding-box prefilter (`minX <= x <= maxX && minZ <= z <= maxZ`).
   - Runs `pointInPolygon(x, z, region.polygon)` (`src/utils/geometryMath.ts`) on matching candidates.
2. **Nearest-Polygon Seam Fallback**:
   - If `(x, z)` lies directly on a narrow boundary gap between irregular polygons, `distanceToPolygonEdges()` selects the nearest polygon perimeter (breaking ties by higher `priority`).

## Anti-Flicker Boundary Hysteresis
To prevent rapid region enter/exit oscillation when walking along or pausing at a border:
- **Default Hysteresis Margin (`hysteresisMargin`)**: `0.75` world units.
- **Exiting Current Region**: When the player steps outside `currentRegion.polygon`, `detectRegion()` holds `currentRegion` until `distanceToPolygonEdges(x, z, currentRegion.polygon) >= 0.75`.
- **Entering Higher-Priority Overlap**: When inside both `currentRegion` and a higher-priority overlapping region `raw`, switching requires penetrating `raw.polygon` by at least `0.75` world units.

## Locked Entrance Proximity Detection
- `detectLockedEntrance(x, z, lockedEntrances, currentActive)` checks radial XZ distance against each locked entrance's `proximityRadius` (`3.8u`).
- Once an entrance is active, clearing it requires moving past `proximityRadius + entranceExitMargin` (`3.8 + 0.85 = 4.65u`), preventing repeated proximity events near the perimeter.
- While active, `currentActive.distance` is updated in-place without emitting duplicate `region:locked-entrance-nearby` events.

## Initial Spawn Handling
- `RegionManager` constructor and `resetSession(0, 4.6)` call `initializeAt(spawnX, spawnZ)` directly so the player begins cleanly in `Soul Forge Hearth` with `previousRegion = null` and zero startup entry/discovery banner spam.
