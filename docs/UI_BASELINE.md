# UI & DESIGN SYSTEM BASELINE — Phase 1.6 Lock

**Project:** Graveyard Blacksmith: Soul-Forger  
**Modules:** `src/index.css`, `src/ui/design-system/*`, `src/ui/GameShell.tsx`, `src/ui/TitleScreen.tsx`, `src/ui/HUD.tsx`, `src/ui/CurrentRegionHUD.tsx`, `src/ui/LocationNotificationUI.tsx`, `src/ui/WorldOverviewModal.tsx`, `src/ui/PauseModal.tsx`, `src/ui/DebugVisualsPanel.tsx`, `src/ui/DesignSystemPreviewModal.tsx`

---

## 1. Locked Design Tokens (`src/index.css`, `src/ui/design-system/tokens.ts`)

| Token Category | CSS Variable / Class | Locked Value |
| :--- | :--- | :--- |
| Primary Canvas/Backdrop | `--ui-bg-primary` (`index.html` & `GameShell`) | `#090b10` |
| Panel Surfaces | `--ui-panel-bg`, `--ui-panel-elevated`, `--ui-panel-inset` | `rgba(13,16,24,0.94)` / `rgba(20,25,36,0.96)` / `rgba(8,10,16,0.92)` |
| Iron & Bronze Borders | `--ui-border-primary`, `--ui-border-secondary`, `--ui-border-accent` | `#465061`, `#29303d`, `#c78336` |
| Text Hierarchy | `--ui-text-primary`, `--ui-text-secondary`, `--ui-text-muted` | `#f1f5f9`, `#cbd5e1`, `#94a3b8` |
| Semantic Accents | `--ui-accent-bronze`, `ember`, `arcane`, `spectral` | `#e09f45`, `#f97316`, `#c084fc`, `#2dd4bf` |
| Status Colors | `success`, `warning`, `danger`, `disabled` | `#2dd4bf`, `#fbbf24`, `#f87171`, `#64748b` |
| Display Font | `.font-display` | `'Cinzel', Georgia, serif` |
| Body Font | `--font-body` | `'Plus Jakarta Sans', system-ui, sans-serif` |
| HUD Monospace | `.font-mono-hud` | `'IBM Plex Mono', ui-monospace, monospace` (`tabular-nums`) |
| Corner Radius & Focus | `--ui-radius-sm`, `--ui-radius-md`, `--ui-focus-ring` | `2px`, `4px`, `#fbbf24` |

---

## 2. Locked Design-System Primitives (`src/ui/design-system/`)

12 standardized components exported via `src/ui/design-system/index.ts`:
- `Panel` (`default | elevated | inset | modal`, optional `ornateCorners`)
- `PrimaryButton`, `SecondaryButton`, `IconButton`
- `SectionHeader` (`left | center` alignment, optional `kicker`, `subtitle`, `rightSlot`, divider)
- `Divider`, `IconContainer`, `StatusIndicator` (`safe | explorable | locked | active | disabled`)
- `ProgressBar`, `KeyValueDisplay`, `ToastNotice`, `Tooltip`

---

## 3. Screen & Overlay Architecture

| Screen / Overlay | Trigger / Condition | Verified Baseline Behavior |
| :--- | :--- | :--- |
| `TitleScreen` | `gameState === 'title'` | Custom SVG crest (anvil + crescent + flame), `"Graveyard Blacksmith: Soul-Forger"`, `"Enter World"` CTA (`Enter` / `Space` / Click), `?autostart=1` bypasses cleanly. |
| `HUD` + `CurrentRegionHUD` | `gameState !== 'title'` | Top-left location card (`max-w-[340px]`, untruncated at `640×360` & `1440×900`), top-right compass/Map/Debug/Fullscreen/Audio/Pause controls, bottom controls hint, interaction prompt (`E`), collapsible `Regions` atlas, >= 85% viewport unobstructed. |
| `LocationNotificationUI` | `region:entered` / `region:locked-entrance-nearby` | Smooth `motion` banner (`discovered` 3.6s, `revisit` 2.2s, `locked` 2.8s with 4.5s per-gate cooldown), respects `prefers-reduced-motion`. |
| `WorldOverviewModal` | `Tab` or `Map` button (`playing`) | Shared `WORLD_REGIONS` / `WORLD_ROADS` SVG schematic with live player marker; closes cleanly on `Tab` / `Escape` / `X` without triggering `PauseModal`; debug click-to-teleport when `debugMode === true`. |
| `PauseModal` | `P` / `Esc` / Pause button (`playing`) | Centered header, Resume, Audio Mute toggle, Debug & Visual Controls toggle, `640×360` Pixel Scaling (`Aspect Fit` / `Integer Snap`), Return to Title, controls legend. |
| `DebugVisualsPanel` & `DesignSystemPreviewModal` | `G` / `F3` / Bug button (`debugMode === true`) | Strictly gated behind debug mode; provides `Dawn / Day / Dusk / Night` buttons (`T`), Atmosphere FX toggle (`Y`), and `UI Kit` showcase modal. |
