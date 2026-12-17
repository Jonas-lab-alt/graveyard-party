# Visual Rendering Guide — Graveyard Blacksmith: Soul-Forger

**Phase:** 1.5 — Lighting, Atmosphere & UI Foundation  
**Primary Modules:** `src/rendering/RendererSetup.ts`, `src/assets/MaterialLibrary.ts`, `src/assets/AssetRegistry.ts`, `src/core/Engine.ts`

---

## 1. Crisp 640×360 Pixel-Art Pipeline

The renderer enforces strict pixel-art fidelity across both desktop viewports (`1440×900`) and native `640×360` resolution:

1. **Fixed Logical Render Target (`RendererSetup.ts`):**
   - `LOGICAL_WIDTH = 640`, `LOGICAL_HEIGHT = 360`, `renderer.setPixelRatio(1)`.
   - `antialias: false` prevents diagonal pixel smearing across voxel/low-poly silhouettes.
   - CSS canvas scaling uses `.pixelated-canvas` (`image-rendering: pixelated; crisp-edges`) with selectable Aspect-Fit or exact Integer Snap scaling (`PauseModal` toggle).
2. **Color Management & Tone Mapping:**
   - `outputColorSpace = THREE.SRGBColorSpace`
   - `toneMapping = THREE.ACESFilmicToneMapping` (`4`) with calibrated per-preset exposure (`1.18` Day – `1.24` Dusk/Night) preventing crushed blacks or clipped highlights.
3. **Nearest-Neighbor Texture Filtering (`MaterialLibrary.ts`):**
   - `tex()` tiling helper explicitly enforces `magFilter = THREE.NearestFilter`, `minFilter = THREE.NearestFilter`, and `generateMipmaps = false` on cloned tiled textures as well as source `PixelArtGenerator` textures.

---

## 2. Automated Pixel-Art & Asset Audit (`Engine.getPixelArtAudit()`)

Live browser verification on the Phase 1.5 scene reported:
- **Logical / Buffer Resolution:** `640x360` (`pixelRatio: 1`, `antialias: false`, `imageRendering: "pixelated"`)
- **Registered Textures Audited:** `97` (`invalidTextureFilters: 0`, `allWorldTexturesCrisp: true`)
- **Registered Materials Audited:** `80` (`invalidColorSpaces: 0`, `allColorSpacesValid: true`)
- **Registered Assets:** `281`
- **Software WebGL Safeguard:** Automatic `detectSoftwareWebGL()` routes headless/CPU environments to `afterDraw()` `fenceSync` pacing and disables shadow maps to maintain stable frame timing without stalling GPU queues.
