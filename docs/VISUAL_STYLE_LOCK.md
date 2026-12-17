# VISUAL STYLE LOCK — Phase 1.6 Lock

**Project:** Graveyard Blacksmith: Soul-Forger  
**Visual Identity:** 2.5D Top-Down Dark Fantasy Pixel Art (Crisp Gothic Chiaroscuro)  
**Target Resolution:** `640 × 360` internal WebGL buffer (`16 pixels = 1.0 world unit`).

---

## 1. Non-Negotiable Pixel-Art Rendering Rules

1. **Fixed Logical Buffer (`src/rendering/RendererSetup.ts`):**
   - `LOGICAL_WIDTH = 640`, `LOGICAL_HEIGHT = 360`
   - `renderer.setPixelRatio(1)`
   - `antialias: false`
   - CSS `image-rendering: pixelated` (and `crisp-edges` fallbacks)
   - Viewport scaling supports **Aspect Fit** (default) and **Integer Snap** (`integerScaleMode`).
2. **Texture Filtering & Color Space (`src/assets/PixelArtGenerator.ts`, `AssetRegistry.ts`):**
   - Every world texture (`97` logical textures / `50` GPU textures) MUST use `THREE.NearestFilter` for both `magFilter` and `minFilter`, with `generateMipmaps = false`.
   - Color textures MUST use `THREE.SRGBColorSpace`; bump/data textures use `THREE.NoColorSpace`.
   - Runtime gate: `Engine.getPixelArtAudit()` MUST report `allWorldTexturesCrisp === true` and `allColorSpacesValid === true` (`LinearFilter` is permitted solely on debug-only `CollisionDebugVisualizer` monospace text sprites).
3. **Pixel-Grid Camera Snapping (`src/rendering/CameraController.ts`):**
   - Orthographic frustum `40 × 22.5` (`PIXEL_WORLD_UNIT = 0.0625`).
   - Camera position snaps every update to `Math.round(focus / 0.0625) * 0.0625` to eliminate sub-pixel texel shimmer.
4. **Tone Mapping & Color Pipeline:**
   - `THREE.ACESFilmicToneMapping` with preset-calibrated exposure (`1.18–1.24`).
   - No post-processing bloom/blur passes that smear pixel boundaries.

---

## 2. Locked Gothic Pixel Shader & Material Language (`src/assets/MaterialLibrary.ts`, `Palette.ts`)

- **`applyGothicPixelShader`:**
  - World-space `4×4` Bayer dithering (`bayer4x4` on `aEdgeFade`) for seamless pixel-dithered region ground transitions (`ground_hearth`, `ground_cemetery`, `ground_grove`, `ground_pilgrim`, `ground_crypt`, `ground_chapel`, `ground_mine`).
  - `9`-band luminance tonal quantization (`stepStrength: 0.22–0.50`) preserving hand-painted pixel shading steps under dynamic lighting.
  - View-space dark-ink silhouette edge darkening (`enableInkRim: true` on 3D structures, props, trees, and player rig; disabled on flat ground/road/decal planes).
- **Locked Palette Anchors (`src/assets/Palette.ts`):**
  - Void & Stone Base: `#070a0d` (`voidAbyss`), `#11191a`, slate/charcoal muted surfaces.
  - Warm Forge Accents: Forge Orange / Forge Amber (`#ff6b1a` / `#f59e0b`).
  - Spectral & Arcane Accents: Spectral Teal (`#2dd4bf`), Arcane Purple/Magenta (`#a855f7` / `#c084fc`), Crystal Blue (`#38bdf8`).

---

## 3. Deterministic Render Order (`src/rendering/RenderOrder.ts`)

| Order | Layer Constant | Usage |
| :---: | :--- | :--- |
| `0` | `SKY_MOON` | Distant moon disc (`fog: false`) |
| `1` | `GROUND_BASE` | Outer abyss plateau & floating islets |
| `2` | `GROUND_REGION` | Bayer-dithered region ground overlays |
| `4` | `GROUND_DECALS` | Moss, cracks, leaf litter, puddles |
| `5–9` | `ROAD_DIRT` → `ROAD_CURBS` | Dirt paths, stone trails, cobble roads, junctions, curbs |
| `10` | `CONTACT_SHADOW` | Grounded actor & landmark shadows |
| `12` | `STATIC_PROPS` | Graves, trees, rocks, lanterns, fences, vegetation |
| `14` | `BUILDINGS` | Batched region architecture & landmarks |
| `16` | `ACTOR` | Player blacksmith character |
| `18` | `OVERHEAD_ROOF` | Overhead structural roofs |
| `22` | `LOCKED_BARRIERS` | Translucent arcane gate wards |
| `25` | `PARTICLES` | Distance-culled embers, smoke, wisps, motes, crystals, dust |
