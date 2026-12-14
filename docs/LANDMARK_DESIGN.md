# Landmark Design — Phase 1.3.4

## 1. Visual Hierarchy & Environmental Storytelling
Each region is anchored by **1–2 primary architectural focal points** surrounded by supporting secondary facilities, ruins, or shelters that communicate past use and world history without text popups.

- **Soul Forge Hearth (Safe Hub)**:
  - *Primary Landmark*: **Main Blacksmith Workshop & Soul Furnace** — open-front timber-and-slate canopy preserves clear top-down sightlines to the glowing furnace grate, chimney stack, bellows, anvil, and weapon racks.
  - *Supporting Structures*: **Wood Storage Shed** (stacked firewood supply), **Equipment Repair Station** (spare spoked wheel & vise), **Corner Watch Posts**, and **3 Iron-Reinforced Defensive Gate Arches** framing every hub exit.
- **Old Cemetery (Western Frontier)**:
  - *Primary Landmarks*: **Family Mausoleums** (columned porticos + inscribed plaques) and the **Old Burial Chapel** (bell gablet + stained spectral lantern).
  - *Secondary Landmarks*: **Sunken Barrel-Vault Stone Crypts** (distinct rounded roof silhouette), **Abandoned Mortuary**, **Cemetery Guardian Monument**, **Domed Memorial Shrine**, and **Watch Shelter** near the east gate.
- **Mourning Grove (Eastern Twisted Woods)**:
  - *Primary Landmarks*: **Ancient Hollow Tree** (split trunk sheltering soul wisps) and **Corrupted Root Altar** (tiered dais wrapped in roots around the Whispering Rune Stone).
  - *Secondary Landmarks*: **Forgotten Forest Shrine**, **Ruined Watchtower**, **Abandoned Woodland Shelter**, and **Overgrown Sanctuary Arch**.
- **Broken Pilgrim Road (Southern Causeway)**:
  - *Primary Landmarks*: **Ancient Road Checkpoint & Ruined Toll Gate** (spanning the northern entrance with attached toll booth) and **Damaged Stone Bridge** at the southern edge.
  - *Secondary Landmarks*: **Abandoned Caravan Shelter**, **Roadside Pilgrim Shrine**, **Broken Watch Post**, **Old Pilgrim Monument**, **Travel Rest Shelter**, and wrecked carts/wagons.
- **Forgotten Chapel (Northern Ruins)**:
  - *Primary Landmark*: **Main Gothic Chapel** crowned with pointed entrance porch, ridge finials, twin towers, gargoyles, and sealed violet portal.
  - *Supporting Landmarks*: **Statue Gallery**, **Ancient Religious Shrine**, **Ruined Chapel Wing**, and **Broken Bell Tower**.
- **Sealed Crypt (Northwestern Necropolis)**:
  - *Primary Landmark*: **Grand Sealed Crypt & Burial Hall** with carved pediment gable, rune frame, and arcane barrier.
  - *Supporting Landmarks*: **Rune Pillars** channeling ward lines, **Guardian Statues**, and **Flanking Cliffside Mausoleums**.
- **Forgotten Mine (Southwestern Quarry)**:
  - *Primary Landmark*: **Main Mine Entrance & Rail Yard** carved into crystal-veined cliffs.
  - *Industrial Yard Structures*: **Wooden Hoist Tower**, **Corrugated Ore Processing Shed**, **Abandoned Mining Warehouse**, **Mine Cart Loading Station**, and covered **Equipment Storage Bay**.

## 2. Road & Navigation Discipline
- All buildings and landmark colliders sit off walkable `WORLD_ROADS` and `WORLD_JUNCTIONS` corridors—only overhead **arch gates** (`Soul Forge Defensive Gates`, `Pilgrim Toll Gate`, `Overgrown Sanctuary Arch`, `Pilgrim Bridge Parapets`) span across roads while keeping clear `3.0–6.0u` ground passage between piers.
- Primary hubs (`Soul Forge Workshop`, `Forgotten Chapel`, `Sealed Crypt`, `Forgotten Mine Entrance`) remain clearly readable within the `40 × 22.5` unit (`640 × 360`) orthographic camera without blocking player circulation behind oversized roofs.
