# FOUNDATION AUDIT REPORT — Phase 1.6.1

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 1.6 — Foundation QA & Visual Lock (Subphase 1.6.1 Full Foundation Audit)  
**Tech Stack:** Three.js (`^0.187.0`), TypeScript (`^7.0.2`), Vite (`^8.3.0`), React (`^19.0.1`), Tailwind CSS (`^4.3.3`)  
**Target Perspective & Resolution:** 2.5D Top-Down Orthographic (`XZ` plane), `640×360` internal logical buffer (`16 px / world unit`)  
**Audit Method:** Static codebase inspection across all 101 source files (`src/`), 64 documentation files (`docs/`), build/type configs, and unit test verification (`src/rendering/lightingPresets.test.ts`), executed prior to any Phase 1.6 code edits.

---

## 1. Executive Summary

The Phase 1.1–1.5 codebase is cleanly modularized and adheres closely to the project's technical, visual, and architectural architecture:

- **No Critical or High-severity structural blockers** were detected during static auditing.
- **Core subsystems are properly decoupled** across `src/core/`, `src/data/`, `src/assets/`, `src/rendering/`, `src/systems/`, `src/world/`, `src/entities/`, and `src/ui/`.
- **Hot-loop performance hygiene is strong**: `CollisionSystem`, `PlayerMovementController`, and `lightingMath` reuse pre-allocated scratch structs, `StaticBatcher` merges building geometries via `mergeBufferGeometries()` (which disposes source geometries on merge), and `Engine` implements a Software WebGL (`afterDraw` `fenceSync`) loop guard.
- **4 Low-severity technical/consistency items** and **2 Out-of-Scope template leftovers** were identified for verification during Phase 1.6.2–1.6.4 QA before deciding minimal, safe fixes.

---

## 2. Domain-by-Domain Audit Matrix

### 2.1 Technical & Engine Architecture (`src/core/`, `src/scenes/`)
| Component | File(s) | Status | Findings |
| :--- | :--- | :--- | :--- |
| Engine Loop & Lifecycle | `src/core/Engine.ts` | Pass (1 Low) | Coordinates `WorldScene`, `RendererSetup`, `InputManager`, `AudioManager`, `GameStateManager`, throttled ~12Hz HUD snapshots, `?autostart=1`, and `dispose()`. **Low:** Line 25 instantiates deprecated `THREE.Clock` (Three r187 emits console deprecation warning recommending `THREE.Timer` or monotonic timing). |
| State Management | `src/core/GameStateManager.ts` | Pass (1 Low) | Manages `'title' \| 'playing' \| 'paused'`, `day`, and `debugMode`. **Low:** Line 7 initializes `dayPhase: DayPhase = 'Twilight'` while `GameShell.tsx` `INITIAL_HUD` and default `LightingRig` preset use `'Night'`. `WorldScene.buildHudSnapshot()` overrides `hud.dayPhase` from `TIME_OF_DAY_PRESETS[presetId].dayPhaseLabel`, leaving `GameStateManager.getDayPhase()` stale until `setVisualPreset` / `cycleVisualPreset` is invoked. |
| Event Bus | `src/core/EventBus.ts` | Pass | Typed pub/sub for `state:changed`, `region:entered`, `region:locked-entrance-nearby`, `visual:presetChanged`, `atmosphere:toggled`, `debug:toggled`, `toast:show`. |
| Input Manager | `src/core/InputManager.ts` | Pass | Window-level WASD/Arrow + action key listeners, `justPressed` edge state cleared per frame, `input.clear()` on pause/modal open/title return. |
| Asset & Loading Managers | `src/core/AssetManager.ts`, `src/core/LoadingManager.ts` | Pass | Tracks procedural textures, materials, and geometries; `disposeAll()` cleans registered maps cleanly. |
| Procedural Audio | `src/core/AudioManager.ts` | Pass | Procedural Web Audio synthesis (footsteps, forge ambience, UI click, region chime), spatial forge volume falloff, mute toggle, clean unlock & teardown. |
| Scene Orchestrator | `src/scenes/WorldScene.ts` | Pass | Single-mount Three.js scene wiring `LightingRig`, `WorldManager`, `PlayerEntity`, `CollisionSystem`, `RegionManager`, `PathNetworkValidator`, `WorldBoundaryValidator`, `InteractionSystem`, and debug visualizers. |

