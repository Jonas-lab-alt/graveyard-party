# PLAYER SYSTEM AUDIT — Phase 2.1.1

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.1 — Existing Player System Audit (Read-Only Audit)  
**Target Character Concept (Approved Direction):** **THE SHADOWBOUND** — *The Cursed Oath-Bound Blacksmith*  
**Status:** Audit complete; zero runtime files modified.

---

## 1. Existing Player Architecture Overview

The playable character is currently implemented as a **three-class entity stack** under `src/entities/`, configured by `src/data/playerMovementConfig.ts` and orchestrated inside `src/scenes/WorldScene.ts`.

| Component | File Path | Responsibility |
| --- | --- | --- |
| **Player Entity & Visual Rig** | `src/entities/PlayerEntity.ts` | Owns authoritative `(x, z)` world coordinates, builds the 3D articulated voxel/box-mesh blacksmith puppet + contact shadow, executes procedural walk/idle animation, triggers footstep SFX, computes local ground elevation, and applies visual transforms. |
| **Movement Controller** | `src/entities/PlayerMovementController.ts` | Reads 8-directional input from `InputManager`, normalizes diagonal axes, computes frame-rate-independent displacement, invokes `CollisionSystem`, updates smooth `facingAngle`, and maintains `'idle' \| 'moving'` state. |
| **Ground Footprint Collider** | `src/entities/PlayerCollider.ts` | Encapsulates the rotation-independent XZ circle footprint (`radius: 0.52`, `offsetX: 0`, `offsetZ: 0`, `layer: PLAYER`, `mask: ALL_STATIC_COLLISION_MASK`). |
| **Movement Configuration** | `src/data/playerMovementConfig.ts` | Defines `CollisionLayer` bitflags, `ALL_STATIC_COLLISION_MASK`, `PlayerMovementConfig`, and `DEFAULT_PLAYER_MOVEMENT_CONFIG`. |
| **Scene Orchestrator** | `src/scenes/WorldScene.ts` | Instantiates `PlayerEntity`, drives `player.update(...)` during `'playing'`, passes `(px, pz)` to `CameraController`, `LightingRig`, `RegionManager`, `InteractionSystem`, `CollisionDebugVisualizer`, and `AudioManager`. |

---

## 2. Player Entity Lifecycle & Transform Storage

- **Creation (`WorldScene` constructor, `src/scenes/WorldScene.ts:74`):**  
  `this.player = new PlayerEntity(this.scene, assets)` creates `this.group` (`THREE.Group`, `name = 'PlayerBlacksmith'`) at `(0, 0, 4.6)` (Soul Forge Hearth courtyard) and attaches it directly via `scene.add(this.group)`.
- **Session Reset (`WorldScene.onEnterPlaying`, `src/scenes/WorldScene.ts:119-128`):**  
  When entering `'playing'` from the title screen (`isNewSession = true`), `WorldScene` calls `this.player.setPosition(0, 4.6)` and snaps `CameraController` to `(0, 4.6)`. `PlayerEntity` is **not** destroyed or re-instantiated on reset. Note that `facingAngle`, `walkCycle`, and limb rotations are not reset during `onEnterPlaying(true)`.
- **Debug Placement (`WorldScene.teleportForDebug`, `src/scenes/WorldScene.ts:251-274`):**  
  Resolves point placement through `CollisionSystem.resolveMovement(x, z, radius)` and writes the resolved coordinates via `this.player.setPosition(resolved.x, resolved.z)`.
- **Disposal (`WorldScene.dispose`, `src/scenes/WorldScene.ts:382`):**  
  Calls `this.player.dispose()`, which disposes geometries pushed to `this.disposables: THREE.BufferGeometry[]`. Shared materials are owned and disposed by `AssetManager.disposeAll()`. `PlayerEntity.dispose()` does not call `this.group.removeFromParent()`.
- **Transform Ownership:**  
  - Logical ground position lives in `PlayerEntity` (`private x = 0`, `private z = 4.6`).
  - `this.group.position` mirrors `(x, 0, z)`.
  - `this.bodyPivot.position.y` holds ground elevation (`getGroundElevation()`: `0.42` if `hypot(x, z) < 8.9`, else `0.05`) plus vertical walk/idle bobbing.
  - `this.bodyPivot.rotation.y` mirrors `movementController.getFacingAngle()`.
  - `this.shadowMesh.position.y` sits at `groundY + 0.032`.
