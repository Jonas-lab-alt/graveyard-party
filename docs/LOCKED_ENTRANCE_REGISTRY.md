# Locked Entrance Registry

Centralized in `LOCKED_ENTRANCES` (`/src/data/worldBoundaries.ts`) and synchronized with `WORLD_REGIONS` (`/src/data/regions.ts`) and `LandmarksBuilder.ts`.

## Registered Locked Entrances

| ID | Region ID | Position `(x, z)` | Width × Depth | Barrier Type | Collider ID | Collider Bounds (`minX..maxX`, `minZ..maxZ`) | Proximity Radius | Access State |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `chapel_portal_entrance` | `forgotten_chapel` | `(4, -33.8)` | `21.0 × 9.4` | `gothic_ward_gate` | `chapel_main_block` | `[-6.5..14.5] × [-43.8..-34.4]` | `3.8` | `locked` |
| `crypt_doors_entrance` | `sealed_crypt` | `(-40, -36.8)` | `13.0 × 7.8` | `ancient_rune_door` | `sealed_crypt_block` | `[-46.5..-33.5] × [-45..-37.2]` | `3.8` | `locked` |
| `mine_tunnel_entrance` | `forgotten_mine` | `(-46, 36.2)` | `14.0 × 9.8` | `collapsed_mine_barricade` | `forgotten_mine_block` | `[-54..-40] × [36.2..46]` | `3.8` | `locked` |

## Adjacent Supporting Structure Colliders

- **Forgotten Chapel**: `chapel_ruined_wing` (`[-16..-6.5] × [-44.5..-36.5]`), `chapel_broken_bell_tower` (`[14.5..21.5] × [-45..-38.5]`).
- **Sealed Crypt**: `sealed_crypt_vault_west` (`[-50.5..-46.5] × [-44.5..-39]`), `sealed_crypt_vault_east` (`[-33.5..-29.5] × [-44.5..-39]`).
- **Forgotten Mine**: `mine_wooden_hoist` (`[-39.2..-35.6] × [38.2..41.8]`), `mine_equipment_storage` (`[-59..-54.5] × [35..41]`).

## Live Stop Positions (`playerCollider.radius = 0.52`)

- **Forgotten Chapel**: Stops at `(4, -33.88)` contacting `chapel_main_block` (`-34.4 + 0.52 = -33.88`).
- **Sealed Crypt**: Stops at `(-40, -36.68)` contacting `sealed_crypt_block` (`-37.2 + 0.52 = -36.68`).
- **Forgotten Mine**: Stops at `(-46, 35.68)` contacting `forgotten_mine_block` (`36.2 - 0.52 = 35.68`).
