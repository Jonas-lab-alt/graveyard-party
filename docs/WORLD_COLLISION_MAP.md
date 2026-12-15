# World Collision Map (Phase 1.4.2)

## Regional Static Collider Distribution (`328` Total)

| Category / Tag | Count | Collision Layer | Typical Shapes |
| :--- | :--- | :--- | :--- |
| `building` | `48` | `BUILDING` | AABB & OBB (workshops, mausoleums, shrines, mine sheds, stalls) |
| `fence` | `51` | `FENCE` | OBB perimeter rails/fences, Circle gate pillars, AABB parapets |
| `ruin` | `10` | `BUILDING` | OBB watchtowers & arches, Circle ruin pillars |
| `gravestone` | `59` | `ENVIRONMENT` | AABB grave slabs, tombstones, obelisks |
| `tree` | `46` | `ENVIRONMENT` | Circle trunk footprints (`0.55–1.60u` radius) |
| `rock` | `62` | `ENVIRONMENT` | Circle boulder/cliff rock footprints (`0.52–1.25u` radius) |
| `prop` | `34` | `ENVIRONMENT` | OBB fallen logs & ore carts, Circle iron lanterns & bone piles |
| `locked_gate` | `3` | `LOCKED_GATE` | AABB sealed region barriers |
| `boundary` | `15` | `BOUNDARY` | Segment outer plateau cliff rim (`OUTER_WORLD_POLYGON`) |

## Region-by-Region Coverage

### 1. Soul Forge Hearth (Central Safe Hub)
- **Solid Obstacles**: Main Workshop & Soul Furnace (`aabb`), Blacksmith Anvil (`obb`), Wood Storage Shed (`obb`), West & East Weapon/Tool Racks (`obb`), Workbench (`obb`), Repair Station (`obb`), Ore Storage Bin (`aabb`), Quench Trough (`aabb`), West Supplies (`aabb`), NW/NE Watch Posts (`obb`), South Braziers (`circle`), `21` Perimeter Ring Fence segments (`obb` aligned to ring tangent), and `8` Gate Pillars (`circle`).
- **Traversable Paths**: Elevated octagonal courtyard lanes, South Gate `(0, 14.2)`, West Gate `(-14.2, 0)`, and East Gate `(14.2, 0)`.

### 2. Old Cemetery (West)
- **Solid Obstacles**: `59` gravestones (`aabb`), Western Mausoleum, Northern Mausoleum, Southern Crypt, Tomb Chapel, Bone Mortuary (`obb`), Cemetery Shrine & Watch Shelter (`obb`), `4` Ossuary Pillars (`circle`), plus twisted/dead trees, fallen logs, rocks, and cemetery lanterns.
- **Traversable Paths**: Main cobblestone road to Cemetery Cross `(-30, -0.3)`, secondary trails to tombs/ossuary, and grass lanes between grave rows.

### 3. Mourning Grove (East)
- **Solid Obstacles**: Ancient Hollow Tree (`circle`, `r=1.6`), Corrupted Root Altar (`circle`, `r=1.7`), Forgotten Forest Shrine (`circle`, `r=1.75`), Ruined Watchtower (`obb`, `1.32×1.32` masonry core), Abandoned Woodland Shelter (`obb`), Overgrown Sanctuary Arch left/right pillars (`obb`, `5.0u` clear opening), ruined pillars (`circle`), grove trees, fallen logs, and rocks.
- **Traversable Paths**: Dirt/stone trails from East Gate through trailhead `(27, 2.0)`, sanctuary arch `(35, 18)`, and northern trail toward Forgotten Chapel.

### 4. Broken Pilgrim Road (South)
- **Solid Obstacles**: Toll Booth (`aabb`), Bridge East/West Parapets (`aabb`, `3.2u` bridge roadway clear), East & West Toll Pillars (`circle`), Caravan Shelter, Wayside Shrine, Watch Post, Broken Monument, Rest Shelter, Broken Carts (`obb`), Ruin Walls (`obb`), Signpost (`circle`), and roadside lanterns/rocks/trees.
- **Traversable Paths**: Central cobble pilgrim highway (`Z = 14.2..47`), toll gateway, bridge crossing, and western spur toward Forgotten Mine.

### 5. Locked Frontier Gates (`CollisionLayer.LOCKED_GATE`)
- **Forgotten Chapel (`forgotten_chapel_block`)**: `x ∈ [-2, 10], z ∈ [-48, -34.4]` — seals the glowing rune portal behind the open courtyard approach (`z >= -33.88`). Courtyard walls, pillars, benches, statues, and side wings have independent colliders.
- **Sealed Crypt (`sealed_crypt_block`)**: `x ∈ [-46, -34], z ∈ [-48, -37.2]` — seals the northern crypt rune doors behind `z = -36.68`. Front rune pillars, braziers, courtyard walls, and guardian statues are individually collared.
- **Forgotten Mine (`forgotten_mine_block`)**: `x ∈ [-54, -40], z ∈ [36.2, 46]` — seals the chained mine tunnel drift behind `z = 35.68`, alongside Hoist Tower, Ore Shed, Warehouse, Cart Station, Equipment Storage (`obb`), and Ore Cart (`obb`).
