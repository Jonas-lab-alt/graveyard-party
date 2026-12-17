# LIGHTING & ATMOSPHERE BASELINE — Phase 1.6 Lock

**Project:** Graveyard Blacksmith: Soul-Forger  
**Modules:** `src/data/lightingPresets.ts`, `src/rendering/lightingMath.ts`, `src/rendering/LightingRig.ts`, `src/world/AtmosphereEffects.ts`

---

## 1. Locked Time-of-Day Presets (`TIME_OF_DAY_PRESETS`)

Default startup preset: **`night`**. Cycle order (`T`): `dawn` → `day` → `dusk` → `night`.

| Preset ID | Label | HUD Phase | BG Color | Fog Color | Fog Density | Env Int. | Exposure | Hemi Int. | Key Int. | Rim Int. | Moon Opacity |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `dawn` | Dawn | Dawn | `#161b26` | `#1e2533` | `0.0086` | `0.46` | `1.22` | `1.08` | `1.48` | `0.44` | `0.24` |
| `day` | Day | Overcast Day | `#1e2833` | `#25323d` | `0.0056` | `0.56` | `1.18` | `1.24` | `1.72` | `0.48` | `0.00` |
| `dusk` | Dusk | Dusk | `#10111c` | `#171826` | `0.0078` | `0.42` | `1.24` | `0.96` | `1.38` | `0.46` | `0.68` |
| `night` | Night | Night | `#070a0d` | `#0c1316` | `0.0072` | `0.38` | `1.24` | `0.94` | `1.32` | `0.36` | `1.00` |

### Local Light Multipliers by Category
| Preset | `forge` | `torch` | `arcane` | `crystal` |
| :--- | :---: | :---: | :---: | :---: |
| `dawn` | `0.92` | `0.72` | `0.78` | `0.85` |
| `day` | `0.72` | `0.42` | `0.52` | `0.68` |
| `dusk` | `1.06` | `0.98` | `0.96` | `0.95` |
| `night` | `1.00` | `1.00` | `1.00` | `1.00` |

---

## 2. Region Atmosphere Modifiers (`REGION_ATMOSPHERE_PROFILES`)

All `7` regions compose cleanly on top of the active `TimeOfDayPreset` via `computeEffectiveLightingTargets()`:

| Region ID | Fog Density Mult | Fog Color Shift (Weight) | Ambient Tint (Weight) | Particle Mult |
| :--- | :---: | :---: | :---: | :---: |
| `soul_forge_hearth` | `0.72×` | `#1f1712` (`0.22`) | Forge Amber (`0.08`) | `1.08×` |
| `old_cemetery` | `1.04×` | `#0e1c20` (`0.18`) | Spectral Teal (`0.06`) | `1.00×` |
| `mourning_grove` | `1.16×` | `#141224` (`0.20`) | Arcane Purple (`0.07`) | `1.05×` |
| `broken_pilgrim_road` | `0.92×` | `#1a1714` (`0.14`) | Forge Amber (`0.05`) | `0.92×` |
| `forgotten_chapel` | `1.08×` | `#1a132b` (`0.22`) | Arcane Magenta (`0.08`) | `1.00×` |
| `sealed_crypt` | `1.14×` | `#140e24` (`0.24`) | Arcane Purple (`0.08`) | `1.02×` |
| `forgotten_mine` | `0.96×` | `#0c1a26` (`0.22`) | Crystal Blue (`0.08`) | `1.00×` |

---

## 3. Local Scene Point Lights & Particle Pools

- **Point Lights (`15` registered in `LightingRig`):** `2` forge lights (`WorldManager` flicker-managed), `7` warm lantern/torch lights, `5` arcane rune/chapel lights, `1` crystal light.
- **Particle Pools (`6` pools, `178` max particles in `AtmosphereEffects`):**
  1. `embers` (`30`, Forge Hearth, cull radius `34`)
  2. `smoke` (`18`, Forge Chimney, cull radius `38`)
  3. `wisps` (`46`, Grove / Chapel / Crypt purple soul wisps, global range)
  4. `motes` (`36`, Old Cemetery spectral teal motes, cull radius `48`)
  5. `crystals` (`26`, Forgotten Mine crystal shimmer dust, cull radius `44`)
  6. `dust` (`22`, Broken Pilgrim Road dust motes, cull radius `44`)
- **Transition & Immediate Snap:** Smooth exponential interpolation (`5.5` lighting / `5.0` atmosphere) during runtime transitions; `immediate = true` snaps both `LightingRig` and `AtmosphereEffects.snapToTargets()` simultaneously.
