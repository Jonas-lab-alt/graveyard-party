# Collision Registry & Spatial Index (Phase 1.4.2)

## Overview
`CollisionRegistry` (`src/systems/CollisionRegistry.ts`) is the centralized repository of all static environment colliders in the world. It is populated once during `WorldManager` initialization (`buildStaticCollisionRegistry()`), indexed into a fixed 2D **Spatial Hash Grid**, and queried with zero per-frame allocations during gameplay.

## Supported Collider Shapes (`src/systems/collision/CollisionTypes.ts`)
1. **`circle`**: `{ x, z, radius }` — Used for tree trunks, braziers, lanterns, pillars, rune monoliths, circular shrines, and boulders.
2. **`aabb`**: `{ minX, maxX, minZ, maxZ }` — Used for axis-aligned buildings, workshops, gravestones, parapet walls, and locked gate barriers.
3. **`obb`**: `{ x, z, halfWidth, halfDepth, rotationY, cosR, sinR }` — Used for rotated buildings, perimeter courtyard fences, fallen logs, wooden fence rails, benches, and carts.
4. **`segment`**: `{ ax, az, bx, bz, thickness }` — Used for the outer plateau cliff boundary segments (`OUTER_WORLD_POLYGON`).

Every `StaticCollider` entry stores:
- `id`: Unique collider identifier
- `objectId`: Logical world object/landmark ID
- `type`: `'circle' | 'aabb' | 'obb' | 'segment'`
- `bounds`: Precomputed world-space XZ bounding box (`minX, maxX, minZ, maxZ`) for O(1) cell insertion
- `layer` & `mask`: Bitmask filtering (`CollisionLayer`)
- `enabled`: Runtime toggle (`registry.setEnabled(id, boolean)`)
- `tag`: Semantic category (`building | ruin | fence | locked_gate | tree | gravestone | rock | prop | boundary | cliff`)
- `regionId`: Owning world region (`RegionId`)

## Collision Layers (`src/data/playerMovementConfig.ts`)
| Layer | Bit | Purpose |
| :--- | :--- | :--- |
| `PLAYER` | `1 << 0` | Player ground footprint |
| `ENVIRONMENT` | `1 << 1` | Trees, rocks, gravestones, logs, props |
| `BUILDING` | `1 << 2` | Workshops, mausoleums, shrines, ruins |
| `FENCE` | `1 << 3` | Perimeter walls, iron fences, gate pillars |
| `LOCKED_GATE` | `1 << 4` | Sealed entrances (Forgotten Chapel, Sealed Crypt, Forgotten Mine) |
| `BOUNDARY` | `1 << 5` | Outer plateau cliff boundary segments |

## Spatial Hash Grid Broadphase
- **Cell Size**: `4.0 × 4.0` world units (`CELL_SIZE = 4.0`).
- **Cell Key Encoding**: Signed 16-bit integer grid coordinates packed into a single 32-bit key `((cx & 0xffff) << 16) | (cz & 0xffff)` to avoid string allocation during lookups.
- **Zero-Allocation Deduplication**: `queryNearby(minX, maxX, minZ, maxZ, mask, outIndices)` uses a monotonically incrementing integer `queryStamp` and an `Int32Array` `visitedStamp` array matching the static collider array length. Multi-cell colliders are emitted at most once per query with zero `Set` or array allocations.

## Current World Registry Metrics
- **Total Static Colliders**: `328` (`152` circle, `78` AABB, `83` OBB, `15` segment)
- **Active Grid Cells**: `631` (`4.0u` cells)
