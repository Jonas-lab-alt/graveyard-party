# Locked Area Barrier System — Phase 1.4.5

## 1. Purpose

Three major world regions (`Forgotten Chapel`, `Sealed Crypt`, and `Forgotten Mine`) remain visibly part of the semi-open world while physically sealed until later progression phases. Players must be able to walk along all connecting roads, approach each gate, read its barrier state, and inspect it without passing into its restricted interior.

## 2. Barrier Architecture

Each locked region combines four synchronized elements:

1. **Physical Collider (`CollisionLayer.LOCKED_GATE`, tag `locked_gate`)**:
   - Registered into `CollisionRegistry` by `LandmarksBuilder.ts` / `WorldManager.ts`.
   - Blocks forward, lateral, and diagonal penetration at `8.4 u/s` and during multi-substep impulses.
   - Positioned so adjacent road splines (`main_chapel_courtyard`, `main_cemetery_to_crypt`, `main_pilgrim_to_mine`, `main_grove_to_mine`) remain completely unobstructed.
2. **Visual Barrier Artwork (Preserved)**:
   - **Forgotten Chapel**: Glowing violet ward barrier (`chapelBarrier` at `(4, 1.9, -34.9)`) spanning the arched chapel gate (`chapelDoor`) flanked by ruined wing and bell tower colliders.
   - **Sealed Crypt**: Arcane seal ward (`cryptBarrier` at `(-40, 1.75, -37.7)`) spanning the rune-carved stone doors (`cryptDoor`) and obsidian rune pillars.
   - **Forgotten Mine**: Collapsed granite boulders (`mineCliff`, `cLeft`, `cRight`) plus timber beam frame and iron-banded cross-barricades (`bar1`, `bar2`) sealing the tunnel mouth.
3. **Proximity & Region Feedback (`RegionManager` & `InteractionSystem`)**:
   - `RegionManager.update()` tracks `nearbyLockedEntrance` within `interactionRadius = 3.8` without marking locked regions as discovered in `discoveredRegionIds`.
   - Pressing `KeyE` / `Space` displays the region's locked lore feedback message via `InteractionSystem`.
4. **Centralized Registry (`LOCKED_ENTRANCES` in `/src/data/worldBoundaries.ts`)**:
   - Audited at boot by `WorldBoundaryValidator` against `CollisionRegistry` and `WORLD_REGIONS`.

## 3. Non-Blocking Region Definitions

`RegionManager` detection polygons (`WORLD_REGIONS` in `/src/data/regions.ts`) are non-physical trigger zones. Crossing between `Soul Forge Hearth`, `Old Cemetery`, `Mourning Grove`, and `Broken Pilgrim Road`, or stepping up to a locked threshold, never impedes movement.
