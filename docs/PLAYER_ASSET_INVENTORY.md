# PLAYER ASSET INVENTORY — Phase 2.1.1

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.1 — Existing Player System Audit  
**Approved Redesign Target:** **THE SHADOWBOUND** (*The Cursed Oath-Bound Blacksmith*)  
**Audit Rule:** No assets modified or deleted in Phase 2.1.1.

---

## 1. Existing Character Assets Inventory

Currently, **zero external image files or 3D model files** (`.png`, `.jpg`, `.webp`, `.gltf`, `.glb`) are loaded for the player. All character textures and geometries are generated procedurally in TypeScript at startup.

### 1.1 Procedural Textures Registered in `AssetManager`

| Asset Key | Generator / Source Path | Format | Resolution | ColorSpace & Filter | Wrap & Mipmaps |
| --- | --- | --- | --- | --- | --- |
| `player_face` | `EnvironmentAssetRegistry.createPlayerFace()` (`src/assets/environment/EnvironmentAssetRegistry.ts:49-72`) | `THREE.CanvasTexture` (HTML5 Canvas) | `16 × 16 px` | `SRGBColorSpace`, `NearestFilter` (min/mag) | `RepeatWrapping`, `generateMipmaps = false` |
| `player_apron` | `EnvironmentAssetRegistry.createPlayerApron()` (`src/assets/environment/EnvironmentAssetRegistry.ts:74-94`) | `THREE.CanvasTexture` (HTML5 Canvas) | `16 × 16 px` | `SRGBColorSpace`, `NearestFilter` (min/mag) | `RepeatWrapping`, `generateMipmaps = false` |
| `player_tunic` | `EnvironmentAssetRegistry.createPlayerTunic()` (`src/assets/environment/EnvironmentAssetRegistry.ts:96-108`) | `THREE.CanvasTexture` (HTML5 Canvas) | `16 × 16 px` | `SRGBColorSpace`, `NearestFilter` (min/mag) | `RepeatWrapping`, `generateMipmaps = false` |
| `player_helmet` | `EnvironmentAssetRegistry.createPlayerHelmet()` (`src/assets/environment/EnvironmentAssetRegistry.ts:110-122`) | `THREE.CanvasTexture` (HTML5 Canvas) | `16 × 16 px` | `SRGBColorSpace`, `NearestFilter` (min/mag) | `RepeatWrapping`, `generateMipmaps = false` |
| `contact_shadow` *(shared actor shadow)* | `PropAssets.createContactShadow()` (`src/assets/environment/props/PropAssets.ts:302-319`) | `THREE.CanvasTexture` (HTML5 Canvas, RGBA) | `32 × 32 px` | `SRGBColorSpace`, `NearestFilter` (min/mag) | `ClampToEdgeWrapping`, `generateMipmaps = false` |

### 1.2 Player Materials Registered in `MaterialLibrary` (`src/assets/MaterialLibrary.ts`)

| Material Key | Material Class | Shader Hook | Config | Mapped Texture | Used On (`PlayerEntity.ts`) |
| --- | --- | --- | --- | --- | --- |
| `player_face` | `MeshStandardMaterial` | `applyGothicPixelShader` (`enableInkRim: true`, `stepStrength: 0.48`) | `roughness: 0.52`, `metalness: 0.32` | `player_face` | Head front face (`+Z`, index 4) |
| `player_helmet` | `MeshStandardMaterial` | `applyGothicPixelShader` (`enableInkRim: true`, `stepStrength: 0.45`) | `roughness: 0.38`, `metalness: 0.72` | `player_helmet` | Head sides/top/back/bottom |
| `player_apron` | `MeshStandardMaterial` | `applyGothicPixelShader` (`enableInkRim: true`, `stepStrength: 0.48`) | `roughness: 0.78`, `metalness: 0.12` | `player_apron` | Torso front face (`+Z`, index 4) |
| `player_tunic` | `MeshStandardMaterial` | `applyGothicPixelShader` (`enableInkRim: true`, `stepStrength: 0.48`) | `roughness: 0.82`, `metalness: 0.10` | `player_tunic` | Torso (non-front), `leftArm`, `rightArm` |
| `player_boot` | `MeshStandardMaterial` | `applyGothicPixelShader` (`enableInkRim: true`, `stepStrength: 0.45`) | Solid `color: 0x161214`, `r=0.90`, `m=0.15` | *None* | `leftLeg`, `rightLeg` |
| `contact_shadow` | `MeshBasicMaterial` | None | `transparent: true`, `depthWrite: false`, `opacity: 0.78` | `contact_shadow` | Ground plane (`1.45 × 1.45u`) |
| `ink_outline_backside` *(shared)* | `MeshBasicMaterial` | None | `color: 0x070a0b`, `side: BackSide` | *None* | Scaled outline shells on legs, torso, pauldrons, head, arms, hammer head |
| `iron_forged` *(shared)* | `MeshStandardMaterial` | `applyGothicPixelShader` | `r=0.36`, `m=0.82` | `iron_forged` (`16×16`) | Symmetric shoulder pauldrons (`pL`, `pR`) |
| `wood_plank` *(shared)* | `MeshStandardMaterial` | `applyGothicPixelShader` | `r=0.88`, `m=0.04` (+ `bump_wood`) | `wood_plank` (`32×32`) | Blacksmith hammer handle |
| `steel_anvil` *(shared)* | `MeshStandardMaterial` | `applyGothicPixelShader` | Solid `PALETTE.steelLight`, `r=0.28`, `m=0.86` | *None* | Blacksmith hammer head |

