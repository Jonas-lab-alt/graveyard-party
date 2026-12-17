# PHASE 2.1.2 REPORT — MAIN CHARACTER VISUAL REDESIGN

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.2 — Main Character Visual Redesign  
**Primary Visual Anchor:** `public/assets/aistudio/Gemini_Generated_Image_02e7a1659528a069_263b5e71.jpeg`  
**Status:** **APPROVED** (User confirmed `"setuju"` on 2026-12-15; proceeding with Phase 2.1.3)

---

## 1. Work Completed

Using the verified Phase 2.1.1 audit (`PLAYER_SYSTEM_AUDIT.md`, `PLAYER_ASSET_INVENTORY.md`, `PLAYER_ARCHITECTURE_OVERVIEW.md`) and the approved concept illustration (`Gemini_Generated_Image_02e7a1659528a069_263b5e71.jpeg`), completed the full visual redesign specification for **THE SHADOWBOUND**:

1. **Identity, Silhouette & Scale Lock (`MAIN_CHARACTER_CONCEPT.md`):** Defined the hooded oath-bound blacksmith archetype, asymmetric silhouette, `~1.60u` height (`~25.6 px` at `640×360`), `~1.05u` shoulder width, `+Z` forward, bottom-center ground pivot, and `r = 0.52u` unchanged collider compatibility.
2. **Color Palette & Lighting Balance (`MAIN_CHARACTER_COLOR_PALETTE.md`):** Locked `Ash Black` (`#242630`), `Dark Slate` (`#454650`), `Worn Leather` (`#594638`), `Old Iron` (`#85818A`), `Pale Ash` (`#C1B8A6`), `Shadow Violet` (`#58416F`), `Curse Glow` (`#9A79BA`), and `Ember Copper` (`#B76D42`) with `~70/22/6/2%` ratio discipline, masked emissives, and Day/Dusk/Night contrast safeguards.
3. **Equipment Layer Breakdown (`MAIN_CHARACTER_EQUIPMENT_DESIGN.md`):** Specified deep pointed hood, void face + violet eyes, layered neck cowl, short ragged cloak, dark tunic, `-X` asymmetric segmented iron pauldron + vambrace + glove, `+X` Shadow-Cursed Arm (obsidian + bicep runes + spreading violet veins), stitched apron + cross-strap + belt + tongs + hip ring + tool pouch, tucked trousers, cuffed boots, and compact `Ember Copper`-kissed hammer.
4. **5-View Directional Reference (`MAIN_CHARACTER_DIRECTIONAL_GUIDE.md`):** Locked exact left/right handedness (`-X` iron armor arm vs. `+X` cursed hammer arm) across Front (`+Z`), Back (`-Z`), Left Side (`+X`), Right Side (`-X`), and Top-Down Gameplay (`~53.7°` pitch) views.
5. **Pixel Art & Three.js Technical Spec (`MAIN_CHARACTER_PIXEL_ART_SPEC.md`):** Defined selective `32×32` (head/face, hood, apron, cloak, cursed arm) + `16×16` (iron armor, tunic, trousers, boots, hammer) canvas specs, `NearestFilter` / `generateMipmaps = false` / `SRGBColorSpace`, and `applyGothicPixelShader` integration.
6. **10-Point Quality Review & Revision Log (`MAIN_CHARACTER_VISUAL_APPROVAL.md`):** Documented Three.js handedness alignment (`-X` vs `+X`), Night-mode dark contrast safeguards, and top-down cloak/shoulder clearance so the Shadow-Cursed Arm and hammer stay clearly visible during gameplay.

---

## 2. Key Design Decisions & Technical Compatibility

- **Retain Articulated 3D Puppet Architecture:** No switch to 2D billboard sprites. Keeping Three.js articulated `BoxGeometry`/layered meshes inside `bodyPivot` preserves real directional shadows, PMREM iron reflections, crisp `NearestFilter` pixel textures, `RENDER_ORDER.ACTOR (16)` depth sorting, and `PlayerMovementController` / `PlayerCollider` / `CameraController` stability.
- **Selective Texture Resolution Upgrade (`16×16` → `32×32` on Hero Focal Zones):** Upgrades only the face/hood, apron/belt, cloak, and Shadow-Cursed Arm to `32×32` while keeping compact limbs/iron/boots at `16×16` to avoid sub-pixel shimmering at `640×360`.
- **Anatomical Alignment (`+X` Cursed Hammer Arm, `-X` Armored Right Arm):** Matches the user's attached reference image directly and preserves the existing hammer side (`+X`) in `PlayerEntity.ts`.
- **Zero Scope Creep / Zero Runtime Edits:** `PlayerEntity.ts`, `PlayerMovementController.ts`, `PlayerCollider.ts`, `CollisionSystem.ts`, `CameraController.ts`, `WorldScene.ts`, and all existing textures/assets remain completely untouched.

---

## 3. Deliverables Created (`/docs/`)

1. `/docs/MAIN_CHARACTER_CONCEPT.md`
2. `/docs/MAIN_CHARACTER_COLOR_PALETTE.md`
3. `/docs/MAIN_CHARACTER_EQUIPMENT_DESIGN.md`
4. `/docs/MAIN_CHARACTER_DIRECTIONAL_GUIDE.md`
5. `/docs/MAIN_CHARACTER_PIXEL_ART_SPEC.md`
6. `/docs/MAIN_CHARACTER_VISUAL_APPROVAL.md`
7. `/docs/PHASE_2_1_2_REPORT.md`

---

## 4. Remaining Work (Deferred to Phase 2.1.3 After Approval)

1. Create `src/assets/character/CharacterAssets.ts` (procedural `32×32` & `16×16` crisp textures + masked emissive maps + `MaterialLibrary` / `AssetRegistry` registration).
2. Extract `src/entities/PlayerVisual.ts` implementing **THE SHADOWBOUND** articulated mesh hierarchy (`hood`, `voidFace`, `neckCowl`, `shortCloak`, `torsoApron`, `rightPauldronArm`, `leftCursedHammerArm`, `toolBeltPouches`, `trousersBoots`, `contactShadow`).
3. Wire `PlayerVisual` inside `PlayerEntity` without altering `PlayerMovementController`, `PlayerCollider`, `CollisionSystem`, or `CameraController`.
4. Verify in headless Chromium (`playwright-cli`) across all 4 presets (`Dawn`, `Day`, `Dusk`, `Night`) and `640×360` gameplay scale.

---

## 5. Approval Status

**PENDING USER APPROVAL.** Phase 2.1.3 implementation will not begin until the user reviews and approves this Phase 2.1.2 visual design specification.
