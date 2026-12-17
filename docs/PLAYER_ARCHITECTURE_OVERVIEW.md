# PLAYER ARCHITECTURE OVERVIEW — Phase 2.1.1

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.1 — Existing Player System Audit  

---

## 1. Component Relationship Map

```text
  Browser Events (keydown / keyup / blur / visibilitychange)
         │
         ▼
  ┌──────────────┐       (UI modal / Pause gating)       ┌──────────────┐
  │ InputManager │◄──────────────────────────────────────│  GameShell   │
  └──────┬───────┘                                       │   & Engine   │
         │ heldKeys / justPressedKeys                    └──────┬───────┘
         ▼                                                      │ dt (clamped ≤0.05s),
  ┌──────────────────────────────────────────────────────┐      │ elapsed, gameState
  │                     WorldScene                       │◄─────┘
  └──┬──────────┬──────────────┬─────────────┬───────────┘
     │          │              │             │
     │ updates  │ reads (px,pz)│ queries     │ updates
     ▼          ▼              ▼             ▼
┌─────────┐ ┌──────────┐ ┌───────────┐ ┌────────────────────┐
│ Player  │ │ Camera   │ │ Region &  │ │ LightingRig &      │
│ Entity  │ │Controller│ │Interaction│ │ CollisionDebugViz  │
└────┬────┘ └──────────┘ │ Systems   │ └────────────────────┘
     │                   └───────────┘
     ├──► PlayerMovementController ──► PlayerCollider ──► CollisionSystem ──► CollisionRegistry
     │         (step -> MovementStepResult)                 (resolveCircleMovement + polygon clamp)
     ├──► Three.js Scene Graph (group -> shadowMesh + bodyPivot -> limb meshes + ink shells)
     └──► AudioManager.playFootstep(onStone)
```

---

## 2. Responsibility Matrix & Transform Ownership

| Component | Owns | Does NOT Own |
| --- | --- | --- |
| **`PlayerEntity`** | **Primary transform authority (`x, z`, `group.position`, `bodyPivot.position.y`, `bodyPivot.rotation.y`)**, 3D puppet meshes, walk/idle animation timers, elevation query (`getGroundElevation`), `AudioManager` footstep trigger. | Raw collision grid, keyboard listeners, camera frustum, HUD state. |
| **`PlayerMovementController`** | Movement configuration (`PlayerMovementConfig`), `PlayerCollider`, movement state (`'idle' \| 'moving'`), continuous `facingAngle` & `facingDirection`, input axis normalization, step scratch buffers. | Authoritative `(x, z)` persistence across resets, Three.js scene objects, rendering. |
| **`PlayerCollider`** | Physical XZ ground-footprint circle parameters (`radius`, `offsetX`, `offsetZ`, `layer`, `mask`, `enabled`). | Visual bounding box, mesh rotation, collision solver loop. |
| **`InputManager`** | `heldKeys` and single-frame `justPressedKeys` state, scroll prevention, blur/visibility cleanup. | Movement speed, UI modal state, game phase transitions. |
| **`CollisionSystem`** | Spatial-grid broadphase query, adaptive substepping, iterative depenetration, `OUTER_WORLD_POLYGON` edge clamping, `CollisionDebugSnapshot`. | Player entity transform (`x, z` returned in `outResult` for `PlayerEntity` to apply). |
| **`CameraController`** | Orthographic camera frustum, `focusX / focusZ` damping, `PIXEL_WORLD_UNIT` snapping, camera clamp extent. | Player transform (reads scalar `(px, pz)` passed by `WorldScene`). |

### Transform Conflict Verification
- **Confirmed: No dual-system position conflict exists.**
- Only `PlayerEntity` stores and writes `this.x`, `this.z`, `this.group.position`, and `this.bodyPivot`.
- `PlayerMovementController.step(this.x, this.z, ...)` is pure with respect to origin coordinates and returns `MovementStepResult` for `PlayerEntity` to apply.
- Only two external call paths mutate player position, both via `PlayerEntity` inside `WorldScene`:
  1. Gameplay tick: `WorldScene.update()` → `player.update()`
  2. Session reset / debug teleport: `WorldScene.onEnterPlaying(true)` / `WorldScene.teleportForDebug()` → `player.setPosition(x, z)`

---

## 3. Per-Frame Execution Flow (`gameState === 'playing'` & `!uiModalOpen`)

1. **`Engine.startLoop()` (`src/core/Engine.ts:310-396`):**
   - Computes `rawDt` via `performance.now()`, clamps `dt = Math.min(rawDt, 0.05)`, accumulates `elapsedTimeSec`.
   - Processes global hotkeys (`Escape`/`P`, `M`, `G`/`F3`, `F`, `T`, `Y`) only if `!this.uiModalOpen`.
   - Calls `this.worldScene.update(dt, elapsed, effectiveState, this.input, this.audio)`.
