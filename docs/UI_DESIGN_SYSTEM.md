# UI Design System — Graveyard Blacksmith: Soul-Forger

**Phase:** 1.5 — Lighting, Atmosphere & UI Foundation  
**Primary Modules:** `src/index.css`, `src/ui/design-system/*`, refactored screens in `src/ui/*`

---

## 1. Visual Language & Constraints

- **Palette Identity:** Forge-obsidian surfaces (`#090b10` primary, `rgba(13, 16, 24, 0.94)` panel, `rgba(20, 25, 36, 0.96)` elevated modal, `rgba(8, 10, 16, 0.92)` inset) framed with forged iron (`#465061`) and oxidized bronze (`#c78336` / `#e09f45`) accents.
- **Typography:**
  - `--font-display` (`Cinzel`, serif): Title screen, region banners, section headings, modal headers.
  - `--font-body` (`Plus Jakarta Sans`, sans-serif): Body descriptions, tooltips, interactive prompts.
  - `--font-mono` (`IBM Plex Mono`, tabular-nums): Coordinates, `DAY / PHASE`, region counts, key bindings.
- **Strict Rules Enforced:**
  - **Zero `backdrop-filter` / `backdrop-blur`** over the WebGL pixel-art canvas (solid opaque/high-alpha obsidian fills keep sharp contrast and eliminate compositor blur).
  - **Zero rounded-full pill badges** (`--ui-radius-sm: 2px`, `--ui-radius-md: 4px` beveled iron frames).
  - **Zero pulsing decorative status dots** and **zero debug chrome visible when `debugMode === false`**.
  - **WCAG AA+ contrast** with `.ui-focus-ring` (`2px solid #fbbf24`) and `@media (prefers-reduced-motion: reduce)` fallbacks.

---

## 2. Design Token Inventory (`src/index.css` & `src/ui/design-system/tokens.ts`)

- **Surfaces:** `--ui-bg-primary`, `--ui-bg-secondary`, `--ui-panel-bg`, `--ui-panel-elevated`, `--ui-panel-inset`
- **Borders:** `--ui-border-primary`, `--ui-border-secondary`, `--ui-border-accent`
- **Text:** `--ui-text-primary` (`#f1f5f9`), `--ui-text-secondary` (`#cbd5e1`), `--ui-text-muted` (`#94a3b8`)
- **Accents & Semantics:** `bronze` (`#e09f45`), `ember` (`#f97316`), `arcane` (`#c084fc`), `spectral` (`#2dd4bf`), `danger` (`#f87171`), `disabled` (`#64748b`)

---

## 3. Component Library (`src/ui/design-system/`)

| Component | Purpose | Variants / Props |
| --- | --- | --- |
| `Panel` | Core forged-iron frame with optional gold corner rivets (`ornateCorners`) | `default`, `elevated`, `inset`, `modal` × `UiTone` |
| `SectionHeader` | Cinzel title, muted subtitle, optional right-hand action slot | `align?: 'left' | 'center'` |
| `PrimaryButton` | Ember-bronze call to action with minimum `40px` touch target | `fullWidth`, disabled states |
| `SecondaryButton` | Obsidian iron action button with tone-matched border hover | `tone?: UiTone`, `fullWidth` |
| `IconButton` | Square `40×40` HUD utility control with `aria-pressed` active highlight | `active?: boolean` |
| `IconContainer` | Framed icon slot for landmarks, banners, and preview cards | `size`, `tone` |
| `StatusIndicator` | Sharp `2px` iron badge (`Safe Zone`, `Explorable`, `Locked`) with crisp icon | `safe`, `explorable`, `locked`, `info`, `warning` |
| `KeyValueDisplay` | Monospace key/value telemetry & keybinding rows | `label`, `value`, `tone` |
| `ProgressBar` | Metered frontier exploration / progress bar without rounded pills | `value`, `max`, `tone` |
| `ToastNotice` | Lightweight transient notification strip | `tone`, `message` |
| `Divider` | Etched horizontal bronze/iron rule | `tone` |
| `Tooltip` | Accessible hover/focus label wrapper | `content` |

---

## 4. Refactored Game UI & Responsive `640×360` Safeguards

- **`TitleScreen.tsx`:** Uses `Panel` (`modal`, `ornateCorners`), `PrimaryButton` (`data-start="true"`), and minimal exploration subtitle without unrequested lore clutter.
- **`CurrentRegionHUD.tsx` & `HUD.tsx`:** Top-left region panel + top-right utility strip keep `>85%` viewport unobstructed. At `<768px` (`640×360` logical target), `HUD` hides the compass badge and `"Map"` text label (`hidden md:flex` / `hidden md:inline`) so all 5 action buttons fit cleanly (`Pause` right edge at `x = 624 <= 640`).
- **`LocationNotificationUI.tsx`:** Positioned at `top-28 lg:top-5` so location discovery and sealed-gate banners never overlap `CurrentRegionHUD` on `640×360` or tablet widths (`banner.top = 112 > hud.bottom = 101`).
- **`PauseModal.tsx`, `WorldOverviewModal.tsx`:** Built entirely on `Panel`, `SectionHeader`, `KeyValueDisplay`, and `SecondaryButton` with `role="dialog"` and `aria-modal="true"`.
- **Dev-Only Previews:** `DebugVisualsPanel.tsx` and `DesignSystemPreviewModal.tsx` are strictly gated behind `debugMode === true`.
