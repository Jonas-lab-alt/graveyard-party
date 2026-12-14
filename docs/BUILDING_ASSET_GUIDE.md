# Building & Landmark Asset Guide

## 1. Scale Standard
- **Player Reference Height**: `1.60` world units (`PlayerEntity.ts`).
- **Doorways & Gates**: `2.45–2.55` units tall so arches feel monumental without occluding gameplay readability under the `640×360` orthographic camera.

## 2. Soul Forge Hearth (`SoulForgeBuilder.ts`)
- **Central Soul Furnace**: Multi-tiered stone hearth with wrought-iron reinforcement bands, glowing cast-iron hearth grate fire (`forge_fire`), tall chimney stack, and **sculpted leather bellows** (`forge_bellows`) mounted on the west hearth flank.
- **Blacksmith Stations**: Steel-horned anvil on timber stump (`forge_anvil`), stacked iron ingots, **pixel-art Weapon & Tool Racks** (`weapon_rack_card`, `tool_rack_card` from `props_atlas`), water-filled **quench trough** (`quench_water`), banded supply barrels/crates (`barrel_wood`, `crate_wood`), workbench with candles, ore bin, firewood log pile, and ember floor grate decals (`decal_cinder`).

## 3. Regional Landmarks (`LandmarksBuilder.ts`)
- **Forgotten Chapel**: Pitched slate nave braced by **stepped Gothic stone buttresses** (`gothic_buttress`), twin bell towers topped with **horned winged gargoyles** (`gargoyle_sculpted`), **tracery rose window** (`chapel_rose_window`), lancet stained-glass windows, recessed Gothic arch reliefs, cloaked courtyard statues (`statue_hooded_body` + `statue_hooded_head`), priest tombs, candelabras, and shattered stained-glass decals (`decal_glass`).
- **Sealed Crypt**: Cliffside crags inlaid with **multi-shard purple crystal clusters** (`crystal_purple`), carved pediment facade, rune double doors, cloaked guardian statues, rune obelisks, purple braziers, skulls/urns, and floor rune slabs (`decal_rune`).
- **Forgotten Mine**: Timber-shored mine portal reinforced with **diagonal knee-braces**, diverging rail tracks, **wheeled iron minecart** (`minecart_wheel`) carrying blue crystal clusters, braced timber ore hopper, **mineral-veined ore mounds** (`mineral_ore_rock`), **pickaxe & shovel rack** (`pickaxe_head`, `shovel_blade`), and gravel decals (`decal_gravel`).
- **Old Cemetery Mausoleums**: Slate-roofed stone tombs fitted with **wrought-iron spear gates** (`mausoleum_gate_alpha`), Gothic side reliefs, corner cobwebs, and ossuary monument.
- **Broken Pilgrim Road**: Culvert bridge parapets, toll ruins, roadside pilgrim shrine, ruined wagons with **spoked pixel-art cart wheels** (`cart_wheel_spoked`), **carved milestones** (`milestone_carved`), and **directional arrow signpost** (`sign_arrow_card`).