### 2.2 World Design & Geometry Pipeline (`src/data/`, `src/world/`)
| Component | File(s) | Status | Findings |
| :--- | :--- | :--- | :--- |
| World Layout & Roads | `src/data/worldLayout.ts`, `src/world/TerrainBuilder.ts`, `src/world/RoadNetworkBuilder.ts` | Pass (1 Low) | `OUTER_WORLD_POLYGON` (15 vertices), 7 dithered region overlays, 15 Catmull-Rom road splines (`9` main, `3` secondary, `3` trail), 8 junctions, 7 floating abyss islets. **Low:** `TerrainBuilder.ts` (`isletBases`, `isletCaps`) and `PropsInstancer.ts` (~19 `InstancedMesh` instances) attach `InstancedMesh` instances directly to scene groups without storing them for explicit `.dispose()` in `WorldManager.dispose()` (mitigated at app unmount by `RendererSetup.dispose()` destroying the WebGL context, but explicit cleanup is cleaner). |
| Region Data | `src/data/regions.ts` | Pass | 7 canonical regions (`soul_forge_hearth`, `old_cemetery`, `mourning_grove`, `broken_pilgrim_road`, `forgotten_chapel`, `sealed_crypt`, `forgotten_mine`) with polygons, bounds, entrances/exits, lighting/environment specs, landmarks, and future Phase 2+ hooks. |
| Props & Landmarks | `src/world/PropsInstancer.ts`, `src/world/LandmarksBuilder.ts`, `src/world/SoulForgeBuilder.ts` | Pass | Seeded deterministic instancing (`9091`) with road/junction clearance enforcement (`isClearOfRoads`). `StaticBatcher` merges building geometry cleanly; `mergeBufferGeometries()` in `pixelCanvas.ts` disposes intermediate source geometries (`g.dispose()`). |

### 2.3 Asset Registry & Pixel-Art Rendering (`src/assets/`, `src/rendering/`)
| Component | File(s) | Status | Findings |
| :--- | :--- | :--- | :--- |
| Pixel-Art & Texture Rules | `src/assets/PixelArtGenerator.ts`, `src/assets/AssetRegistry.ts`, `src/rendering/RendererSetup.ts` | Pass (1 Info) | Fixed `640×360` WebGL canvas, `antialias: false`, `pixelRatio: 1`, `imageRendering: pixelated`, `SRGBColorSpace` on color textures, `NearestFilter` (`generateMipmaps = false`) enforced and auditable via `Engine.getPixelArtAudit()`. **Info:** `CollisionDebugVisualizer.ts:401-403` uses `LinearFilter` strictly on debug-only world-space `CanvasTexture` text labels (`G` debug mode) for legible monospace overlays. |
| Custom Gothic Shader & Materials | `src/assets/MaterialLibrary.ts`, `src/assets/Palette.ts` | Pass | Cohesive dark fantasy palette (`Palette.ts`), Bayer 4×4 dithered region transitions, tonal luminance stepping + view-space ink rim (`applyGothicPixelShader`). |
| Orthographic Camera | `src/rendering/CameraController.ts` | Pass | `40 × 22.5` world-unit frustum (`0.0625` world units/px = exact 16 px/unit), pixel-grid snapping (`snapX`, `snapZ`), zoom clamping `[0.72, 1.35]`, boundary clamping `[-52, 52] × [-44, 42]`, damped follow (`8.5`). |
| Lighting & Atmosphere | `src/rendering/LightingRig.ts`, `src/rendering/lightingPresets.ts`, `src/rendering/lightingMath.ts`, `src/world/AtmosphereEffects.ts` | Pass (1 Low) | 4 Time-of-Day presets (`dawn`, `day`, `dusk`, `night`), 7 region atmosphere profiles, category multipliers (`forge`, `torch`, `arcane`, `crystal`), 6 distance-culled particle pools (`178` total particles) + moon disc. **Low:** `AtmosphereEffects.update()` always lerps `moonMaterial.opacity` and pool opacities without an immediate snap path when `Engine.setVisualPreset(..., true)` is requested. |

### 2.4 Player, Collision, Region, Path & Boundary Systems (`src/entities/`, `src/systems/`)
| Component | File(s) | Status | Findings |
| :--- | :--- | :--- | :--- |
| Player Movement & Rig | `src/entities/PlayerEntity.ts`, `src/entities/PlayerMovementController.ts`, `src/entities/PlayerCollider.ts`, `src/data/playerMovementConfig.ts` | Pass | Normalized 8-directional WASD/Arrow movement (`8.4 u/s`), 2-substep circle collision (`radius = 0.52`), smooth facing interpolation, idle/walk procedural animation, grounded contact shadow. |
| Collision Engine | `src/systems/CollisionRegistry.ts`, `src/systems/CollisionSystem.ts` | Pass | Spatial hash index (`cellSize = 4.0`), static AABB/OBB/circle/segment colliders, wall-sliding resolution, layer/mask filtering (`ENVIRONMENT`, `BUILDING`, `FENCE`, `LOCKED_GATE`, `BOUNDARY`), zero per-frame allocations. |
| Region Detection | `src/systems/RegionManager.ts`, `src/systems/region/RegionDetector.ts` | Pass | Polygon containment + nearest-edge seam fallback + `0.75 u` boundary hysteresis + `0.85 u` locked-entrance exit hysteresis. Tracks discovered regions cleanly. |
| Path & Boundary Validation | `src/systems/PathNetworkValidator.ts`, `src/systems/WorldBoundaryValidator.ts`, `src/data/pathNetwork.ts`, `src/data/worldBoundaries.ts` | Pass | Startup checks across `15` paths, `26` POIs, `15` outer cliff boundary segments, `3` locked entrances, and camera boundary invariants. |
| Interaction System | `src/systems/InteractionSystem.ts` | Pass | Nearest-in-radius interactable detection, locked-gate feedback & toast emission via `EventBus`. |

