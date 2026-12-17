# CHARACTER ASSET VALIDATION — THE SHADOWBOUND

**Project:** Graveyard Blacksmith: Soul-Forger  
**Phase:** 2.1.3 — Character Asset Production & Integration  
**Validation Tools:** `tsc --noEmit` (`lint_applet`), `vite build` (`compile_applet`), `node:test` (`characterAssets.test.ts`), `Engine.getAssetAuditReport()`, `Engine.getPixelArtAudit()`, and headless Chromium (`playwright-cli`)

---

## 1. Build, Typecheck & Unit Tests

| Check | Result | Notes |
| --- | --- | --- |
| `compile_applet` (`vite build`) | **PASS** | Clean bundle build with zero errors |
| `lint_applet` (`tsc --noEmit`) | **PASS** | Zero TypeScript diagnostics across `src/` |
| `npx tsx --test src/assets/character/characterAssets.test.ts` | **PASS (4/4)** | Verifies palette hexes, absence of neon/cyan/pure-white values, `2.00u` heroic height (`headRatio <= 0.26`, `legRatio >= 0.35`, slim arms), `y = 0` grounding, `+X`/`-X` asymmetry, `16×16`/`32×32` texture constraints, catalog metadata, and idempotent geometry registration |

---

## 2. Live Runtime Asset & Pixel-Art Audit (`Engine` Diagnostics)

Verified in headless Chromium (`http://localhost:3000/?autostart=1`):

- **Total Registered Entries:** `369` (`105` textures, `86` materials, `133` geometries, `45` building footprints)
- **`missingMaterialRefs`:** `[]`
- **`invalidTextureFilters`:** `[]` (`allWorldTexturesCrisp: true`)
- **`invalidColorSpaces`:** `[]` (`allColorSpacesValid: true`)
- **`unregisteredSceneMaterials`:** `[]`
- **`unusedTextures`:** `[]`
- **`unusedMaterials`:** `[]`
- **`unusedGeometries`:** `[]`
- **Logical Buffer:** `640×360` (`pixelRatio: 1`, `antialias: false`, `imageRendering: "pixelated"`, `toneMappingExposure: 1.24`)
- **Browser Console Errors / Warnings:** `0` errors, `0` warnings

---

## 3. Multi-Angle & Multi-Preset Visual Verification (`playwright-cli`)

- **Directions Inspected:** South/Front (`+Z` at spawn and beside courtyard props), East (`+X` Shadow-Cursed Arm + angled hammer), West (`-X` iron pauldron + bracer), North (`-Z` tattered cloak, rear hood tail & exposed legs).
- **Lighting Presets Verified:** **Night** (default), **Dawn**, **Dusk**, and **Overcast Day**, plus authentic **`640×360`** viewport gameplay scale and side-by-side courtyard prop comparison (`chest_body`, `forge_workbench`, `barrel`, `main_anvil`).
- **Iterative Visual Refinements Applied During QA:**
  1. Darkened `shadowbound_hood` base drapery and added `hoodCrownPeak` so top-down directional lighting preserves a sculpted dark ash-black hood silhouette rather than a flat light-grey top.
  2. Calibrated `shadowbound_iron` / `shadowbound_hammer` albedo midtones and `roughness`/`metalness` (`0.64/0.30` and `0.60/0.32`) to prevent `RoomEnvironment` + Soul Forge amber point lights from blowing out gunmetal iron into bright cream.
  3. Calibrated `hoodBrow` overhang depth and positioned `4×2` px masked violet eyes at `y = 19` on `32×32` `shadowbound_face` so the narrow violet eyes glint ominously even at exact `0°` South (`z = 4.6`) across Night and Dawn presets without appearing on back/side faces.
  4. **Proportion & World-Scale Calibration:** Kept the heroic silhouette (`head ~22%`, `torso ~33.3%`, `legs ~37%`, exposed dark slate trousers above cuffed boots, A-posed arms, `rotY = 0.42` angled hammer) and scaled overall stature cleanly to `2.00u` (`~1.04u` shoulder span) so the character stands proportionally alongside the courtyard chest (`0.62u`), workbench (`0.86u`), barrels (`0.90u`), and anvil (`1.08u`).
