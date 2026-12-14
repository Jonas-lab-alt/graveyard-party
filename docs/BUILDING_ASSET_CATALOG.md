# Building & Landmark Asset Catalog — Phase 1.3.4

## 1. Modular Asset Pipeline (`/src/assets/buildings/`)

| Module | Textures Registered | Geometries Registered | Role |
| :--- | :--- | :--- | :--- |
| `shared/BuildingShared.ts` | `weathered_stone_wall`, `mossy_grave_stone`, `aged_timber_wall`, `timber_frame_plaster`, `wood_shingle_roof`, `mossy_roof_slate`, `rusted_iron_trim`, `ancient_rune_stone` | `bldg_stepped_plinth_unit`, `bldg_gable_roof_unit`, `bldg_hip_roof_unit`, `bldg_timber_post`, `bldg_stone_doorframe` | Reusable structural parts & weathered architectural pixel textures |
| `blacksmith/BlacksmithBuildings.ts` | `forge_sign_emblem` | `forge_chimney_stack`, `forge_workshop_canopy`, `forge_shed_roof`, `forge_gate_arch`, `forge_watch_roof`, `forge_emblem_plane` | Hub workshop, sheds, gates & perimeter watch posts |
| `cemetery/CemeteryBuildings.ts` | `cemetery_plaque` | `cemetery_barrel_roof`, `cemetery_burial_chapel_roof`, `cemetery_shrine_dome`, `cemetery_shelter_roof`, `cemetery_plaque_plane` | Barrel crypts, funerary chapel, memorial dome & watch shelter |
| `grove/GroveBuildings.ts` | `hollow_bark_tex`, `grove_thatch_moss` | `grove_hollow_tree_trunk`, `grove_altar_dais`, `grove_altar_monolith`, `grove_shelter_roof` | Ancient hollow tree, root-bound monolith altar & woodland thatch |
| `pilgrim_road/PilgrimRoadBuildings.ts` | `pilgrim_canvas_tarp` | `pilgrim_caravan_canopy`, `pilgrim_toll_lintel`, `pilgrim_monument_body`, `pilgrim_rest_awning` | Checkpoint toll gate, caravan tarp shelter, pilgrim pillar & rest awning |
| `chapel/ChapelBuildings.ts` | — *(reuses Gothic stone, slate, reliefs, stained glass)* | `chapel_pointed_porch`, `chapel_roof_crest`, `chapel_broken_tower_crown`, `chapel_shrine_canopy` | Pointed entrance porch, nave ridge crest, broken belfry crown & shrine canopy |
| `crypt/CryptBuildings.ts` | — *(reuses `ancient_rune_stone`, `rune_door`, `mossy_roof_slate`)* | `crypt_pediment_gable`, `crypt_rune_pillar`, `crypt_hall_frame` | Pediment gable, etched rune ward pillars & burial hall portal frame |
| `mine/MineBuildings.ts` | `corrugated_iron_roof` | `mine_hoist_frame`, `mine_hoist_wheel`, `mine_shed_roof`, `mine_warehouse_roof`, `mine_ore_chute`, `mine_ore_bucket` | Ore hoist gallows, corrugated shed roof, warehouse gable & ore chute |

---

## 2. Placed World Buildings by Region (`BuildingAssetRegistry.getFootprints()`)

### 2.1 Soul Forge Hearth (Central Hub)
- **`soul_forge_workshop`** (`0, 0.42, -2.5`, `4.8 × 3.2 × 5.5u`): Main Blacksmith Workshop & Soul Furnace with stepped stone apron, iron bands, tapered chimney, open-sided mossy slate workshop canopy, blacksmith sign emblem, and bellows (`forge_crafting_station`).
- **`forge_wood_shed`** (`4.2, 0.42, -3.6`, `2.7 × 1.85 × 2.1u`): Timber fuelwood shed housing seasoned firewood logs (`wood_shingle_roof`).
- **`forge_repair_station`** (`4.35, 0.42, 3.0`, `2.2 × 1.2 × 1.25u`): Equipment Repair Station with vise, spare spoked wheel, and iron plate (`repair_station`).
- **`forge_watch_post_0` / `forge_watch_post_1`** (`-10.2, 0, -10.2` / `10.2, 0, -10.2`, `2.35 × 2.35 × 4.2u`): Northern stone-and-timber corner watch posts integrated into the defensive wall ring.
- **`forge_gate_south_defensive_gate` / `west` / `east`** (`(0, 14.2)`, `(-14.2, 0)`, `(14.2, 0)`, `6.2 × 1.0 × 3.9u`): Iron-reinforced defensive archways spanning the three hub exits.

