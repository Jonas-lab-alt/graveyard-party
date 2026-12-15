# Navigation System Overview — Phase 1.4.6

## 1. Module Relationship Architecture

```
Keyboard / Mouse Wheel / Window Focus
  │
  ▼
InputManager (/src/core/InputManager.ts)
  ├── Normalized WASD / Arrow axes + held-key & modal-clear safety
  │
  ▼
Engine (/src/core/Engine.ts) ◄──► GameShell (/src/ui/GameShell.tsx)
  │   (Clamps dt <= 0.05s, blocks world ticks & wheel zoom when Pause/OverviewModal active)
  ▼
WorldScene (/src/scenes/WorldScene.ts)
  ├──► PlayerEntity & PlayerMovementController (/src/entities/)
  │       ├── Reads PlayerCollider (radius 0.52 at feet)
  │       └── Calls CollisionSystem.resolveCircleMovement() (/src/systems/CollisionSystem.ts)
  │               ├── Broadphase: CollisionRegistry spatial grid (cellSize 4.0, pad 2r + 0.35)
  │               ├── Narrowphase: Circle / AABB / OBB / Segment + 3 solver iterations
  │               └── Containment: OUTER_WORLD_POLYGON clamp (margin 1.25u)
  ├──► CameraController (/src/rendering/CameraController.ts)
  │       ├── Pixel-grid snapped Orthographic follow (damping 8.5, 0.0625u snap)
  │       └── Clamped to CAMERA_BOUNDARY_CONFIG.cameraExtent [-52..52] x [-44..42], zoom [0.72..1.35]
  ├──► RegionManager & RegionDetector (/src/systems/)
  │       ├── Non-physical polygon + hysteresis region evaluation (WORLD_REGIONS)
  │       ├── First discovery tracking (unlocked regions only)
  │       └── Locked entrance proximity detection (LOCKED_ENTRANCES)
  ├──► InteractionSystem (/src/systems/InteractionSystem.ts)
  │       └── Proximity landmark & locked-gate inspection prompts (KeyE / Space)
  └──► Debug Visualizers (CollisionDebugVisualizer, RegionDebugVisualizer, PathDebugVisualizer)
          └── Toggled lazily via EventBus 'debug:toggled' (hidden & zero-cost in normal play)
```

## 2. Responsibility Boundaries

- **World Layout & Path Network (`worldLayout.ts`, `pathNetwork.ts`, `PathNetworkValidator.ts`)**: Single source of truth for road splines, junctions, and POI accessibility clearance.
- **Physical Containment (`worldBoundaries.ts`, `WorldBoundaryValidator.ts`, `WorldManager.ts`)**: Enforces 15 outer cliff segments, continuous polygon containment, 3 locked area barriers, and camera boundary validation at init.
- **UI & Feedback (`EventBus.ts`, `HUD.tsx`, `CurrentRegionHUD.tsx`, `LocationNotificationUI.tsx`, `WorldOverviewModal.tsx`)**: Decoupled from per-frame simulation; subscribes to throttled HUD snapshots and state-transition events.
