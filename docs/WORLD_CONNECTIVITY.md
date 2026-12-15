# Phase 1.4.4 — World Connectivity Graph

## 1. Required Region Connections
Validated programmatically by `PathNetworkValidator.validateTopology()` against both `WORLD_REGIONS` (`/src/data/regions.ts`) and `WORLD_PATHS` (`/src/data/pathNetwork.ts`):

| Connection | Bidirectional | Connecting Path(s) | Status |
| :--- | :---: | :--- | :--- |
| `Soul Forge Hearth <-> Old Cemetery` | Yes | `main_hearth_to_cemetery` (via West Stairs `(-8.6, 0)`) | Verified |
| `Soul Forge Hearth <-> Mourning Grove` | Yes | `main_hearth_to_grove` (via East Stairs `(8.6, 0)`) | Verified |
| `Soul Forge Hearth <-> Broken Pilgrim Road` | Yes | `main_hearth_to_pilgrim` (via South Gate `(0, 8.6)`) | Verified |
| `Old Cemetery <-> Forgotten Chapel` | Approach | `main_cemetery_to_chapel` -> `main_chapel_courtyard` | Verified (exterior) |
| `Old Cemetery <-> Sealed Crypt` | Approach | `main_cemetery_to_crypt` | Verified (exterior) |
| `Mourning Grove <-> Forgotten Chapel` | Approach | `main_grove_to_chapel` -> `main_chapel_courtyard` | Verified (exterior) |
| `Mourning Grove <-> Forgotten Mine` | Approach | `main_grove_to_mine` -> `j_mine_yard` -> `main_pilgrim_to_mine` | Verified (exterior) |
| `Broken Pilgrim Road <-> Forgotten Mine` | Approach | `main_pilgrim_to_mine` | Verified (exterior) |

## 2. Locked Barrier Integrity
While exterior approaches and forecourts are connected and traversable up to their locked threshold, Phase 1.4.2 static collision blocks (`locked_gate` tag) strictly prevent entry into sealed interiors:
- **Forgotten Chapel Portal** (`chapel_main_block`, `maxZ = -34.4`): Player halts cleanly at `z = -33.88`; triggers `forgotten_chapel` locked-entrance prompt.
- **Sealed Crypt Stone Door** (`sealed_crypt_block`, `maxZ = -37.2`): Player halts cleanly at `z = -36.68`; triggers `sealed_crypt` locked-entrance prompt.
- **Forgotten Mine Tunnel Barricade** (`forgotten_mine_block`, `minZ = 36.2`): Player halts cleanly at `z = 35.68`; triggers `forgotten_mine` locked-entrance prompt.

## 3. Topology Audit Output
- `connectedComponents`: `1`
- `disconnectedPathIds`: `[]`
- `brokenReferenceEdges`: `[]`
- `missingRegionEdges`: `[]`
- `isGraphValid`: `true`
