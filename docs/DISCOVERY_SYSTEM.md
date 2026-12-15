# Discovery Tracking System

## Purpose
`DiscoveryTracker` (`src/systems/region/DiscoveryTracker.ts`) maintains per-session region discovery state in memory without introducing permanent save storage (IndexedDB/cloud saves are deferred to a later phase).

## Behavior & Rules
- **Initial Seed**: On `RegionManager` construction or `resetSession()`, only regions with `initiallyDiscovered: true` (`soul_forge_hearth`) are pre-marked as discovered without firing discovery events.
- **Explorable Discovery**: Entering an unlocked region (`accessState !== 'locked'`) for the first time marks its ID in `DiscoveryTracker` with a timestamp (`discoveredAt`), triggers `'region:discovered'`, and sets `discovered: true` on `'region:entered'`.
- **Locked Region Rule**: Regions with `accessState === 'locked'` (`Forgotten Chapel`, `Sealed Crypt`, `Forgotten Mine`) are NOT marked as discovered when walking into their outer approach courtyard; they retain undiscovered status (`isRegionDiscovered(id) === false`) until unlocked in future progression phases.
- **Revisits**: Re-entering an already-discovered region returns `false` from `markDiscovered()`, preventing duplicate `'region:discovered'` events.
- **Session Reset**: Returning to the title screen and clicking `Enter World` invokes `WorldScene.onEnterPlaying(true)` -> `regionManager.resetSession(0, 4.6)`, clearing all session discoveries back to `soul_forge_hearth` while preserving discoveries across Pause/Resume (`togglePause()`).

## Serialization Ready API
`DiscoveryTracker` exposes `toSnapshot(): RegionDiscoverySnapshot` and `fromSnapshot(snapshot)` (`{ discoveredIds, discoveredAt }`) so future save-system phases can serialize discovery state cleanly without refactoring `RegionManager`.
