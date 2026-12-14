# Material and Texture Guide — Graveyard Blacksmith: Soul-Forger

**Phase:** 1.3.5 — Asset Integration & Visual Consistency  
**Primary Modules:** `src/assets/MaterialLibrary.ts`, `src/assets/environment/pixelCanvas.ts`, `src/assets/AssetRegistry.ts`

---

## 1. Texture Creation Standards

All procedural pixel-art textures MUST be constructed via `makePixelCanvas()` and finalized with `toCrispTexture()`:

| Parameter | Color Textures (Diffuse / Emissive / Alpha) | Data Textures (Bump Maps) |
| --- | --- | --- |
| `colorSpace` | `THREE.SRGBColorSpace` | `THREE.NoColorSpace` |
| `minFilter` | `THREE.NearestFilter` | `THREE.NearestFilter` |
| `magFilter` | `THREE.NearestFilter` | `THREE.NearestFilter` |
| `generateMipmaps` | `false` | `false` |
| `imageSmoothingEnabled` | `false` | `false` |
| `wrapS / wrapT` | `RepeatWrapping` (tiles) or `ClampToEdgeWrapping` (atlases/doors/decals) | `RepeatWrapping` |

---

## 2. Material Registration & Reuse Rules

1. **Zero Inline Scene Materials:** All scene meshes MUST retrieve materials via `assets.getMaterial(key)`. Phase 1.3.5 eliminated all remaining inline material allocations (`PlayerEntity` boots/ink outline, `MineBuildingsBuilder` tunnel void, `AtmosphereEffects` moon disc) by registering `'player_boot'`, `'ink_outline_backside'`, `'tunnel_void_dark'`, and `'moon_disc'` in `MaterialLibrary.ts`.
2. **Tiled Clone Registration:** When `MaterialLibrary` clones a base texture to adjust UV repeat (`tex(key, rx, ry)`), it registers the variant under `${key}_${rx}x${ry}` in `AssetManager` so `AssetManager.disposeAll()` and `AssetRegistry.audit()` track every GPU texture cleanly.
3. **Material Archetypes:**
   - **Dithered Region Ground (`createDitheredGroundMaterial`):** `MeshStandardMaterial` + Bayer 4x4 border discard + `polygonOffset: -1`, `enableInkRim: false`, `stepStrength: 0.35`.
   - **Roads & Junctions (`cobble_road`, `stone_trail`, `dirt_path`, `junction_*`):** `alphaTest: 0.25`, `polygonOffset: -2`, `enableInkRim: false`.
   - **Ground Decals (`ground_decals_atlas`):** `alphaTest: 0.35`, `polygonOffset: -3`, `enableInkRim: false`.
   - **Architecture, Props & Actor:** `applyGothicPixelShader(..., { enableInkRim: true, stepStrength: 0.40..0.50 })` with calibrated `roughness` (`0.24..0.95`) and `metalness` (`0.0..0.86`).
   - **Alpha-Cutout Foliage & Iron Gates:** `alphaTest: 0.35`, `side: THREE.DoubleSide`, opaque depth writes (`depthWrite: true`) so sorting stays deterministic without transparent halo artifacts.
   - **Translucent Effects (`lock_barrier`, `contact_shadow`, `moon_disc`):** `transparent: true`, `depthWrite: false`, ordered via `RENDER_ORDER`.

---

## 3. Lifecycle & Disposal
- Every registered texture and material is owned by `AssetManager` and released once via `assets.disposeAll()` on `Engine.dispose()`.
- Runtime-generated `BufferGeometry` instances (`TerrainBuilder`, `RoadNetworkBuilder`, `SoulForgeBuilder`, `LandmarksBuilder`, `StaticBatcher`, `AtmosphereEffects`, `PlayerEntity`) are pushed to `disposables` and disposed cleanly on teardown.
