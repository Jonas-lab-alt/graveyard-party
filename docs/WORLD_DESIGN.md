# World Design — Phase 1.2 Semi-Open World Architecture

## Spatial Composition
The playable gothic plateau spans approximately `132 × 103` world units (`X ∈ [-66, 66]`, `Z ∈ [-53, 50]`), roughly 4× the area of a single-screen arena (`40 × 22.5` camera frustum).

Rather than an empty flat arena or isolated sub-maps, the world sits atop an extruded organic cliff plateau (`OUTER_WORLD_POLYGON`) encircled by abyss fog, vertical cliff masonry, and floating stone islets. All 7 regions coexist inside a single continuous `WorldScene` connected end-to-end by visible stone roads, paved trails, and packed dirt paths.

## World Overview Diagram

```text
                       [NW: Sealed Crypt (-40, -43)]            [N: Forgotten Chapel (4, -38)]
                              (Locked · Cliff)                        (Locked · Gothic)
                                     ▲                                   ▲          ▲
                                     │ Cobble Stairway                   │          │
                                     │                                   │          │
                                     ▼               Cobble Causeway     │          │ Stone Trail
                        [W: Old Cemetery (-41, -6)] ─────────────────────┘          │
                         (Explorable · Burial Grounds)                              │
                                     ▲                                              │
                                     │ West Cobble Avenue                           ▼
                                     ▼                                  [E: Mourning Grove (41, 4)]
                        [HUB: Soul Forge Hearth (0, 0)] ◄─────────────►  (Explorable · Twisted Woods)
                         (Safe Hub · Central Forge)      Dirt Path                  ▲
                                     ▲                                              │
                                     │ South Cobble Causeway                        │ Winding
                                     ▼                                              │ Root Trail
                      [S: Broken Pilgrim Road (0, 32)] ◄────────────────────────────┘
                         (Explorable · Ruins & Carts)
                                     ▲
                                     │ Quarry Branch / Lower Trail
                                     ▼
                       [SW: Forgotten Mine (-43, 36)]
                         (Locked · Crystal Quarry)
```

## Design Principles (Phase 1.2)
1. **Connected Exploration Graph**: The central hub (`Soul Forge Hearth`) opens directly West, East, and South. The northern parapet looks out toward the `Forgotten Chapel`, requiring the player to travel through either the `Old Cemetery` (west loop) or `Mourning Grove` (east loop) to approach its ruined courtyard.
2. **Proportional Scale Discipline**: All landmarks, doorways (`2.55u`), trees (`3.8–4.8u`), mausoleums (`3.9–4.6u`), and gravestones (`0.9–1.35u`) are calibrated against the player blacksmith height (`1.60` world units).
3. **Distinct Regional Materiality**: Every region overlays its own custom 64×64 pixel-art ground texture (`ground_hearth`, `ground_cemetery`, `ground_grove`, `ground_pilgrim`, `ground_crypt`, `ground_chapel`, `ground_mine`) rather than repeating uniform ground noise.
4. **Developer Inspection Tools**: An in-game **World Overview Map** (`Tab` or HUD `Map` button) renders all region boundaries, XZ coordinates, continuous roads, gateways, locked gates, landmarks, and the player's real-time XZ position.
