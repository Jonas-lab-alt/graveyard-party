# CHARACTER TEXTURE SPECIFICATION — THE SHADOWBOUND

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.3 — Character Asset Production & Integration  
**Filtering & ColorSpace:** `NearestFilter` (min/mag) · `generateMipmaps = false` · `THREE.SRGBColorSpace` · `imageSmoothingEnabled = false`

---

## 1. Master Color Palette Calibration

| Swatch | Hex | Usage & ACES Tone-Mapping Calibration |
| --- | --- | --- |
| **Abyssal Shadow / Void** | `#0A0B10` / `#07080D` | Recessed hood interior void, material border outlines, `ink_outline_backside` separation |
| **Ash Black** | `#242630` / `#191B23` | Hood base drapery, neck cowl, short cloak, tunic underlayer, trousers |
| **Dark Slate** | `#454650` | Subtle crown ridges, cloak vertical fold highlights, tunic sleeve folds, trouser creases |
| **Pale Ash** | `#C1B8A6` | Sparse 1–2 px metallic rim accents, apron hem stitching, buckle catchlights |
| **Worn Leather** | `#594638` (`#3C2E24` / `#78604E`) | Stitched smith apron, diagonal chest strap, waist belt, pouch, `-X` glove, cuffed boots, hammer shaft |
| **Old Iron** | `#85818A` (`#4E4B54` / `#AAA6AF`) | `-X` segmented pauldron, forearm bracer, belt buckle, hip ring, tongs, hammer head |
| **Ember Copper** | `#B76D42` (`#D48655`) | Heat-tempered strike edge on blacksmith hammer head and subtle apron bib rivets |
| **Obsidian Corruption** | `#14111D` / `#0E0C15` | Charred corrupted surface on `+X` Shadow-Cursed Left Arm |
| **Shadow Violet** | `#58416F` | Outer halo around glowing eyes, upper-arm runes, and branching corruption veins |
| **Curse Glow** | `#9A79BA` | Inner violet eye slits, two upper bicep rune glyphs, core lightning cracks |

---

## 2. Procedural Character Texture Matrix (12 Registered Maps)

| Texture Key | Resolution | Type | Visual Content |
| --- | --- | --- | --- |
| `shadowbound_face` | `32 × 32` | Albedo (`sRGB`) | Framed dark ash hood lip with brow notch, deep `#07080D` face void, wrapped neck cowl, and subtle violet eye slits |
| `shadowbound_face_emissive` | `32 × 32` | Masked Emissive (`sRGB`) | Pure `#000000` background masked strictly to eye pixels (`#58416F` halo + `#9A79BA` slits) |
| `shadowbound_hood` | `32 × 32` | Albedo (`sRGB`) | Ash-black pointed cloth hood seams, center crown ridge, and layered base cowl folds |
| `shadowbound_apron` | `32 × 32` | Albedo (`sRGB`) | Worn leather apron with suspenders, diagonal chest strap & iron buckle, waist belt, iron tongs, hip ring, notched hem |
| `shadowbound_cloak` | `32 × 32` | Albedo (`sRGB`) | Layered neck shoulder folds, vertical ash-slate cloth ribs, jagged tattered lower cloak hem |
| `shadowbound_cursed_arm` | `32 × 32` | Albedo (`sRGB`) | Charred obsidian arm with two upper-bicep rune glyphs and branching violet corruption veins down to fingers |
| `shadowbound_cursed_arm_emissive` | `32 × 32` | Masked Emissive (`sRGB`) | Pure `#000000` mask illuminating only the two upper runes and branching vein channels |
| `shadowbound_iron` | `16 × 16` | Albedo (`sRGB`) | Dark weathered gunmetal segmented plate bevel, groove seam, and 4 corner rivets |
| `shadowbound_tunic` | `16 × 16` | Albedo (`sRGB`) | Dark layered cloth sleeve and torso side fabric weave |
| `shadowbound_trousers` | `16 × 16` | Albedo (`sRGB`) | Tucked dark ash-slate trouser fabric folds |
| `shadowbound_boots` | `16 × 16` | Albedo (`sRGB`) | Turned-over leather top cuff (`y=0..4`), worn shaft (`y=6..11`), grounded dark sole (`y=12..15`) |
| `shadowbound_hammer` | `16 × 16` | Albedo (`sRGB`) | Compact dark forged steel hammer head with central groove and `Ember Copper` heat-scorch edge |

---

## 3. Shader & Emissive Controls

- **Shader Pipeline:** All 11 `shadowbound_*` materials wrap `MeshStandardMaterial` through `applyGothicPixelShader({ enableInkRim: true, stepStrength: 0.42–0.46 })`.
- **Anti-Blowout Calibration:** Pauldron (`r=0.64, m=0.30`) and hammer (`r=0.60, m=0.32`) are calibrated to preserve gunmetal steel values under `ACESFilmicToneMapping` (`exposure: 1.24`), `RoomEnvironment`, and Soul Forge Hearth amber point lights.
- **Controlled Emissive Separation:** Only `shadowbound_face` (`emissiveIntensity: 0.90`) and `shadowbound_cursed_arm` (`emissiveIntensity: 0.82`) carry masked `emissiveMap`s (`emissive: 0xffffff`, black everywhere except eyes/runes/veins).