### 2.5 UI & Design System (`src/ui/`, `src/index.css`, `index.html`)
| Component | File(s) | Status | Findings |
| :--- | :--- | :--- | :--- |
| UI Design System | `src/ui/design-system/*`, `src/index.css` | Pass | 12 cohesive dark-fantasy components (`Panel`, `PrimaryButton`, `SecondaryButton`, `IconButton`, `SectionHeader`, `Divider`, `IconContainer`, `StatusIndicator`, `ProgressBar`, `KeyValueDisplay`, `ToastNotice`, `Tooltip`), semantic CSS variables, `Cinzel` / `Plus Jakarta Sans` / `IBM Plex Mono` typography, reduced-motion support. |
| Game Screens & HUD | `src/ui/GameShell.tsx`, `src/ui/TitleScreen.tsx`, `src/ui/HUD.tsx`, `src/ui/CurrentRegionHUD.tsx`, `src/ui/LocationNotificationUI.tsx`, `src/ui/WorldOverviewModal.tsx`, `src/ui/PauseModal.tsx`, `src/ui/DebugVisualsPanel.tsx`, `src/ui/DesignSystemPreviewModal.tsx` | Pass (2 Low) | Single-mount WebGL container (`useEffect(..., [])`), unobstructed viewport (>=85% free), data-driven SVG World Overview Map, keyboard shortcuts (`Tab`, `Esc`, `P`, `M`, `G`, `F`, `T`, `Y`). **Low 1:** `index.html:16` body background class is `bg-[#090714]` while `index.css:5` `--ui-bg-primary` is `#090b10` (minor palette consistency detail behind `GameShell`). **Low 2:** `WorldOverviewModal.tsx:252` uses `rounded-full` for the circular Player legend marker matching the SVG player circle (intentional map-legend glyph). |

---

## 3. Severity Classification Summary

| Severity | Count | Item(s) | Recommended Action in Phase 1.6.3 |
| :--- | :---: | :--- | :--- |
| **Critical** | 0 | — | None |
| **High** | 0 | — | None |
| **Medium** | 0 | — | None |
| **Low** | 5 | 1. `THREE.Clock` deprecation warning in `src/core/Engine.ts:25`<br>2. `GameStateManager.ts:7` initial `dayPhase = 'Twilight'` vs default `'Night'` preset<br>3. Explicit `InstancedMesh.dispose()` cleanup in `WorldManager`/`TerrainBuilder`/`PropsInstancer`<br>4. `AtmosphereEffects` immediate opacity sync on `setVisualPreset(..., true)`<br>5. `index.html:16` `bg-[#090714]` vs `--ui-bg-primary: #090b10` | Apply minimal surgical fixes if verified harmless & beneficial during Phase 1.6.3 after live QA |
| **Info / Intentional** | 2 | 1. `LinearFilter` on debug-only world `CanvasTexture` text labels (`CollisionDebugVisualizer.ts:401-403`)<br>2. Circular `rounded-full` Player map legend dot (`WorldOverviewModal.tsx:252`) | Retain as intentional; document in baselines |
| **Out of Scope** | 2 | 1. Unused template packages in `package.json` (`@google/genai`, `express`, `@types/express`, `dotenv`)<br>2. Unused concept art PNGs in `public/assets/aistudio/*` | Do **not** alter `package.json` or delete reference assets during Foundation QA; record as inherited starter artifacts |

---

## 4. Baseline Verification Status (Pre-QA)

- **Unit Tests Executed (`npx --yes tsx --test src/rendering/lightingPresets.test.ts`):** **5/5 passing** (lighting preset order, cycling, 7-region atmosphere profiles, target computation, local light classification).
- **Next Required Step (Phase 1.6.2–1.6.4):** Launch headless Chromium via `playwright-cli` against the live dev server (`http://localhost:3000`) to test end-to-end integration, capture & visually inspect all **7 regions** and **4 lighting presets**, verify **`640×360`** and **`1440×900`** UI layouts, probe collision/boundary/locked-gate runtime behavior, and record real rendering/memory/FPS diagnostics.