- **Single vs. Multi-Component Representation:**  
  `PlayerEntity` is currently a **monolithic hybrid facade**: physics stepping and collider parameters are delegated to `PlayerMovementController` and `PlayerCollider`, while 3D mesh assembly, animation math, surface audio checks, and world elevation queries live directly inside `PlayerEntity`.

---

## 3. Visual Representation Audit

- **Render Primitive:** Multi-part **3D articulated box-mesh puppet** inside `bodyPivot` (`THREE.Group`) with `THREE.BackSide` ink outline shells (`ink_outline_backside`) and a horizontal ground `PlaneGeometry(1.45, 1.45)` for `contact_shadow`. It does **not** use 2D billboard sprites or sprite sheets.
- **Mesh Breakdown (`src/entities/PlayerEntity.ts:37-166`):**
  1. `shadowMesh`: `1.45 × 1.45u` flat XZ plane (`RENDER_ORDER.CONTACT_SHADOW = 10`).
  2. `leftLeg` & `rightLeg`: `0.24 × 0.42 × 0.26u` hip-pivoted boxes (`bootMat`, `0x161214`) + ink shells.
  3. `torso`: `0.66 × 0.62 × 0.44u` box (`apronMat` on front `+Z` face, `tunicMat` on remaining 5 faces) + `0.76 × 0.72 × 0.54u` ink outline box.
  4. `pL` & `pR` (Shoulder Pauldrons): Symmetric `0.25 × 0.23 × 0.47u` boxes (`ironMat`) at `(±0.40, 0.94, 0)` + ink shells.
  5. `head`: `0.58 × 0.54 × 0.54u` box (`faceMat` on front `+Z` face, `helmetMat` on remaining 5 faces) + `0.68 × 0.64 × 0.64u` ink outline box.
  6. `leftArm`: `0.20 × 0.46 × 0.22u` box (`tunicMat`) at `(-0.44, 0.86, 0)` + ink shell.
  7. `rightArm`: `THREE.Group` at `(0.44, 0.86, 0)` containing `rArmMesh` (`tunicMat`), wood handle (`0.10 × 0.10 × 0.65u`, `woodMat`), and steel hammer head (`0.32 × 0.22 × 0.22u`, `steelMat`) + ink shells.
- **Scale & Proportions vs. Environment:**
  - Total character height: **`~1.60u`** (`~1.64u` including head outline shell), which equals **`~25.6–26.2 px`** vertically at the locked `16 px/unit` (`40 × 22.5u` at `640×360`, `zoom = 1.0`).
  - Shoulder-to-shoulder width: `~1.05u` (`~1.11u` with ink shells), width ~`17–18 px`.
  - Matches world scale well (`SoulForgeBuilder.ts` explicitly scales furnace/anvil to a *"1.6-unit hero"*; anvil top is `1.19u`, crates `0.8u`, stone fences `1.15u`, gate arches `3.9u`, roads `1.7–4.1u`).
- **Orientation, Pivot & Render Order:**
  - Local front faces `+Z` (`apronMat` and `faceMat` mapped to face index `4`, hammer extends forward to `z = +0.56`).
  - Pivot is bottom-center at ground contact `(x, 0, z)` with `bodyPivot` elevated to `groundY`.
  - `applyRenderOrder(this.bodyPivot, RENDER_ORDER.ACTOR)` assigns layer `16` (`BUILDINGS = 14 < ACTOR = 16 < OVERHEAD_ROOF = 18`).
