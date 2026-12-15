# Navigation QA Report — Phase 1.4.6

**Project:** Graveyard Blacksmith: Soul-Forger  
**Date:** December 14, 2026  
**Environment:** Three.js + TypeScript + Vite (`http://localhost:3000`, Headless Chromium with ANGLE/SwiftShader)

---

## 1. Systems Audited & Tested

- `InputManager` (`/src/core/InputManager.ts`)
- `PlayerMovementController`, `PlayerEntity`, `PlayerCollider` (`/src/entities/`)
- `CollisionSystem`, `CollisionRegistry` (`/src/systems/`)
- `CameraController`, `RendererSetup` (`/src/rendering/`)
- `RegionManager`, `RegionDetector`, `DiscoveryTracker` (`/src/systems/`)
- `PathNetworkValidator`, `WorldBoundaryValidator` (`/src/systems/`)
- `CollisionDebugVisualizer`, `RegionDebugVisualizer`, `PathDebugVisualizer` (`/src/systems/`)
- `Engine`, `WorldScene`, `GameShell`, `HUD`, `WorldOverviewModal` (`/src/core/`, `/src/scenes/`, `/src/ui/`)

---

## 2. QA Test Scenarios & Results

| ID | Category | Scenario | Result | Observed Evidence |
| --- | --- | --- | --- | --- |
| QA-M1 | Movement | 4 cardinal directions (`W`, `S`, `A`, `D`) | **PASS** | Exact speed `8.4000 u/s` across all 4 cardinals |
| QA-M2 | Movement | 4 diagonal directions (`W+D`, `W+A`, `S+D`, `S+A`) | **PASS** | Normalized unit vector (`dirNorm = 1.0`), speed `8.4000 u/s` |
| QA-M3 | Movement | Delta-time & low-FPS step stability | **PASS** | `Engine.ts` caps `dt <= 0.05s`; max step `0.42u` with adaptive substeps |
| QA-M4 | Movement | Input release & rapid direction reversals | **PASS** | `isMoving: false`, zero residual drift after key release |
| QA-M5 | Movement | Player collider alignment at character feet | **PASS** | `PlayerCollider` centered at `(playerX, playerZ)` (`offset = 0,0`, `radius = 0.52`) |
| QA-M6 | Input / UI | Window `blur`, `contextmenu`, `Pause`, & `Tab` Overview Modal | **PASS** *(after fix)* | Held keys clear on pause, blur, contextmenu, and modal open; `Tab` ignored on Title |
| QA-M7 | Viewport | Dynamic viewport resize (`1280x720` ↔ `960x540`) | **PASS** | Canvas scales cleanly (`960×540`) preserving 16:9 aspect |
| QA-C1 | Collision | All 9 static collider tags (`tree`, `rock`, `gravestone`, `fence`, `building`, `locked_gate`, `prop`, `ruin`, `boundary`) | **PASS** | `328/328` colliders active; zero interior overlap; wall sliding verified |
| QA-C2 | Paths | Primary, secondary, trail splines & POI approaches | **PASS** | `PathNetworkValidator`: `isGraphValid: true`, `blockedPaths: []`, `blockedPois: []` |
| QA-C3 | Boundary | 15/15 perimeter cliff edges & 15/15 polygon corners | **PASS** | `edgeEscapes: []`, `cornerEscapes: []`, `blockedAtAllEdges: true` |
| QA-C4 | Locked Gates | `chapel_portal_entrance`, `crypt_doors_entrance`, `mine_tunnel_entrance` | **PASS** | Stopped at `(4, -33.88)`, `(-40, -36.68)`, `(-46, 35.68)`; proximity detected |
| QA-R1 | Camera | Follow smoothness, settle, & `CAM_BOUNDS` clamping | **PASS** | Monotonic damping settle; clamped strictly to `[-52..52] × [-44..42]` |
| QA-R2 | Regions | All 7 regions, seam hysteresis, & first discovery | **PASS** | `0` seam transition spam; locked regions stay undiscovered until unlocked |
| QA-D1 | Debug Overlay | Toggle ON/OFF (`KeyG` / `F3` / HUD Bug button) | **PASS** | All 3 overlays toggle cleanly; hidden and zero-cost when OFF |

---

## 3. Bugs Found & Fixed

| Bug ID | Severity | Description | Fix Applied |
| --- | --- | --- | --- |
| BUG-01 | Medium | Pressing `Tab` on Title screen queued `overviewOpen = true`, and opening World Overview Modal during play left player movement, interactables, and mouse-wheel zoom active underneath. | Ignored `Tab` unless `gameState === 'playing'`, closed Overview on `Escape` / return to title, added `Engine.setUiModalOpen()` to clear held keys and pause world/zoom input while modal is open (`/src/ui/GameShell.tsx`, `/src/core/Engine.ts`). |
| BUG-02 | Medium | Pausing (`P` / `Esc`) or opening a browser `contextmenu` while holding movement keys left keys inside `InputManager.heldKeys`. | Added `InputManager.clear()`, attached `contextmenu` clear listener, and cleared input on `state:changed` whenever leaving `'playing'` (`/src/core/InputManager.ts`, `/src/core/Engine.ts`). |
| BUG-03 | Low | `Engine.dispose()` removed `window` `resize` listener but did not remove `container`'s `wheel` listener or clean up `window.__SOULFORGER_ENGINE__`. | Stored `container` on `Engine` and removed the `wheel` listener + dev global reference in `dispose()` (`/src/core/Engine.ts`). |
| BUG-04 | Low/Med | `CollisionSystem.resolveCircleMovement()` broadphase query used `pad = r + 0.35`, slightly smaller than full iterative push diameter (`2r`). | Expanded broadphase `pad` to `r * 2 + 0.35` (`/src/systems/CollisionSystem.ts`). |

---

## 4. Non-Blocking Observations (Out of Scope / No Code Change Required)

- **OBS-01 (Low)**: `WorldManager.resolveRegionId()` tags static `ColliderBox.regionId` metadata using `WORLD_REGIONS` array order rather than descending `priority`, and 5 `WORLD_REGIONS` trigger polygons visually extend 1–3u outside `OUTER_WORLD_POLYGON`. Neither impacts gameplay (`RegionManager` uses priority sorting and `CollisionSystem` enforces `OUTER_WORLD_POLYGON` physically). Left unchanged per Section A rule 7.
- **OBS-02 (Low — Environment)**: Headless Chromium ANGLE/SwiftShader renders at ~2.5 FPS software frame times (~350–400ms per frame), whereas `Engine.ts` caps physics `dt <= 0.05s` to protect collision integrity.
