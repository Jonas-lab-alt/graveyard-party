# Navigation Regression Checklist — Phase 1.4.6

| Check ID | System / Phase | Regression Test Item | Affected Modules | Status |
| --- | --- | --- | --- | --- |
| REG-01 | Phase 1.4.1 (Camera) | Orthographic camera follows player smoothly and stops without jitter | `CameraController`, `WorldScene` | **PASS** |
| REG-02 | Phase 1.4.1 / 1.4.5 (Camera) | Camera clamps strictly inside `[-52..52] × [-44..42]` and zoom stays in `[0.72, 1.35]` | `CameraController`, `worldBoundaries.ts` | **PASS** |
| REG-03 | Phase 1.4.2 (Movement) | 8-directional WASD/Arrow movement runs at `8.4 u/s` with normalized diagonals | `InputManager`, `PlayerMovementController` | **PASS** |
| REG-04 | Phase 1.4.2 (Collider) | `PlayerCollider` (`r = 0.52`) tracks player feet `(playerX, playerZ)` | `PlayerCollider`, `PlayerEntity` | **PASS** |
| REG-05 | Phase 1.4.2 (Obstacles) | All 328 static colliders (`tree`, `rock`, `gravestone`, `fence`, `building`, `prop`, `ruin`, `locked_gate`, `boundary`) prevent overlap and allow wall sliding | `CollisionRegistry`, `CollisionSystem` | **PASS** |
| REG-06 | Phase 1.4.3 (Regions) | All 7 regions (`Soul Forge Hearth`, `Old Cemetery`, `Mourning Grove`, `Broken Pilgrim Road`, `Forgotten Chapel`, `Sealed Crypt`, `Forgotten Mine`) detected accurately | `RegionManager`, `RegionDetector`, `regions.ts` | **PASS** |
| REG-07 | Phase 1.4.3 (Discovery) | Seam hysteresis prevents event spam; locked regions do not unlock or mark discovered | `RegionManager`, `DiscoveryTracker`, `LocationNotificationUI` | **PASS** |
| REG-08 | Phase 1.4.4 (Paths) | `PathNetworkValidator` topology valid; `blockedPaths: []`, `blockedPois: []` | `PathNetworkValidator`, `pathNetwork.ts` | **PASS** |
| REG-09 | Phase 1.4.5 (Boundary) | `15/15` cliff perimeter segments & polygon corners contain player (`edgeEscapes: []`, `cornerEscapes: []`) | `WorldBoundaryValidator`, `WorldManager`, `CollisionSystem` | **PASS** |
| REG-10 | Phase 1.4.5 (Locked Gates) | All 3 locked barriers block interior entry while allowing approach & proximity inspection | `LOCKED_ENTRANCES`, `LandmarksBuilder`, `InteractionSystem` | **PASS** |
| REG-11 | Phase 1.4.6 (Input/Modals) | `Tab` ignored on Title, Overview modal freezes world/zoom & closes cleanly on `Esc`, Pause/contextmenu clears held keys | `GameShell`, `Engine`, `InputManager` | **PASS** |
| REG-12 | Phase 1.4.6 (Debug) | Unified debug overlays toggle ON/OFF cleanly with zero gameplay side effects | `CollisionDebugVisualizer`, `RegionDebugVisualizer`, `PathDebugVisualizer` | **PASS** |
| REG-13 | Build & Types | `vite build` (`compile_applet`) and `tsc --noEmit` (`lint_applet`) succeed with 0 errors | All TypeScript modules | **PASS** |
