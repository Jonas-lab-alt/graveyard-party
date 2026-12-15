# Phase 1.4.4 — Route Validation Report

All routes were executed live in headless Chromium (`http://localhost:3000`) driving `PlayerEntity` through `PlayerMovementController` and `CollisionSystem` using simulated 8-directional `WASD` keyboard holds and real `RegionManager` location updates.

## 1. Live Traversal Results (Routes A–G & Auxiliary Loops)

| Route | Direction | Status | Steps | Final `(x, z)` | Distance to Target | Regions Traversed | Notes |
| :--- | :--- | :---: | :---: | :--- | :---: | :--- | :--- |
| **Route A** | Hearth -> Old Cemetery | **Verified** | 341 | `(-41.35, -0.55)` | `0.65u` | `soul_forge_hearth -> old_cemetery` | Steered around central hearth props via west stairs |
| **Route A (Return)** | Old Cemetery -> Hearth | **Verified** | 344 | `(-0.19, 3.95)` | `0.68u` | `old_cemetery -> soul_forge_hearth` | Clean return to spawn |
| **Route B** | Hearth -> Mourning Grove | **Verified** | 362 | `(41.81, 2.75)` | `0.74u` | `soul_forge_hearth -> mourning_grove` | Steered around anvil/trough via east stairs |
| **Route B (Return)** | Mourning Grove -> Hearth | **Verified** | 354 | `(0.27, 3.98)` | `0.68u` | `mourning_grove -> soul_forge_hearth` | Clean return to spawn |
| **Route C** | Hearth -> Broken Pilgrim Road | **Verified** | 314 | `(0.19, 46.41)` | `0.62u` | `soul_forge_hearth -> broken_pilgrim_road` | 0 collisions |
| **Route C (Return)** | Broken Pilgrim Road -> Hearth | **Verified** | 314 | `(-0.19, 5.19)` | `0.62u` | `broken_pilgrim_road -> soul_forge_hearth` | 0 collisions |
| **Route D** | Old Cemetery -> Forgotten Chapel | **Verified** | 411 | `(3.79, -32.88)` | `0.75u` | `old_cemetery -> forgotten_chapel` | 0 collisions; stops cleanly at forecourt |
| **Route E** | Old Cemetery -> Sealed Crypt | **Verified** | 283 | `(-40.26, -33.93)` | `0.72u` | `old_cemetery -> sealed_crypt` | 0 collisions; stops cleanly in front of stone door |
| **Route F** | Mourning Grove -> Forgotten Mine | **Verified** | 830 | `(-44.60, 34.21)` | `0.64u` | `mourning_grove -> broken_pilgrim_road -> forgotten_mine` | 0 collisions along full south bypass |
| **Route G** | Broken Pilgrim Road -> Forgotten Mine | **Verified** | 352 | `(-44.55, 34.19)` | `0.68u` | `broken_pilgrim_road -> forgotten_mine` | 0 collisions |
| **Aux 1** | Cemetery South Loop + West Tomb | **Verified** | 274 | `(-42.68, -0.27)` | `0.72u` | `old_cemetery` | 0 collisions |
| **Aux 2** | Mourning Grove East Loop | **Verified** | 353 | `(33.43, 22.18)` | `0.67u` | `mourning_grove` | 0 collisions |
| **Aux 3** | Pilgrim Shrine Spur | **Verified** | 68 | `(-9.11, 24.52)` | `0.75u` | `broken_pilgrim_road` | 0 collisions |

## 2. Locked Barrier Enforcement Tests
| Barrier | Push Direction | Final `(x, z)` | Interior Blocked? | Locked Entrance Triggered |
| :--- | :--- | :--- | :---: | :--- |
| Forgotten Chapel Portal | North (`-Z`) | `(4.00, -33.88)` | Yes (`maxZ = -34.4`) | `forgotten_chapel` |
| Sealed Crypt Gate | North (`-Z`) | `(-40.00, -36.68)` | Yes (`maxZ = -37.2`) | `sealed_crypt` |
| Forgotten Mine Barricade | South (`+Z`) | `(-45.20, 35.68)` | Yes (`minZ = 36.2`) | `forgotten_mine` |

## 3. Debug Visualizer & Runtime Verification
- HUD Debug Toggle (`Toggle Debug Coordinates` / `KeyG`): Confirmed `debugVisualizerEnabled: true`, `regionDebugVisualizerEnabled: true`, `pathDebugVisualizerEnabled: true`.
- Phase 1.4.1 Camera Zoom preserved (`initialZoom === 1`, `zoomAfter === 1`).
- Runtime Browser Console Errors: `0` console errors, `0` uncaught page errors.
