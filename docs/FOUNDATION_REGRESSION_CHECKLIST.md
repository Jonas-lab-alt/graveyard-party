# FOUNDATION REGRESSION CHECKLIST — Phase 1.6 Lock

Use this checklist before and after any Phase 2+ feature branch is merged to confirm core Phase 1.1–1.6 invariants remain unbroken.

---

## 1. Automated Build, Type & Unit Test Gates
- [ ] `npm run lint` (`tsc --noEmit`) completes with **0 errors**.
- [ ] `npm run build` (`vite build`) succeeds cleanly.
- [ ] `npx --yes tsx --test src/rendering/lightingPresets.test.ts src/systems/foundationRegression.test.ts` passes **10/10** assertions.

## 2. Engine, Renderer & Pixel-Art Locks
- [ ] Internal WebGL buffer remains locked at `640 × 360` (`pixelRatio = 1`, `antialias = false`, `image-rendering: pixelated`).
- [ ] `window.__SOULFORGER_ENGINE__.getPixelArtAudit()` reports `allWorldTexturesCrisp: true` and `allColorSpacesValid: true` (zero `LinearFilter` leaks on world textures).
- [ ] Single WebGL canvas mounts once in `GameShell` (`useEffect(..., [])`); HUD state changes do not recreate the Three.js scene or reset player position.
- [ ] Browser console reports **0 errors** and **0 warnings** during title boot, gameplay, modal open/close, and preset switching.

## 3. World, Collision, Navigation & Boundaries
- [ ] `getBoundaryDiagnostics().validation.isValid === true` (`15` active cliff boundary segments, `3` locked entrances matching collider bounds, camera bounds clamped inside world).
- [ ] `getPathDiagnostics().topology.isGraphValid === true` (`15` paths, `1` connected component, `0` broken refs) and `validatePathsClearance()` reports `0` blocked paths or POIs.
- [ ] Player spawns cleanly at `(0, 4.6)` facing South (`S`) inside `Soul Forge Hearth` (`1/7 Explored`).
- [ ] 8-directional WASD/Arrow movement normalizes diagonals and slides cleanly along static colliders without penetrating buildings, props, locked gates, or cliff edges.
- [ ] Visiting `Old Cemetery`, `Mourning Grove`, and `Broken Pilgrim Road` discovers regions (`4/7 Explored`) and updates HUD/banners; approaching `Forgotten Chapel`, `Sealed Crypt`, and `Forgotten Mine` shows locked entrance state without marking locked regions as discovered.

## 4. Lighting, Atmosphere & UI Regression
- [ ] All 4 Time-of-Day presets (`Dawn`, `Day`, `Dusk`, `Night`) update lighting, fog, moon opacity, and HUD day phase cleanly; `Atmo On/Off` (`Y`) toggles particle pools cleanly.
- [ ] `Tab` / `Escape` opens and closes `WorldOverviewModal` cleanly without opening `PauseModal`.
- [ ] `P` / `Escape` toggles `PauseModal` with centered header, working Audio/Debug/Integer-Scale/Title controls.
- [ ] UI remains readable and non-overlapping at both `1440×900` desktop and `640×360` native pixel resolution.
