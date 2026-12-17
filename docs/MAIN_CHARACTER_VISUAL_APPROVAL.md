# MAIN CHARACTER VISUAL APPROVAL — THE SHADOWBOUND

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.2 — Main Character Visual Redesign (Design Review & Approval Gate)  
**Primary Reference Asset:** `public/assets/aistudio/Gemini_Generated_Image_02e7a1659528a069_263b5e71.jpeg`  
**Approval Status:** **APPROVED FOR PHASE 2.1.3** (User confirmed `"setuju"` on 2026-12-15)

---

## 1. Preview Reference Summary

The redesign is anchored directly on the approved dark-fantasy pixel-art concept reference (`Gemini_Generated_Image_02e7a1659528a069_263b5e71.jpeg`) and translated into a top-down Three.js articulated 3D blueprint (`1.60u` height, `~1.05u` shoulder span, `+Z` front, bottom-center ground pivot):

- **Head & Hood:** Deep `Ash Black` / `Dark Slate` pointed hood + thick draped neck cowl replacing the metallic smith helmet; pitch-black face cavity (`#0A0B10`) with narrow horizontal `Curse Glow` (`#9A79BA`) violet eyes replacing bright cyan visor bars.
- **Asymmetric Upper Body:** Single segmented `Old Iron` pauldron + riveted bracer + leather glove on the anatomical right (`-X`); ragged short worn cloak across the back and left shoulder (`+X`); `Worn Leather` stitched apron with diagonal chest strap, buckled utility belt, tucked iron tongs, hip ring, and left-hip leather tool pouch.
- **Signature Shadow-Cursed Arm (`+X`):** Charred obsidian left arm etched with two upper-arm violet runes and branching violet corruption cracks flowing down to the hand gripping the **compact blacksmith hammer** (`Old Iron` head + `Ember Copper` strike-face tint).
- **Lower Body:** Practical `Ash Black` / `Dark Slate` tucked trousers + cuffed `Worn Leather` boots over the `contact_shadow` plane.

---

## 2. 10-Point Design Quality Evaluation

| # | Criterion | Assessment | Notes / Proactive Design Adjustments |
| --- | --- | --- | --- |
| 1 | **Character Identity** | **Strong** | Hood, obscured violet-eyed visage, cursed hammer arm, and scarred leather apron unmistakably embody *THE SHADOWBOUND*. |
| 2 | **Silhouette Readability** | **Strong** | Pointed hood tail, ragged cloak hem, single `-X` pauldron ridge, and outward `+X` hammer create an asymmetric silhouette vs. the old blocky smith. |
| 3 | **Pixel-Art Consistency** | **Strong** | Selective `32×32` + `16×16` procedural canvas textures with `NearestFilter`, `generateMipmaps = false`, `SRGBColorSpace`, and `applyGothicPixelShader`. |
| 4 | **Dark Fantasy Atmosphere** | **Strong** | Muted `Ash Black` / `Dark Slate` / `Worn Leather` base avoids bright cartoon saturation while harmonizing with gothic stone and moss. |
| 5 | **Blacksmith Identity** | **Strong** | Leather apron, buckled utility belt, tucked tongs, tool pouch, and compact `Ember Copper`-kissed hammer remain primary storytelling anchors. |
| 6 | **Shadow Curse Visibility** | **Needs Top-Down Calibration (Addressed)** | In 53.7° orthographic top-down view, a downward-hanging arm can be partially occluded by the shoulder/cloak. **Revision built into spec:** extend the tattered cloak mantle only over the *upper inner shoulder cap*, leaving the outer `+X` deltoid/forearm runes and hammer hand unobstructed in top-down, back, and side views. |
| 7 | **Lightweight Equipment** | **Strong** | Only one compact 2-tier iron pauldron + forearm bracer + soft leather apron/boots; zero knight breastplate or heavy greaves. |
| 8 | **Top-Down Readability** | **Needs Night & Face Calibration (Addressed)** | **Revision 1:** Hood brim overhangs the face naturally so violet eyes appear as a subtle glint from `+Z` without becoming a bright frontal mask.<br>**Revision 2:** Added subtle `Dark Slate` (`#454650`) crown/cloak fold ridges + `Pale Ash` (`#C1B8A6`) micro-specular edges on iron/tongs + masked `0.65–0.70` emissive map on runes/eyes so the dark cloak/trousers never vanish into `Night` shadows. |
| 9 | **Three.js Implementation Feasibility** | **High** | Maps cleanly onto `PlayerVisual` + `CharacterAssets` using existing `bodyPivot`, hip/shoulder pivots, `BackSide` ink shells, and `MaterialLibrary` without altering physics or converting to sprites. |
| 10 | **Compatibility with Existing Scale** | **Exact Match** | Retains `~1.60u` height (`~25.6 px` at `640×360`), `~1.05u` width, `(x, 0, z)` ground pivot, and `PlayerCollider` (`r = 0.52u`). |

---

## 3. Identified Issues & Revision Notes (Pre-Implementation Fixes)

1. **Handedness Alignment Between Concept Art & Existing Three.js Rig:**
   - *Finding:* In the reference art, the character faces the viewer (`+Z`): viewer's right (`+X`) holds the hammer on the **Shadow-Cursed Left Arm**, and viewer's left (`-X`) wears the **Iron Pauldron & Bracer**. In existing `PlayerEntity.ts`, `+0.44` (`+X`) was already the hammer arm (`rightArm` variable name, anatomically left in `+Z` facing!), while `-0.44` (`-X`) was the empty arm (`leftArm`).
   - *Design Revision:* Standardize naming in the Phase 2.1.3 `PlayerVisual` blueprint by **anatomical side** (`anatomicalRightArm` at `-X` with pauldron/bracer, `anatomicalLeftCursedArm` at `+X` with Shadow Curse + hammer) so Front/Back/Left/Right views match the concept image 1:1 with zero mirrored-arm confusion.
2. **Night-Preset Dark Silhouette Compression:**
   - *Finding:* `Ash Black` (`#242630`) over `#1d2827`–`#0e1418` graveyard ground could blend together in `Night` mode if shading is too flat.
   - *Design Revision:* Enforce `Dark Slate` (`#454650`) shoulder/hood crown highlights, `Old Iron` (`#85818A`) pauldron & hammer reflections via `RoomEnvironment`, crisp `ink_outline_backside` (`#070a0b`), and `0.70` masked violet rune emissive so all three key silhouettes (hood, iron shoulder, cursed hammer arm) pop cleanly in `Night`, `Dusk`, `Dawn`, and `Day`.
3. **Top-Down Hood vs. Eye Visibility Balance:**
   - *Finding:* Too-large violet eyes break mystery; too-deep recess hides them completely when facing South.
   - *Design Revision:* Recess/shade the inner face cavity `#0A0B10` and render narrow `2×1`/`3×1` px angled violet slits (`#9A79BA`) under a slightly arched hood brow so they read subtly when facing `+Z` (South) and naturally tuck away when facing North/East/West.

---

## 4. Approval Gate Status

- **Current Status:** **PENDING USER REVIEW**  
- **Next Gate:** Upon user confirmation/approval of this design package (or feedback for further visual revisions), implementation will proceed to **Phase 2.1.3** (`PlayerVisual` decoupling + `CharacterAssets` creation + `PlayerEntity` visual swap, while keeping `PlayerMovementController`, `PlayerCollider`, `CollisionSystem`, and `CameraController` unchanged).
