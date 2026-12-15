# Phase 1.4.4 — Exploration Point of Interest (POI) Map

All **26 POIs** across all 7 regions are registered in `/src/data/pathNetwork.ts` (`WORLD_POIS`) and validated via both static collider probing (`validateClearance`) and `0.5u`-grid BFS reachability from player spawn `(0, 4.6)`.

## 1. Reachability Summary
- **Total POIs Registered**: `26`
- **Reachable POIs**: `26 / 26` (`unreachablePois: []`)
- **Clear Approach Points**: `26 / 26` (`blockedPoiIds: []`)
- **Sealed Interiors**: `3 / 3` confirmed unreachable behind Phase 1.4.2 barriers (`chapel_interior`, `crypt_interior`, `mine_tunnel_interior`).

## 2. Complete POI Registry by Region

| Region | POI ID | Name | Approach `(x, z)` | Linked Path | Barrier State | Reachable |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| Soul Forge Hearth | `poi_hearth_workshop` | Main Blacksmith Workshop | `(0, -0.2)` | `main_hearth_to_pilgrim` | Accessible | Yes |
| Soul Forge Hearth | `poi_hearth_furnace` | Soul Furnace | `(0, -0.2)` | `main_hearth_to_pilgrim` | Accessible | Yes |
| Soul Forge Hearth | `poi_hearth_anvil` | Blacksmith Anvil | `(1.5, 2.0)` | `main_hearth_to_grove` | Accessible | Yes |
| Soul Forge Hearth | `poi_hearth_storage_wood` | Wood & Ore Storage | `(4.5, -5.0)` | `main_hearth_to_grove` | Accessible | Yes |
| Soul Forge Hearth | `poi_hearth_main_gate` | Main South Hearth Gate | `(0, 14.2)` | `main_hearth_to_pilgrim` | Accessible | Yes |
| Old Cemetery | `poi_cem_mausoleum` | Warden Family Mausoleum | `(-42.5, -14.5)` | `sec_cem_north_mausoleum` | Accessible | Yes |
| Old Cemetery | `poi_cem_monument` | Monument of Pale Ash | `(-31.2, 9.8)` | `sec_cem_ossuary` | Accessible | Yes |
| Old Cemetery | `poi_cem_burial_chapel` | Old Burial Chapel | `(-25.5, -21.0)` | `main_cemetery_to_chapel` | Accessible | Yes |
| Old Cemetery | `poi_cem_tomb_west` | Sunken Ironwright Tomb | `(-51.0, 3.6)` | `sec_cem_west_tomb` | Accessible | Yes |
| Mourning Grove | `poi_grove_hollow_tree` | Ancient Hollow Tree | `(39.0, -13.0)` | `main_grove_to_chapel` | Accessible | Yes |
| Mourning Grove | `poi_grove_shrine` | Forgotten Forest Shrine | `(47.5, 9.5)` | `trail_grove_east_loop` | Accessible | Yes |
| Mourning Grove | `poi_grove_ruins` | Overgrown Sanctuary Arch | `(35.0, 18.0)` | `main_grove_to_mine` | Accessible | Yes |
| Mourning Grove | `poi_grove_clearing` | Whispering Rune Clearing | `(42.5, 3.0)` | `main_hearth_to_grove` | Accessible | Yes |
| Broken Pilgrim Road | `poi_pilgrim_shrine` | Roadside Pilgrim Shrine | `(-9.8, 24.8)` | `sec_pilgrim_shrine` | Accessible | Yes |
| Broken Pilgrim Road | `poi_pilgrim_checkpoint` | Ancient Road Checkpoint | `(0, 17.5)` | `main_hearth_to_pilgrim` | Accessible | Yes |
| Broken Pilgrim Road | `poi_pilgrim_caravan` | Abandoned Caravan & Cart | `(10.0, 20.5)` | `main_hearth_to_pilgrim` | Accessible | Yes |
| Broken Pilgrim Road | `poi_pilgrim_junction` | Pilgrim Crossroads Junction | `(0.4, 30.2)` | `main_pilgrim_to_mine` | Accessible | Yes |
| Forgotten Chapel | `poi_chapel_entrance` | Main Chapel Entrance | `(4, -33.6)` | `main_chapel_courtyard` | Locked Entrance | Yes (exterior) |
| Forgotten Chapel | `poi_chapel_bell_tower` | Broken Bell Tower | `(17.5, -41.0)` | `main_grove_to_chapel` | Accessible exterior | Yes |
| Forgotten Chapel | `poi_chapel_courtyard` | Ruined Chapel Courtyard | `(4, -28.4)` | `main_chapel_courtyard` | Accessible exterior | Yes |
| Sealed Crypt | `poi_crypt_entrance` | Ancient Crypt Entrance | `(-40, -34.6)` | `main_cemetery_to_crypt` | Locked Entrance | Yes (exterior) |
| Sealed Crypt | `poi_crypt_door` | Main Stone Rune Door | `(-40, -36.5)` | `main_cemetery_to_crypt` | Locked Entrance | Yes (exterior) |
| Sealed Crypt | `poi_crypt_guardian_monument` | Guardian Statues & Rune Pillars | `(-40, -33.2)` | `main_cemetery_to_crypt` | Accessible exterior | Yes |
| Forgotten Mine | `poi_mine_entrance` | Barricaded Mine Entrance | `(-45.2, 34.0)` | `main_pilgrim_to_mine` | Locked Entrance | Yes (exterior) |
| Forgotten Mine | `poi_mine_ore_processing` | Ore Processing Shed | `(-46.8, 30.6)` | `main_pilgrim_to_mine` | Accessible exterior | Yes |
| Forgotten Mine | `poi_mine_hoist` | Wooden Ore Hoist Tower | `(-51.0, 35.2)` | `main_pilgrim_to_mine` | Accessible exterior | Yes |
