# Asset Registry — Graveyard Blacksmith: Soul-Forger

**Phase:** 1.3.5 — Asset Integration & Visual Consistency  
**Runtime Registry:** `src/assets/AssetRegistry.ts`  
**Asset Container:** `src/core/AssetManager.ts`  
**Footprint Registry:** `src/assets/buildings/BuildingAssetRegistry.ts`

---

## 1. Registry Architecture & Schema

All textures, materials, geometries, and landmark footprints are centrally indexed through `AssetRegistry.buildCatalog(assets)` and validated at runtime via `AssetRegistry.audit(assets, scene)`.

Each `AssetRegistryEntry` tracks:
- `id`: Canonical typed key (`tex:*`, `mat:*`, `geo:*`, `bldg:*`)
- `name`: Registered asset key or landmark display name
- `kind`: `'texture' | 'material' | 'geometry' | 'building'`
- `sourcePath`: Authoring module path in `src/`
- `category`: Functional domain (`terrain`, `road`, `foliage_atlas`, `prop`, `architecture_stone`, `workshop`, `mausoleum`, etc.)
- `region`: Target region or `'shared'` / `'all_regions'`
- `textureDimensions`: Pixel dimensions & UV repeat factor
- `worldDimensions`: Bounding box or surface tile scale in world units
- `pivot`: Placement rule (`bottom-center (y=0)`, `flat-XZ (y=0)`, `centered`, `ground-placed`)
- `materialConfig`: ColorSpace, NearestFilter, roughness/metalness, bump/emissive/alphaTest flags
- `status`: `'integrated' | 'shared_unit' | 'cloned_repeat'`

---

## 2. Live Audit Summary (Verified via `Engine.getAssetAuditReport()`)

| Metric | Count / Result |
| --- | --- |
| Total Registered Catalog Entries | **326** |
| Registered Textures (base + tiled clones) | **97** |
| Registered Materials | **80** |
| Registered Geometries | **104** |
| Registered Building Footprints | **45** |
| Missing Material References | **0** |
| Invalid Texture Filters (`!= NearestFilter` or mipmaps) | **0** |
| Invalid ColorSpaces (color vs bump maps) | **0** |
| Unregistered Scene Materials | **0** |
| Unused Textures | **0** |
| Unused Materials | **0** |
| Unused Geometries | **0** |

---

## 3. Core Asset Inventory by Category

### 3.1 Terrain, Road & Bump Textures (`src/assets/environment/terrain/`, `roads/`)
- **Terrain Base & Region Tiles (64x64px, `SRGBColorSpace`, NearestFilter):** `ground_dirt` (`14x12`), `ground_hearth` (`5x5`), `ground_cemetery` (`4x4`), `ground_grove` (`4x4`), `ground_pilgrim` (`4x4`), `ground_crypt` (`5x5`), `ground_chapel` (`6x6`), `ground_mine` (`4x4`).
- **Ground Decal Atlas (128x64px, 4x2 cells):** `ground_decals_atlas` (`decal_moss`, `decal_cracks`, `decal_leaves`, `decal_rune`, `decal_gravel`, `decal_glass`, `decal_cinder`, `decal_puddle`).
- **Pixel-Art Bump Maps (`NoColorSpace`, NearestFilter):** `bump_flagstone` (64x64), `bump_brick` (64x64), `bump_cobble` (64x64), `bump_wood` (32x32), `bump_noise` (64x64).
- **Roads & Junctions (64x64px):** `cobble_road`, `cobble_forge` (`4x4`), `stone_trail`, `dirt_path`, `junction_cobble`, `junction_dirt`.

### 3.2 Foliage, Trees, Gravestones & Props (`src/assets/environment/`)
- **Vegetation & Trees:** `vegetation_atlas` (128x64, `grass_tuft`, `bush_clump`, `fern_card`, `briar_card`, `corrupted_moss_card`, `flower_cluster`, `mushroom_cluster_card`), `dead_bark` (32x32), `mossy_bark` (32x32), `tree_twigs_alpha` (32x32).
- **Cemetery & Architecture:** `gravestones_atlas` (128x64, `gravestone_slab`, `gravestone_tall`, `gravestone_cap`, `gravestone_broken`, `cross_upright`, `cross_bar`, `grave_border`), `mausoleum_gate_alpha` (32x48), `stone_brick` (64x64), `gothic_arch_relief` (32x32), `cliff_rock` (64x64), `roof_slate` (32x32), `rune_door` (32x48), `chapel_window` (24x48), `chapel_rose_window` (32x32).
- **Mining & Props:** `crystal_blue` (16x16), `crystal_purple` (16x16), `mineral_ore_rock` (32x32), `wood_plank` (32x32), `chest_wood` (32x32), `barrel_wood` (32x32), `crate_wood` (32x32), `iron_forged` (16x16), `urn_clay` (16x16), `skull_bone` (16x16), `cobweb_alpha` (24x24), `props_atlas` (128x64), `forge_fire` (16x16), `quench_water` (16x16), `contact_shadow` (32x32), `moon_disc` (32x32).

### 3.3 Building Materials & Unit Geometries (`src/assets/buildings/`)
- **Shared Building Textures:** `weathered_stone_wall` (64x64), `mossy_grave_stone` (64x64), `aged_timber_wall` (32x32), `timber_frame_plaster` (32x32), `wood_shingle_roof` (32x32), `mossy_roof_slate` (32x32), `rusted_iron_trim` (16x16), `ancient_rune_stone` (32x32).
- **Region-Specific Building Textures:** `forge_sign_emblem`, `cemetery_plaque`, `hollow_bark_tex`, `grove_thatch_moss`, `pilgrim_canvas_tarp`, `corrugated_iron_roof`.
- **Shared Unit Geometries:** `unit_box_bottom`, `unit_box_center`, `stone_curb`, `bldg_stepped_plinth_unit`, `bldg_gable_roof_unit`, `bldg_hip_roof_unit`, `bldg_timber_post`, `bldg_stone_doorframe`.

### 3.4 Character & Utility Materials (`MaterialLibrary.ts`)
- `player_tunic`, `player_apron`, `player_helmet`, `player_face`, `player_boot`, `ink_outline_backside`, `tunnel_void_dark`, `moon_disc`, `contact_shadow`, `lock_barrier`, `lantern_warm`, `lantern_cyan`, `lantern_purple`, `candle_wax`, `candle_flame`, `steel_anvil`, `ingot_iron`, `ore_pile`, `root_gnarled`, `moss_stone`, `grave_soil`, `bellows_leather`.

---

## 4. Cleanup Performed in Phase 1.3.5
- **Removed 6 unused legacy prototype materials** (`cobble_path_short`, `flower_dead`, `mushroom_cap`, `mushroom_stem`, `grass_dead`, `bush_dead`) and **4 unused prototype geometries** (`mushroom_stem`, `mushroom_cap`, `crystal_shard`, `fence_bar`) that had been superseded by atlas sprite cards in Phase 1.3.3.
- **Registered 4 previously inline materials** (`tunnel_void_dark`, `ink_outline_backside`, `player_boot`, `moon_disc`) so every material in the live scene is centrally managed.
- **Wired shared unit geometries** (`stone_curb` in `RoadNetworkBuilder`, `bldg_hip_roof_unit` in Cemetery/Chapel/Crypt builders, `bldg_stepped_plinth_unit` in Cemetery Shrine, `unit_box_center` in SoulForgeBuilder).
