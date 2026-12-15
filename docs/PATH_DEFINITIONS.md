# Phase 1.4.4 — Path Definitions Reference

All path definitions live in `/src/data/pathNetwork.ts` (`WORLD_PATHS`) and derive their spline coordinates directly from `/src/data/worldLayout.ts` (`WORLD_ROADS`) so visual road meshes, prop-exclusion checks, and gameplay navigation stay strictly synchronized.

## 1. `PathDefinition` Schema
- `pathId`: Unique string identifier matching `RoadSpline.id`
- `name`: Human-readable route name
- `regionId`: Primary anchor region (`RegionId`)
- `pathType`: `'primary' | 'secondary' | 'trail'`
- `startPoint` / `endPoint`: Exact terminal spline coordinates (`Vec2`)
- `width`: Walkable surface width in world units
- `points`: Spline control points (`readonly Vec2[]`)
- `connectedPathIds`: Symmetric adjacent path IDs
- `connectedRegionIds`: Regions linked by this route
- `junctionIds`: Nearby `WORLD_JUNCTIONS` IDs
- `accessState`: `'safe_hub' | 'explorable' | 'locked'`
- `isTraversable`: Boolean indicating exterior traversability
- `accessRequirement`: Optional note for locked-entrance approaches

## 2. Complete Path Catalog (15 Paths)

| `pathId` | `pathType` | Width | Start `(x, z)` | End `(x, z)` | Linked Regions |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `main_hearth_to_cemetery` | `primary` | 4.1 | `(-8.6, 0)` | `(-42, -0.5)` | `soul_forge_hearth`, `old_cemetery` |
| `main_cemetery_to_crypt` | `primary` | 3.5 | `(-30, -0.3)` | `(-40, -34.6)` | `old_cemetery`, `sealed_crypt` |
| `main_cemetery_to_chapel` | `primary` | 3.6 | `(-30, -0.3)` | `(4, -28.4)` | `old_cemetery`, `forgotten_chapel` |
| `main_hearth_to_grove` | `primary` | 3.7 | `(8.6, 0)` | `(42.5, 3.0)` | `soul_forge_hearth`, `mourning_grove` |
| `main_grove_to_chapel` | `primary` | 3.2 | `(27, 2.0)` | `(4, -28.4)` | `mourning_grove`, `forgotten_chapel` |
| `main_chapel_courtyard` | `primary` | 5.0 | `(4, -28.0)` | `(4, -33.6)` | `forgotten_chapel`, `old_cemetery`, `mourning_grove` |
| `main_hearth_to_pilgrim` | `primary` | 4.5 | `(0, 8.6)` | `(0, 47.0)` | `soul_forge_hearth`, `broken_pilgrim_road` |
| `main_pilgrim_to_mine` | `primary` | 3.6 | `(0.4, 30.2)` | `(-45.2, 34.0)` | `broken_pilgrim_road`, `forgotten_mine` |
| `main_grove_to_mine` | `primary` | 3.1 | `(27, 2.0)` | `(-37.5, 35.6)` | `mourning_grove`, `broken_pilgrim_road`, `forgotten_mine` |
| `sec_cem_west_tomb` | `secondary` | 2.6 | `(-42, -0.5)` | `(-51.0, 3.6)` | `old_cemetery` |
| `sec_cem_north_mausoleum` | `secondary` | 2.5 | `(-40, -14)` | `(-42.5, -14.5)` | `old_cemetery` |
| `sec_cem_ossuary` | `secondary` | 2.5 | `(-30, -0.3)` | `(-31.2, 9.8)` | `old_cemetery` |
| `sec_pilgrim_shrine` | `secondary` | 2.4 | `(-0.6, 23.0)` | `(-9.8, 24.8)` | `broken_pilgrim_road` |
| `trail_cem_south_loop` | `trail` | 2.2 | `(-31.2, 9.8)` | `(-51.0, 4.2)` | `old_cemetery` |
| `trail_grove_east_loop` | `trail` | 2.4 | `(42.0, 3.0)` | `(32.8, 22.4)` | `mourning_grove` |
