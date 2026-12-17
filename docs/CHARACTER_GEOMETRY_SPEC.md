# CHARACTER GEOMETRY SPECIFICATION — THE SHADOWBOUND

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.3 — Character Asset Production & Integration  
**Coordinate Convention:** Local `+Z` = Front (`facingAngle = 0`), `-Z` = Back, `-X` = Character Anatomical Right, `+X` = Character Anatomical Left, Ground Pivot `(x, 0, z)`

---

## 1. Articulated Proportions & Bounds

- **Total Standing Height:** `2.00u` (`y = 0.00u` boot sole to `y = 2.00u` `hoodCrownPeak` top — `32 px` at `16 px/u`, calibrated to nearby `0.62u` chests, `0.86u` workbenches, `0.90u` barrels, and `1.08u` forge anvil).
- **Shoulder Span:** `~1.04u` (fits cleanly inside `PlayerCollider` `radius = 0.52u`).
- **Heroic Anatomical Ratios:** Head hood `~22%` (`0.44u`), torso `~33.3%` (`0.666u`), legs `~37%` (`hipY = 0.74u`), lean arms `~0.62u` reach, with `0.271u` of dark slate trousers clearly exposed between the leather apron flap and cuffed boots.
- **Pivot Structure:** All geometries in `CharacterGeometryFactory` are centered around local `(0, 0, 0)` so attached `ink_outline_backside` shells scale symmetrically without vertical drift. Limb rotation pivots sit cleanly at anatomical hip (`y = 0.74u`, `±0.172u`) and shoulder (`y = 1.345u`, `±0.38u`) anchors.

---

## 2. Geometry Inventory (29 Registered Entries in `AssetManager`)

| Geometry Key | Dimensions (`W × H × D`) | Mount Anchor / Role |
| --- | --- | --- |
| `shadowbound_contact_shadow` | `1.62 × 1.62u` XZ plane | Grounding shadow disc (`RENDER_ORDER.CONTACT_SHADOW`) |
| `shadowbound_leg_trouser` | `0.226 × 0.415 × 0.238u` | Upper leg trouser segment inside hip-pivoted `leftLeg` & `rightLeg` |
| `shadowbound_leg_boot` | `0.244 × 0.336 × 0.28u` | Lower cuffed boot (`minY = 0.00u` on `bodyPivot` base) |
| `shadowbound_torso` | `0.548 × 0.666 × 0.357u` | Athletic chest/waist core (`y = 0.739..1.405u`, apron `+Z`, cloak `-Z`, tunic sides) |
| `shadowbound_apron_hem` | `0.393 × 0.166 × 0.043u` | Lower leather apron skirt (`y = 0.607..0.773u`) leaving trousers clear above boots |
| `shadowbound_belt_band` | `0.565 × 0.095 × 0.387u` | Waist utility belt wrap (`y = 0.88u`) |
| `shadowbound_belt_buckle` | `0.113 × 0.105 × 0.043u` | Front `+Z` `Old Iron` belt buckle |
| `shadowbound_belt_ring` | `0.083 × 0.083 × 0.042u` | `-X` hip iron tether ring |
| `shadowbound_belt_tongs` | `0.069 × 0.238 × 0.042u` | `+X` front-hip forged iron blacksmith tongs |
| `shadowbound_belt_pouch` | `0.113 × 0.172 × 0.19u` | `+X` side stitched leather tool pouch |
| `shadowbound_neck_cowl` | `0.512 × 0.131 × 0.393u` | Tapered layered scarf collar bridging torso and hood (`y = 1.417u`) |
| `shadowbound_cloak_back` | `0.595 × 0.643 × 0.089u` | Short tattered back mantle (`rotX = -0.08`, terminates `y = 0.750u` above boots) |
| `shadowbound_cloak_shoulder_cap` | `0.202 × 0.107 × 0.298u` | `+X` inner shoulder cloak drape leaving outer Shadow-Cursed Arm visible |
| `shadowbound_head_hood` | `0.428 × 0.44 × 0.428u` | Sleek pointed cloth hood body (`+Z` mapped to `shadowbound_face`) |
| `shadowbound_hood_crown_peak` | `0.262 × 0.09 × 0.274u` | Sculpted top hood crown ridge (`maxY = 2.00u`) |
| `shadowbound_hood_brow` | `0.44 × 0.06 × 0.065u` | Forward overhanging hood lip (`y = 1.899u, z = +0.196u`) sheltering eyes |
| `shadowbound_hood_tail` | `0.226 × 0.202 × 0.214u` | Angled rear pointed hood tip (`rotX = 0.48`, `-Z`) |
| `shadowbound_pauldron_upper` | `0.25 × 0.131 × 0.333u` | `-X` right shoulder upper segmented iron plate (`rotZ = 0.18`) |
| `shadowbound_pauldron_lower` | `0.226 × 0.101 × 0.286u` | `-X` right shoulder lower overlapping iron plate (`rotZ = 0.22`) |
| `shadowbound_pauldron_boss` | `0.086 × 0.086 × 0.069u` | `-X` front beveled iron pauldron strap boss |
| `shadowbound_arm_sleeve` | `0.173 × 0.321 × 0.19u` | `-X` slim dark ash tunic upper arm inside `leftArm` |
| `shadowbound_arm_bracer` | `0.196 × 0.214 × 0.214u` | `-X` riveted `Old Iron` forearm vambrace inside `leftArm` |
| `shadowbound_arm_glove` | `0.173 × 0.131 × 0.185u` | `-X` `Worn Leather` gloved fist inside `leftArm` |
| `shadowbound_cursed_arm` | `0.179 × 0.512 × 0.196u` | `+X` exposed lean charred obsidian Shadow-Cursed Arm inside `rightArm` |
| `shadowbound_cursed_hand` | `0.173 × 0.131 × 0.185u` | `+X` cursed hand gripping hammer shaft |
| `shadowbound_hammer_handle` | `0.067 × 0.067 × 0.595u` | Compact leather/ash handle angled outward (`rotY = 0.42, rotX = 0.16`) |
| `shadowbound_hammer_pommel` | `0.088 × 0.088 × 0.054u` | Iron pommel cap on handle end |
| `shadowbound_hammer_head` | `0.262 × 0.167 × 0.167u` | Proportional blacksmith hammer head (`shadowbound_hammer`) |
| `shadowbound_hammer_strike_trim` | `0.095 × 0.185 × 0.185u` | Central iron collar band framing hammer head silhouette |
