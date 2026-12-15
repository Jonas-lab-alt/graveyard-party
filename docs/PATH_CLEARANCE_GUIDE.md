# Phase 1.4.4 — Path Clearance & Traversability Guide

## 1. Player Footprint & Clearance Standard
- **Player Ground Collider** (`/src/entities/PlayerCollider.ts`): Circle radius **`0.52` world units** (`diameter = 1.04u`).
- **Minimum Walkable Width**:
  - Primary routes: `3.1u – 5.0u` (`~3.0x – 4.8x` player diameter)
  - Secondary paths: `2.4u – 2.6u` (`~2.3x – 2.5x` player diameter)
  - Exploration trails: `2.2u – 2.4u` (`~2.1x – 2.3x` player diameter)
- **Prop Exclusion Enforcement**: `/src/world/PropsInstancer.ts` enforces `isClearOfRoads(x, z, extraPad)` along sampled Catmull-Rom polylines and `WORLD_JUNCTIONS` so scatter graves, boulders, and crystals stay off road surfaces.

## 2. Pre-Fix Audit Issues & Minimalist Fixes Applied
The Phase 1.4.4 audit uncovered centerline/endpoint penetrations and tight lateral grazes without changing landmarks or world layout:

| Target | Original Issue | Minimalist Fix Applied |
| :--- | :--- | :--- |
| `trail_grove_east_loop` (`/src/data/worldLayout.ts`) | Centerline clipped `grove_monolith` (`(45, 3)`), `fallen_log_2` (`(50.2, -1.8)`), and later `tree_17` (`(41.2, 20.5)`) | Routed northern loop curve cleanly between monolith, log, and outer trees (`(42.0, 3.0) -> (41.8, -0.2) -> (46.8, 0.4) -> (51.8, 1.4) -> (53.6, 8.2) -> (47.0, 16.0) -> (39.2, 18.5) -> (32.8, 22.4)`) |
| `main_pilgrim_to_mine` (`/src/data/worldLayout.ts`) | Terminal point `(-41.2, 35.6)` penetrated `forgotten_mine_block` (`minZ: 36.2`) and `(-10, 31.6)` grazed `pilgrim_cart_1` | Adjusted `(-10, 31.6) -> (-10, 32.1)`, `(-37.5, 36.0) -> (-37.5, 35.2)`, added `(-41.5, 34.5)`, and terminated cleanly in Mine Yard at `(-45.2, 34.0)` |
| `main_grove_to_chapel` (`/src/data/worldLayout.ts`) | Lateral graze near `grove_watchtower` `(24.8, -11.8)` | Nudged `(28.2, -7.5) -> (28.8, -8.5)` |
| `main_grove_to_mine` (`/src/data/worldLayout.ts`) | Lateral graze near `grove_woodland_shelter` / `tree_7` and `forgotten_mine_block` corner | Nudged `(31.5, 9.8) -> (30.8, 10.2)` and end `(-37.5, 36.2) -> (-37.5, 35.6)` |
| `main_chapel_courtyard` (`/src/data/worldLayout.ts`) | End `(4, -34.2)` inside `chapel_main_block` (`maxZ: -34.4`) player radius | Pulled endpoint to `(4, -33.6)` |
| `sec_cem_west_tomb`, `trail_cem_south_loop`, `sec_cem_north_mausoleum` | Doorstep endpoints penetrated `cemetery_mausoleum_w` / `cemetery_mausoleum_n` colliders | Pulled doorstep terminations to `(-51.0, 3.6)`, `(-51.0, 4.2)`, and `(-42.5, -14.5)` |
| Mine Mineral Crystals (`/src/world/PropsInstancer.ts`) | `rawCrystalSpots` at `[-50.6, 35.6]`, `[-41.2, 31.2]`, `[-47.2, 30.0]` sat in Mine Yard POI approaches | Repositioned those 3 spots to `[-53.5, 34.2]`, `[-38.8, 32.2]`, `[-49.5, 25.8]` |

## 3. Post-Fix Clearance Validation Result
- `PathNetworkValidator.validateClearance(collision, 0.52)`:
  - `checkedPaths`: **`15`**
  - `blockedPathIds`: **`[]`** (`0` centerline obstructions across all 15 paths)
  - `issues`: **`[]`**
  - `blockedPoiIds`: **`[]`** (`0` blocked POI approaches across all 26 POIs)
- Road shoulder check (`halfShoulder = min(0.6, width * 0.35)`): `14/15` paths clear on both left and right shoulders; `trail_grove_east_loop` grazes only the intentional `grove_arch_r` sanctuary archway flank pillar at `t = 0.88` (centerline clear and full player traversal succeeds with `0` collisions).
