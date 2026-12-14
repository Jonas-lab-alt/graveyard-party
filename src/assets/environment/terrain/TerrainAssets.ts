import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import {
  createAtlasPlaneGeometry,
  drawBeveledFlagstone,
  makePixelCanvas,
  seededRand,
  toCrispTexture,
} from '../pixelCanvas';

export class TerrainAssets {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('ground_dirt', this.createGroundBaseNeutral());
    assets.registerTexture('ground_hearth', this.createGroundHearth());
    assets.registerTexture('ground_cemetery', this.createGroundCemetery());
    assets.registerTexture('ground_grove', this.createGroundGrove());
    assets.registerTexture('ground_pilgrim', this.createGroundPilgrim());
    assets.registerTexture('ground_crypt', this.createGroundCrypt());
    assets.registerTexture('ground_chapel', this.createGroundChapel());
    assets.registerTexture('ground_mine', this.createGroundMine());
    assets.registerTexture('ground_decals_atlas', this.createGroundDecalsAtlas());

    assets.registerTexture('bump_flagstone', this.createBumpFlagstone());
    assets.registerTexture('bump_brick', this.createBumpBrick());
    assets.registerTexture('bump_cobble', this.createBumpCobble());
    assets.registerTexture('bump_wood', this.createBumpWood());
    assets.registerTexture('bump_noise', this.createBumpNoise());
  }

  static registerGeometries(assets: AssetManager): void {
    assets.registerGeometry('decal_moss', createAtlasPlaneGeometry(2.1, 2.1, 0, 0, 4, 2, true));
    assets.registerGeometry('decal_cracks', createAtlasPlaneGeometry(2.0, 2.0, 1, 0, 4, 2, true));
    assets.registerGeometry('decal_leaves', createAtlasPlaneGeometry(1.9, 1.9, 2, 0, 4, 2, true));
    assets.registerGeometry('decal_rune', createAtlasPlaneGeometry(2.2, 2.2, 3, 0, 4, 2, true));
    assets.registerGeometry('decal_gravel', createAtlasPlaneGeometry(2.0, 2.0, 0, 1, 4, 2, true));
    assets.registerGeometry('decal_glass', createAtlasPlaneGeometry(1.85, 1.85, 1, 1, 4, 2, true));
    assets.registerGeometry('decal_cinder', createAtlasPlaneGeometry(2.1, 2.1, 2, 1, 4, 2, true));
    assets.registerGeometry('decal_puddle', createAtlasPlaneGeometry(2.1, 2.1, 3, 1, 4, 2, true));
  }

  private static createGroundBaseNeutral(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(101);
    ctx.fillStyle = '#121818';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 20; i++) {
      const px = Math.floor(rand() * 8) * 8;
      const py = Math.floor(rand() * 8) * 8;
      ctx.fillStyle = rand() > 0.5 ? '#17201f' : '#0e1313';
      ctx.fillRect(px, py, 8, 6);
    }
    for (let i = 0; i < 12; i++) {
      const px = Math.floor(rand() * 54) + 2;
      const py = Math.floor(rand() * 54) + 2;
      ctx.fillStyle = '#1d2827';
      ctx.fillRect(px, py, 4, 2);
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createGroundHearth(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(144);
    ctx.fillStyle = '#0d1112';
    ctx.fillRect(0, 0, size, size);

    for (let row = 0; row < 4; row++) {
      const y = row * 16;
      const offset = (row % 2) * 8;
      for (let col = 0; col < 4; col++) {
        const x = (col * 16 + offset) % size;
        const warm = rand() > 0.58;
        drawBeveledFlagstone(
          ctx,
          x,
          y,
          16,
          16,
          warm ? '#2e2524' : '#232e2e',
          warm ? '#473632' : '#354544',
          warm ? '#1e1717' : '#182020',
          '#0d1112',
          rand
        );
      }
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createGroundCemetery(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(202);
    ctx.fillStyle = '#151e1e';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 24; i++) {
      const px = Math.floor(rand() * 16) * 4;
      const py = Math.floor(rand() * 16) * 4;
      ctx.fillStyle = rand() > 0.5 ? '#1b2625' : rand() > 0.35 ? '#121a1a' : '#211d1a';
      for (const ox of [0, size]) {
        for (const oy of [0, size]) {
          ctx.fillRect((px + ox) % size, (py + oy) % size, 8, 6);
        }
      }
    }
    for (let i = 0; i < 16; i++) {
      const px = Math.floor(rand() * 32) * 2;
      const py = Math.floor(rand() * 32) * 2;
      ctx.fillStyle = '#192b24';
      ctx.fillRect(px, py, 5, 3);
      ctx.fillStyle = '#223a30';
      ctx.fillRect((px + 1) % size, py, 2, 1);
    }
    for (let i = 0; i < 6; i++) {
      const px = Math.floor(rand() * 52) + 2;
      const py = Math.floor(rand() * 52) + 2;
      drawBeveledFlagstone(ctx, px, py, 6, 5, '#253332', '#354947', '#172020', '#0d1212', rand);
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createGroundGrove(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(303);
    ctx.fillStyle = '#111716';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 26; i++) {
      const px = Math.floor(rand() * 16) * 4;
      const py = Math.floor(rand() * 16) * 4;
      ctx.fillStyle = rand() > 0.45 ? '#161f1d' : '#0e1312';
      for (const ox of [0, size]) {
        for (const oy of [0, size]) {
          ctx.fillRect((px + ox) % size, (py + oy) % size, 8, 6);
        }
      }
    }
    for (let i = 0; i < 20; i++) {
      const px = Math.floor(rand() * 32) * 2;
      const py = Math.floor(rand() * 32) * 2;
      ctx.fillStyle = '#182b23';
      ctx.fillRect(px, py, 5, 2);
      ctx.fillStyle = '#203b2e';
      ctx.fillRect((px + 1) % size, py, 2, 1);
    }
    for (let i = 0; i < 14; i++) {
      const px = Math.floor(rand() * 56) + 2;
      const py = Math.floor(rand() * 56) + 2;
      ctx.fillStyle = '#2b1e16';
      ctx.fillRect(px, py, 4, 1);
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createGroundPilgrim(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(355);
    ctx.fillStyle = '#211915';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 24; i++) {
      const px = Math.floor(rand() * 16) * 4;
      const py = Math.floor(rand() * 16) * 4;
      ctx.fillStyle = rand() > 0.5 ? '#29201a' : '#1a1411';
      for (const ox of [0, size]) {
        for (const oy of [0, size]) {
          ctx.fillRect((px + ox) % size, (py + oy) % size, 8, 6);
        }
      }
    }
    for (let i = 0; i < 18; i++) {
      const px = Math.floor(rand() * 56) + 2;
      const py = Math.floor(rand() * 56) + 2;
      ctx.fillStyle = i % 3 === 0 ? '#313a39' : '#332720';
      ctx.fillRect(px, py, 3, 2);
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createGroundCrypt(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(399);
    ctx.fillStyle = '#0c1011';
    ctx.fillRect(0, 0, size, size);

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const x = col * 16;
        const y = row * 16;
        const alt = (row + col) % 2 === 0;
        drawBeveledFlagstone(
          ctx,
          x,
          y,
          16,
          16,
          alt ? '#1f2c2b' : '#1b2626',
          '#304442',
          '#131b1b',
          '#0c1011',
          rand,
          '#192e25'
        );
        if (rand() > 0.82) {
          ctx.fillStyle = '#362d47';
          ctx.fillRect(x + 6, y + 7, 4, 1);
          ctx.fillRect(x + 7, y + 5, 2, 5);
        }
      }
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createGroundChapel(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(419);
    ctx.fillStyle = '#0e1313';
    ctx.fillRect(0, 0, size, size);

    for (let row = 0; row < 4; row++) {
      const shift = (row % 2) * 8;
      for (let col = 0; col < 4; col++) {
        const x = (col * 16 + shift) % size;
        const y = row * 16;
        drawBeveledFlagstone(
          ctx,
          x,
          y,
          16,
          16,
          rand() > 0.45 ? '#263634' : '#212f2e',
          '#39504d',
          '#172120',
          '#0e1313',
          rand,
          '#1b3026'
        );
      }
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createGroundMine(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(512);
    ctx.fillStyle = '#12171b';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 24; i++) {
      const px = Math.floor(rand() * 16) * 4;
      const py = Math.floor(rand() * 16) * 4;
      ctx.fillStyle = rand() > 0.5 ? '#181f24' : '#0f1417';
      for (const ox of [0, size]) {
        for (const oy of [0, size]) {
          ctx.fillRect((px + ox) % size, (py + oy) % size, 8, 6);
        }
      }
    }
    for (let i = 0; i < 18; i++) {
      const px = Math.floor(rand() * 56) + 2;
      const py = Math.floor(rand() * 56) + 2;
      ctx.fillStyle = i % 4 === 0 ? '#234452' : '#222d33';
      ctx.fillRect(px, py, 3, 2);
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  // 128x64 transparent ground detail decal atlas (4x2 32x32 cells)
  private static createGroundDecalsAtlas(): THREE.CanvasTexture {
    const [canvas, ctx] = makePixelCanvas(128, 64);
    const rand = seededRand(1301);
    ctx.clearRect(0, 0, 128, 64);

    // (0,0) Moss patch
    for (let i = 0; i < 28; i++) {
      const mx = 6 + Math.floor(rand() * 18);
      const my = 6 + Math.floor(rand() * 18);
      ctx.fillStyle = '#0e1914';
      ctx.fillRect(mx - 1, my - 1, 5, 4);
      ctx.fillStyle = i % 3 === 0 ? '#2a4a3a' : '#1b3127';
      ctx.fillRect(mx, my, 3, 2);
      if (i % 4 === 0) {
        ctx.fillStyle = '#38604c';
        ctx.fillRect(mx, my, 2, 1);
      }
    }

    // (1,0) Cracked earth & slate splinters
    const cx0 = 32;
    ctx.fillStyle = '#0c1010';
    ctx.fillRect(cx0 + 13, 6, 2, 10);
    ctx.fillRect(cx0 + 15, 14, 7, 2);
    ctx.fillRect(cx0 + 8, 13, 6, 2);
    ctx.fillRect(cx0 + 14, 16, 2, 9);
    ctx.fillStyle = '#2b3937';
    ctx.fillRect(cx0 + 11, 8, 2, 2);
    ctx.fillRect(cx0 + 18, 12, 3, 2);
    ctx.fillRect(cx0 + 9, 17, 3, 2);

    // (2,0) Fallen dead leaf litter & twigs
    const lx0 = 64;
    ctx.fillStyle = '#1f140d';
    ctx.fillRect(lx0 + 7, 15, 11, 1);
    ctx.fillRect(lx0 + 14, 11, 1, 9);
    for (let i = 0; i < 16; i++) {
      const px = lx0 + 5 + Math.floor(rand() * 20);
      const py = 5 + Math.floor(rand() * 20);
      ctx.fillStyle = '#0d0b0a';
      ctx.fillRect(px - 1, py, 4, 3);
      ctx.fillStyle = i % 3 === 0 ? '#4f3321' : i % 2 === 0 ? '#3a2b1d' : '#2a3a2f';
      ctx.fillRect(px, py, 2, 2);
    }

    // (3,0) Weathered octagonal arcane rune carving (blends organically into courtyard stone)
    const rx0 = 96;
    ctx.fillStyle = '#0f1617';
    ctx.fillRect(rx0 + 9, 6, 14, 20);
    ctx.fillRect(rx0 + 6, 9, 20, 14);
    ctx.fillStyle = '#1b2626';
    ctx.fillRect(rx0 + 10, 7, 12, 18);
    ctx.fillRect(rx0 + 7, 10, 18, 12);
    ctx.fillStyle = '#283837';
    ctx.fillRect(rx0 + 11, 8, 10, 2);
    ctx.fillRect(rx0 + 8, 11, 2, 10);
    // Chipped notch edges
    ctx.clearRect(rx0 + 6, 9, 2, 2);
    ctx.clearRect(rx0 + 23, 20, 3, 3);
    // Subdued etched arcane sigil
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(rx0 + 11, 10, 10, 1);
    ctx.fillRect(rx0 + 11, 21, 10, 1);
    ctx.fillRect(rx0 + 15, 10, 2, 12);
    ctx.fillStyle = '#6d28d9';
    ctx.fillRect(rx0 + 12, 15, 8, 2);
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(rx0 + 15, 15, 2, 2);

    // (0,1) Mineral ore gravel (Forgotten Mine)
    const gy0 = 32;
    for (let i = 0; i < 20; i++) {
      const px = 4 + Math.floor(rand() * 22);
      const py = gy0 + 4 + Math.floor(rand() * 22);
      ctx.fillStyle = '#0c1012';
      ctx.fillRect(px - 1, py - 1, 4, 3);
      ctx.fillStyle = i % 4 === 0 ? '#38bdf8' : i % 2 === 0 ? '#2f3d44' : '#1f282d';
      ctx.fillRect(px, py, 2, 2);
    }

    // (1,1) Shattered stained glass shards (Forgotten Chapel)
    const gx0 = 32;
    const glassColors = ['#7e22ce', '#a855f7', '#c084fc', '#38bdf8', '#2c3d3b'];
    for (let i = 0; i < 16; i++) {
      const px = gx0 + 5 + Math.floor(rand() * 20);
      const py = gy0 + 5 + Math.floor(rand() * 20);
      ctx.fillStyle = '#0c1012';
      ctx.fillRect(px - 1, py - 1, 4, 4);
      ctx.fillStyle = glassColors[i % glassColors.length];
      ctx.fillRect(px, py, 2, 2);
    }

    // (2,1) Forge soot cinder & floor grate embers (Soul Forge Hearth)
    const fx0 = 64;
    ctx.fillStyle = '#0d0e10';
    ctx.fillRect(fx0 + 6, gy0 + 6, 20, 20);
    ctx.fillStyle = '#252d30';
    for (let b = 0; b < 4; b++) {
      ctx.fillRect(fx0 + 8 + b * 5, gy0 + 8, 2, 16);
      ctx.fillRect(fx0 + 8, gy0 + 8 + b * 5, 16, 2);
    }
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(fx0 + 11, gy0 + 11, 3, 2);
    ctx.fillRect(fx0 + 16, gy0 + 15, 2, 3);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(fx0 + 12, gy0 + 11, 1, 1);
    ctx.fillRect(fx0 + 16, gy0 + 16, 1, 1);

    // (3,1) Moonlit puddle
    const px0 = 96;
    ctx.fillStyle = '#0c1417';
    ctx.fillRect(px0 + 7, gy0 + 10, 18, 12);
    ctx.fillRect(px0 + 10, gy0 + 8, 12, 16);
    ctx.fillStyle = '#182b33';
    ctx.fillRect(px0 + 9, gy0 + 11, 14, 10);
    ctx.fillStyle = '#385c6b';
    ctx.fillRect(px0 + 11, gy0 + 12, 5, 2);
    ctx.fillStyle = '#7ea3b0';
    ctx.fillRect(px0 + 12, gy0 + 12, 2, 1);

    return toCrispTexture(canvas, 1, 1, true, true, true);
  }

  private static createBumpFlagstone(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#202020';
    ctx.fillRect(0, 0, size, size);
    for (let row = 0; row < 4; row++) {
      const y = row * 16;
      const offset = (row % 2) * 8;
      for (let col = 0; col < 4; col++) {
        const x = (col * 16 + offset) % size;
        ctx.fillStyle = '#c8c8c8';
        ctx.fillRect(x + 1, y + 1, 14, 14);
        ctx.fillStyle = '#f0f0f0';
        ctx.fillRect(x + 1, y + 1, 14, 2);
        ctx.fillRect(x + 1, y + 1, 2, 14);
      }
    }
    return toCrispTexture(canvas, 1, 1, false);
  }

  private static createBumpBrick(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#1e1e1e';
    ctx.fillRect(0, 0, size, size);
    for (let row = 0; row < 4; row++) {
      const y = row * 16;
      const shift = (row % 2) * 16;
      for (let col = 0; col < 2; col++) {
        const x = (col * 32 + shift) % size;
        ctx.fillStyle = '#c4c4c4';
        ctx.fillRect(x + 1, y + 1, 30, 14);
        ctx.fillStyle = '#efefef';
        ctx.fillRect(x + 1, y + 1, 30, 2);
      }
    }
    return toCrispTexture(canvas, 1, 1, false);
  }

  private static createBumpCobble(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(811);
    ctx.fillStyle = '#262626';
    ctx.fillRect(0, 0, size, size);
    for (let row = 0; row < 8; row++) {
      const y = row * 8;
      const stagger = (row % 2) * 5;
      for (let x = 6 - stagger; x < 58; x += 10) {
        ctx.fillStyle = rand() > 0.4 ? '#d0d0d0' : '#b8b8b8';
        ctx.fillRect(Math.max(4, x), y + 1, 8, 6);
      }
    }
    return toCrispTexture(canvas, 1, 1, false, true, false);
  }

  private static createBumpWood(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#303030';
    ctx.fillRect(0, 0, size, size);
    for (let p = 0; p < 4; p++) {
      ctx.fillStyle = '#c8c8c8';
      ctx.fillRect(0, p * 8 + 1, size, 6);
    }
    return toCrispTexture(canvas, 1, 1, false);
  }

  private static createBumpNoise(): THREE.CanvasTexture {
    const size = 64;
    const [canvas, ctx] = makePixelCanvas(size);
    const rand = seededRand(919);
    ctx.fillStyle = '#787878';
    ctx.fillRect(0, 0, size, size);
    // Cohesive earthen soil & stone ridge clusters instead of noisy random squares
    for (let i = 0; i < 22; i++) {
      const px = Math.floor(rand() * 8) * 8;
      const py = Math.floor(rand() * 8) * 8;
      ctx.fillStyle = '#9c9c9c';
      ctx.fillRect(px + 1, py + 1, 6, 3);
      ctx.fillStyle = '#5c5c5c';
      ctx.fillRect(px + 1, py + 4, 6, 2);
    }
    return toCrispTexture(canvas, 1, 1, false);
  }
}
