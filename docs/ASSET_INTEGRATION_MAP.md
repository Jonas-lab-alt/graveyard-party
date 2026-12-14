# Asset Integration Map — Graveyard Blacksmith: Soul-Forger

**Phase:** 1.3.5 — Asset Integration & Visual Consistency  
**Scope:** Integration of environment textures, instanced props, roads, landmarks, and VFX across all 7 connected regions without modifying region boundaries or road layout.

---

## 1. World-Wide & Cross-Region Systems

| System | Builder Module | Primary Assets Integrated |
| --- | --- | --- |
| Terrain Plateau & Abyss Islets | `src/world/TerrainBuilder.ts` | `ground_dirt`, `cliff_rock`, 7 region dither overlays, 2 instanced abyss islet batches |
| Road & Junction Network | `src/world/RoadNetworkBuilder.ts` | `cobble_road`, `stone_trail`, `dirt_path`, `junction_cobble`, `junction_dirt`, `stone_curb` (`stone_brick`) |
| Instanced Props & Foliage | `src/world/PropsInstancer.ts` | `gravestones_atlas`, `grave_soil`, `vegetation_atlas`, `vegetation_mushroom`, `dead_bark`, `mossy_bark`, `tree_twigs_alpha`, `crystal_blue`, `lantern_*`, `fence_post`/`fence_rail`, `rock_chunk`, `root_gnarled`, `ground_decals_atlas` |
| Atmospheric VFX & Sky | `src/world/AtmosphereEffects.ts` | `moon_disc`, 6 particle pools (`embers`, `smoke`, `wisps`, `motes`, `crystals`, `dust`) |
| Player Character | `src/entities/PlayerEntity.ts` | `player_tunic`, `player_apron`, `player_helmet`, `player_face`, `player_boot`, `ink_outline_backside`, `contact_shadow`, `steel_anvil`, `iron_forged`, `wood_plank` |

---

## 2. Regional Building & Landmark Integration Map (45 Registered Footprints)

### 2.1 Soul Forge Hearth (Central Safe-Zone Hub)
- **Builder:** `src/world/SoulForgeBuilder.ts` (batched per material/shadow bucket, excluding animated `fireMesh`)
- **Ground & Road:** `ground_hearth` (`5x5`), `cobble_forge` (`4x4` octagonal courtyard)
- **Key Structures:** Main Blacksmith Workshop & Soul Furnace, Anvil & Iron Ingots, Weapon & Tool Racks, Workbench, Ore Bin, Wood Storage Shed, Quench Trough (`quench_water`), Equipment Repair Station, Twin Braziers, NW & NE Watch Posts, South/West/East Defensive Gate Arches, Perimeter Stone & Rusted-Iron Wall Ring.
- **Ground Decals:** 3 cinder/ember grates (`decal_cinder` at `y=0.436`, `RENDER_ORDER.GROUND_DECALS`).

### 2.2 Old Cemetery (Northwest-West Frontier)
- **Builder:** `src/world/buildings/CemeteryBuildingsBuilder.ts`
- **Ground & Roads:** `ground_cemetery`, `cobble_road`, `stone_trail`, `dirt_path`
- **Landmarks:** Warden Family Mausoleum, Ashen Ridge Mausoleum (using `bldg_hip_roof_unit`), Sunken Ironwright Tomb, Old Stone Crypt (`cemetery_barrel_roof`), Old Burial Chapel (`cemetery_burial_chapel_roof`), Abandoned Mortuary (`bldg_gable_roof_unit`), Cemetery Guardian Monument (`cemetery_plaque`), Cemetery Memorial Shrine (`bldg_stepped_plinth_unit`, `cemetery_shrine_dome`), Cemetery Watch Shelter (`cemetery_shelter_roof`).
- **Instanced Burials:** 27 intact grave slabs/tall monuments with mounds, borders, flower cards, 12 broken gravestones, 12 stone crosses.

