# Environment Assets & Procedural Pixel-Art Pipeline

All textures, materials, and modular geometries are deterministically generated via browser Canvas 2D and Three.js primitives in `src/assets/`. Zero external asset URLs are fetched at runtime.

## Region-Specific Pixel-Art Ground Materials (`PixelArtGenerator.ts`, `MaterialLibrary.ts`)
Replaced uniform purple noise with 7 bespoke `64 × 64` nearest-neighbor textures (`roughness: 0.94–0.97`):

- **`ground_hearth`**: Warm charcoal-stone and ash-dusted courtyard grit (`#27242c`, `#322d37`) with subtle hearth cinder flecks.
- **`ground_cemetery`**: Cool slate-blue turf and damp grave soil (`#212536`, `#2c3248`) accented by pale moss speckles.
- **`ground_grove`**: Deep forest earth with mossy purple-root litter (`#1c1728`, `#282038`, `#362849`).
- **`ground_pilgrim`**: Worn brown-slate pilgrim earth and crushed gravel (`#2c2429`, `#3c3135`) for southern causeway borders.
- **`ground_crypt`**: Dark carved indigo flagstones (`#191627`, `#231e36`) with faint runic mortar seams.
- **`ground_chapel`**: Weathered gothic flagstone pavement (`#29293a`, `#35374c`) across the northern courtyard.
- **`ground_mine`**: Soot-stained quarry shale and crushed ore dust (`#1d2029`, `#2a2f3c`) tinted with faint blue crystal grit.

## Road & Architectural Materials
- **`cobble_path` / `cobble_forge`**: Stepped stone blocks with mortar contrast (`repeat` scaled per road length).
- **`stone_trail`**: Irregular worn stone slabs (`#4b4e64` on `#2c2939`).
- **`dirt_path`**: Packed earth tread with scattered pebbles (`#43353a`).
- **`stone_brick` / `stone_brick_tiled`**: Chiseled gothic masonry for towers, mausoleums, ruins, and parapet walls.
- **`roof_slate`**, **`cliff_rock`**, **`wood_plank`**, **`iron_forged`**, **`steel_anvil`**.
- **Emissive Highlights**: `forge_fire`, `lantern_warm`, `lantern_cyan`, `lantern_purple`, `crystal_blue`, `chapel_window`, `rune_door`, `mushroom_cap`, `lock_barrier`.

## Instanced & Modular Prop Inventory (`GeometryLibrary.ts`, `PropsInstancer.ts`)
- **Old Cemetery**:
  - Upright stone crosses and curved gravestones (`gravestone_cross`, `gravestone_slab`) arranged in clustered burial rows.
  - Broken & tilted tombstones (`gravestone_broken`) angled organically across older plots.
  - Three family mausoleums (`LandmarksBuilder`) and `Monument of Pale Ash`.
- **Mourning Grove**:
  - High-density twisted dead trees (`tree_trunk`, `tree_canopy`) with multi-branch silhouettes (`y` scale `3.8–4.8u`).
  - Large exposed surface roots (`tree_root`) radiating from major grove trunks.
  - Glowing purple soul mushrooms (`mushroom_stem` + emissive `mushroom_cap`).
  - Dead scrub shrubs (`shrub_dead`) scattered beneath root canopies.
- **Broken Pilgrim Road**:
  - Two overturned/abandoned wooden merchant carts with spilled crates.
  - Broken roadside wooden fence rails (`fence_post`, `fence_rail`).
  - Weathered roadside stone ruin walls and a lit directional crossroads signpost.
- **Forgotten Mine**:
  - Stratified quarry cliff crags, timber-shored tunnel portal, iron chain barricade, 11-unit iron rail track + ties, crystal-laden ore cart, equipment crates, and instanced glowing blue crystal formations (`crystal_shard`).
- **World Perimeter**:
  - Continuous gothic perimeter wrought-iron/stone fencing framing the cliff edge (`OUTER_WORLD_POLYGON`), leaving clear gaps at road crossings, plus 7 floating abyss islets in the outer chasm.
