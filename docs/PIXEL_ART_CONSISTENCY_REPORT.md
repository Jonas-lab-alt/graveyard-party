# Pixel Art Consistency Report — Graveyard Blacksmith: Soul-Forger

**Phase:** 1.3.5 — Asset Integration & Visual Consistency  
**Internal Resolution:** `640 x 360` (`RendererSetup.ts`)  
**Projection:** 2.5D Top-Down Orthographic Camera (`CameraController.ts`)

---

## 1. Visual Identity & Pixel-Crisp Verification

All 97 textures (base + tiled variants) and the main WebGL canvas adhere strictly to Nearest-Neighbor rendering with zero anti-aliasing or mipmap blur:
- **Canvas & Renderer (`src/rendering/RendererSetup.ts`):** `antialias: false`, `pixelRatio = 1`, `renderSize = 640x360`, CSS `image-rendering: pixelated`.
- **Texture Pipeline (`src/assets/environment/pixelCanvas.ts`):**
  - `ctx.imageSmoothingEnabled = false` on all 2D canvas generators.
  - `tex.minFilter = THREE.NearestFilter`, `tex.magFilter = THREE.NearestFilter`, `tex.generateMipmaps = false`.
  - Audited at runtime by `AssetRegistry.audit()` with **0 invalid texture filters**.

---

## 2. Pixel-Art Noise & Shading Refinements (Phase 1.3.5)

### 2.1 Terrain Bump Map Denoising (`src/assets/environment/terrain/TerrainAssets.ts`)
- **Issue Identified:** `createBumpNoise()` previously drew 48 scattered 4x4px high/low contrast squares, creating micro-speckle normal perturbation under directional/point lighting on earth, grove, and mine terrain tiles.
- **Fix Applied:** Replaced scattered 4x4 random speckles with **22 structured 6x3 highlight + 6x2 shadow earthen ridge clusters** aligned to an 8px grid, preserving crisp pixel-art bevel readability without salt-and-pepper noise.

### 2.2 Custom Gothic Pixel Shader (`src/assets/MaterialLibrary.ts`)
- `applyGothicPixelShader` preserves crisp quantized tonal stepping (`bands = 9.0`) and view-angle dark-ink rim silhouettes (`enableInkRim`) across architectural stone, wood, metal, and character materials while disabling ink-rim on flat ground/road/decal planes and foliage cards.
- World-space 4x4 Bayer dithering (`bayer4x4(floor(vDitherXZ * 4.0))`) cleanly blends all 7 region terrain borders without blurry alpha gradients or sharp geometric seams.

### 2.3 Scale, Origin & Pivot Audit
- **Player Blacksmith Reference (`src/entities/PlayerEntity.ts`):** `1.60u` standing height, `0.66u` torso width, `0.52u` collision radius.
- **Floating Contact Shadow Fix (`PlayerEntity.ts`):**
  - **Bug Found:** `shadowMesh.position.y` was hardcoded to `0.44` (only valid on the `y=0.42` Soul Forge Hearth courtyard), causing the shadow plane to float `0.39u` above terrain outside the hub (`y=0.05`).
  - **Fix Applied:** Promoted `shadowMesh` to a class field and dynamically updated `this.shadowMesh.position.y = groundY + 0.032` in constructor, `setPosition()`, and every `update()` frame (`0.452` on hearth platform; `0.082` across all outer regions and roads, cleanly clearing `0.075` cobble junctions without z-fighting).
- **Prop & Building Pivots:** Architectural plinths, walls, doorways, posts, fences, graves, trees, and chests remain bottom-centered (`y=0`), with perimeter boulders (`y=-0.15`) and mossy scatter stones (`y=-0.05`) intentionally embedded into soil.

---

## 3. Regional Visual QA Results (Verified in Headless Chromium Screenshots)
Inspected all 7 regions after edits (`Soul Forge Hearth`, `Old Cemetery`, `Mourning Grove`, `Broken Pilgrim Road`, `Forgotten Chapel`, `Sealed Crypt`, `Forgotten Mine`):
- Zero blurry mipmapped textures or anti-aliased smears.
- Crisp dark outlines on hero blacksmith, forge anvil/furnace, gravestones, crypts, chapel, minecart, and trees.
- Grounded contact shadow directly under the player's boots both inside Soul Forge Hearth and on outer dirt/cobble roads.
- Clean visual separation between cobble roads, dirt paths, circular junctions, and dithered biome borders.