### 2.3 Mourning Grove (East Woodland)
- **Builder:** `src/world/buildings/GroveBuildingsBuilder.ts`
- **Ground & Roads:** `ground_grove`, `dirt_path`, `stone_trail`
- **Landmarks:** Ancient Hollow Tree (`hollow_bark_tex`, `grove_hollow_tree_trunk`), Corrupted Root Altar (`grove_altar_dais`, `grove_altar_monolith`, `ancient_rune_stone`, gnarled roots), Forgotten Forest Shrine (`grove_thatch_moss`), Ruined Forest Watchtower, Abandoned Woodland Shelter, Overgrown Sanctuary Arch, Ruined Shrine Pillars.
- **Instanced Nature:** Short/medium/tall dead trees with exposed roots & twig canopy cards, fallen logs, glowing mushroom clusters, thorny bushes, dead ferns, corrupted moss cards.

### 2.4 Broken Pilgrim Road (South Causeway)
- **Builder:** `src/world/buildings/PilgrimRoadBuildingsBuilder.ts`
- **Ground & Roads:** `ground_pilgrim`, `cobble_road`, `stone_trail`, `dirt_path`
- **Landmarks:** Broken Pilgrim Stone Bridge, Ancient Road Checkpoint & Toll Gate + West Toll Booth (`pilgrim_toll_lintel`), Abandoned Caravan Shelter (`pilgrim_canvas_tarp`), Roadside Pilgrim Shrine, Broken Pilgrim Watch Post, Old Pilgrim Monument (`pilgrim_monument_body`), Traveler Rest Shelter (`pilgrim_rest_awning`), 3 Ruined Carts/Wagon (`cart_wheel_spoked`), Carved Milestones, Directional Signpost.

### 2.5 Forgotten Chapel (North Locked Sanctuary)
- **Builder:** `src/world/buildings/ChapelBuildingsBuilder.ts`
- **Ground & Roads:** `ground_chapel` (`6x6` dark gothic flagstones), `cobble_road`, `stone_trail`
- **Landmarks:** Main Gothic Chapel (`bldg_hip_roof_unit`, `chapel_roof_crest`, twin bell towers + gargoyles, stepped buttresses, `chapel_window`, `chapel_rose_window`, `chapel_pointed_porch`, `rune_door`), Courtyard Statue Gallery (`statue_hooded_body`/`head`), Stone Benches, Ancient Religious Shrine (`chapel_shrine_canopy`), Ruined Chapel Wing, Broken Bell Tower (`chapel_broken_tower_crown`), Priest Tombs, Translucent Arcane Seal Barrier (`lock_barrier`).

### 2.6 Sealed Crypt (Northwest Locked Cliff Tomb)
- **Builder:** `src/world/buildings/CryptBuildingsBuilder.ts`
- **Ground & Roads:** `ground_crypt` (`5x5`), `cobble_road`
- **Landmarks:** Grand Sealed Crypt & Burial Hall (`crypt_pediment_gable`, `crypt_hall_frame`, `rune_door`, flanking alcoves using `bldg_hip_roof_unit`, purple crystals, guardian statues, purple braziers, `crypt_rune_pillar` + `decal_rune` floor slabs), Western Cliff Mausoleum, Eastern Ruined Crypt Vault, Translucent Arcane Seal Barrier (`lock_barrier`).

### 2.7 Forgotten Mine (Southwest Locked Quarry)
- **Builder:** `src/world/buildings/MineBuildingsBuilder.ts`
- **Ground & Roads:** `ground_mine`, `cobble_road`, `dirt_path`
- **Landmarks:** Main Mine Entrance & Underground Tunnel (`tunnel_void_dark`, timber-shored frame + locked barricade, dual railway tracks & spur, ore-filled minecart), Wooden Ore Hoist Tower (`mine_hoist_frame`, `mine_hoist_wheel`, `mine_ore_bucket`), Ore Processing Shed (`corrugated_iron_roof`, `mine_shed_roof`, `mine_ore_chute`), Abandoned Mining Warehouse (`timber_frame_plaster`, `mine_warehouse_roof`), Mine Cart Loading Station, Ore Hopper, Mining Equipment Storage Bay (tool rack, pickaxe, shovel, crates, barrels, chest, `decal_gravel`).
