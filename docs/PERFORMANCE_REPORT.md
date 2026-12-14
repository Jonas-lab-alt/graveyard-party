# Performance Report — Graveyard Blacksmith: Soul-Forger

**Phase:** 1.3.5 — Asset Integration & Visual Consistency  
**Measurement Environment:** Headless Chromium (`swiftshader` WebGL2 ANGLE backend), `640x360` internal render target, `1280x720` viewport, live `Engine.getRenderDiagnostics()` (`renderer.info`).

---

## 1. Optimizations Implemented

1. **Per-Region Static Geometry Batching (`src/world/StaticBatcher.ts`):**
   - Merged static single-material sub-meshes within `SoulForgeBuilder` (excluding animated `fireMesh`) and per region within `LandmarksBuilder` (`Landmarks_ForgottenChapel`, `Landmarks_SealedCrypt`, `Landmarks_ForgottenMine`, `Landmarks_OldCemetery`, `Landmarks_BrokenPilgrimRoad`, `Landmarks_MourningGrove`, excluding pulsing `lockedBarriers`).
   - Preserves `PointLight` nodes, `castShadow`, `receiveShadow`, `renderOrder`, and bounding-sphere frustum culling per region.
   - Clones & bakes geometries safely without mutating or disposing shared `AssetManager` geometries.
2. **Instanced Floating Abyss Islets (`src/world/TerrainBuilder.ts`):**
   - Converted individual cliff islet meshes and per-islet `capGeo` allocations into 2 `THREE.InstancedMesh` batches (`isletBases` + `isletCaps`), cutting draw calls and duplicate geometry uploads.
3. **Shared Geometry & Material Consolidation (`RoadNetworkBuilder.ts`, `buildings/*`, `PlayerEntity.ts`, `AtmosphereEffects.ts`, `MaterialLibrary.ts`):**
   - Replaced duplicate inline geometries with `stone_curb`, `bldg_hip_roof_unit`, `bldg_stepped_plinth_unit`, and `unit_box_center`.
   - Eliminated inline runtime materials (`player_boot`, `ink_outline_backside`, `tunnel_void_dark`, `moon_disc`) and pruned 6 unused legacy materials + 4 unused legacy geometries.

---

## 2. Measured Global Scene & Memory Comparison (BEFORE vs AFTER)

| Global Scene Metric | BEFORE (Phase 1.3.4) | AFTER (Phase 1.3.5) | Delta |
| --- | --- | --- | --- |
| Individual `THREE.Mesh` Count | `812` | `237` | **-575 (-70.8%)** |
| `THREE.InstancedMesh` Batches | `40` | `42` | **+2 (+5.0%)** |
| Total Instanced Objects | `1,217` | `1,231` | **+14** |
| Unique Scene `BufferGeometry` Objects | `322` | `262` | **-60 (-18.6%)** |
| Unique Scene `Material` Objects | `80` | `80` | `0 (0 inline)` |
| Peak Uploaded Geometries (`renderer.info.memory.geometries`) | `294` | `260` | **-34 (-11.6%)** |
| Console / Page Errors | `0` | `0` | `0` |

---

## 3. Measured Per-Region Render Call Comparison (BEFORE vs AFTER)

| Region View (Teleport Coordinates) | BEFORE Render Calls | AFTER Render Calls | Draw Call Change | AFTER Triangles |
| --- | --- | --- | --- | --- |
| Soul Forge Hearth `(0, 4.6)` | `261` | `162` | **-37.9%** | `23,523` |
| Old Cemetery `(-38, -2)` | *N/A* (see note) | `115` | *Isolated* | `18,411` |
| Mourning Grove `(41, 4)` | `121` | `102` | **-15.7%** | `17,900` |
| Broken Pilgrim Road `(0, 32)` | `174` | `131` | **-24.7%** | `21,279` |
| Forgotten Chapel `(4, -27)` | `226` | `133` | **-41.2%** | `21,813` |
| Sealed Crypt `(-40, -32)` | `211` | `132` | **-37.4%** | `19,413` |
| Forgotten Mine `(-43, 33)` | `178` | `112` | **-37.1%** | `20,059` |

*Note on `Old Cemetery` BEFORE sample: during initial baseline capture, the post-teleport render frame had not yet completed before reading `renderer.info`, so `Old Cemetery` was only accurately isolated in the AFTER pass (`3500ms` settle window -> `115` calls).*

---

## 4. Key Engineering Lesson Observed During Optimization
- An intermediate pass batched all 6 outer landmark regions into a single world-wide `WorldLandmarks` group. While that pushed total `meshCount` down to `154`, the resulting world-spanning bounding spheres prevented Three.js frustum culling—keeping every region pinned at `173` draw calls and raising visible triangles to `29,789`.
- Switching `LandmarksBuilder` to **per-region static batching** preserved tight regional bounding spheres for frustum culling, lowering visible draw calls across all outer regions to **`102–133`** (`-15.7%` to `-41.2%`) while maintaining balanced per-frame triangle counts (`17.9k–23.5k`).
