# Region Connections & Road Network

Every region relationship specified for Phase 1.2 is encoded in `src/data/regions.ts` (`connectedRegionIds`, `entrances`, `exits`) and physically rendered as walkable continuous roadways in `src/data/worldLayout.ts` (`WORLD_ROADS`).

## Adjacency Matrix (Bidirectional)

| Region | Connected Regions | Road Style(s) |
| :--- | :--- | :--- |
| **Soul Forge Hearth** | Old Cemetery, Mourning Grove, Broken Pilgrim Road | `cobble` (West/South), `dirt` (East) |
| **Old Cemetery** | Soul Forge Hearth, Forgotten Chapel, Sealed Crypt | `cobble`, `stone_trail` |
| **Mourning Grove** | Soul Forge Hearth, Forgotten Chapel, Forgotten Mine | `dirt`, `stone_trail` |
| **Broken Pilgrim Road** | Soul Forge Hearth, Forgotten Mine | `cobble`, `dirt` |
| **Forgotten Chapel** | Old Cemetery, Mourning Grove | `cobble`, `stone_trail` |
| **Sealed Crypt** | Old Cemetery | `cobble`, `stone_trail` |
| **Forgotten Mine** | Mourning Grove, Broken Pilgrim Road | `cobble`, `dirt` |

## Continuous Road Segments (`WORLD_ROADS`)

1. **Soul Forge Hearth ↔ Old Cemetery**
   - `hearth_to_cem`: `(-9, 0) → (-45, 0)` (`cobble`, `w = 3.8`)
2. **Old Cemetery ↔ Sealed Crypt**
   - `cem_north_branch`: `(-28, 0) → (-40, -16)` (`stone_trail`, `w = 2.8`)
   - `cem_to_crypt_approach`: `(-40, -16) → (-40, -37)` (`cobble`, `w = 3.4`)
3. **Old Cemetery ↔ Forgotten Chapel**
   - `cem_to_chapel_1`: `(-28, -16) → (-16, -26)` (`cobble`, `w = 3.2`)
   - `cem_to_chapel_2`: `(-16, -26) → (4, -28)` (`cobble`, `w = 3.6`)
4. **Soul Forge Hearth ↔ Mourning Grove**
   - `hearth_to_grove`: `(9, 0) → (44, 3)` (`dirt`, `w = 3.6`)
5. **Mourning Grove ↔ Forgotten Chapel**
   - `grove_north_trail`: `(28, 1.5) → (26, -18)` (`dirt`, `w = 2.8`)
   - `grove_to_chapel`: `(26, -18) → (4, -28)` (`stone_trail`, `w = 3.2`)
   - `chapel_courtyard_ave`: `(4, -28) → (4, -36)` (`cobble`, `w = 4.8`)
6. **Soul Forge Hearth ↔ Broken Pilgrim Road**
   - `hearth_to_pilgrim`: `(0, 9) → (0, 47)` (`cobble`, `w = 4.6`)
7. **Broken Pilgrim Road ↔ Forgotten Mine**
   - `pilgrim_to_mine_1`: `(0, 30) → (-22, 34)` (`cobble`, `w = 3.4`)
   - `pilgrim_to_mine_2`: `(-22, 34) → (-43, 37)` (`dirt`, `w = 3.4`)
8. **Mourning Grove ↔ Forgotten Mine**
   - `grove_south_loop`: `(30, 2) → (35, 18)` (`dirt`, `w = 2.8`)
   - `grove_to_south_cross_1`: `(35, 18) → (22, 34)` (`dirt`, `w = 2.8`)
   - `grove_to_south_cross_2`: `(22, 34) → (0, 40)` (`dirt`, `w = 3.0`)
   - `south_cross_to_mine`: `(0, 40) → (-24, 41)` (`dirt`, `w = 3.0`)
   - `south_cross_to_mine_2`: `(-24, 41) → (-36, 38)` (`dirt`, `w = 3.0`)

## Secondary Interior Exploration Branches
- `cem_west_tomb`: `(-44, 0) → (-52, 4)` (`stone_trail`, `w = 2.8`)
- `cem_south_ossuary`: `(-28, 0) → (-33, 10)` (`stone_trail`, `w = 2.8`)
