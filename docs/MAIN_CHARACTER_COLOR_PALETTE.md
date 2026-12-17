# MAIN CHARACTER COLOR PALETTE — THE SHADOWBOUND

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.2 — Main Character Visual Redesign (Design Phase)  
**Primary Visual Reference:** `public/assets/aistudio/Gemini_Generated_Image_02e7a1659528a069_263b5e71.jpeg`

---

## 1. Master Color Palette

All swatches derive from the approved Phase 2.1.2 base palette, calibrated to maintain readable contrast under **Day**, **Dusk**, **Dawn**, and **Night** lighting presets without neon bloom blowouts.

### 1.1 Main Colors (~72% Surface Area)
| Swatch Name | Hex | Role & Value Range |
| --- | --- | --- |
| **Abyssal Shadow / Outline** *(derived dark)* | `#0A0B10` | Inner hood face void, `ink_outline_backside` silhouette rim, deep crease shadows |
| **Ash Black** | `#242630` | Primary hood base, neck cowl shadows, cloak base, tunic underlayer, trousers shadow folds, cursed arm dark core |
| **Dark Slate** | `#454650` | Hood crown midtones/highlights, cloak top folds, tunic fabric highlights, trouser kneecaps & midtones |
| **Pale Ash** | `#C1B8A6` | Subtle worn cloth trim, crisp metallic edge speculars (1–2 px accents), weathered strap stitching & dust highlights |

### 1.2 Secondary / Blacksmith Equipment Colors (~21% Surface Area)
| Swatch Name | Hex | Role & Value Range |
| --- | --- | --- |
| **Worn Leather** | `#594638` | Blacksmith apron body, utility belt, chest cross-strap, hip tool pouch, right-hand glove, boot cuffs & shaft, hammer handle |
| **Worn Leather Shadow / Highlight** *(ramps)* | `#3C2E24` / `#78604E` | Apron crease folds, pouch flap shadow, worn edge scuffs |
| **Old Iron** | `#85818A` | Asymmetric right pauldron, right forearm bracer, belt buckle, hip ring, forge tongs, hammer head plates |
| **Ember Copper** *(accents only, ~2%)* | `#B76D42` | Heat-tempered/ember-dusted strike edge on blacksmith hammer head, subtle brass/copper rivet glints on apron straps & belt |

### 1.3 Shadow Curse Colors (~5–7% Surface Area)
| Swatch Name | Hex | Role & Value Range |
| --- | --- | --- |
| **Obsidian Corruption** *(derived dark)* | `#14111D` | Charred corrupted arm skin/crust under the branching veins |
| **Shadow Violet** | `#58416F` | Ambient outer aura around curse veins, rune glow halo, eye socket rim, dim shoulder mist hint |
| **Curse Glow** | `#9A79BA` | Inner violet eye cores, two shoulder/bicep rune glyphs, crisp central lightning/vein channels down forearm to cursed fingers |

---

## 2. Color Usage Ratio & Value Discipline

| Group | Target Share | Design Rule |
| --- | --- | --- |
| **Dark Fabric (`Ash Black`, `Dark Slate`, `Abyssal Shadow`)** | **~68–72%** | Establishes grounded dark-fantasy stealth silhouette; keeps character cohesive with gothic stone/moss world. |
| **Blacksmith Gear (`Worn Leather`, `Old Iron`, `Ember Copper`)** | **~21–24%** | Mid-value leather (`#594638`) + cool steel (`#85818A`) + tiny warm `Ember Copper` (`#B76D42`) breaks dark mass and reads instantly as a blacksmith. |
| **Shadow Curse (`Shadow Violet`, `Curse Glow`)** | **~5–7%** | Strictly restrained to **eyes + left-arm runes/cracks**. Avoids neon magenta saturation (`#ff00ff` / full `#c084fc`) so it never overpowers the Soul Forge's warm amber glow. |
| **Rim Speculars (`Pale Ash`)** | **≤ 3%** | Micro-pixel edge catches on hood lip, pauldron ridge, tongs, and hammer bevel for `Night` readability. |

---

## 3. Material Color Mapping (Three.js Pipeline Compatible)

All character materials continue to use `applyGothicPixelShader` (`enableInkRim: true`, `stepStrength: 0.42–0.48`) or controlled emissive maps (`SRGBColorSpace`, `NearestFilter`, `generateMipmaps = false`):

| Proposed Material Key | Base Texture / Map | Roughness | Metalness | Emissive Strategy (Optional / Controlled) |
| --- | --- | --- | --- | --- |
| `shadowbound_hood` | `shadowbound_hood` (`32×32`) | `0.88` | `0.06` | None (relies on `#454650` crown ridge + `#C1B8A6` faint rim for Night visibility) |
| `shadowbound_face` | `shadowbound_face` (`32×32`) | `0.92` | `0.02` | Subtle `emissiveMap` masked ONLY to the 2 violet eye pixels (`#9A79BA`, `emissiveIntensity: 0.65`) so eyes glow gently in Night without brightening void |
| `shadowbound_tunic_cloak` | `shadowbound_cloak` (`32×32`) | `0.90` | `0.04` | None (matte worn cloth) |
| `shadowbound_apron_belt` | `shadowbound_apron` (`32×32`) | `0.78` | `0.12` | None (`#594638` leather + `#85818A` tongs/buckle pixels) |
| `shadowbound_iron_armor` | `shadowbound_iron` (`16×16`) | `0.36` | `0.78` | None (catches directional/PMREM `RoomEnvironment` rim highlights cleanly!) |
| `shadowbound_cursed_arm` | `shadowbound_cursed_arm` (`32×32`) | `0.58` | `0.18` | Controlled `emissiveMap` masked strictly to rune glyphs & vein cores (`#9A79BA` / `#58416F`, `emissiveIntensity: 0.70`) |
| `shadowbound_hammer` | `shadowbound_hammer` (`16×16`) | `0.34` | `0.76` | Very subtle warm tint on copper edge (`#B76D42`) baked in albedo (`emissive: 0x000000` or `≤ 0.12` only if needed) |
| `shadowbound_trousers` | `shadowbound_trousers` (`16×16`) | `0.92` | `0.04` | None |
| `shadowbound_boots` | `shadowbound_boots` (`16×16`) | `0.82` | `0.08` | None |

---

## 4. Lighting Readability Check (`DAY` / `DUSK` / `NIGHT`)

- **NIGHT (Default Preset, cool blue/indigo ambient):**  
  `Ash Black` (`#242630`) does not crush to pure black `#000000` because `Dark Slate` (`#454650`) hood crown/cloak ridges + `Old Iron` (`#85818A`) pauldron/hammer (`RoomEnvironment` specular) + `Worn Leather` (`#594638`) apron separate clearly against `#070a0d`–`#1d2827` flagstones, while the `0.65–0.70` emissive mask on violet eyes and arm runes stays readable without flaring.
- **DUSK / DAWN (Warm-violet twilight):**  
  Warm `Ember Copper` (`#B76D42`) and `Worn Leather` harmonize with horizon warmth while `Shadow Violet` (`#58416F`) retains cool supernatural contrast.
- **DAY (Higher directional key intensity):**  
  Keeping `Curse Glow` capped at `#9A79BA` with `emissiveIntensity ≤ 0.70` prevents clipping to white under brighter `ACESFilmicToneMapping`, and deep `ink_outline_backside` (`#070a0b`) keeps the silhouette crisp on lighter stone/dirt terrain.
