# Region Layout & Specifications (Phase 1.2)

Each region is defined in `src/data/regions.ts` with shared XZ world coordinates, dimensions, bounding boxes, polygonal footprint, explicit `connectedRegionIds`, typed `entrances`/`exits`, `groundMaterialKey`, `landmarks`, and `futureHooks`.

| Region ID | Name | Access State | Center `(X, Z)` | Dimensions `(W × D)` | Bounds `(minX..maxX, minZ..maxZ)` | Ground Material |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `soul_forge_hearth` | Soul Forge Hearth | `safe_hub` | `(0, 0)` | `30 × 30` | `X: [-15, 15], Z: [-15, 15]` | `ground_hearth` |
| `old_cemetery` | Old Cemetery | `explorable` | `(-41, -6)` | `51 × 52` | `X: [-67, -15], Z: [-32, 20]` | `ground_cemetery` |
| `mourning_grove` | Mourning Grove | `explorable` | `(41, 4)` | `51 × 56` | `X: [15, 66], Z: [-24, 32]` | `ground_grove` |
| `broken_pilgrim_road` | Broken Pilgrim Road | `explorable` | `(0, 32)` | `38 × 34` | `X: [-20, 20], Z: [15, 49]` | `ground_pilgrim` |
| `forgotten_chapel` | Forgotten Chapel | `locked` | `(4, -38)` | `42 × 30` | `X: [-17, 25], Z: [-53, -22]` | `ground_chapel` |
| `sealed_crypt` | Sealed Crypt | `locked` | `(-40, -43)` | `32 × 22` | `X: [-56, -24], Z: [-54, -32]` | `ground_crypt` |
| `forgotten_mine` | Forgotten Mine | `locked` | `(-43, 36)` | `44 × 30` | `X: [-65, -21], Z: [20, 50]` | `ground_mine` |

## Region Architectural Highlights

### 1. Soul Forge Hearth `(0, 0)`
- Elevated octagonal cobblestone forge terrace (`R = 8.6–9.1u`) with West, East, and South stone staircases and matching perimeter gatehouse lanterns.
- North perimeter stays sealed as a defensive parapet facing the ridge toward `Forgotten Chapel`.
- Houses the central **Soul Furnace** `(0, -2.5)`, **Blacksmith Anvil** `(2.0, 0.9)`, two **Weapon & Tool Racks**, supply barrels/crates, and quenching trough.

### 2. Old Cemetery `(-41, -6)`
- Clustered burial plots arranged along irregular stone trails, including broken/tilted gravestones and upright gothic crosses.
- Three distinct family mausoleums (`Warden Family Mausoleum`, `Sunken Ironwright Tomb`, northeast family vault) plus the `Monument of Pale Ash` ossuary obelisk.
- Direct paved routes East to the Hearth, North to the `Sealed Crypt`, and Northeast to the `Forgotten Chapel`.

### 3. Mourning Grove `(41, 4)`
- Dense woodland populated with twisted dead trees, wide exposed surface roots (`tree_root`), dead dry underbrush, and glowing purple soul mushrooms.
- Winding dirt trails connect West to the Hearth, North to `Forgotten Chapel`, and South/Southwest past `Overgrown Sanctuary Arch` `(35, 18)` toward `Forgotten Mine`.
- Centered around the `Whispering Rune Stone` `(45, 3)`.

### 4. Broken Pilgrim Road `(0, 32)`
- Wide cobblestone southern causeway linking the Hearth South Gate directly toward the southern ridge.
- Includes two overturned/abandoned merchant carts (`(-9.5, 29)` and `(8.5, 37)`), broken wooden fences, roadside stone ruins, and the `Pilgrim Crossroads Signpost` `(4.5, 26)`.
- Branches west toward `Forgotten Mine` and receives the southern winding trail from `Mourning Grove`.

### 5. Forgotten Chapel `(4, -38)` — Locked
- Complete Gothic silhouette positioned at `(4, -41)` to fit cleanly inside the orthographic camera frustum: twin bell towers with spires, central nave, pitched slate roof, purple stained-glass lancets + rose window, broken flanking wing walls, 4-step front staircase, ruined courtyard perimeter walls, and two ancient stone statues (`(-0.2, -32.4)` and `(8.2, -32.4)`).

### 6. Sealed Crypt `(-40, -43)` — Locked
- Compact cliffside mausoleum moved directly north of `Old Cemetery` (`(-40, -43)`) to eliminate oversized framing issues and prevent camera cropping (`CAM_BOUNDS.minZ = -41`).
- Features sculpted dark crag, stone cornice pediment, 4-step entry stair, two flanking mini-mausoleum alcoves with purple soul orbs, and carved rune double doors guarded by a violet ward barrier.

### 7. Forgotten Mine `(-43, 36)` — Locked
- Stratified rocky quarry yard centered around the timber-shored mine entrance at `(-46, 38)`.
- Includes timber framing + iron chain barricade, iron railway tracks with wooden ties extending out into the yard, an abandoned ore cart carrying glowing blue crystals, supply crates, and crystalline mineral outcrops.
