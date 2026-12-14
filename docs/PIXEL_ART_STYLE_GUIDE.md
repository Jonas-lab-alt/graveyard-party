# Pixel Art Style Guide — Graveyard Blacksmith: Soul-Forger

## 1. Visual Target & Core Language
- **Genre & Tone**: High-Detail Dark Fantasy Gothic Pixel Art.
- **Projection & Resolution**: Top-down 2.5D Orthographic (`640×360` internal pixel buffer rendered with `NearestFilter` and `generateMipmaps = false`).
- **Consistency Rule**: Zero smooth gradient blobs, zero raw untextured primitives, and zero anti-aliased sprite edges. Every prop, stone block, foliage cluster, and architectural facade uses crisp pixel clusters, dark-ink outlines, and stepped cel-shaded lighting.

## 2. Color Palette Discipline (`Palette.ts`)
- **Nocturnal Void & Fog**: `#070a0d` (void abyss), `#0e1418` (deep indigo), `#161f24` (twilight slate).
- **Gothic Moss-Slate Stonework**: `#111717` (dark ink grout), `#1d2827` (slate shadow), `#2b3b39` (base ashlar), `#415854` (top-left bevel highlight), `#182b23`–`#244033` (creeping moss).
- **Aged Timber & Wrought Iron**: `#261811`–`#63412d` (weathered planks & barrels), `#14191c`–`#2b363c` (wrought iron), `#768996` (forged steel highlight).
- **Focal Accents (Controlled Saturation)**:
  - **Soul Forge Amber**: `#ff731d`, `#ffb340`, `#ffe678` (central hearth, braziers, pilgrim lanterns).
  - **Arcane Violet**: `#8b5cf6`, `#c084fc` (Chapel stained glass, Sealed Crypt runes, Mourning Grove mushrooms).
  - **Spectral & Mineral Cyan**: `#22d3ee`, `#38bdf8`, `#2dd4bf` (Forgotten Mine crystal clusters, Cemetery lanterns, quench water).

## 3. Outline, Shading & Pixel Density Rules
- **3D Meshes (`MaterialLibrary.ts`)**: `applyGothicPixelShader` quantizes luminance into `9` stepped bands (`stepStrength` `0.32–0.50`) and applies a view-normal dark-ink rim (`ndotv` smoothstep) for silhouette separation against dark terrain.
- **Alpha-Tested Sprite Cards**: Foliage, twigs, weapon racks, and wagon wheels (`alphaTest: 0.35`, `DoubleSide`) bake a `1px` `#080c0d` dark-ink pixel outline directly into the Canvas2D sprite and disable normal-based rim darkening (`enableInkRim: false`) so cards stay crisp at oblique camera angles.
- **Pixel Density Target**: `32×32` per world unit on prop/foliage sprites (`128×64` 4×2 atlases), `64×64` seamless ground/road textures with paired `NoColorSpace` procedural bump maps (`bump_flagstone`, `bump_brick`, `bump_cobble`, `bump_wood`, `bump_noise`).