### 2.2 Old Cemetery
- **`cemetery_mausoleum_n` / `cemetery_mausoleum_ne`** (`(-46, -15)`, `(-31.5, -24)`): Family Mausoleums with columned porticos, wrought-iron spear gates, carved plaques, and mossy slate roofs (`read_mausoleum_plaque`).
- **`cemetery_mausoleum_w` / `cemetery_stone_crypt_sw`** (`(-55, 4)`, `(-56.5, 12.6)`): Barrel-vaulted sunken stone crypts with stone doorframes and collapsed masonry rubble (`examine_tomb_door`).
- **`cemetery_burial_chapel`** (`(-28.0, -19.5)`, `4.4 × 5.2 × 4.9u`): Old Burial Chapel with steep Gothic gable roof and bell gablet.
- **`cemetery_mortuary`** (`(-55.2, -20.5)`, `4.6 × 3.8 × 4.1u`): Abandoned half-timbered stone mortuary with boarded shutters.
- **`cemetery_guardian_monument`** (`(-34.2, 8.8)`, `2.6 × 2.6 × 4.0u`): Tiered ossuary obelisk with carved plaque (`read_inscription`).
- **`cemetery_memorial_shrine`** (`(-25.2, 3.9)`, `2.2 × 2.2 × 3.55u`): Domed roadside memorial pavilion.
- **`cemetery_watch_shelter`** (`(-20.8, 3.6)`, `2.9 × 2.5 × 2.65u`): Caretaker timber-and-stone watch post near the east cemetery entrance.

### 2.3 Mourning Grove
- **`grove_hollow_tree`** (`(40.5, -11.5)`, `3.2 × 3.2 × 5.2u`): Monumental split-trunk Ancient Hollow Tree with flared buttress roots and purple soul-wisp core.
- **`grove_corrupted_root_altar`** (`(45, 3)`, `4.2 × 4.2 × 3.3u`): Upgraded Whispering Rune Stone raised on a two-tier organic dais wrapped in gnarled roots (`touch_rune_stone`).
- **`grove_forest_shrine`** (`(47.5, 7.2)`, `3.6 × 3.6 × 2.9u`): Crescent woodland sanctuary under a mossy thatch canopy.
- **`grove_ruined_watchtower`** (`(24.8, -11.8)`, `3.2 × 3.2 × 4.3u`): Collapsed fieldstone and timber forest watchtower overlooking the north trail.
- **`grove_woodland_shelter`** (`(35.0, 10.2)`, `3.4 × 3.0 × 3.0u`): Abandoned bark-thatch woodland camp along the south trail.
- **`grove_sanctuary_arch`** (`(35, 18)`, `6.1 × 1.05 × 3.55u`): Overgrown stone gateway spanning the southern grove trail (`inspect_ruins`).

