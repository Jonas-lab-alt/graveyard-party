# Region Configuration Guide

## Data-Driven Definition (`WORLD_REGIONS`)
All seven world regions are defined centrally in `src/data/regions.ts` as `RegionDefinition[]`. Region detection does not hardcode coordinate branches inside the game loop.

## Registered Regions
| ID | Name | Access State | Priority | Center `(X, Z)` | Initially Discovered |
| --- | --- | --- | --- | --- | --- |
| `soul_forge_hearth` | Soul Forge Hearth | `safe_hub` | `10` | `(0, 0)` | `true` |
| `old_cemetery` | Old Cemetery | `explorable` | `5` | `(-41, -6)` | `false` |
| `mourning_grove` | Mourning Grove | `explorable` | `5` | `(41, 4)` | `false` |
| `broken_pilgrim_road` | Broken Pilgrim Road | `explorable` | `5` | `(0, 32)` | `false` |
| `forgotten_chapel` | Forgotten Chapel | `locked` | `6` | `(4, -38)` | `false` |
| `sealed_crypt` | Sealed Crypt | `locked` | `7` | `(-40, -43)` | `false` |
| `forgotten_mine` | Forgotten Mine | `locked` | `6` | `(-43, 36)` | `false` |

## Required Fields Per Region
- `id` (`RegionId`): Unique region identifier.
- `name` & `subtitle`: Display title and concise regional descriptor.
- `description`: Short flavor line shown on first discovery banners.
- `bounds`: Axis-aligned XZ bounding box (`minX`, `maxX`, `minZ`, `maxZ`) enclosing the full `polygon` for fast prefiltering.
- `polygon`: Ordered XZ vertex list (`Vec2[]`) defining the true irregular region footprint.
- `entrances` & `exits`: Named gateway coordinates linking connected regions.
- `connectedRegionIds`: Adjacent navigable/linked region IDs.
- `accessState`: `'safe_hub' | 'explorable' | 'locked'`.
- `initiallyDiscovered`: Whether the region starts discovered at session start (`true` only for `soul_forge_hearth`).
- `priority`: Tie-breaker when region polygons overlap (e.g., `soul_forge_hearth` priority `10` overrides outer seams).
- `lockedEntrance` *(optional, present on the 3 locked regions)*:
  - `chapel_portal_entrance` at `(4, -33.8)`, `proximityRadius: 3.8` (`Forgotten Chapel`)
  - `crypt_doors_entrance` at `(-40, -36.8)`, `proximityRadius: 3.8` (`Sealed Crypt`)
  - `mine_tunnel_entrance` at `(-46, 36.2)`, `proximityRadius: 3.8` (`Forgotten Mine`)
- `environment`, `lighting`, `landmarks`, `futureHooks`: Visual palette hints and deferred Phase 2+ hooks.