### 1.3 Local Geometries Created Inline (`PlayerEntity.ts`)
`PlayerEntity` does **not** register geometries in `GeometryLibrary`; it creates 9 `BufferGeometry` instances inline in its constructor (`shadowGeo`, `legGeo`, `torsoGeo`, `torsoOutlineGeo`, `pauldronGeo`, `headGeo`, `headOutlineGeo`, `armGeo`, `handleGeo`, `hammerHeadGeo` — note `legGeo` is shared by both legs and `pauldronGeo` by both pauldrons, `armGeo` by both arms) and tracks them in `this.disposables`.

### 1.4 Non-Player Files in `public/`
- `public/assets/aistudio/Peta_Malam_Kota_Makam_Gotik_b5ece95a.png`
- `public/assets/aistudio/image_463a1fde.png`
- `public/assets/aistudio/image_bbc531ab.png`  
  These 3 files are world-map reference PNGs unreferenced by `src/` and contain no character assets.

---

## 2. Asset Pipeline & Conventions

1. **Texture Generation & Registration:**
   - `WorldScene` executes `PixelArtGenerator.generateAll(assets)` → `GeometryLibrary.buildAll(assets)` → `MaterialLibrary.buildAll(assets)` → `loading.markProceduralBatchComplete(assets.getAssetCount())`.
   - Pixel-art textures use `makePixelCanvas(w, h)` (`imageSmoothingEnabled = false`) and `toCrispTexture(...)` (`NearestFilter` min/mag, `generateMipmaps = false`, `SRGBColorSpace` for color textures, `NoColorSpace` for bump maps).
   - `AssetRegistry.audit()` (`src/assets/AssetRegistry.ts`) programmatically validates during QA that every registered texture has `NearestFilter`, `generateMipmaps === false`, and valid `colorSpace`, and that no scene material is unregistered.
2. **Naming Conventions:**
   - Keys use `snake_case` grouped by domain prefix (`player_*`, `ground_*`, `bump_*`, `crystal_*`).
   - Color palette constants live in `src/assets/Palette.ts` (note lines 42–44 still define `apronLeather`, `tunicSlate`, `visorCyan` for the current smith).
3. **Disposal:**
   - `AssetManager.disposeAll()` disposes all registered textures, materials, and geometries on `Engine.dispose()`.
   - Any per-entity local `BufferGeometry` or `Material` (if not in `AssetManager`) must be explicitly tracked and disposed on entity teardown.

---

## 3. Existing Sprite / Visual Conventions & Gaps

- **Resolution Density Target:** `CameraController` uses `40 × 22.5u` at `640×360` (`16 px/unit`), giving a `~1.6u` character ~`25.6 px` tall (`~24–32 px` vertical character sprite budget). Existing `16×16` faces stretched onto `0.58 × 0.54u` boxes yield `~16×16` texels over `~9×9` screen pixels—adequate for chunky blocks, too coarse for subtle details like a **hood fold**, **shadow-cursed arm veins**, **violet rune markings**, **leather utility belt**, and **tool pouch**.
- **Misplaced Registration:** `player_face`, `player_apron`, `player_tunic`, and `player_helmet` are generated inside `EnvironmentAssetRegistry.ts`, mixing actor assets with environment props/terrain.
- **Asset Audit Finding on `player_boot`:** `player_boot` has a material entry in `MaterialLibrary.ts` without a corresponding entry in `AssetRegistry.ts`'s `TEXTURE_META` (uses solid color only).

---

## 4. Asset Recommendations for Phase 2.1.2+ ("THE SHADOWBOUND")

1. **Keep Intact:**
   - `contact_shadow` (`32×32`, `RENDER_ORDER.CONTACT_SHADOW = 10`) — works cleanly for grounding.
   - `iron_forged`, `wood_plank`, `steel_anvil`, and `ink_outline_backside` can continue serving tool/weapon sub-parts or be paired with bespoke character textures.
   - Strict `NearestFilter` + `generateMipmaps = false` + `SRGBColorSpace` + `applyGothicPixelShader` (or crisp un-blurred shader rules) via `toCrispTexture()`.
2. **Replace / Redesign in Dedicated Character Module (`src/assets/character/`):**
   - Replace `player_helmet` + `player_face` (cyan visor) with **deep dark hood**, obscured shadow visage, and **subtle violet eye glow** (`#8b5cf6` / `#c084fc` / soft violet accent, distinct from bright cyan).
   - Replace symmetric `ironMat` pauldrons + plain `player_apron` + `player_tunic` with **dark tunic**, **short worn cloak**, **lightweight asymmetric armor**, **leather utility belt**, and **small blacksmith tool pouch**.
   - Separate left/right arm materials/textures so **one arm displays Shadow Curse corruption** (charred obsidian-violet texture + subtle **violet rune accents**) while preserving the **compact blacksmith hammer**.
   - Upgrade texture density (e.g., `32×32` directional/part textures or a structured crisp pixel sprite/rig atlas) and register cleanly via a dedicated `CharacterAssetRegistry` + `AssetRegistry` metadata so `Engine.getPixelArtAudit()` remains green.
3. **External Asset Option (if PNG sprite sheets are introduced later):**
   - Load via `THREE.TextureLoader(loading.threeManager)` under a dedicated folder (e.g. `src/assets/character/` or `public/assets/character/`), force `NearestFilter`, `generateMipmaps = false`, `SRGBColorSpace`, `ClampToEdgeWrapping`, register in `AssetManager` & `AssetRegistry`, and verify `disposeAll()` coverage.
