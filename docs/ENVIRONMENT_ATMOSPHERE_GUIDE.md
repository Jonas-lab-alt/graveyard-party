# Environment & Atmosphere Guide — Graveyard Blacksmith: Soul-Forger

**Phase:** 1.5 — Lighting, Atmosphere & UI Foundation  
**Primary Modules:** `src/world/AtmosphereEffects.ts`, `src/data/lightingPresets.ts`, `src/rendering/lightingMath.ts`

---

## 1. Per-Region Atmospheric Profiles

`REGION_ATMOSPHERE_PROFILES` (`src/data/lightingPresets.ts`) modulates exponential fog (`THREE.FogExp2`), ambient hemisphere tinting, and particle opacity multipliers across all 7 established world regions without altering region geometry or gameplay boundaries:

| Region ID | Fog Density Mult | Fog Shift Hex | Shift Weight | Ambient Tint Weight | Particle Mult | Thematic Mood |
| --- | --- | --- | --- | --- | --- | --- |
| `soul_forge_hearth` | `0.72` | `#1f1712` | `0.22` | `0.08` (Forge Amber) | `1.08` | Clear ember sanctuary warmth |
| `old_cemetery` | `1.04` | `#0e1c20` | `0.18` | `0.06` (Spectral Teal) | `1.00` | Damp nocturnal burial mist |
| `mourning_grove` | `1.16` | `#141224` | `0.20` | `0.07` (Arcane Purple) | `1.05` | Dense twilight woodland haze |
| `broken_pilgrim_road` | `0.92` | `#1a1714` | `0.14` | `0.05` (Forge Amber) | `0.92` | Open ash-dusted stone causeway |
| `forgotten_chapel` | `1.08` | `#1a132b` | `0.22` | `0.08` (Arcane Magenta) | `1.00` | Heavy indigo ward mist |
| `sealed_crypt` | `1.14` | `#140e24` | `0.24` | `0.08` (Arcane Purple) | `1.02` | Cold deep-shadow necropolis |
| `forgotten_mine` | `0.96` | `#0c1a26` | `0.22` | `0.08` (Crystal Blue) | `1.00` | Crisp mineral quarry air |

---

## 2. Pre-Allocated Particle Pools (`178` Total Particles)

`AtmosphereEffects` pre-allocates 6 `THREE.Points` pools using typed `Float32Array` buffers (`positions`, `basePositions`, `speeds`) with `depthWrite: false` and `RENDER_ORDER.PARTICLES` (`25`):

| Pool Mode | Count | World Anchor `(X, Z)` | Cull Radius | Color / Visual Role |
| --- | --- | --- | --- | --- |
| `embers` | `30` | `(0, -2)` | `34` | Rising Soul Forge cinders |
| `smoke` | `18` | `(0, -2.75)` | `38` | Chimney soot plume drifting upward |
| `wisps` | `46` | `(16, -10)` | `72` (always active) | Spectral magenta wisps in Grove, Chapel & Crypt |
| `motes` | `36` | `(-40, -6)` | `48` | Pale teal soul motes in Old Cemetery |
| `crystals` | `26` | `(-42, 36)` | `44` | Blue mineral shimmer around Forgotten Mine |
| `dust` | `22` | `(0, 31)` | `44` | Warm ash/road dust over Broken Pilgrim Road |

- **Distance Culling:** Each frame checks squared XZ distance between `cameraController` focus `(focusX, focusZ)` and pool anchor. From Soul Forge Hearth `(0, 12)`, distant `crystals` (`26` particles) are culled (`visible = false`), keeping active drawn particles at `152 / 178`.
- **Master Toggle (`setEnabled` / `Y` in debug mode):** Immediately hides `AtmosphereEffects` group and zeroes active particle count (`activeParticles = 0`, `moonVisible = false`) without disposing or reallocating buffers.
- **Moon Disc (`SKY_MOON`):** Uses registered `moon_disc` `MeshBasicMaterial` and blends opacity against the active preset's `moonOpacity`.
