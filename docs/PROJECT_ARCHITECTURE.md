# Project Architecture — Graveyard Blacksmith: Soul-Forger

## Overview
Phase 1 establishes a clean, modular Three.js + TypeScript + Vite architecture designed for a 2.5D top-down dark fantasy pixel-art action RPG. All systems are separated by domain so future phases (combat, forging, golem automation, mining, wave defense, boss encounters) can plug in without monolithic coupling.

## Directory Structure
- `src/core/`: Lifecycle & runtime infrastructure
  - `Engine.ts`: Main game loop (`THREE.Clock` with `dt` clamped to `0.05s`), software WebGL `afterDraw` pacing, global shortcuts, throttled HUD snapshot bridge, and full resource disposal.
  - `EventBus.ts`: Typed publish/subscribe event channel (`state:changed`, `region:changed`, `interactable:nearby`, `interactable:triggered`, `audio:muteChanged`, `debug:toggled`, `toast:show`).
  - `GameStateManager.ts`: Manages `title | playing | paused` states, Day/Phase metadata (`Day 1 · Twilight`), and debug mode toggle.
  - `InputManager.ts`: Tracks `heldKeys` and edge-triggered `justPressedKeys`, provides diagonal-normalized WASD/Arrow movement axes, and clears input on window blur.
  - `AudioManager.ts`: Procedural Web Audio API synthesizer for twilight wind, distance-attenuated Soul Forge crackling, stone/dirt footsteps, and interaction/UI cues.
  - `AssetManager.ts` & `LoadingManager.ts`: Central registry and lifecycle disposal for procedural textures, materials, and geometries.
- `src/rendering/`:
  - `RendererSetup.ts`: Configures `WebGLRenderer` at fixed `640x360` logical resolution with nearest-neighbor CSS upscaling, `SRGBColorSpace`, `ACESFilmicToneMapping`, `RoomEnvironment` PMREM reflections, and `isSoftwareGl` detection.
  - `CameraController.ts`: `OrthographicCamera` (`40 × 22.5` world units = `16 px/unit`), exponential damping follow, world boundary clamping, and `0.0625`-unit pixel-grid snapping.
  - `LightingRig.ts`: Twilight moonlight `DirectionalLight` with dynamic target tracking, indigo/violet `HemisphereLight`, purple rim light, and horizon `FogExp2`.
- `src/assets/`:
  - `Palette.ts`: Curated charcoal, deep indigo, purple, blue-gray, orange, amber, and cyan color constants.
  - `PixelArtGenerator.ts`: Procedural `CanvasTexture` generator using `NearestFilter` and `generateMipmaps = false`.
  - `MaterialLibrary.ts` & `GeometryLibrary.ts`: Shared PBR materials and bottom-pivoted reusable geometries.
- `src/data/`:
  - `types.ts`: Domain interfaces for regions, landmarks, colliders, interactables, and HUD state.
  - `regions.ts`: All 7 region definitions including boundaries, access states, lighting configs, landmarks, and `futureHooks`.
  - `worldLayout.ts`: Organic outer plateau polygon, connected road network, and floating abyss islets.
- `src/world/`:
  - `TerrainBuilder.ts`, `SoulForgeBuilder.ts`, `LandmarksBuilder.ts`, `PropsInstancer.ts`, `AtmosphereEffects.ts`, `WorldManager.ts`.
- `src/systems/`:
  - `CollisionSystem.ts`, `RegionSystem.ts`, `InteractionSystem.ts`.
- `src/entities/`:
  - `PlayerEntity.ts`: Prototype Blacksmith navigation entity structured for seamless upgrade into Phase 2 `PlayerController`.
- `src/scenes/`:
  - `WorldScene.ts`: Coordinates Three.js `Scene`, world assembly, camera, player, and per-frame updates.
- `src/ui/`:
  - `GameShell.tsx`, `TitleScreen.tsx`, `HUD.tsx`, `PauseModal.tsx`.
