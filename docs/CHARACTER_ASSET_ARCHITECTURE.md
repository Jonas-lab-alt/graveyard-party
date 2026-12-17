# CHARACTER ASSET ARCHITECTURE — THE SHADOWBOUND

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.3 — Character Asset Production & Integration  
**Character Identity:** **THE SHADOWBOUND** (*The Cursed Oath-Bound Blacksmith*)

---

## 1. Module Layout (`src/assets/character/`)

Character assets are organized cleanly into a dedicated procedural subsystem integrated into the project's single existing `AssetManager` / `AssetRegistry` pipeline:

| File | Responsibility |
| --- | --- |
| `src/assets/character/characterPalette.ts` | Locked master palette hexes (`#242630`, `#454650`, `#594638`, `#85818A`, `#C1B8A6`, `#58416F`, `#9A79BA`, `#B76D42`) and `FORBIDDEN_HIGH_SAT_HEXES` guards. |
| `src/assets/character/characterConfig.ts` | Immutable asset keys (`CHARACTER_TEXTURE_KEYS`, `CHARACTER_MATERIAL_KEYS`, `CHARACTER_GEOMETRY_KEYS`), texture specs, and locked articulated proportions (`1.60u` height, `~1.05u` shoulder span, `+Z` front, `r = 0.52u` collider match). |
| `src/assets/character/CharacterTextureGenerator.ts` | Generates crisp `32×32` hero focal canvases + masked emissive maps and `16×16` gear/limb canvases via `makePixelCanvas` + `toCrispTexture` (`NearestFilter`, `generateMipmaps = false`, `SRGBColorSpace`). |
| `src/assets/character/CharacterMaterialFactory.ts` | Constructs character `MeshStandardMaterial`s using `applyGothicPixelShader` (exported from `MaterialLibrary.ts`), controlled masked emissives, and idempotent registration checks. |
| `src/assets/character/CharacterGeometryFactory.ts` | Registers centered modular `BufferGeometry` primitives for every articulated puppet segment + shared `shadowbound_contact_shadow`. |
| `src/assets/character/CharacterAssetRegistry.ts` | Unified facade called by `PixelArtGenerator`, `GeometryLibrary`, `MaterialLibrary`, and `AssetRegistry` catalog metadata. |
| `src/assets/character/characterAssets.test.ts` | Automated `node:test` verification for palette rules, height/ground invariants, key uniqueness, and idempotent geometry registration. |

---

## 2. Pipeline Integration Flow

No duplicate asset managers or side-channel loaders were created:

1. **`WorldScene` Constructor Startup Order (Unchanged):**
   - `PixelArtGenerator.generateAll(assets)` → calls `EnvironmentAssetRegistry.registerTextures(assets)` and `CharacterAssetRegistry.registerTextures(assets)` (12 procedural character textures).
   - `GeometryLibrary.buildAll(assets)` → calls `EnvironmentAssetRegistry.registerGeometries(assets)` and `CharacterAssetRegistry.registerGeometries(assets)` (29 character geometries).
   - `MaterialLibrary.buildAll(assets)` → builds world materials, reuses `contact_shadow` and `ink_outline_backside`, and invokes `CharacterAssetRegistry.registerMaterials(assets)` (11 character materials).
2. **`AssetRegistry` Auditing & Catalog:**
   - Replaced obsolete `player_face`, `player_apron`, `player_tunic`, `player_helmet`, and `player_boot` assets in `EnvironmentAssetRegistry.ts` / `MaterialLibrary.ts` / `AssetRegistry.ts`.
   - `AssetRegistry.buildCatalog(assets)` and `AssetRegistry.audit(assets, scene)` report `0` unused textures/materials/geometries and `100%` `NearestFilter` + `SRGBColorSpace` compliance.
3. **Disposal Lifecycle:**
   - All shared character textures, materials, and geometries live in `AssetManager` and are disposed cleanly once by `AssetManager.disposeAll()` during `Engine.dispose()`. `PlayerEntity.dispose()` avoids double-disposing shared `AssetManager` geometries.