2. **`WorldScene.update()` (`src/scenes/WorldScene.ts:298-327`):**
   - Calls `this.player.update(dt, elapsed, input, this.collision, audio)`:
     1. Calls `movementController.step(x, z, dt, input, collision)`:
        - `readInputDirection(input)` reads `WASD`/`Arrows` and normalizes diagonals.
        - If idle or `dt <= 0`, sets `state = 'idle'` and returns unchanged `(x, z)`.
        - If moving, computes `desiredDx, desiredDz`, resolves via `collision.resolveCircleMovement()`, and smoothly turns `facingAngle`.
     2. `PlayerEntity` stores `this.x = step.x`, `this.z = step.z`, updates limb swings / idle damp, plays footstep SFX if moved `> 0.001u`, computes `groundY`, applies `bodyPivot.position.y`, `shadowMesh.position.y`, `group.position.set(x, 0, z)`, and `bodyPivot.rotation.y = step.facingAngle`.
   - Reads updated `(px, pz)` from `this.player.getX()` / `getZ()` and sequentially updates:
     - `cameraController.follow(px, pz, dt)`
     - `lighting.followTarget(px, pz)`
     - `regionManager.update(px, pz)`
     - `lighting.setRegion(currentRegion.id)`
     - `interactionSystem.update(px, pz)`
     - `collisionDebug.update(...)` *(if debug mode enabled)*
     - `audio.updateSpatialForgeVolume(hypot(px, pz), dt)`
     - `interactionSystem.triggerActive()` on `KeyE` or `Space`.
3. **`Engine.startLoop()` post-update:**
   - Renders `worldScene.scene` using `cameraController.camera`.
   - Clears single-frame pressed keys via `this.input.endFrame()`.
   - Pushes `HudSnapshot` (`playerX`, `playerZ`, `facingLabel`) to React `GameShell` at `~12 Hz` (`0.085s`) or immediately on region/toast events.

---

## 4. Dependency Overview

- **Static Import Graph Verification:** Checked all `104` TypeScript files in `src/`. There are **zero circular dependencies** involving `PlayerEntity`, `PlayerMovementController`, `PlayerCollider`, `InputManager`, `CameraController`, `CollisionSystem`, or `WorldScene`. (The sole cycle across the codebase is type-only between `src/data/lightingPresets.ts` and `src/data/types.ts`.)
- **Coupling Observations:**
  - `PlayerEntity` directly imports `AssetManager`, `AudioManager`, `InputManager`, `CollisionSystem`, `PlayerMovementConfig`, and `RENDER_ORDER`.
  - `PlayerEntity` embeds world-layout assumptions (`hypot(x, z) < 8.9` hearth platform height, `hypot(x, z) < 12 || abs(x) < 3.5` stone floor audio).

---

## 5. Recommended Target Architecture for Phase 2.1.2+

To implement **THE SHADOWBOUND** redesign cleanly while preserving Phase 1.1–1.6 stability (`CameraController`, `CollisionSystem`, `PlayerMovementController` physics, `RegionManager`):

1. **Preserve Transform & Collision Contracts:**
   - Keep `PlayerEntity` (`getX()`, `getZ()`, `setPosition()`, `getCollider()`, `getFacingLabel()`, `getFacingAngle()`, `getMovementState()`) as the public API consumed by `WorldScene`.
   - Keep `PlayerMovementController` + `PlayerCollider` (`radius = 0.52`) intact; add only an optional `reset(facingAngle = 0)` helper for clean session restarts.
2. **Separate Visual Rig / Renderer from Entity Logic:**
   - Extract visual construction, materials/textures, Shadow-Curse arm details, cloak/hood geometry or directional pixel-art sprite rig, and animation state updates into a dedicated **`PlayerVisual`** (e.g., `src/entities/PlayerVisual.ts`) owned by `PlayerEntity`.
   - Keep `PlayerEntity` responsible only for transform coordination, delegating `step()` to `PlayerMovementController`, passing movement/facing/elevation state to `PlayerVisual`, and triggering audio/events.
3. **Formalize Facing Direction Contract:**
   - Represent facing explicitly with both continuous angle/vector (for aiming/3D orientation if needed) and deterministic cardinal/4-way or 8-way direction (`up | down | left | right` + diagonal resolution) so pixel-art readability and asymmetrical Shadow-Cursed arm silhouettes stay legible from the top-down orthographic camera.
4. **Separate Character Assets from Environment Registry:**
   - Move player texture/material builders out of `EnvironmentAssetRegistry.ts` into a dedicated `src/assets/character/` module invoked by `PixelArtGenerator` and indexed in `AssetRegistry`.
5. **Decouple World Ground Elevation & Spawn Constant:**
   - Centralize `PLAYER_SPAWN_POS = { x: 0, z: 4.6 }` in `data/` and pass or query ground elevation (`getGroundElevationAt(x, z)`) cleanly rather than hardcoding courtyard radii inside `PlayerEntity`.