- **Alignment Check Against Approved "THE SHADOWBOUND" Concept:**
  - **Matches:** Dark fantasy scale (`~1.6u`), crisp nearest-neighbor pixel aesthetic, compact blacksmith hammer, dark trousers/boots baseline, ink silhouette separation.
  - **Mismatches / Needs Redesign in Phase 2.1.2+:**
    - Uses a rigid **metallic helmet** (`player_helmet`) rather than a **deep dark hood**.
    - Uses **bright cyan visor eyes** (`#22d3ee` / `#a5f3fc`) rather than a **shadow-obscured face with subtle violet eye glow**.
    - Uses **symmetric iron pauldrons** (`pL`/`pR`) and **brown leather apron** (`player_apron`) rather than **lightweight asymmetric armor, short worn cloak, leather utility belt, and small tool pouch**.
    - Both arms (`leftArm`, `rightArm`) share identical **`player_tunic`** material with **no Shadow Curse corruption or violet rune accents**.

---

## 4. PlayerController (`PlayerMovementController`) Audit

- **Input Reading:** Calls `input.getRawMovementAxes(this.rawAxes)` (`WASD` and `Arrow` keys). Respects `config.movementEnabled`.
- **Directional & Diagonal Movement:** Supports 8 directions; normalizes diagonal vectors via `1 / Math.hypot(dx, dz)` when `config.diagonalNormalization === true` so diagonal velocity matches cardinal `8.4 u/s`.
- **Delta Time Handling:** `Engine.startLoop()` measures `performance.now()` delta and clamps `dt = Math.min(rawDt, 0.05)` to prevent collision tunneling across frame stalls or tab switches. `step()` returns idle immediately if `!hasInput || dt <= 0`.
- **Configuration (`DEFAULT_PLAYER_MOVEMENT_CONFIG`):**
  - `movementSpeed: 8.4`
  - `diagonalNormalization: true`
  - `colliderRadius: 0.52`, `colliderOffsetX: 0`, `colliderOffsetZ: 0`
  - `collisionEnabled: true`, `collisionSubsteps: 2`
  - `movementEnabled: true`, `turnSpeed: 16`
  - `collisionLayer: CollisionLayer.PLAYER (1)`, `collisionMask: ALL_STATIC_COLLISION_MASK (62)`
- **Allocation & Lifecycle:** Preallocates `rawAxes`, `effectiveCollider`, `resolutionResult`, and `stepResult` (zero per-frame heap allocations). Lacks a dedicated `reset()` method for session restarts.

---

## 5. Collision Integration Audit

- **Collider Implementation:** `PlayerCollider` (`src/entities/PlayerCollider.ts`) implements `CircleColliderParams` centered at the player's **feet in the XZ ground plane** `(playerX + offsetX, playerZ + offsetZ)` with `radius = 0.52` (`diameter = 1.04u`), completely decoupled from visual mesh bounds, vertical bobbing, and facing rotation.
- **Resolution Pipeline:**
  1. `PlayerMovementController.step()` computes `desiredDx, desiredDz` and invokes `CollisionSystem.resolveCircleMovement()`.
  2. `CollisionSystem` performs one swept broadphase `CollisionRegistry.queryNearby()` lookup, computes `adaptiveSteps = max(1, substeps, ceil(moveDist / max(0.14, r * 0.4)))`, runs `3` iterative circle-vs-`circle | aabb | obb | segment` depenetration passes (preserving wall sliding), and clamps to `OUTER_WORLD_POLYGON` inset by `WORLD_PLATEAU_EDGE_MARGIN (1.25u)` on every substep.
  3. Contact telemetry populates `CollisionSystem.debugSnapshot` for `CollisionDebugVisualizer` (`G` / `F3`).
