# Phase 1.4.1 Report — Camera Follow System

## Summary
Phase 1.4.1 implemented a modular, data-driven **Orthographic Camera Follow System** (`CameraConfig` + `CameraManager` + developer-only `CameraDebugOverlay`) tailored for **Graveyard Blacksmith: Soul-Forger** (`640x360`, Nearest-Neighbor 2.5D top-down pixel art).

## Key Deliverables
1. **`src/rendering/CameraConfig.ts`**: Centralized typed configuration (`DEFAULT_CAMERA_CONFIG`), polygon-derived world bounds (`computePolygonBounds`), and debug telemetry contracts (`CameraDebugSnapshot`).
2. **`src/rendering/CameraManager.ts`**: Replaced `CameraController.ts` with a decoupled controller supporting:
   - `THREE.Object3D` target tracking (`setTarget(player.group)`).
   - Delta-time-independent exponential smoothing (`1 - Math.exp(-followSmoothing * dt)`), subtle framing offset (`followOffsetZ: -0.35`), and `maxFollowLag` cap.
   - Zoom-scaled logical screen-space dead zone (`56x36` px at `640x360`).
   - Data-driven orthographic frustum clamping (`OUTER_WORLD_POLYGON` + `1.5u` cliff margin, accounting for `sin(pitch)` vertical ground footprint and small-axis centering fallback).
   - Exact 2D pixel-grid snapping (`pixelStepX = 0.0625 / zoom`, `pixelStepZ = (0.0625 / zoom) / sin(pitch)`).
   - Zero per-frame heap allocations.
3. **`src/ui/CameraDebugOverlay.tsx` & `src/ui/HUD.tsx`**: Developer debug visualization (strictly disabled in normal gameplay, toggled via `KeyG` / `F3` / HUD bug button) showing dead zone box, camera center crosshair, player target marker, offset vector, boundary clamp highlights (`CLAMP L/R/T/B`), and live camera coordinates.
4. **Software WebGL Loop Stability Fix (`src/core/Engine.ts`)**: Added a poll cap + `requestAnimationFrame` scheduling inside `afterDraw` so software-WebGL environments (SwiftShader) never stall on unsignaled `fenceSync` calls.

## Live Playwright Verification Results (Headless Chromium + SwiftShader)
All 5 test suites passed with **zero console or page errors**:
- **Test A (Target Tracking & Smooth Follow)**: Idle drift `0.000`; smooth tracking verified across E (`+1.286`), W (`-1.397`), N (`-2.215`), S (`+2.043`), and NE diagonal (`+1.662, -1.831`).
- **Test B (Dead Zone)**: Inside dead zone (`+0.84u` move) produced `0.000` camera movement; horizontal exit (`+2.313`), vertical exit (`-1.682`), and direction reversal (`+2.017`) glided without jumps.
- **Test C (World Boundary Clamping)**: Verified at Left (`-64, 0`), Right (`64, 0`), Top (`0, -51`), Bottom (`0, 48`) at `1.0x` zoom (`clampX: [-47.5, 47.5]`, `clampZ: [-40.55, 37.55]`) and `0.72x` zoom (`clampX: [-39.72, 39.72]`, `clampZ: [-35.12, 32.12]`); visible frustum stayed strictly within `worldBounds`.
- **Test D (Pixel Alignment & Zoom)**: All sampled movement frames snapped to exact integer multiples of `pixelStepX` (`0.0625` at `1.0x`, `0.050403` at `1.24x`) and `pixelStepZ` (`0.077504` at `1.0x`, `0.062504` at `1.24x`) with residual `< 1e-4`.
- **Test E (Responsive Viewports)**: Tested at `1280x720`, `1920x1080`, `1024x768` (`1024x576` letterboxed), and `800x600` (`800x450` letterboxed); internal canvas stayed `640x360`, aspect ratio stayed `1.7778` (`16:9`), and orthographic frustum remained `40 x 22.5`.
