# MAIN CHARACTER CONCEPT — THE SHADOWBOUND

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.2 — Main Character Visual Redesign (Design Phase)  
**Primary Visual Reference:** `public/assets/aistudio/Gemini_Generated_Image_02e7a1659528a069_263b5e71.jpeg`  
**Runtime Implementation Target:** Phase 2.1.3 (**APPROVED**)

---

## 1. Character Identity

- **Name / Title:** **THE SHADOWBOUND**
- **Role:** *The Cursed Oath-Bound Blacksmith*
- **Archetype:** Hooded Dark Fantasy Blacksmith (Light Equipment + Supernatural Curse)
- **Visual Personality:** Mysterious, resilient, experienced, quiet, grounded, dark and supernatural.

---

## 2. Visual Backstory & Design Narrative

Bound by an ancient forging oath, the blacksmith bears a living **Shadow Curse** crawling up his hammer arm—corrupting flesh into charred obsidian veined with dormant violet runes. Rather than wearing heavy knight plate that would hinder long hours by the Soul Forge or stealthy ruin exploration, he wears **lightweight, weathered smithing gear**: a deep tattered hood shrouding his face, a short ragged cowl-cloak over an asymmetrical single iron pauldron, a scarred leather smithing apron loaded with belt tongs and tool pouches, tucked dark trousers, and practical cuffed leather boots. Every element communicates two truths at a single glance: *he is a master smith*, and *he carries a dark curse*.

---

## 3. Character Silhouette (Based on Primary Concept Art)

The silhouette is deliberately **asymmetrical** and immediately distinct from generic knight or soldier archetypes:

1. **Top Anchor (Hood Peak & Layered Cowl):**  
   A pointed dark cloth hood (`Ash Black`) with a softly notched front brow and thick draped neck cowl breaks the blocky cube head silhouette of the old Phase 1 puppet into a sharp gothic traveler profile.
2. **Asymmetrical Shoulder Line:**  
   - **Character Right Shoulder (`-X` in `+Z`-facing local space / viewer's left):** Compact, segmented `Old Iron` lightweight pauldron with a rounded boss/strap clasp (`~0.16u` rise, tight to shoulder—no oversized spikes).
   - **Character Left Shoulder (`+X` in `+Z`-facing local space / viewer's right):** Unarmored draped ragged cloak hem exposing the dark corrupted **Shadow-Cursed Arm**.
3. **Mid-Body Utility Contour:**  
   Tapered weathered leather smithing apron (`Worn Leather`) with ragged notched tail over dark tunic, cinched cleanly at the waist by a buckled utility belt with hanging tongs and left-hip pouch.
4. **Signature Left-Hand Weapon/Tool Silhouette:**  
   Compact rectangular blacksmith hammer angled forward-outward from the **Shadow-Cursed Arm (`+X`)**, with subtle **Ember Copper** forging wear along its iron strike faces.
5. **Back Cloak Sweep:**  
   Short worn ragged cloak terminating around mid-thigh (`y ≈ 0.55–0.65u`), framing the shoulders and adding unmistakable top-down silhouette separation from the ground plane.
6. **Clean Lower Stance:**  
   Narrow dark tucked trousers into practical cuffed brown leather boots grounded over the existing `1.45 × 1.45u` `contact_shadow`.

---

## 4. Body Proportions & Scale Lock (Phase 1 Compatibility)

Preserves verified Phase 1.6 / 2.1.1 gameplay proportions (`16 px/world unit` at `640×360` with `40 × 22.5u` orthographic frustum):

| Metric | Locked Value | Screen Equivalent (`640×360`, `zoom=1.0`) | Notes |
| --- | --- | --- | --- |
| **Total Height** | `~1.60u` (max `~1.64u` w/ outline) | `~25.6 – 26.2 px` | Matches `SoulForgeBuilder` hero reference (`1.6u`) |
| **Shoulder Width** | `~1.05u` (max `~1.11u` w/ outline) | `~17 – 18 px` | Fits comfortably inside `1.7–4.1u` paths & `5.6u` gates |
| **Head + Hood Ratio** | `~0.54u` height (`~34%` of total height) | `~8.6 px` | Chibi-heroic dark-fantasy readability in top-down |
| **Torso + Apron** | `~0.60u` height (`y = 0.44..1.04u`) | `~9.6 px` | Houses chest strap, belt, tongs, pouch |
| **Legs + Boots** | `~0.44u` height (`y = 0.00..0.44u`) | `~7.0 px` | Bottom-center foot pivot at `(x, 0, z)` |
| **Collider Footprint** | `radius = 0.52u` (`diameter = 1.04u`) | `16.6 px` circle | Unchanged (`PlayerCollider` untouched) |
| **Local Forward** | `+Z` (South / Camera-facing default) | — | Unchanged (`facingAngle = 0` → `+Z`) |
| **Ground Anchor** | Bottom-center `(x, 0, z)` + `contact_shadow` | `23 × 23 px` soft oval | `RENDER_ORDER.CONTACT_SHADOW (10)` / `ACTOR (16)` |

---

## 5. Signature Features Checklist

- **Deep Dark Hood & Void Visage:** Face completely obscured in shadow (`#07080d`) with two narrow, controlled **violet glowing eyes** (`#9A79BA` / `#58416F`)—replacing the old metallic helmet and bright cyan visor (`#22d3ee`).
- **Shadow-Cursed Left Arm (`+X`):** Charred obsidian corruption with branching violet cracks and two subtle shoulder/bicep rune glyphs, instantly differentiating left and right arms even at `zoom = 1.0`.
- **Asymmetric Light Equipment:** Single segmented iron pauldron + vambrace on the right arm (`-X`), balanced against the unarmored cursed hammer arm (`+X`).
- **Blacksmith Identity Anchors:** Stitched leather apron, buckled utility belt, forge tongs, hip tool pouch, and compact ember-tinted iron hammer.
- **Short Worn Cloak:** Tattered slate-black mantle linking the hood to the upper back for strong top-down silhouette contrast against stone and moss.
