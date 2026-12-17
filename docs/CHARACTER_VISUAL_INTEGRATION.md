# CHARACTER VISUAL INTEGRATION — THE SHADOWBOUND

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.3 — Character Asset Production & Integration  
**Target Entity:** `src/entities/PlayerEntity.ts`

---

## 1. Summary of `PlayerEntity.ts` Changes

Only the visual mesh assembly inside `PlayerEntity`'s constructor was replaced to instantiate **THE SHADOWBOUND** hierarchy from `AssetManager`:

- **Replaced Visuals:**
  - Removed inline placeholder `BoxGeometry` allocations, metallic smith helmet (`player_helmet`), cyan visor (`player_face`), symmetrical shoulder pauldrons (`iron_forged`), bright amber belt (`player_apron`), and dark generic leg boxes (`player_boot`).
  - Assembled the 29 modular geometries and 11 `shadowbound_*` materials (+ reused `contact_shadow` & `ink_outline_backside`) with recursive `applyRenderOrder(this.bodyPivot, RENDER_ORDER.ACTOR)` and `castShadow = true`.
- **Preserved Systems & Public Contract (Unchanged):**
  - `group` (`PlayerBlacksmith`), `bodyPivot`, `leftLeg`, `rightLeg`, `leftArm`, `rightArm`, `shadowMesh`, `x = 0`, `z = 4.6`, `walkCycle`, `isMoving`.
  - `getX()`, `getZ()`, `setPosition(x, z)`, `getCollider()`, `getMovementState()`, `getFacingAngle()`, `getFacingLabel()`, `update(...)`, `getGroundElevation()`, and `dispose()`.
  - `PlayerMovementController.ts`, `PlayerCollider.ts` (`r = 0.52u`), `CollisionSystem.ts`, `CameraController.ts`, and `WorldScene.ts` remain **completely untouched**.

---

## 2. Asymmetric Limb Mapping & Walk Swing Alignment

- **`leftLeg` (`-X`) & `rightLeg` (`+X`):** Converted to `THREE.Group` hip pivots at `(±0.172, 0.74, 0)` containing trouser upper and cuffed leather boot lower meshes, preserving `this.leftLeg.rotation.x = swing` / `this.rightLeg.rotation.x = -swing`.
- **`leftArm` (`-X` Anatomical Right Arm):** `THREE.Group` shoulder pivot at `(-0.38, 1.345, 0)` (`rotation.z = -0.06`) holding slim dark sleeve, riveted `Old Iron` forearm bracer, and `Worn Leather` gloved fist underneath the `bodyPivot`-mounted 2-tier segmented iron pauldron.
- **`rightArm` (`+X` Anatomical Left Shadow-Cursed Arm + Hammer):** `THREE.Group` shoulder pivot at `(+0.38, 1.345, 0)` (`rotation.z = 0.08`) holding the charred obsidian Shadow-Cursed Arm + hand (`shadowbound_cursed_arm`) and the angled blacksmith hammer (`rotY = 0.42, rotX = 0.16` across `shadowbound_hammer_handle`, `shadowbound_hammer_pommel`, `shadowbound_hammer_head`, `shadowbound_hammer_strike_trim`).

---

## 3. Obsolete Placeholder Cleanup

Legacy placeholder registrations (`player_face`, `player_apron`, `player_tunic`, `player_helmet`, `player_boot`) were removed from `EnvironmentAssetRegistry.ts`, `MaterialLibrary.ts`, and `AssetRegistry.ts` so zero orphaned textures or materials remain in `AssetManager`.
