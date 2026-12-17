# MAIN CHARACTER PIXEL ART SPEC — THE SHADOWBOUND

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.2 — Main Character Visual Redesign (Design Phase)  
**Rendering Target:** `640×360` Logical Buffer · Orthographic Camera (`40×22.5u`, `16 px/unit`) · Three.js Articulated Puppet

---

## 1. Resolution & Texel Density Analysis

At the locked camera configuration (`zoom = 1.0`, `640×360`, `40.0 × 22.5u`):
- `1 world unit = 16 screen pixels` (on XZ horizontal; vertical `Y` foreshortens by `cos(36.3°) ≈ 0.806` due to `~53.7°` camera pitch, giving `~12.9` vertical screen pixels per world unit `Y`).
- Character height `1.60u` renders at **`~25.6 px` total diagonal/vertical screen height** (`~21 px` pure vertical height + `~5 px` top-to-bottom depth foreshortening).
- **Why selective `32×32` textures beat blanket `16×16` OR blanket `64×64`:**
  - `16×16` across a `0.66u` torso (`~10.5` screen px) forces single-texel features like a belt buckle, tongs, diagonal strap, and branching violet veins to blur into muddy 1–2 block bands.
  - Blanket `64×64` or `128×128` on a `0.22u` arm (`~3.5 px` wide on screen!) creates sub-pixel shimmering/aliasing ("mixels") when projected to `640×360`.
  - **Selective `32×32` on detailed focal zones + `16×16` on simple limbs/metal/boots** keeps texel-to-screen ratio near `2:1–3:1` (crisp pixel clusters without sub-pixel sparkle) while keeping GPU texture memory tiny (`~5` small procedural canvases).

### Recommended Texture Resolution Matrix
| Texture Key | Resolution | Mapped Mesh Part | Why This Resolution |
| --- | --- | --- | --- |
| `shadowbound_face` | **`32 × 32`** | Hood cavity front (`+Z`) | Needs clean shadowed arch rim, deep void cavity, and sharp 2–3 px violet eye slits without huge blocky squares. |
| `shadowbound_hood` | **`32 × 32`** | Hood crown/sides/back/tail | Allows clean cowl wrap folds, brow notch, and top highlight rim (`#454650`). |
| `shadowbound_apron` | **`32 × 32`** | Torso front (`+Z`) & belt zone | Hosts diagonal chest strap, suspenders, buckled belt, tucked iron tongs, belt ring, and notched leather apron folds. |
| `shadowbound_cloak` | **`32 × 32`** | Cloak mantle & torso back (`-Z`) | Renders layered cowl folds and jagged/tattered lower hem silhouette cleanly. |
| `shadowbound_cursed_arm` | **`32 × 32`** | Left arm (`+X`) | Requires recognizable upper bicep rune glyphs (`3×4` px clusters) and 1-px branching violet veins (`#9A79BA` / `#58416F`) over `#14111D` obsidian. |
| `shadowbound_iron` | **`16 × 16`** | Right pauldron & forearm bracer (`-X`) | Compact `0.25u` hardware; crisp 2-tier plate bevel and rivets read cleanly at `16×16`. |
| `shadowbound_tunic` | **`16 × 16`** | Right upper sleeve & torso sides | Simple folded `Ash Black` / `Dark Slate` cloth weave. |
| `shadowbound_trousers` | **`16 × 16`** | Upper legs (`y = 0.24..0.44u`) | Clean folded `Ash Black` / `Dark Slate` fabric. |
| `shadowbound_boots` | **`16 × 16`** | Lower legs/boots (`y = 0.00..0.26u`) | Cuffed `Worn Leather` boot top (`4 px` band), shaft, and dark sole (`2 px` band). |
| `shadowbound_hammer` | **`16 × 16`** | Hammer head (`+X` hand) | Compact `Old Iron` chamfered block with `Ember Copper` (`#B76D42`) strike-face edge. |

---

## 2. Pixel Cluster & Detail Guidelines

1. **Cluster Rule (Minimum Readability Unit):**
   - Structural features (belt, straps, boot cuffs, apron hem notches, pauldron plates) must use **≥ `2 px` thick clusters** on `32×32` textures (≥ `1.5–2 px` on `16×16`) so they survive projection onto `640×360` without flickering during sub-pixel movement.
   - Only **luminous accents** (violet eye center pixel, inner curse lightning hairline, pale ash `1 px` edge glint on tongs/pauldron) may use `1 px` core lines, always backed by a `2–3 px` midtone halo (`#58416F` or `#454650`) so they never alias into noise.
