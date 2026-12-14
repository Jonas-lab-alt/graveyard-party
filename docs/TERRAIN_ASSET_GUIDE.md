# Terrain & Ground Surface Asset Guide

## 1. Region Ground Surfaces
Each of the 7 regions has a dedicated `64×64` seamless Canvas2D ground texture paired with a procedural `NoColorSpace` bump map and world-space `4×4` Bayer dithering (`aEdgeFade`) along polygon borders (`TerrainBuilder.ts`):
- **Soul Forge Hearth (`ground_hearth`)**: Soot-charred & ember-warmed beveled flagstones (`bump_flagstone`).
- **Old Cemetery (`ground_cemetery`)**: Dark moss-slate earth interspersed with sunken beveled slate stones.
- **Mourning Grove (`ground_grove`)**: Deep forest humus, creeping emerald moss patches, and root litter.
- **Broken Pilgrim Road (`ground_pilgrim`)**: Worn umber-ochre earth and scattered slate chips.
- **Sealed Crypt (`ground_crypt`)**: Heavy dark teal-slate flagstones with moss seams and faint violet fissures.
- **Forgotten Chapel (`ground_chapel`)**: Gothic courtyard flagstones with mossy mortar joints.
- **Forgotten Mine (`ground_mine`)**: Stratified dark slate gravel with subtle cyan mineral flecks.

## 2. Road Network & Junctions (`RoadAssets.ts`)
- **Primary (`cobble_road`)**: Alpha-masked beveled stone curbstones with staggered ashlar paving.
- **Secondary (`stone_trail`)**: Irregular stepping flagstones over packed soil (`bump_cobble`).
- **Trails (`dirt_path`)**: Rutted wheel-track earth with organic feathered shoulders.
- **Junction Plazas (`junction_cobble`, `junction_dirt`)**: Radial concentric ring paving and organic dirt blends that unify intersections seamlessly.

## 3. Ground Surface Decals (`ground_decals_atlas`)
To eliminate flat repeating ground tiles across wide spans, `TerrainAssets` provides a `128×64` alpha-tested `ground_decals_atlas` (`polygonOffsetFactor: -3`):
- **Moss Patches, Cracked Slate, Dead Leaf Litter, Rain Puddles**: Scattered across outer regions (`PropsInstancer.ts`), strictly road-cleared via `isClearOfRoads`.
- **Landmark-Specific Decals**: Hearth cinder/ash grates (`SoulForgeBuilder.ts`), shattered stained-glass shards on Chapel terraces, arcane rune slabs in the Crypt forecourt, and cyan mineral gravel in the Mine yard (`LandmarksBuilder.ts`).
