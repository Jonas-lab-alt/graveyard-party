# Time-of-Day Visual Presets — Graveyard Blacksmith: Soul-Forger

**Phase:** 1.5 — Lighting, Atmosphere & UI Foundation  
**Primary Modules:** `src/data/lightingPresets.ts`, `src/rendering/LightingRig.ts`, `src/ui/DebugVisualsPanel.tsx`

---

## 1. Design Scope

Phase 1.5 introduces **4 static/selectable visual mood presets** (`dawn`, `day`, `dusk`, `night`) in canonical order `TIME_OF_DAY_PRESET_ORDER`. In accordance with Phase 1.5 boundaries:
- **No automated time progression or gameplay clock** exists.
- **`night`** remains the canonical default presentation on startup.
- Cycling presets (`KeyT` when `debugMode === true`, or via `DebugVisualsPanel`) smoothly interpolates lighting, sky/fog tones, tone-mapping exposure, local light multipliers, and atmospheric particle/moon opacity.

---

## 2. Preset Matrix (Live Measured in `Soul Forge Hearth`)

Values below were captured in `Soul Forge Hearth` via `Engine.getLightingDiagnostics()` and `Engine.getAtmosphereDiagnostics()` after immediate preset application:

| Preset ID | Display Phase | Exposure | Hemi Intensity | Key Intensity | Rim Intensity | Effective Fog Density | Background / Fog Hex | Forge / Torch / Arcane / Crystal Mult | Target Moon Opacity |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `dawn` | `Dawn` | `1.22` | `1.08` | `1.48` | `0.44` | `0.00619` | `#161b26` / `#1e222e` | `0.92 / 0.72 / 0.78 / 0.85` | `0.24` |
| `day` | `Overcast Day` | `1.18` | `1.24` | `1.72` | `0.48` | `0.00403` | `#1e2833` / `#24303a` | `0.72 / 0.42 / 0.52 / 0.68` | `0.00` |
| `dusk` | `Dusk` | `1.24` | `0.96` | `1.38` | `0.46` | `0.00562` | `#10111c` / `#191823` | `1.06 / 0.98 / 0.96 / 0.95` | `0.68` |
| `night` | `Night` | `1.24` | `0.94` | `1.32` | `0.36` | `0.00518` | `#070a0d` / `#121415` | `1.00 / 1.00 / 1.00 / 1.00` | `1.00` |

*Note: Effective fog densities above reflect `Soul Forge Hearth`'s `0.72×` fog density multiplier applied over the preset base densities (`0.0086`, `0.0056`, `0.0078`, `0.0072`).*

---

## 3. Verification Notes

- **`day` (Overcast Day):** Preserves dark-fantasy slate contrast (`#1e2833` sky, `0.0056` base fog) while boosting key/hemisphere readability (`1.72` / `1.24`) and dimming artificial torches (`0.42×`) without blowing out highlight whites (`exposure: 1.18`).
- **`night` (Default):** Emphasizes chiaroscuro contrast between deep `#070a0d` abyss surroundings and warm Soul Forge orange (`1.0×`), spectral cemetery teal, and violet crypt wards.
- **Unit Test Coverage (`src/rendering/lightingPresets.test.ts`):** All 5 deterministic tests verify canonical preset ordering, wrap-around cycling (`dawn -> day -> dusk -> night -> dawn`), 7-region coverage, lighting differential math, and light category classification (`5/5` passing).
