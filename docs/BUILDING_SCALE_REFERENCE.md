# Building Scale Reference — Phase 1.3.4

## 1. Camera & World Baseline
- **Viewport Internal Resolution**: `640 × 360` nearest-neighbor pixel canvas (`40 × 22.5` world units visible vertically/horizontally under `CameraController`).
- **Player Avatar Height**: `1.60` world units (`PlayerEntity.ts`).
- **Standard Doorways & Gate Arches**: `2.45–2.95` world units clearance (`1.53×–1.84×` player height), ensuring arches feel substantial without obscuring foreground tiles.

## 2. Architectural Height & Footprint Envelope
| Building Tier | Typical Footprint (`W × D`) | Roof / Peak Height | Examples |
| :--- | :--- | :--- | :--- |
| **Monumental Landmarks** | `6.4–12.6 × 5.0–8.6u` | `5.5–7.5u` | Main Gothic Chapel (`7.5u`), Grand Sealed Crypt (`5.75u`), Main Blacksmith Workshop (`5.5u`) |
| **Multi-Story Ruins & Towers** | `2.4–3.6 × 2.4–3.6u` | `4.2–5.8u` | Broken Bell Tower (`5.8u`), Wooden Mine Hoist (`4.5u`), Ruined Forest Watchtower (`4.3u`), Forge Watch Posts (`4.2u`) |
| **Mausoleums & Warehouses** | `3.8–5.2 × 3.2–4.2u` | `3.1–4.9u` | Old Burial Chapel (`4.9u`), Family Mausoleums (`4.5u`), Abandoned Mortuary (`4.1u`), Mining Warehouse (`4.1u`) |
| **Sheds, Shelters & Crypt Vaults** | `2.5–4.3 × 1.8–3.8u` | `2.1–3.45u` | Sunken Barrel Crypts (`3.45u`), Ore Processing Shed (`3.2u`), Caravan Shelter (`3.2u`), Wood Shed (`2.1u`) |
| **Shrines, Monuments & Stations** | `1.75–2.8 × 1.2–2.8u` | `1.25–4.0u` | Guardian Monument (`4.0u`), Memorial Shrine (`3.55u`), Roadside Shrine (`3.0u`), Equipment Repair Station (`1.25u`) |

## 3. Visibility & Occlusion Rules
- **Open Front Bays**: Workshops (`Main Blacksmith Workshop`, `Wood Storage Shed`, `Caravan Shelter`, `Ore Processing Shed`) use post-and-canopy framing or shallow roof depths so key props (`Soul Furnace` fire, bellows, anvil, ore chutes, firewood) stay unobstructed from the top-down isometric angle.
- **No Camera Clipping**: Maximum building peak height (`7.5u` on `Forgotten Chapel`) stays comfortably below the camera frustum ceiling and clear of HUD badges.
