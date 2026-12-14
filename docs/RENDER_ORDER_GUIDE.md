# Render Order & Depth Sorting Guide — Graveyard Blacksmith: Soul-Forger

**Phase:** 1.3.5 — Asset Integration & Visual Consistency  
**Definition Module:** `src/rendering/RenderOrder.ts`

---

## 1. Centralized Layer Hierarchy (`RENDER_ORDER`)

To eliminate depth-fighting, flickering ground overlays, and sorting anomalies across orthographic views, all scene objects follow the deterministic `RENDER_ORDER` table defined in `src/rendering/RenderOrder.ts`:

| Constant | Value | Assigned Objects / Builders | Vertical / Depth Strategy |
| --- | --- | --- | --- |
| `SKY_MOON` | `0` | `AtmosphereEffects` distant moon plane | `depthWrite: false`, `fog: false` |
| `GROUND_BASE` | `1` | `TerrainBuilder` plateau & instanced abyss islets | Top face at `y = 0.000` |
| `GROUND_REGION` | `2` | 7 Bayer-dithered region ground overlays | `y = 0.015..0.045`, `polygonOffsetFactor: -1` |
| `GROUND_DECALS` | `4` | Moss, cracks, leaf litter, puddles, runes, gravel, shattered glass, forge cinder grates | `y = 0.036..0.915`, `polygonOffsetFactor: -3`, `alphaTest: 0.35` |
| `ROAD_DIRT` | `5` | `RoadNetworkBuilder` dirt trails | `y = 0.054`, `polygonOffsetFactor: -2` |
| `ROAD_TRAIL` | `6` | `RoadNetworkBuilder` stepping stone trails | `y = 0.062`, `polygonOffsetFactor: -2` |
| `ROAD_COBBLE` | `7` | `RoadNetworkBuilder` primary cobblestone avenues | `y = 0.072`, `polygonOffsetFactor: -2` |
| `JUNCTION` | `8` | `RoadNetworkBuilder` circular plaza intersections | `y = 0.064..0.075`, `polygonOffsetFactor: -2` |
| `ROAD_CURBS` | `9` | `RoadNetworkBuilder` instanced edge curb stones | `y = 0.050`, `stone_curb` |
| `CONTACT_SHADOW` | `10` | `PlayerEntity.shadowMesh` | `y = groundY + 0.032` (`0.452` hub / `0.082` world), `depthWrite: false` |
| `STATIC_PROPS` | `12` | `PropsInstancer` graves, trees, branches, twigs, roots, mushrooms, crystals, lanterns, fences, rocks, bushes, grass | Grounded `y = 0.000` (embedded boulders `y = -0.15`) |
| `BUILDINGS` | `14` | `SoulForgeBuilder` & `LandmarksBuilder` batched structures & `fireMesh` | Grounded on `y = 0` or courtyard `y = 0.42` |
| `ACTOR` | `16` | `PlayerEntity.bodyPivot` (legs, torso, apron, pauldrons, helmet, arms, hammer, ink shells) | `y = groundY + walk/idle bob` |
| `OVERHEAD_ROOF` | `18` | Reserved for future translucent / cut-away overhead roof layers | Above `ACTOR` |
| `LOCKED_BARRIERS` | `22` | `ChapelBuildingsBuilder` & `CryptBuildingsBuilder` violet arcane seal barriers | `transparent: true`, `depthWrite: false`, animated opacity |
| `PARTICLES` | `25` | `AtmosphereEffects` 6 particle pools (embers, smoke, wisps, motes, crystals, dust) | `PointsMaterial`, `depthWrite: false` |

---

## 2. Helper Usage

Use `applyRenderOrder(object, layer)` from `src/rendering/RenderOrder.ts` when assigning a uniform layer across a multi-mesh hierarchy (e.g., `PlayerEntity.bodyPivot` and `PropsInstancer` root group before spawning decal batches). Individual decals or translucent barriers override `mesh.renderOrder` prior to static batching so `StaticBatcher` preserves separate `(material, shadow, renderOrder)` buckets cleanly.
