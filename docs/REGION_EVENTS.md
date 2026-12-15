# Region EventBus Contract

## Event Definitions (`src/core/EventBus.ts`)
`RegionManager` emits events strictly when state changes—never per frame.

### 1. `'region:entered'` (`RegionTransitionPayload`)
Fired whenever `currentRegion` transitions to a different region (`enterRegion()`):
```ts
{
  regionId: RegionId;
  name: string;
  subtitle: string;
  description: string;
  accessState: RegionAccessState;
  previousRegionId: RegionId | null;
  discovered: boolean; // true only on first non-locked discovery
}
```

### 2. `'region:exited'` (`RegionExitPayload`)
Fired immediately before `'region:entered'` when leaving `previousRegion`:
```ts
{
  regionId: RegionId;
  name: string;
  nextRegionId: RegionId;
}
```

### 3. `'region:discovered'` (`RegionDiscoveredPayload`)
Fired once per session when an unlocked region (`accessState !== 'locked'`) is entered for the first time:
```ts
{
  regionId: RegionId;
  name: string;
  subtitle: string;
  description: string;
  accessState: RegionAccessState;
  discoveredCount: number;
  totalRegions: number;
}
```

### 4. `'region:locked-entrance-nearby'` (`LockedEntranceNearbyPayload`)
Fired when entering or exiting the proximity zone of a locked region entrance:
```ts
{
  entrance: LockedEntranceProximity | null;
}
```

### 5. `'region:changed'` *(Legacy Compatibility)*
Preserved for existing subscribers:
```ts
{
  regionId: RegionId;
  name: string;
  accessState: RegionAccessState;
}
```

## Subscribers
- `LocationNotificationUI` (`src/ui/LocationNotificationUI.tsx`) subscribes to `'region:entered'`, `'region:locked-entrance-nearby'`, and `'state:changed'` (clearing banners when returning to `'title'`).
- `Engine` (`src/core/Engine.ts`) subscribes to `'region:entered'` and `'region:locked-entrance-nearby'` to push immediate `HudSnapshot` updates to React.
