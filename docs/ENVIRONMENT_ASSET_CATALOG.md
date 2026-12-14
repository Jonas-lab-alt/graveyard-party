# Environment Asset Catalog (Phase 1.3)

All environment assets are organized under `src/assets/environment/` and registered centrally via `EnvironmentAssetRegistry` into `AssetManager`.

| Category | Module | Key Assets & Atlases |
| :--- | :--- | :--- |
| **Shared Utilities** | `pixelCanvas.ts` | `seededRand`, `makePixelCanvas`, `toCrispTexture`, `drawBeveledFlagstone`, `createCrossedCardGeometry`, `createAtlasBoxGeometry`, `mergeBufferGeometries` |
| **Terrain & Decals** | `terrain/TerrainAssets.ts` | `ground_dirt`, `ground_hearth`, `ground_cemetery`, `ground_grove`, `ground_pilgrim`, `ground_crypt`, `ground_chapel`, `ground_mine`, `ground_decals_atlas` (`decal_moss`, `decal_cracks`, `decal_leaves`, `decal_rune`, `decal_gravel`, `decal_glass`, `decal_cinder`, `decal_puddle`), 5 procedural bump maps |
| **Roads** | `roads/RoadAssets.ts` | `cobble_road`, `cobble_forge`, `stone_trail`, `dirt_path`, `junction_cobble`, `junction_dirt` |
| **Vegetation** | `vegetation/VegetationAssets.ts` | `vegetation_atlas` (`grass_tuft`, `bush_clump`, `flower_cluster`, `mushroom_cluster_card`, `corrupted_moss_card`, `fern_card`, `briar_card`) |
| **Trees** | `trees/TreeAssets.ts` | `dead_bark`, `mossy_bark`, `tree_twigs_alpha` (`tree_twigs_card`), `tree_trunk`, `tree_trunk_short`, `tree_trunk_tall`, `tree_branch`, `tree_root`, `fallen_log`, `root_tendril` |
| **Gravestones** | `gravestones/GravestoneAssets.ts` | `gravestones_atlas` (`gravestone_slab`, `gravestone_tall`, `gravestone_cap`, `gravestone_broken`, `cross_upright`, `cross_bar`), `grave_mound`, `grave_border` |
| **Cemetery** | `cemetery/CemeteryAssets.ts` | `mausoleum_gate_alpha` (`mausoleum_gate_plane`), `statue_hooded_body`, `statue_hooded_head` |
| **Buildings** | `buildings/BuildingAssets.ts` | `stone_brick`, `gothic_arch_relief`, `cliff_rock`, `roof_slate`, `rune_door`, `chapel_window`, `chapel_rose_window`, `forge_fire`, `quench_water`, `gothic_buttress`, `gargoyle_sculpted`, `arch_panel` |
| **Ruins** | `ruins/RuinAssets.ts` | `pillar_ruined`, `milestone_carved`, `bench_stone`, `rubble_brick` |
| **Mining** | `mining/MiningAssets.ts` | `crystal_blue`, `crystal_purple`, `mineral_ore_rock`, `crystal_cluster`, `minecart_wheel`, `pickaxe_head`, `shovel_blade` |
| **Props** | `props/PropAssets.ts` | `props_atlas` (`weapon_rack_card`, `tool_rack_card`, `cart_wheel_spoked`, `sign_arrow_card`), `barrel_wood`, `crate_wood`, `chest_wood`, `iron_forged`, `urn_clay`, `skull_bone`, `cobweb_alpha`, `forge_bellows` |