2. **No Isolated "Pillow Shading" or Gradients:**
   - Use crisp **3-step tonal ramps** (Shadow → Midtone → Highlight) matching the rest of the world's hand-pixeled assets (`TerrainAssets`, `BuildingShared`).
   - Cloth folds follow directional tension lines (vertical drape on apron/cloak, diagonal crease from right shoulder strap).
3. **Hood Void Framing:**
   - Reserve at least `25–30%` of the front `32×32` head face (`shadowbound_face`) for the deep `#0A0B10` pitch-black recessed oval inside the hood brim; place the two `#9A79BA` violet eye clusters slightly below vertical center (`y ≈ 16–18` of `32`) so the upper hood cowl naturally overhangs them in top-down view.

---

## 3. Silhouette & Articulated 3D Puppet Rules

1. **Maintain Articulated Box/Layer Geometry Over Flat Billboards:**
   - Keeping the Three.js articulated 3D puppet (`bodyPivot`, hip-pivoted legs, shoulder-pivoted arms, layered torso/hood/cloak blocks) preserves **real directional shadows**, **PMREM specular highlights on iron & hammer**, **smooth 8-way facing**, and **existing `PlayerEntity` / `CollisionSystem` alignment** without rewriting the rendering pipeline into a multi-angle sprite renderer.
2. **Targeted Geometry Refinements (For Phase 2.1.3 Blueprint):**
   - Replace boxy `headGeo` + `headOutlineGeo` with a layered **hood assembly** (hood crown box + tapered rear hood peak prism/box + draped neck cowl collar) so the silhouette immediately reads as a **hood**, not a bucket helmet!
   - Replace symmetric `pL`/`pR` pauldrons with **only right-shoulder (`-X`) segmented pauldron + `-X` forearm bracer**, and add a **short ragged cloak slab** (`-Z` back mantle + `+X` ragged shoulder cap) plus **left-hip (`+X`) tool pouch** box.
   - Slightly taper/trim leg cross-section (`0.22 × 0.24u`) with distinct trouser upper and cuffed boot lower colors.
   - Keep existing `ink_outline_backside` (`#070a0b`, `BackSide`) shells tuned tightly (`1.12–1.18` scale) so dark cloth separates cleanly from dark night flagstones without bloating silhouette width beyond `~1.11u`.

---

## 4. Shading, Filtering & Shader Pipeline Compliance

Every procedural character texture and material **must** satisfy Phase 1.6 visual locks:
- `makePixelCanvas(w, h)` with `ctx.imageSmoothingEnabled = false`.
- `toCrispTexture(canvas, 1, 1, true)` → `NearestFilter` (`minFilter` & `magFilter`), `generateMipmaps = false`, `SRGBColorSpace` (for albedo and emissive maps).
- `applyGothicPixelShader(mat, { enableInkRim: true, stepStrength: 0.42–0.48 })` preserving 9-band pixel tonal stepping and dark-ink silhouette edge separation.
- **Controlled Emissive Separation:** Only `shadowbound_face` (eye pixels) and `shadowbound_cursed_arm` (runes & veins) carry an `emissiveMap` (strictly masked to black `#000000` everywhere else!) with `emissiveIntensity: 0.65–0.70`, ensuring zero ambient washout on cloth or armor.

---

## 5. Palette & Contrast Restrictions

- **Zero Pure White (`#FFFFFF`)** and **Zero Neon Purple/Magenta (`#FF00FF`, `#C084FC` full-bright)**. Max value ceiling on character is `Pale Ash` (`#C1B8A6`) on sparse 1-px metallic edges; curse highlight ceiling is `Curse Glow` (`#9A79BA`).
- **Hue Separation Discipline:** Keep cyan (`#22d3ee`) completely off the hero so soul-cyan belongs strictly to forge quench water / spectral world cues, while **Shadow Violet (`#58416F` / `#9A79BA`) + Warm Leather (`#594638`) + Ember Copper (`#B76D42`)** define **THE SHADOWBOUND**.