### 2.4 Broken Pilgrim Road
- **`pilgrim_toll_gate`** (`(0, 17.5)`, `7.4 × 2.1 × 3.6u`): Ruined overhead stone toll lintel with hanging iron spikes and attached west toll booth alcove.
- **`pilgrim_caravan_shelter`** (`(9.2, 22.5)`, `4.1 × 3.4 × 3.2u`): Tattered canvas tarp camp beside the eastern fences (`search_caravan_supplies`).
- **`pilgrim_roadside_shrine`** (`(-11.6, 25.0)`, `1.9 × 1.6 × 3.0u`): Gabled candlelit wayshrine at the western path end (`pray_at_shrine`).
- **`pilgrim_watch_post`** (`(-6.5, 35.8)`, `2.5 × 2.5 × 2.85u`): Half-collapsed sentry watch post beside the mine fork.
- **`pilgrim_old_monument`** (`(9.0, 35.4)`, `1.8 × 1.8 × 3.0u`): Stepped stone pillar monument with inscribed plaque.
- **`pilgrim_rest_shelter`** (`(-14.5, 37.2)`, `2.8 × 2.4 × 2.5u`): Lean-to timber shelter with stone rest bench.
- **`pilgrim_stone_bridge`** (`(0, 43.2)`, `6.1 × 4.9 × 1.0u`): Cracked stone culvert bridge parapets framing the southern cliff road.

### 2.5 Forgotten Chapel
- **`forgotten_chapel_main`** (`(4, -39)`, `12.2 × 8.6 × 7.5u`): Twin-towered Gothic chapel with pointed entrance porch, roof ridge crest, stained glass, gargoyles, and locked arcane barrier (`unlock_chapel_portal`).
- **`chapel_statue_gallery`** (`(4, -30.4)`, `10.5 × 2.0 × 2.9u`): Paired hooded saint statues and courtyard arcades.
- **`chapel_ancient_shrine`** (`(0.6, 0.9, -35.4)`, `1.75 × 1.45 × 2.65u`): Canopied terrace cross shrine.
- **`forgotten_chapel_ruined_wing`** (`(-11.8, -39.0)`, `5.2 × 4.2 × 3.1u`): Vaulted stone cloister ruin with broken timbers and shattered stained glass.
- **`forgotten_chapel_bell_tower`** (`(17.5, -38.8)`, `3.2 × 3.2 × 5.8u`): Standalone jagged ruined belfry on the eastern courtyard flank.

### 2.6 Sealed Crypt
- **`sealed_crypt_main`** (`(-40, -41)`, `12.6 × 7.5 × 5.75u`): Cliffside tomb facade topped with carved pediment gable, burial hall rune frame, rune doors, and arcane seal (`unlock_crypt_doors`).
- **`sealed_crypt_rune_pillars`** (`(-40, -34.2)`, `13.6 × 3.4 × 3.45u`): Four glowing runic ward pillars flanking the crypt forecourt.
- **`sealed_crypt_vault_west` / `east`** (`(-51.2, -39.5)`, `(-28.8, -39.5)`, `3.8 × 3.2 × 3.6u`): Flanking cliffside ancient mausoleums with pediment gables and iron gates.

### 2.7 Forgotten Mine
- **`forgotten_mine_entrance`** (`(-46, 38)`, `6.4 × 5.0 × 3.4u`): Timber-shored mine drift with diagonal braces and iron barricade (`unlock_mine_tunnel`).
- **`forgotten_mine_hoist`** (`(-53.4, 38.2)`, `2.8 × 2.2 × 4.5u`): Wooden A-frame ore hoist tower with spoked pulley wheel and suspended ore bucket.
- **`forgotten_mine_ore_shed`** (`(-46.8, 28.0)`, `4.2 × 3.4 × 3.2u`): Corrugated-iron ore processing shed with timber chute and mineral ore mounds (`refine_mineral_ore`).
- **`forgotten_mine_warehouse`** (`(-35.5, 27.5)`, `4.8 × 4.0 × 4.1u`): Half-timbered mining warehouse with shingle roof, double doors, and supply barrels.
- **`forgotten_mine_cart_station`** (`(-41.2, 28.0)`, `2.8 × 2.3 × 1.75u`): Timber loading platform and rail bumper beside the north spur.
- **`forgotten_mine_equipment_storage`** (`(-49.2, 31.8)`, `2.5 × 1.8 × 2.3u`): Covered timber tool bay housing pickaxe/shovel rack, chest, and crates.
