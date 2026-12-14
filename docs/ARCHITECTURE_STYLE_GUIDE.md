# Architecture Style Guide — Phase 1.3.4

## 1. Visual Rules & Pixel Art Discipline
- **Nearest-Neighbor Crispness**: Every architectural texture (`weathered_stone_wall`, `mossy_grave_stone`, `aged_timber_wall`, `timber_frame_plaster`, `wood_shingle_roof`, `mossy_roof_slate`, `corrugated_iron_roof`, `pilgrim_canvas_tarp`) is generated via `makePixelCanvas` + `toCrispTexture` with `THREE.NearestFilter` and zero blur.
- **Controlled Detail & Outlines**: Surfaces use crisp mortar lines, wood planks, slate shingle steps, and dark ink edge outlines (`applyGothicPixelShader` with tonal stepping + ink rim separation) without chaotic noise or blurry gradients.
- **Ground Anchoring**: Every building sits on a solid `0.22–0.45u` stone foundation plinth or platform deck anchored cleanly at ground elevation `y = 0` (or `y = 0.42` inside the elevated Soul Forge courtyard) so zero structures float.

## 2. Regional Architectural Identity
| Region | Structural Grammar | Signature Silhouettes | Dominant Materials & Accents |
| :--- | :--- | :--- | :--- |
| **Soul Forge Hearth** | Functional, sturdy, fortified blacksmith yard | Chimney flue, open-sided slate workshop canopy, sloped fuel shed, iron-spiked perimeter gates, corner watch towers | Warm forged iron, aged oak timber, soot-stained stone, glowing orange embers (`#ff8a2b`) |
| **Old Cemetery** | Solemn, weathered, moss-overgrown funerary stone | Pyramid mausoleums vs. barrel-vault sunken crypts, steep bell-gablet burial chapel, domed pavilion, half-timbered mortuary | Mossy slate, cold weathered stone (`#2b3938`), rusted iron gates, cyan spectral lanterns (`#2dd4bf`) |
| **Mourning Grove** | Organic, overgrown, twisted timber & lichen masonry | Flared split-trunk hollow tree, root-coiled stepped dais, crescent thatch shrine, ruined woodland watchtower | Dark hollow bark, creeping roots, mossy thatch, violet soul-wisps (`#a855f7`) |
| **Broken Pilgrim Road** | Traveler-worn, ruined, patchwork stone & canvas | Overhead road toll lintel with west booth, canvas caravan canopy, gabled roadside shrine, cracked culvert bridge | Weathered limestone, stitched brown canvas tarp, wood shingles, warm amber lanterns (`#ffa94d`) |
| **Forgotten Chapel** | Monumental Gothic ecclesiastical masonry | Twin spired towers, pointed porch arch, roof cresting finials, jagged broken bell tower, vaulted cloister ruin | Ashlar stone brick, slate roof, violet stained-glass lancets & rose window, gothic arch reliefs |
| **Sealed Crypt** | Heavy monolithic cliff-carved necropolis | Carved pediment facade, glowing runic burial hall frame, etched ward pillars, flanking cliff mausoleums | Dark indigo slate, carved rune stone, violet crystal clusters (`#9333ea`), iron braziers |
| **Forgotten Mine** | Industrial timber scaffolding & weathered metal | A-frame hoist gallows with spoked pulley, sloped corrugated-iron ore shed, timber-frame warehouse, rail dock | Aged timber, corrugated rusted iron, blue crystal ore veins (`#38bdf8`), warm work lanterns |