- **Assessment:** Solid and accurate (`1.04u` footprint matches the hero's `~1.05u` shoulder span and navigates `1.7–4.1u` paths and `5.6u` gate openings smoothly). No collider size change needed.

---

## 6. Facing Direction Audit

- **Existing Capabilities:**
  - `PlayerMovementController` stores continuous `facingAngle` (radians, initialized to `0` = `+Z` / South) and `facingDirection` (`{ x: sin(angle), z: cos(angle) }`).
  - During movement, `facingAngle` rotates smoothly toward `Math.atan2(dir.x, dir.z)` using shortest-angle wrap and `Math.min(1, dt * config.turnSpeed)`.
  - `PlayerEntity.getFacingLabel()` discretizes `facingAngle` into 8 compass sectors: `'S' | 'SE' | 'E' | 'NE' | 'N' | 'NW' | 'W' | 'SW'`.
  - `PlayerEntity.update()` writes `this.bodyPivot.rotation.y = step.facingAngle`.
- **Current Limitations for Phase 2.1:**
  - Facing **only updates from movement input** (`hasInput`); there is no idle facing override, pointer/aim facing, or clean 4-way (`Up / Down / Left / Right`) cardinal state with diagonal tie-breaking/hysteresis for directional pixel-art sprites or asymmetrical limb visibility.
  - Because `bodyPivot.rotation.y` rotates the entire 3D mesh continuously, an asymmetric cursed arm flips sides in screen space when facing North vs South (natural in 3D, important to check visually for orthographic readability).

---

## 7. Input Architecture Audit

- **Implementation (`src/core/InputManager.ts`):** Listens to `window` (`keydown`, `keyup`, `blur`, `contextmenu`) and `document` (`visibilitychange`). Tracks `heldKeys` and single-frame `justPressedKeys` (cleared at frame end via `Engine` calling `input.endFrame()`). Calls `e.preventDefault()` on `Space` and `Arrow*`.
- **UI vs. Gameplay Isolation (`Engine.ts` + `GameShell.tsx`):**
  - Gameplay shortcuts (`Escape`/`P`, `M`, `G`/`F3`, `F`, `T`, `Y`) are blocked when `uiModalOpen === true`.
  - `WorldScene.update()` receives `'paused'` instead of `'playing'` whenever `uiModalOpen` is true or `gameState !== 'playing'`, preventing movement or interaction while overlays/modals are open.
  - `Engine` clears `input` on `state:changed` (away from `'playing'`) and in `setUiModalOpen()`.
  - `GameShell.tsx` uses `modalOpenRef` so `Escape` closing `WorldOverviewModal` or `DesignSystemPreviewModal` synchronously clears `engine.input` before `Engine.tick()` checks `Escape -> togglePause()`.
  - HUD buttons call `e.currentTarget.blur()` to prevent keyboard `Space`/`Enter` re-activation.
- **Limitations:** `InputManager` currently supports **keyboard only** (no pointer/mouse click or aim direction state yet; `Engine` handles `wheel` zoom separately). Transitioning `title -> playing` via `Enter`/`Space` does not explicitly call `input.clear()`, though `endFrame()` clears `justPressedKeys` and `heldKeys` does not trigger movement.

---

## 8. Camera Integration Audit

- **Implementation (`src/rendering/CameraController.ts` + `WorldScene.ts`):**
  - Uses `THREE.OrthographicCamera` (`40.0 × 22.5u` frustum at `zoom = 1.0`, matching `640×360` at `16 px/unit`), offset at `(snapX, 30, snapZ + 22)` looking at `(snapX, 0, snapZ)`, with `PIXEL_WORLD_UNIT` (`0.0625u`) focus snapping to prevent texel shimmer.
  - `WorldScene` snaps camera on `onEnterPlaying()` / `teleportForDebug()` and updates `cameraController.follow(px, pz, dt)` (exponential damp `8.5`, clamped to `CAMERA_BOUNDARY_CONFIG.cameraExtent`) every playing frame **after** `player.update()`.
- **Assessment:** Cleanly decoupled—camera tracks scalar `(px, pz)` rather than `bodyPivot`, so walk bobbing does not cause camera jitter.

---

## 9. Existing Limitations Summary

1. Visual design depicts a generic cyan-eyed helmeted smith rather than **THE SHADOWBOUND** concept.
2. `PlayerEntity` mixes transform ownership, 3D mesh assembly, procedural animation, footstep surface heuristics, and hardcoded world ground elevation (`hypot < 8.9`).
3. Character spawn `(0, 4.6)` is duplicated across 5 files; `onEnterPlaying(true)` does not reset `facingAngle` or `walkCycle`.
4. Character pixel-art textures are placed inside `EnvironmentAssetRegistry.ts` instead of a dedicated character asset module, and `player_boot` lacks a texture entry in `AssetRegistry`.
5. No sprite/animation controller or explicit 4-way (`Up / Down / Left / Right`) facing model exists yet.
