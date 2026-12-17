# MAIN CHARACTER EQUIPMENT DESIGN — THE SHADOWBOUND

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.2 — Main Character Visual Redesign (Design Phase)  
**Primary Visual Reference:** `public/assets/aistudio/Gemini_Generated_Image_02e7a1659528a069_263b5e71.jpeg`

---

## 1. Component-by-Component Equipment Specification

### 1.1 Hood & Shadowed Face (`Head`)
- **Design:** Deep dark draped cloth hood (`#242630` base, `#454650` crown & brow highlight) replacing the Phase 1 cylindrical/box metallic helmet.
- **Silhouette Detail:** Subtle pointed rear tip drooping gently back-left/back-center (`~0.10u` tail overhang) and a small worn notch on the upper brow fold.
- **Face Cavity:** Interior recessed/painted pure shadow void (`#0A0B10`) hiding nose, mouth, and skin completely.
- **Eyes:** Two narrow horizontal-angled **violet eyes** (`#9A79BA` inner pixel + `#58416F` 1-px outer glow) set deep inside the shadow cavity. Zero cyan visor bars (`#22d3ee` removed).
- **Neck Cowl:** Wrapped layered scarf collar (`#242630` / `#454650`) sitting cleanly at the top of the torso (`y ≈ 0.96–1.08u`) so the head-to-shoulder transition reads organically from top-down.

### 1.2 Short Worn Cloak (`Upper Back & Left Mantle`)
- **Design:** Tattered short mantle/cape draped from the neck cowl across the upper back and spilling over the **anatomical left shoulder** (above the Shadow-Cursed Arm), ending cleanly above the knees (`y ≈ 0.50–0.65u`) with notched, ragged cloth hems.
- **Top-Down Purpose:** Creates an unmistakable dark-slate cloth triangle/trapezoid from the 53.7° orthographic camera, contrasting against the brown leather apron front and iron right pauldron.
- **Avoids:** Full floor-length wizard robe (would obscure leg walk cycle and grounded boot stride).

### 1.3 Dark Layered Tunic (`Torso Underlayer`)
- **Design:** Fitted `Ash Black` (`#242630`) long-sleeved tunic visible beneath the apron neckline, chest straps, and on the upper right arm (`-X`). Subtle `Dark Slate` (`#454650`) stitched fold lines keep the dark cloth readable without clutter.

### 1.4 Lightweight Asymmetric Shoulder Armor (`-X` Anatomical Right Only)
- **Design:** Single **2-tier segmented weathered iron pauldron** (`Old Iron` `#85818A` with `#454650` recesses and `#C1B8A6` 1-px ridge highlight) worn exclusively on the **right shoulder (`-X`)**, anchored by a round iron boss pin to the diagonal leather chest strap.
- **Forearm Guard (`-X`):** Lightweight riveted iron vambrace (`Old Iron`) over the right forearm leading into a simple `Worn Leather` (`#594638`) smithing glove.
- **Symmetry Contrast:** Anatomical left shoulder (`+X`) has **zero metal armor**, allowing the tattered cloak edge and glowing Shadow-Cursed Arm to dominate that side.

### 1.5 Arms (`-X` Normal Right Arm vs. `+X` Shadow-Cursed Left Arm)
- **Right Arm (`-X`, viewer's left in Front View):** Normal layered dark sleeve + lightweight iron forearm bracer + brown leather glove.
- **Left Arm (`+X`, viewer's right in Front View — SIGNATURE FEATURE):**
  - Exposed from just below the ragged cloak shoulder mantle down to the fingers.
  - **Charred Obsidian Surface (`#14111D` / `#242630`):** Darkened, fractured texture distinct from smooth cloth.
  - **Upper Arm Runes:** Two crisp glowing **violet rune symbols** (`#9A79BA` with `#58416F` halo) etched cleanly on the outer bicep/deltoid face so they remain visible from **Front, Left Side, Back-Side, and Top-Down** angles.
  - **Spreading Curse Veins:** Jagged branching violet corruption cracks running from shoulder through forearm into the knuckles and fingers gripping the hammer.
  - **Controlled Supernatural Presence:** Subtle dark-violet rim/mist hint (restrained texture/emissive detail—no giant blinding particle sphere).

### 1.6 Blacksmith Apron, Utility Belt & Tool Pouch (`Torso & Waist`)
- **Leather Apron:** Heavy-wearing yet flexible `Worn Leather` (`#594638`) apron draped over the chest and thighs (`y ≈ 0.36–1.02u`), supported by dual shoulder suspender straps and a diagonal cross-chest strap with a small `Old Iron` buckle. Bottom hem features natural ragged/worn notches rather than a stiff rectangle.
- **Utility Belt:** Thick dark leather waist belt (`y ≈ 0.58–0.66u`) with rectangular `Old Iron` front buckle.
- **Belt Accessories (compact, zero visual clutter):**
  - **Left-of-Buckle (`-X` hip):** Small iron tether ring + compact side leather strap.
  - **Right-of-Buckle (`+X` front-hip):** Compact vertical **iron blacksmith tongs** tucked into the belt (`#85818A` handles + hinge).
  - **Left Hip (`+X` outer side):** Compact stitched **leather tool pouch** with brass/copper stud (`#B76D42` / `#85818A`) and folded leather flap.

### 1.7 Lower Body: Trousers & Worn Boots (`Legs`)
- **Trousers:** Practical `Ash Black` / `Dark Slate` cloth trousers (`0.22 × 0.24u` cross-section) tucked cleanly into mid-calf boots—slightly slimmer and cleaner than the old chunky `0.24 × 0.26u` blocks while maintaining clear leg silhouette during walk cycles.
- **Boots:** Mid-calf `Worn Leather` (`#594638`) boots with turned-over top cuffs and dark soles (`#242630`), grounded neatly on the `contact_shadow`. No knee plates or oversized armored greaves.

### 1.8 Compact Blacksmith Hammer (`Held in +X Shadow-Cursed Hand`)
- **Orientation & Placement:** Held cleanly in the **Shadow-Cursed Left Hand (`+X`)**, angled forward and slightly outward (`+Z` / `+X`) so the hammer silhouette never clips the torso or legs.
- **Dimensions:** Compact, balanced tool-weapon (`handle ~0.58u` length in `Worn Leather` / dark ash wood with iron pommel cap; head `~0.30 × 0.20 × 0.20u` in `Old Iron` `#85818A` chamfered block).
- **Signature Blacksmith Detail:** Subtle **Ember Copper (`#B76D42`)** heat-scorch / glowing forge residue painted cleanly along the hammer's beveled striking face and lower edge—linking the character visually to the Soul Forge without turning it into a giant fantasy warhammer.
