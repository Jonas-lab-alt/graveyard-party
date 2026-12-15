# Region System Architecture (Phase 1.4.3)

## Overview
The Phase 1.4.3 Region Detection & Location System enables **Graveyard Blacksmith: Soul-Forger** to track the player's current world region across the XZ gameplay plane, manage region discovery within the active session, detect proximity to sealed region entrances, and drive screen-space location notifications and HUD readouts without modifying the completed Phase 1.4.1 camera or Phase 1.4.2 movement and collision pipeline.

## Core Modules
| Module | File | Responsibility |
| --- | --- | --- |
| Region Data Registry | `src/data/regions.ts` | Centralized configuration (`WORLD_REGIONS`) for all 7 world regions, polygons, bounds, entrances/exits, priorities, and locked-entrance proximity configs. |
| Region Types | `src/data/types.ts` | Type definitions (`RegionDefinition`, `LockedEntranceDef`, `LockedEntranceProximity`, `RegionDiscoverySnapshot`, `HudSnapshot`). |
| Region Detector | `src/systems/region/RegionDetector.ts` | Pure XZ polygon inclusion (`pointInPolygon`), bounding-box prefilters, nearest-edge seam fallback, `0.75u` spatial hysteresis, and locked-entrance proximity detection (`+0.85u` exit margin). |
| Discovery Tracker | `src/systems/region/DiscoveryTracker.ts` | In-memory session discovery set with timestamps and serializable snapshot helpers (`toSnapshot()` / `fromSnapshot()`). |
| Region Manager | `src/systems/RegionManager.ts` | Central orchestrator registering `WORLD_REGIONS`, evaluating player XZ coordinates once per gameplay tick, emitting `EventBus` transitions, and tracking locked-entrance proximity. |
| Compatibility Shim | `src/systems/RegionSystem.ts` | Thin re-export of `RegionManager` for backward compatibility. |
| Debug Overlay | `src/systems/RegionDebugVisualizer.ts` | Lazy-built 3D polygon outline and locked-entrance proximity ring `LineSegments` toggled exclusively by `debug:toggled`. |
| Event Bus | `src/core/EventBus.ts` | Typed transition events (`region:entered`, `region:exited`, `region:discovered`, `region:locked-entrance-nearby`, `region:changed`). |
| Location Banner UI | `src/ui/LocationNotificationUI.tsx` | Screen-space EventBus notification banner for first discovery, revisits, and sealed-entrance proximity notices. |
| Region HUD Panel | `src/ui/CurrentRegionHUD.tsx` | Fixed screen-space top-left panel showing day/phase, current region name, access state, exploration counter, and debug coordinates. |

## Frame Update Integration
1. `WorldScene.update()` runs `this.player.update(...)` (Phase 1.4.2 movement + collision resolution).
2. `WorldScene` passes the resolved `(px, pz)` coordinates to `this.regionManager.update(px, pz)`.
3. `RegionManager` queries `RegionDetector` and updates `currentRegion`, `previousRegion`, `DiscoveryTracker`, and `nearbyLockedEntrance`.
4. Events fire strictly on actual state transitions; `Engine` immediately pushes a fresh `HudSnapshot` on `region:entered` and `region:locked-entrance-nearby` alongside its ~12 Hz HUD tick.
5. Starting a new session from the title screen (`WorldScene.onEnterPlaying(true)`) resets player spawn to `(0, 4.6)` and invokes `regionManager.resetSession(0, 4.6)` without emitting startup discovery banners.
