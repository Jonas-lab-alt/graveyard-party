# Lighting System Overview — Graveyard Blacksmith: Soul-Forger

**Phase:** 1.5 — Lighting, Atmosphere & UI Foundation  
**Primary Modules:** `src/rendering/LightingRig.ts`, `src/rendering/lightingMath.ts`, `src/data/lightingPresets.ts`, `src/world/WorldManager.ts`

---

## 1. Architecture Summary

The lighting pipeline separates **global atmosphere targets** from **scene point-light emitters** while preserving a single shadow-casting directional light for deterministic 2.5D top-down readability and zero per-frame allocations.

1. **Global Light Rig (`LightingRig`):**
   - **`hemiLight` (`THREE.HemisphereLight`):** Soft zenith-to-ground fill calibrated to avoid pitch-black unlit silhouettes while retaining dark-fantasy grit.
   - **`keyLight` (`THREE.DirectionalLight`):** Primary moonlight/sunlight key aligned along the camera-follow focus `(focusX, focusZ)`. Uses a `1024×1024` `PCFSoftShadowMap` with an orthographic shadow frustum (`±32` world units, `near = 5`, `far = 110`, `bias = -0.0005`, `normalBias = 0.022`). Automatically sets `castShadow = false` when `detectSoftwareWebGL()` reports software rendering.
   - **`rimLight` (`THREE.DirectionalLight`):** Non-shadow-casting cool rim fill that separates building roofs, trees, and player contours from darker terrain planes.
   - **Environment Map (`RendererSetup`):** Procedural `RoomEnvironment` PMREM texture (`envRT`) attached to `scene.environment` for subtle metallic highlights on ironwork, fences, anvils, and forge hardware.

2. **Local Scene Point Lights (`15` Registered Emitters):**
   `LightingRig.registerScenePointLights(scene, externalManagedLights)` traverses the built world scene once at startup and classifies all `15` point lights by region parent and hue (`classifyLocalLightCategory()`):
   - **`forge` (`2`):** Soul Forge furnace and hearth emitters (`WorldManager` retains external flicker modulation and composes with `LightingRig.getLocalLightMultiplier('forge')`).
   - **`torch` (`7`):** Roadside lanterns, cemetery torches, and gate braziers with low-amplitude dual-sine shimmer (`6.4 rad/s` + `11.2 rad/s`).
   - **`arcane` (`5`):** Mourning Grove, Forgotten Chapel, and Sealed Crypt violet rune lights with slow arcane pulse (`2.1 rad/s`).
   - **`crystal` (`1`):** Forgotten Mine cyan-blue crystal shaft light (`2.1 rad/s`).

---

## 2. Smooth Preset & Region Blending

- `computeEffectiveLightingTargets(presetId, regionId, out)` (`src/rendering/lightingMath.ts`) blends the active `TimeOfDayPreset` with the active `RegionAtmosphereProfile` into a pre-allocated `EffectiveAtmosphereTargets` struct (zero heap allocations during `update()`).
- In `LightingRig.update(dt, elapsed)`, colors, intensities, light offsets, `FogExp2` density/color, `scene.environmentIntensity`, `toneMappingExposure`, and local light multipliers interpolate exponentially (`1 - exp(-5.5 * dt)`), preventing abrupt visual snaps across region transitions or preset switches.

---

## 3. Verification Constraints Preserved

- No dynamic gameplay clock or automatic day-night cycling was introduced (`Phase 1.5` presets are manually/debug selectable only).
- Total light budget remains fixed at `1` Hemisphere + `2` Directional (only `1` shadow-caster) + `15` localized PointLights (`23,543` triangles and `161` render calls in Soul Forge Hearth under `640×360` software WebGL verification).
