# Art Direction — Dark Fantasy Pixel Art

## Visual Identity
High-detail dark fantasy pixel art rendered in an orthographic 2.5D top-down view, balancing moody cold twilight against a warm fiery central workshop.

## Color Palette (`src/assets/Palette.ts`)
- **Atmosphere & Shadows**: Void Abyss (`#090714`), Deep Indigo (`#130f26`), Twilight Purple (`#1e1638`), Fog Violet (`#261a42`)
- **Stone & Earth**: Charcoal (`#1b1924`), Dark/Mid/Light Slate (`#282736` – `#57546e`), Blue-Gray (`#454d66`), Dark Dirt & Moss (`#241c24`, `#1e3032`)
- **Warm Forge Light**: Forge Orange (`#ff6b1a`), Forge Amber (`#ffa62b`), Flame Yellow (`#ffe066`)
- **Arcane & Spectral Accents**: Arcane Purple (`#8b5cf6`), Magenta Glow (`#c084fc`), Spectral Teal (`#2dd4bf`), Crystal Blue (`#38bdf8`)

## Lighting Contrast Strategy
1. **Central Warm Anchor**: Soul Forge Hearth emits flickering orange/amber point lighting (`48` intensity core + `22` fill) and warm gatehouse lanterns so the safe hub immediately draws the eye.
2. **Cool Moonlight Key**: High-angle cool blue-white `DirectionalLight` (`0xb8c7ff`) paired with deep indigo/violet `HemisphereLight` (`0x8fa8e8` / `0x241838`).
3. **Regional Color Coding**:
   - Old Cemetery: Spectral teal lanterns & drifting soul motes.
   - Mourning Grove: Violet rune monoliths & floating purple wisps.
   - Forgotten Chapel & Sealed Crypt: Intense magenta/purple stained glass & runic barrier seals.
   - Forgotten Mine: Luminous cyan/blue crystal clusters & warm timber-beam lantern.
