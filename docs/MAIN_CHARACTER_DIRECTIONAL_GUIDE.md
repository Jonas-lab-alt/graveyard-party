# MAIN CHARACTER DIRECTIONAL GUIDE — THE SHADOWBOUND

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.2 — Main Character Visual Redesign (Design Phase)  
**Coordinate Convention:** Right-handed Three.js (`+Z` = Character Front / South, `-Z` = Back / North, `-X` = Character Anatomical Right / Viewer's Left in Front View, `+X` = Character Anatomical Left / Viewer's Right in Front View).

---

## 1. Consistent 5-View Anatomical & Equipment Lock

Across **all five views**, the character's equipment placement is strictly immutable:
- **Anatomical Right (`-X`):** Iron segmented shoulder pauldron + iron forearm bracer + leather glove + belt ring.
- **Anatomical Left (`+X`):** Tattered cloak shoulder drape + **Shadow-Cursed Arm** (charred obsidian + violet runes + branching violet veins) + hip leather tool pouch + **Compact Blacksmith Hammer**.
- **Center Front (`+Z`):** Hood cavity w/ violet eyes, neck cowl, diagonal chest strap + apron + buckle + tucked tongs.
- **Center Back (`-Z`):** Pointed dark hood tail + layered tattered short cloak (`Ash Black` / `Dark Slate`).

---

## 2. View Specifications

### 2.1 Front View (Camera looking at `+Z`)
- **Head:** Pointed dark hood (`#242630`/`#454650`), small upper-right brow notch, pitch-dark face cavity (`#0A0B10`) with narrow horizontal **violet eyes** (`#9A79BA`). Layered scarf cowl around neck.
- **Left of Viewer (`-X`, Character Right):** Segmented `Old Iron` pauldron with shoulder rivet, dark sleeve, iron bracer, brown leather gloved fist.
- **Center Torso:** Diagonal leather chest strap + dual suspenders over `Worn Leather` apron (`#594638`) with notched hem; waist belt w/ steel buckle; small metal ring on `-X` hip; iron tongs tucked right of buckle (`+X`).
- **Right of Viewer (`+X`, Character Left):** Ragged cloak cap over upper shoulder, exposed **obsidian-black Shadow-Cursed Arm** with 2 violet shoulder runes + glowing cracks to hand, hip leather tool pouch, **compact hammer** angled outward-forward with `Ember Copper` face tint.
- **Lower Body:** Tucked dark slate trousers into cuffed `Worn Leather` boots on `contact_shadow`.

### 2.2 Back View (Camera looking at `-Z`)
- **Head:** Full dark hooded cowl tapering into a slightly offset **pointed hood tail** curving gently downward toward `-Z`; zero exposed hair or metal helmet plates.
- **Upper & Mid Back:** Thick layered neck shawl transitioning into the **short worn cloak** (`Ash Black` `#242630` with `Dark Slate` `#454650` vertical cloth fold streaks and jagged notched hem ending around `y ≈ 0.52u`).
- **Side Silhoutte Readability:**
  - On the **left side of back view (`+X`, Character Left):** **Shadow-Cursed Arm** and **hammer head** remain visible extending outward from under the cloak's jagged shoulder edge!
  - On the **right side of back view (`-X`, Character Right):** Edge of the **segmented iron pauldron** and iron vambrace protrude slightly past the cloak wrap.
- **Belt & Legs:** Rear strip of the leather waist belt may peek at the cloak split/side; dark trousers and back heel/cuff of leather boots visible below cloak hem.

### 2.3 Left Side View (Viewer looking at Character's Anatomical Left, `+X` Side)
- **Primary Focus — The Shadow-Cursed Blacksmith:**
  - Deep hood profile projecting forward (`+Z`) with shadowed visor edge; subtle violet eye glint visible at `~45°` but mostly tucked under hood brim.
  - Draped cowl collar cascading into jagged short cloak over upper back (`-Z`).
  - **Full Unobstructed Shadow-Cursed Arm (`+X`):** Bicep rune glyphs clearly centered on outer arm face, branching violet cracks descending through forearm into fingers gripping the wooden hammer handle.
  - **Compact Hammer:** Positioned forward-angled (`+Z`), showing side profile of steel/iron head and `Ember Copper` strike face tint.
  - **Hip Details:** Side profile of stitched `Worn Leather` tool pouch strapped cleanly on the waist belt over the notched apron side edge.
  - **Lower Profile:** Dark trousers tucked into cuffed leather boot.

### 2.4 Right Side View (Viewer looking at Character's Anatomical Right, `-X` Side)
- **Primary Focus — Practical Light Armor & Utility:**
  - Deep hood side profile (`Ash Black` / `Dark Slate`), matching left side's brow overhang and trailing hood tip at `-Z`.
  - **Segmented `Old Iron` Shoulder Pauldron:** Rounded 2-plate profile resting tightly over upper deltoid with circular rivet boss and strap clasp.
  - **Right Arm:** Dark tunic sleeve leading into riveted `Old Iron` forearm bracer and brown `Worn Leather` gloved fist.
  - **Hip & Apron Side:** Leather suspender strap + side seam of leather apron, small iron belt ring hanging at mid-hip, dark cloak sweeping behind (`-Z`).
  - **Lower Profile:** Dark trousers tucked into cuffed leather boot (identical boot silhouette to left side).

### 2.5 Top-Down Gameplay View (`Camera Pitch ~53.7°` from `+Y/+Z`, `16 px/unit`)
This is the **authoritative in-game view** (`CameraController` at `(snapX, 30, snapZ + 22)` looking down at `(snapX, 0, snapZ)`).

- **Critical Top-Down Rule (No Face Focus):**  
  Because the camera looks down at `~53.7°`, the hood crown and forward-projecting brow cover most of the face when facing North/East/West, and even when facing South (`+Z`) only a narrow dark shadow band with subtle violet eye specks shows beneath the hood lip—the face is **never** a bright cartoon focal point.
- **Primary Top-Down Visual Reads (at `~26 px` screen height):**
  1. **Silhouette Crown:** Pointed `Dark Slate`/`Ash Black` hood ridge (`#454650` top catchlight + `#070a0b` ink outline) anchors the center of the character.
  2. **Left/Right Asymmetry (`-X` vs `+X`):**
     - `-X` shoulder gleams with a crisp `Old Iron` (`#85818A`) crescent highlight (`pauldron`).
     - `+X` shoulder/arm stands out via dark obsidian surface threaded with **controlled violet veins (`#9A79BA`)** + the outward-protruding **hammer head (`#85818A` + `#B76D42`)**.
  3. **Back/Front Separation:**
     - When walking **North (`-Z`)**: The tattered short cloak (`#242630`/`#454650`) and pointed hood tail dominate the center, flanked by the iron pauldron (`-X`) and cursed arm + hammer (`+X`).
     - When walking **South (`+Z`)**: Warm `Worn Leather` apron (`#594638`), metallic belt buckle/tongs, subtle violet eye glint under the hood brim, and hammer read clearly.
     - When walking **East (`+X`) or West (`-X`)**: Moving East places the **Shadow-Cursed Arm & Hammer** facing camera-side (high-readability supernatural signature); moving West places the **Iron Pauldron & Bracer** camera-side while the hammer tip and cloak edge still frame front/back cleanly.
  4. **Grounded Presence:** `contact_shadow` (`1.45 × 1.45u` soft pixel oval) locks boots visually to flagstones and dirt trails without hover.
