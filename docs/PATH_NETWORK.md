# Phase 1.4.4 — World Path Network Architecture

## 1. Overview
The **Graveyard Blacksmith: Soul-Forger** world plateau (`OUTER_WORLD_POLYGON`, approx. `[-66..66] x [-53..50]`) connects 7 regions through a continuous **15-path Catmull-Rom spline network** anchored by **8 cobble/dirt road junctions** (`WORLD_JUNCTIONS`).

- **Visual Road & Junction Geometry**: `/src/data/worldLayout.ts` (`WORLD_ROADS`, `WORLD_JUNCTIONS`, `sampleSpline2D`) rendered by `/src/world/RoadNetworkBuilder.ts`.
- **Typed Path & POI Metadata**: `/src/data/pathNetwork.ts` (`PathDefinition`, `PoiDefinition`, `WORLD_PATHS`, `WORLD_POIS`).
- **Topology & Clearance Validation**: `/src/systems/PathNetworkValidator.ts`.
- **Optional Debug Overlay**: `/src/systems/PathDebugVisualizer.ts` (toggled alongside collision and region overlays via `debug:toggled` / `KeyG` / `F3`).

## 2. Path Classification Tiers
| Tier | `PathType` | Count | Surface Style | Nominal Width | Purpose |
| :--- | :--- | :---: | :--- | :--- | :--- |
| Primary Routes | `primary` | 9 | Cobble / Stone Trail / Dirt | `3.1u – 5.0u` | Region-to-region highways and locked-landmark approaches |
| Secondary Paths | `secondary` | 4 | Stone Trail | `2.4u – 2.6u` | Local spurs to mausoleums, ossuary monument, and shrine |
| Exploration Trails | `trail` | 2 | Dirt | `2.2u – 2.4u` | Scenic exploration loops through Southern Graves and Mourning Grove |

## 3. Graph Summary (Verified)
- **Total Paths**: 15 (`9` primary, `4` secondary, `2` trail)
- **Connected Components**: `1` (single connected graph from Soul Forge Hearth)
- **Disconnected Paths**: `0`
- **Broken Reference Edges**: `0`
- **Missing Required Region Links**: `0`
- **Road Junctions**: 8 (`j_cemetery_cross`, `j_cemetery_west`, `j_cemetery_north`, `j_grove_trailhead`, `j_pilgrim_cross`, `j_pilgrim_south`, `j_chapel_approach`, `j_mine_yard`)

## 4. Runtime Performance Discipline
- `PathNetworkValidator.validateTopology()` runs **once** during `WorldScene` initialization (`O(V + E)` over 15 nodes).
- `PathDebugVisualizer` builds geometry **lazily** only when debug mode is first toggled on (`visible = false` and zero update/draw cost during normal gameplay).
- No per-frame path scanning or heap allocations occur inside `WorldScene.update()`.
