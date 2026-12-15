# Location UI & HUD Integration

## Screen-Space Discipline
Both location UI components are rendered in fixed screen-space overlays (`src/ui/HUD.tsx`) and never attached inside 3D world space, preserving dark fantasy pixel readability and HUD clarity.

## `LocationNotificationUI` (`src/ui/LocationNotificationUI.tsx`)
Subscribes directly to `EventBus` (`region:entered`, `region:locked-entrance-nearby`, `state:changed`) and uses `useReducedMotion()` (`motion/react`) to honor `prefers-reduced-motion`.

### Display Modes
1. **First Discovery (`mode: 'discovered'`, 3600 ms)**
   - Triggered when `region:entered` has `discovered === true`.
   - Displays `Location Discovered` eyebrow label, full region title, flavor `description`, access badge, and `New Region Discovered` marker.
2. **Region Revisit (`mode: 'revisit'`, 2200 ms)**
   - Triggered when `region:entered` has `discovered === false`.
   - Displays compact region title and access badge without repeating discovery copy.
3. **Locked Entrance Proximity (`mode: 'locked'`, 2800 ms)**
   - Triggered on `'region:locked-entrance-nearby'` when `entrance !== null`.
   - Displays region name, `This region is currently sealed.`, and `Sealed Entrance` label.
   - Enforces a `4500 ms` per-entrance anti-spam cooldown (`lastLockedToastAtRef`).

## `CurrentRegionHUD` (`src/ui/CurrentRegionHUD.tsx`)
Fixed top-left panel (`aria-label="Current Region Status"`) displaying:
- Day & Twilight phase header alongside session exploration progress (`X / 7 Explored`).
- Active `regionName` (`data-testid="hud-region-name"`) and semantic access badge (`Safe Zone`, `Explorable`, `Locked` via `data-testid="hud-region-access"`).
- Regional subtitle (`hud.regionSubtitle`).
- Debug telemetry (only visible when `hud.debugMode === true`): `POS X, Z`, `DIR`, `FPS`, `ID <regionId>`, and `GATE <lockedRegionName>` when near a sealed entrance.

## World Regions Atlas & Overview Map
- `HUD.tsx` collapsible `Regions` atlas displays `X/7` exploration progress and dims undiscovered regions (`text-slate-500`).
- `WorldOverviewModal.tsx` displays `Explored X/7` in the overview header using `hud.discoveredRegionIds`.
