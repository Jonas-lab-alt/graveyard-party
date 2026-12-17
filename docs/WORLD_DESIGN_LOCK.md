# WORLD DESIGN LOCK — Phase 1.6 Lock

**Project:** Graveyard Blacksmith: Soul-Forger  
**Coordinate System:** Right-handed 3D (`XZ` ground plane at `Y = 0`; `-Z` North, `+Z` South, `-X` West, `+X` East)  
**Plateau Span:** `[-66, +66]` X by `[-53, +50]` Z (`15`-vertex `OUTER_WORLD_POLYGON`)  
**Initial Spawn:** `(0, 4.6)` inside `Soul Forge Hearth`, facing South (`S`).

---

## 1. Locked Seven-Region Geography (`src/data/regions.ts`)

| # | Region ID | Display Name | Center `(X, Z)` | Access State | Priority | Ground Material |
| :---: | :--- | :--- | :---: | :--- | :---: | :--- |
| 1 | `soul_forge_hearth` | Soul Forge Hearth | `(0, 0)` | `safe_hub` | `10` | `ground_hearth` |
| 2 | `old_cemetery` | Old Cemetery | `(-41, -6)` | `explorable` | `5` | `ground_cemetery` |
| 3 | `mourning_grove` | Mourning Grove | `(41, 4)` | `explorable` | `5` | `ground_grove` |
| 4 | `broken_pilgrim_road` | Broken Pilgrim Road | `(0, 32)` | `explorable` | `5` | `ground_pilgrim` |
| 5 | `forgotten_chapel` | Forgotten Chapel | `(4, -38)` | `locked` | `6` | `ground_chapel` |
| 6 | `sealed_crypt` | Sealed Crypt | `(-40, -43)` | `locked` | `7` | `ground_crypt` |
| 7 | `forgotten_mine` | Forgotten Mine | `(-43, 36)` | `locked` | `6` | `ground_mine` |

---

## 2. Locked Road Network & Connectivity (`src/data/worldLayout.ts`, `src/data/pathNetwork.ts`)

- **Total Paths:** `15` Catmull-Rom spline paths (`9` primary, `4` secondary, `2` trails), forming **1 connected graph component** (`isGraphValid = true`, `0` disconnected paths, `0` blocked path centerlines, `0` blocked POIs).
- **Road Junction Plazas:** `8` (`j_cemetery_cross`, `j_cemetery_west`, `j_cemetery_north`, `j_grove_trailhead`, `j_pilgrim_cross`, `j_pilgrim_south`, `j_chapel_approach`, `j_mine_yard`).
- **Required Region Links (All Verified):**
  - `soul_forge_hearth` ↔ `old_cemetery` (`main_hearth_to_cemetery`)
  - `soul_forge_hearth` ↔ `mourning_grove` (`main_hearth_to_grove`)
  - `soul_forge_hearth` ↔ `broken_pilgrim_road` (`main_hearth_to_pilgrim`)
  - `old_cemetery` ↔ `sealed_crypt` (`main_cemetery_to_crypt`)
  - `old_cemetery` ↔ `forgotten_chapel` (`main_cemetery_to_chapel`)
  - `mourning_grove` ↔ `forgotten_chapel` (`main_grove_to_chapel`)
  - `mourning_grove` ↔ `forgotten_mine` (`main_grove_to_mine`)
  - `broken_pilgrim_road` ↔ `forgotten_mine` (`main_pilgrim_to_mine`)
- **Points of Interest (POIs):** `26` registered across all 7 regions.

---

## 3. Locked Boundaries & Sealed Entrances (`src/data/worldBoundaries.ts`)

- **Outer Cliff Perimeter:** `15` contiguous segments (`world_cliff_boundary_0` .. `14`, thickness `0.72`, layer `CollisionLayer.BOUNDARY`) + polygon containment safety margin `WORLD_PLATEAU_EDGE_MARGIN = 1.25`.
- **Camera Clamping Extent:** `minX: -52`, `maxX: 52`, `minZ: -44`, `maxZ: 42` (`clampingEnabled = true`).
- **Locked Entrances (`3`):**
  1. `chapel_portal_entrance` (`forgotten_chapel`) at `(4, -33.8)`, `gothic_ward_gate`, collider `chapel_main_block`, proximity radius `3.8`.
  2. `crypt_doors_entrance` (`sealed_crypt`) at `(-40, -36.8)`, `ancient_rune_door`, collider `sealed_crypt_block`, proximity radius `3.8`.
  3. `mine_tunnel_entrance` (`forgotten_mine`) at `(-46, 36.2)`, `collapsed_mine_barricade`, collider `forgotten_mine_block`, proximity radius `3.8`.

**Lock Rule:** Region coordinates, polygons, spline anchor points, cliff perimeter vertices, and locked gate bounds SHALL NOT be shifted in Phase 2+ without an explicit level-design migration review.
