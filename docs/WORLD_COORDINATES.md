# World Coordinates & Proportional Scale Standards

## Coordinate System
- **Origin `(0, 0, 0)`**: Center of **Soul Forge Hearth** courtyard (`Y = 0` is base ground elevation; elevated octagonal forge floor is `Y = 0.42`).
- **Axes**:
  - `+X` = East (`Mourning Grove`)
  - `-X` = West (`Old Cemetery`, `Sealed Crypt`, `Forgotten Mine`)
  - `+Z` = South (`Broken Pilgrim Road`)
  - `-Z` = North (`Forgotten Chapel`, `Sealed Crypt`)
  - `+Y` = Upward vertical elevation

## Camera & Pixel Grid Metrics
- **Logical WebGL Resolution**: `640 × 360` (`16:9`)
- **Orthographic Frustum**: `40 × 22.5` world units (`16` logical pixels per world unit)
- **Camera Clamping Bounds (`src/rendering/CameraController.ts`)**: `X ∈ [-52, 52]`, `Z ∈ [-41, 41]`
  - Ensures corner landmarks (`Forgotten Chapel` at `Z = -41`, `Sealed Crypt` at `(-40, -43)`, `Forgotten Mine` at `(-46, 38)`) frame cleanly without clipping outside the viewport.
- **Pixel Grid Snapping**: `1 / 16 = 0.0625` world units

## Entity & Architecture Scale Ratios
All 3D structures and foliage are proportioned relative to the **Player Blacksmith (`1.60` world units tall)**:

| Asset / Landmark | World Dimensions `(W × H × D)` | Ratio vs Player (`1.60u`) |
| :--- | :--- | :--- |
| Player Blacksmith (`PlayerEntity`) | `0.62 × 1.60 × 0.50` | `1.00×` (Reference) |
| Soul Furnace (`SoulForgeBuilder`) | `3.60 × 5.45 × 2.40` (incl. chimney) | `3.40×` height |
| Blacksmith Anvil | `1.12 × 1.19 × 0.52` | `0.74×` height |
| Chapel / Crypt Portal Doors | `2.20 × 2.55 × 0.32` | `1.59×` height |
| Mausoleum Structures | `4.60 × 4.45 × 3.90` | `2.78×` height |
| Forgotten Chapel Twin Towers | `8.80 nave / 9.30 spires` | `5.81×` height |
| Sealed Crypt Facade + Crag | `12.6 × 5.9 × 7.5` | `3.69×` height |
| Forgotten Mine Timber Portal | `4.40 × 3.10 × 2.20` | `1.94×` height |
| Twisted Trees (`PropsInstancer`) | `~2.4 × 3.8–4.8 × 2.4` | `2.38–3.00×` height |
| Upright / Broken Gravestones | `0.72 × 0.85–1.35 × 0.32` | `0.53–0.84×` height |
| Glowing Mushrooms | `0.34 × 0.42 × 0.34` | `0.26×` height |

## Player Spawn & Gateway Coordinates
- **Default Spawn**: `(0, 0.42, 4.6)` inside Soul Forge Hearth courtyard
- **Hearth Gateways**:
  - West Gate (`→ Old Cemetery`): `(-14.5, 0)`
  - East Gate (`→ Mourning Grove`): `(14.5, 0)`
  - South Gate (`→ Broken Pilgrim Road`): `(0, 14.5)`
- **Landmark Inspection Points**:
  - `Soul Furnace`: `(0, -2.5)`
  - `Blacksmith Anvil`: `(2.0, 0.9)`
  - `Whispering Rune Stone`: `(45, 3)`
  - `Pilgrim Crossroads Signpost`: `(4.5, 26)`
  - `Forgotten Chapel Portal`: `(4, -33.5)`
  - `Sealed Crypt Doors`: `(-40, -36.8)`
  - `Forgotten Mine Entrance`: `(-46, 36.5)`
