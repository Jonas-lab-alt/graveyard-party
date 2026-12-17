# FOUNDATION BASELINE — Phase 1.6 Lock

**Project:** Graveyard Blacksmith: Soul-Forger  
**Status:** LOCKED (Phase 1.6 Baseline)  
**Approved Stack:** Three.js `^0.187.0` · TypeScript `^7.0.2` · Vite `^8.3.0` · React `^19.0.1` · Tailwind CSS `^4.3.3` · `lucide-react` · `motion`  
**Disallowed Technologies:** Godot, GDScript, Unity, C#, external unapproved engines.

---

## 1. Core Technical Architecture

| Layer | Canonical Module(s) | Locked Responsibility |
| :--- | :--- | :--- |
| Entry & Shell | `src/App.tsx`, `src/ui/GameShell.tsx` | Single-mount isolated WebGL container (`useEffect(..., [])`); React holds only throttled HUD snapshots & UI modal state. |
| Engine Loop | `src/core/Engine.ts` | Monotonic `performance.now()` delta clock (`dt <= 0.05s`), `requestAnimationFrame` on GPU / `afterDraw` WebGL2 `fenceSync` pacing on Software WebGL, ~12Hz HUD snapshot push, keyboard shortcuts, clean `dispose()`. |
| Renderer | `src/rendering/RendererSetup.ts` | Fixed `640×360` internal drawing buffer, `pixelRatio = 1`, `antialias = false`, `SRGBColorSpace`, `ACESFilmicToneMapping`, `imageRendering = 'pixelated'`, `RoomEnvironment` PMREM reflections, Aspect Fit & Integer Snap scaling. |
| Camera | `src/rendering/CameraController.ts` | Orthographic `40 × 22.5` frustum (`16 px / world unit`), pixel-grid snapping (`0.0625` u), zoom `[0.72, 1.35]`, damped follow (`8.5`), clamped extent `[-52, 52] × [-44, 42]`. |
| Scene & World | `src/scenes/WorldScene.ts`, `src/world/WorldManager.ts` | Coordinates lighting, world geometry/props/landmarks, player, collision, region detection, path & boundary validation, and interaction. |
| Asset & Audio | `src/core/AssetManager.ts`, `src/core/LoadingManager.ts`, `src/core/AudioManager.ts`, `src/core/EventBus.ts`, `src/core/InputManager.ts`, `src/core/GameStateManager.ts` | Procedural asset registry, Web Audio procedural soundscape with mute/spatial forge falloff, typed `EventBus`, frame-edge `InputManager`, `title / playing / paused` state machine. |

---

## 2. Locked Gameplay Foundation Subsystems

- **Player Navigation (`src/entities/PlayerEntity.ts`, `PlayerMovementController.ts`, `PlayerCollider.ts`):**
  - Speed `8.4 u/s`, diagonal normalization enabled, circle footprint collider (`radius = 0.52`, `offset = (0, 0)`), `2` minimum collision substeps, smooth facing interpolation (`turnSpeed = 16`).
- **Static Collision (`src/systems/CollisionRegistry.ts`, `CollisionSystem.ts`):**
  - Spatial hash index (`cellSize = 4.0`, `631` populated cells), `328` active static colliders (`152` circle, `78` AABB, `83` OBB, `15` cliff boundary segments), iterative depenetration (`3` solver passes) + outer polygon containment (`WORLD_PLATEAU_EDGE_MARGIN = 1.25`).
- **Region & Location System (`src/systems/RegionManager.ts`, `RegionDetector.ts`, `DiscoveryTracker.ts`):**
  - `7` world regions (`1` safe hub, `3` explorable, `3` locked), polygon containment + seam fallback, `0.75 u` boundary hysteresis, `0.85 u` locked-entrance exit hysteresis. Locked regions track proximity and banner alerts without marking as discovered until unlocked in future phases.
- **Path & Boundary Validation (`src/systems/PathNetworkValidator.ts`, `WorldBoundaryValidator.ts`):**
  - Deterministic startup graph validation (`15` paths, `1` connected component, `26` POIs) and boundary validation (`15` cliff segments, `3` locked entrances, camera clamping within world bounds).
- **Interaction (`src/systems/InteractionSystem.ts`):**
  - Radius-based nearest landmark inspection (`E` / `Space`) emitting audio + HUD toast feedback.

---

## 3. Baseline Performance & Resource Footprint (Verified Build)

Measured via `Engine.getRenderDiagnostics()` and `Engine.getPixelArtAudit()` across all 7 regions:

- **Draw Calls (`renderCalls`):** `161`
- **Rendered Triangles:** `23,543`
- **Scene Composition:** `237` static/batched meshes (`253` with debug visualizers), `42` `InstancedMesh` batches (`1,228` instances), `6` particle pools (`178` total particles, `46–152` active depending on region culling)
- **Lights:** `2` directional lights (`keyLight`, `rimLight`), `1` hemisphere light, `15` point lights (`2` forge, `7` torch, `5` arcane, `1` crystal)
- **Memory & GPU Objects:** `135–140` geometries in WebGL memory, `50` textures in WebGL memory (`97` registered logical textures, `80` materials, `281` registered procedural assets), `44–47` shader programs, `~54.2 MB` JS heap
- **Runtime Pacing:** Software WebGL fallback (`isSoftwareGl = true`) uses `fenceSync` + `80ms` pacing (~1–2 FPS on CPU SwiftShader without browser hang); hardware WebGL runs `requestAnimationFrame` (`60 FPS` target).

---

## 4. Phase 2+ Extension Readiness

Future gameplay phases (`forging`, `mining`, `combat`, `unlocking Chapel/Crypt/Mine`) MUST extend via existing `WORLD_REGIONS[i].futureHooks`, `EventBus` channels, `CollisionRegistry`, `InteractionSystem`, and `GameStateManager` rather than rewriting Phase 1.1–1.5 foundations.
