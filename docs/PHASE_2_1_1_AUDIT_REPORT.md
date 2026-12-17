# PHASE 2.1.1 AUDIT REPORT — Existing Player System

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.1 — Existing Player System Audit  
**Workflow:** Static Code Audit + Read-Only Verification (`compile_applet`, `lint_applet`, unit test suite)  
**Scope Rule Followed:** Zero gameplay code modified; zero assets deleted or replaced.

---

## 1. Executive Audit Summary

The existing Phase 1 player stack (`PlayerEntity`, `PlayerMovementController`, `PlayerCollider`, `InputManager`, `CameraController`, `CollisionSystem`, and `WorldScene` wiring) is **structurally sound, leak-free on full engine teardown, and zero-allocation inside the per-frame movement/collision path**. Transform ownership cleanly resides in `PlayerEntity` without dual-writer conflicts, `PlayerCollider` accurately tracks the character's XZ foot anchor (`radius: 0.52`), and camera/UI input gating prevents modal conflicts.

However, the current character visual implementation is a **Phase 1.1 placeholder 3D box puppet** (cyan-eyed metallic smith helmet, symmetric iron pauldrons, brown apron, identical tunic arms) whose meshes, animation, world elevation checks, and footstep heuristics are tightly coupled inside `PlayerEntity.ts`, and whose textures reside inside `EnvironmentAssetRegistry.ts`. Decoupling visuals from `PlayerEntity` and establishing a dedicated character asset module in Phase 2.1.2 will allow clean realization of **THE SHADOWBOUND** concept without risking any Phase 1 navigation, collision, or camera regressions.

---

## 2. Detailed Findings & Risk Classification

### Critical Issues
- **None (`0`)** — Movement, collision, world clamping, camera following, and WebGL pixel-art contracts are stable and verified.

### High-Priority Findings (Addressing Required for Phase 2.1.2+ Redesign)
1. **Visual Concept Mismatch (Expected Placeholder):**  
   `PlayerEntity.ts` and `EnvironmentAssetRegistry.ts` render a helmeted smith with cyan eyes (`#22d3ee`), symmetric iron pauldrons, brown apron, and identical tunic arms—missing every visual pillar of **THE SHADOWBOUND** (dark hood, obscured face + subtle violet eye glow, worn cloak, asymmetric lightweight armor, Shadow-Cursed arm with violet runes, utility belt + tool pouch).
2. **Tight Coupling / SRP Overload in `PlayerEntity.ts`:**  
   One class currently mixes transform state (`x, z`), procedural 3D box mesh building, limb animation, audio step triggers, surface material heuristics, and ground elevation math. Adding directional sprite/rig states or Shadow-Curse VFX directly here will bloat `PlayerEntity` and couple rendering changes to gameplay state.

### Medium-Priority Findings
1. **Character Assets Stored Inside Environment Registry:**  
   `player_face`, `player_apron`, `player_tunic`, and `player_helmet` are created inside `src/assets/environment/EnvironmentAssetRegistry.ts` instead of a dedicated character asset module. `player_boot` uses an untextured solid color without `AssetRegistry` metadata.
2. **Hardcoded World-Coupled Magic Numbers Inside `PlayerEntity`:**  
   - Courtyard elevation radius `hypot(x, z) < 8.9 ? 0.42 : 0.05` (`PlayerEntity.ts:264-265`) and stone footstep check (`hypot < 12 || abs(x) < 3.5`, line `234`) are hardcoded directly inside the player class.
   - Default spawn `(0, 4.6)` is duplicated across `PlayerEntity.ts`, `PlayerMovementController.ts`, `WorldScene.ts`, `RegionManager.ts`, and `GameShell.tsx`.
3. **Facing System Coupled Only to Continuous Movement Yaw:**  
   `PlayerMovementController` turns `facingAngle` smoothly (`turnSpeed = 16`) only while moving and relies on `bodyPivot.rotation.y`. An asymmetric character (cursed arm on one side, hammer in the other) or directional pixel-art sprite workflow requires an explicit cardinal/directional facing model with deterministic screen-space readability.

### Low-Priority Findings
1. **Missing `reset()` on Session Restart:**  
   `WorldScene.onEnterPlaying(true)` calls `player.setPosition(0, 4.6)` without resetting `facingAngle`, `walkCycle`, or idle limb rotations.
2. **Incomplete Parent Detach in `PlayerEntity.dispose()`:**  
   `dispose()` frees `this.disposables` geometries, but does not remove `this.group` from `scene` (safe during full `Engine.dispose()`, incomplete if an entity is ever respawned dynamically).
3. **Silent Non-Null Material Assertions (`!`):**  
   `PlayerEntity.ts:48-56` assumes all 9 `assets.getMaterial(...)!` keys exist without defensive error context.
4. **Type-Only Cycle Outside Player Stack:**  
   Across all `104` files in `src/`, static analysis found `0` runtime/player circular dependencies (only 1 type-only cycle between `data/lightingPresets.ts` and `data/types.ts`).

### Improvement Opportunities
1. Introduce `PlayerVisual` component (`src/entities/PlayerVisual.ts`) separated from `PlayerEntity` (`x, z`, controller, public getters).
2. Create dedicated `src/assets/character/` texture/material pipeline for **THE SHADOWBOUND**.
3. Provide explicit `FacingDirection` (`up | down | left | right` + 8-way angle/vector) and `PlayerEntity.reset()`.
4. Centralize `PLAYER_SPAWN_POSITION` and terrain elevation lookup in shared world/data helpers.
5. Prepare `InputManager` cleanly for future Phase 2 pointer/combat bindings without altering existing WASD/UI modal isolation.

---

## 3. Read-Only Verification Results (Actual Checks)

Executed with zero source code edits:
- **Vite Production Build (`compile_applet`):** Passed (`Build succeeded - the applet is compiled`).
- **TypeScript Diagnostics (`lint_applet` / `tsc --noEmit`):** Passed (`0` errors).
- **Automated Regression & Preset Tests (`npx --yes tsx --test src/rendering/lightingPresets.test.ts src/systems/foundationRegression.test.ts`):** Passed (`10/10` tests passing, `0` failures).
- **Static Circular Dependency Scan (`src/`):** `104` files scanned; `0` cycles in player/core/entity/system/asset modules.

---

## 4. Recommended Next Steps (Phase 2.1.2)

1. **Decide & Spec Visual Architecture for THE SHADOWBOUND (Phase 2.1.2):** Define exact proportions, pixel density (`16 px/unit`, `~26–32 px` tall), directional readability (4-way vs continuous 2.5D rig/sprite), and Shadow-Curse arm + violet rune/eye accent palette (`PALETTE` additions).
2. **Refactor Without Breaking Behavior:** Extract `PlayerVisual` and `CharacterAssets`, preserve `PlayerMovementController`, `PlayerCollider`, `CollisionSystem`, and `CameraController` untouched, and keep `PlayerEntity` API backwards-compatible with `WorldScene`.
3. **Add Visual Regression Checks:** Verify `getPixelArtAudit()` remains 100% crisp (`NearestFilter`, `SRGBColorSpace`) and `contact_shadow` / `RENDER_ORDER.ACTOR` layering holds across all 7 regions and 4 time-of-day presets.

---

## 5. Readiness Assessment for Phase 2.1.2

**READY FOR PHASE 2.1.2.**  
All existing player, movement, collision, boundary, input, asset, and camera interfaces are mapped, verified, and free of runtime/type defects. Phase 2.1.2 can safely proceed to designing and implementing **THE SHADOWBOUND** character architecture and visual overhaul.
