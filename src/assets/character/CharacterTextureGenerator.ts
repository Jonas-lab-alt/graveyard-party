import * as THREE from 'three';
import { AssetManager } from '../../core/AssetManager';
import { makePixelCanvas, toCrispTexture } from '../environment/pixelCanvas';
import { CHARACTER_TEXTURE_KEYS } from './characterConfig';
import { SHADOWBOUND_PALETTE } from './characterPalette';

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, w = 1, h = 1): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export class CharacterTextureGenerator {
  static registerTextures(assets: AssetManager): void {
    const facePair = this.createFaceTextures();
    assets.registerTexture(CHARACTER_TEXTURE_KEYS.face, facePair.albedo);
    assets.registerTexture(CHARACTER_TEXTURE_KEYS.faceEmissive, facePair.emissive);

    assets.registerTexture(CHARACTER_TEXTURE_KEYS.hood, this.createHoodTexture());
    assets.registerTexture(CHARACTER_TEXTURE_KEYS.apron, this.createApronTexture());
    assets.registerTexture(CHARACTER_TEXTURE_KEYS.cloak, this.createCloakTexture());

    const armPair = this.createCursedArmTextures();
    assets.registerTexture(CHARACTER_TEXTURE_KEYS.cursedArm, armPair.albedo);
    assets.registerTexture(CHARACTER_TEXTURE_KEYS.cursedArmEmissive, armPair.emissive);

    assets.registerTexture(CHARACTER_TEXTURE_KEYS.iron, this.createIronArmorTexture());
    assets.registerTexture(CHARACTER_TEXTURE_KEYS.tunic, this.createTunicTexture());
    assets.registerTexture(CHARACTER_TEXTURE_KEYS.trousers, this.createTrousersTexture());
    assets.registerTexture(CHARACTER_TEXTURE_KEYS.boots, this.createBootsTexture());
    assets.registerTexture(CHARACTER_TEXTURE_KEYS.hammer, this.createHammerTexture());
  }

  private static createFaceTextures(): {
    albedo: THREE.CanvasTexture;
    emissive: THREE.CanvasTexture;
  } {
    const [canvas, ctx] = makePixelCanvas(32);
    const [emCanvas, emCtx] = makePixelCanvas(32);
    const P = SHADOWBOUND_PALETTE;

    // Outer hood drape frame
    px(ctx, 0, 0, P.ashBlackDeep, 32, 32);
    px(ctx, 1, 1, P.ashBlack, 30, 30);
    // Upper hood arch & crown highlight
    px(ctx, 2, 1, P.darkSlate, 28, 3);
    px(ctx, 4, 4, P.darkSlate, 24, 2);
    px(ctx, 8, 1, P.darkSlateHigh, 16, 1);
    // Side cowl fold framing
    px(ctx, 1, 4, P.darkSlate, 3, 19);
    px(ctx, 28, 4, P.darkSlate, 3, 19);
    px(ctx, 3, 6, P.ashBlack, 2, 18);
    px(ctx, 27, 6, P.ashBlack, 2, 18);
    // Small brow notch (matches concept reference)
    px(ctx, 20, 3, P.ashBlackDeep, 2, 3);
    px(ctx, 21, 5, P.abyssalShadow, 1, 2);

    // Deep pitch-black void oval inside hood
    px(ctx, 6, 6, P.abyssalShadow, 20, 20);
    px(ctx, 8, 7, P.voidCavity, 16, 18);
    px(ctx, 5, 9, P.abyssalShadow, 22, 14);
    px(ctx, 7, 9, P.voidCavity, 18, 14);
    // Subtle top brow shadow overhanging eye band
    px(ctx, 6, 6, P.ashBlackDeep, 20, 2);
    px(ctx, 9, 8, P.abyssalShadow, 14, 1);

    // Wrapped neck cowl scarf across bottom of face tile
    px(ctx, 0, 25, P.ashBlackDeep, 32, 7);
    px(ctx, 1, 26, P.ashBlack, 30, 5);
    px(ctx, 3, 26, P.darkSlate, 26, 2);
    px(ctx, 6, 29, P.darkSlate, 20, 1);

    // Emissive mask initialized to pure black
    px(emCtx, 0, 0, P.emissiveMaskOff, 32, 32);

    // Narrow ominous violet eye slits positioned cleanly in lower-mid hood void (32x32)
    const drawEye = (ex: number, ey: number, slantRight: boolean) => {
      // Soft Shadow Violet halo
      px(ctx, ex - 1, ey - 1, P.shadowViolet, 6, 4);
      px(emCtx, ex - 1, ey - 1, P.shadowViolet, 6, 4);
      // Crisp Curse Glow eye core (4x2 px cluster -> ~1.5px crisp glint at 640x360)
      px(ctx, ex, ey, P.curseGlow, 4, 2);
      px(emCtx, ex, ey, P.curseGlow, 4, 2);
      if (slantRight) {
        px(ctx, ex, ey, P.shadowViolet, 1, 1);
        px(emCtx, ex, ey, P.shadowViolet, 1, 1);
      } else {
        px(ctx, ex + 3, ey, P.shadowViolet, 1, 1);
        px(emCtx, ex + 3, ey, P.shadowViolet, 1, 1);
      }
    };

    drawEye(9, 19, true);
    drawEye(19, 19, false);

    return {
      albedo: toCrispTexture(canvas, 1, 1, true),
      emissive: toCrispTexture(emCanvas, 1, 1, true),
    };
  }

  private static createHoodTexture(): THREE.CanvasTexture {
    const [canvas, ctx] = makePixelCanvas(32);
    const P = SHADOWBOUND_PALETTE;

    // Keep hood predominantly deep Ash Black so top-down directional light stays dark gothic cloth
    px(ctx, 0, 0, P.abyssalShadow, 32, 32);
    px(ctx, 1, 1, P.ashBlackDeep, 30, 30);
    px(ctx, 2, 2, P.ashBlack, 28, 28);

    // Restrained Dark Slate crease ridges & subtle center crown fold
    px(ctx, 14, 2, P.darkSlate, 4, 18);
    px(ctx, 15, 3, P.ashBlack, 2, 14);
    px(ctx, 5, 7, P.darkSlate, 7, 2);
    px(ctx, 20, 8, P.darkSlate, 7, 2);

    // Diagonal hood cloth tension seams
    for (let i = 0; i < 10; i++) {
      px(ctx, 5 + i, 11 + i, P.ashBlackDeep, 2, 1);
      px(ctx, 6 + i, 10 + i, P.darkSlate, 1, 1);
      px(ctx, 25 - i, 12 + i, P.ashBlackDeep, 2, 1);
    }

    // Layered cowl scarf folds at base (y = 24..31)
    px(ctx, 0, 24, P.abyssalShadow, 32, 8);
    px(ctx, 1, 25, P.ashBlack, 30, 6);
    px(ctx, 2, 26, P.darkSlate, 28, 1);
    px(ctx, 4, 29, P.darkSlate, 24, 1);

    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createApronTexture(): THREE.CanvasTexture {
    const [canvas, ctx] = makePixelCanvas(32);
    const P = SHADOWBOUND_PALETTE;

    // Tunic base behind apron
    px(ctx, 0, 0, P.ashBlackDeep, 32, 32);
    px(ctx, 1, 1, P.ashBlack, 30, 30);
    px(ctx, 10, 2, P.darkSlate, 12, 5);

    // Shoulder suspender straps (Worn Leather)
    px(ctx, 6, 0, P.wornLeatherShadow, 4, 8);
    px(ctx, 7, 0, P.wornLeather, 2, 8);
    px(ctx, 22, 0, P.wornLeatherShadow, 4, 8);
    px(ctx, 23, 0, P.wornLeather, 2, 8);

    // Copper rivets at bib corners
    px(ctx, 7, 7, P.emberCopper, 2, 1);
    px(ctx, 23, 7, P.emberCopper, 2, 1);

    // Leather smithing apron body (y=7..31, x=6..26 — taller athletic chest bib)
    px(ctx, 6, 7, P.wornLeatherShadow, 20, 24);
    px(ctx, 7, 8, P.wornLeather, 18, 22);
    // Top bib highlight & crease folds
    px(ctx, 8, 8, P.wornLeatherHigh, 16, 2);
    px(ctx, 10, 11, P.wornLeatherShadow, 2, 9);
    px(ctx, 20, 11, P.wornLeatherShadow, 2, 9);
    px(ctx, 11, 26, P.wornLeatherHigh, 3, 4);
    px(ctx, 17, 26, P.wornLeatherShadow, 2, 5);
    px(ctx, 21, 26, P.wornLeatherHigh, 2, 4);

    // Diagonal cross-chest leather strap (-X upper-left to +X mid-torso)
    for (let i = 0; i < 14; i++) {
      const sx = 3 + i * 1.75;
      const sy = 2 + i * 1.05;
      px(ctx, Math.round(sx), Math.round(sy), P.wornLeatherShadow, 4, 3);
      px(ctx, Math.round(sx), Math.round(sy) + 1, P.wornLeatherHigh, 3, 1);
    }
    // Small iron chest-strap buckle
    px(ctx, 12, 8, P.oldIronShadow, 4, 4);
    px(ctx, 13, 9, P.oldIron, 2, 2);
    px(ctx, 13, 8, P.paleAsh, 1, 1);

    // Waist utility belt aligned cleanly behind 3D beltBand (y=22..26)
    px(ctx, 0, 22, P.abyssalShadow, 32, 4);
    px(ctx, 1, 23, P.wornLeatherShadow, 30, 2);
    px(ctx, 2, 23, P.wornLeatherHigh, 8, 1);
    px(ctx, 22, 23, P.wornLeatherHigh, 8, 1);

    // Center Iron Belt Buckle (x=13..18, y=21..26)
    px(ctx, 13, 21, P.oldIronShadow, 6, 5);
    px(ctx, 14, 22, P.oldIron, 4, 3);
    px(ctx, 14, 22, P.paleAsh, 3, 1);
    px(ctx, 15, 23, P.wornLeatherShadow, 2, 1);

    // Hip iron tether ring (-X side: x=6..8, y=26..28)
    px(ctx, 6, 26, P.oldIron, 3, 3);
    px(ctx, 7, 27, P.wornLeather, 1, 1);

    // Tucked Iron Tongs (+X right of buckle: x=20..22, y=22..30)
    px(ctx, 20, 22, P.oldIronShadow, 3, 8);
    px(ctx, 20, 23, P.oldIron, 1, 7);
    px(ctx, 22, 23, P.oldIronHigh, 1, 7);
    px(ctx, 21, 24, P.paleAsh, 1, 1);

    // Subtle lower apron seam leading smoothly into 3D apronHem skirt (y=29..31)
    px(ctx, 5, 30, P.ashBlackDeep, 2, 2);
    px(ctx, 25, 30, P.ashBlackDeep, 2, 2);
    px(ctx, 9, 30, P.paleAsh, 1, 1);
    px(ctx, 18, 30, P.paleAsh, 1, 1);

    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createCloakTexture(): THREE.CanvasTexture {
    const [canvas, ctx] = makePixelCanvas(32);
    const P = SHADOWBOUND_PALETTE;

    px(ctx, 0, 0, P.ashBlackDeep, 32, 32);
    px(ctx, 1, 1, P.ashBlack, 30, 27);

    // Upper shoulder/cowl mantle horizontal folds
    px(ctx, 1, 1, P.darkSlate, 30, 4);
    px(ctx, 3, 2, P.darkSlateHigh, 26, 1);
    px(ctx, 2, 6, P.ashBlackDeep, 28, 2);
    px(ctx, 3, 8, P.darkSlate, 26, 2);

    // Vertical flowing cloak drapery stripes
    const ribs = [4, 10, 16, 22, 27];
    for (const rx of ribs) {
      px(ctx, rx, 10, P.darkSlate, 2, 16);
      px(ctx, rx + 2, 11, P.ashBlackDeep, 2, 17);
    }

    // Ragged/tattered lower hem silhouette at y=27..31
    px(ctx, 0, 28, P.abyssalShadow, 32, 4);
    px(ctx, 3, 27, P.ashBlack, 4, 3);
    px(ctx, 10, 27, P.darkSlate, 3, 4);
    px(ctx, 16, 27, P.ashBlack, 4, 3);
    px(ctx, 23, 27, P.darkSlate, 5, 4);
    px(ctx, 11, 29, P.paleAsh, 1, 1);
    px(ctx, 25, 29, P.paleAsh, 1, 1);

    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createCursedArmTextures(): {
    albedo: THREE.CanvasTexture;
    emissive: THREE.CanvasTexture;
  } {
    const [canvas, ctx] = makePixelCanvas(32);
    const [emCanvas, emCtx] = makePixelCanvas(32);
    const P = SHADOWBOUND_PALETTE;

    // Charred obsidian corrupted flesh base
    px(ctx, 0, 0, P.obsidianShadow, 32, 32);
    px(ctx, 1, 1, P.obsidianCorruption, 30, 30);
    // Subtle dark slate/ash muscular plate contrast
    px(ctx, 4, 2, P.ashBlack, 24, 10);
    px(ctx, 6, 13, P.ashBlack, 20, 16);
    px(ctx, 8, 3, P.darkSlate, 5, 2);

    // Clear black emissive mask background
    px(emCtx, 0, 0, P.emissiveMaskOff, 32, 32);

    const glowPixel = (x: number, y: number, color: string, w = 1, h = 1) => {
      px(ctx, x, y, color, w, h);
      px(emCtx, x, y, color, w, h);
    };

    // Upper bicep Rune 1 (left angular smith/curse glyph, y=4..10)
    glowPixel(6, 4, P.shadowViolet, 6, 7);
    glowPixel(7, 5, P.curseGlow, 1, 5);
    glowPixel(8, 5, P.curseGlow, 3, 1);
    glowPixel(8, 7, P.curseGlow, 2, 1);
    glowPixel(10, 8, P.curseGlow, 1, 2);

    // Upper bicep Rune 2 (right bound-oath rune glyph, y=4..10)
    glowPixel(19, 4, P.shadowViolet, 6, 7);
    glowPixel(20, 5, P.curseGlow, 4, 1);
    glowPixel(20, 6, P.curseGlow, 1, 2);
    glowPixel(23, 6, P.curseGlow, 1, 2);
    glowPixel(20, 8, P.curseGlow, 4, 1);
    glowPixel(21, 9, P.curseGlow, 2, 2);

    // Branching violet corruption veins descending down forearm to hand (y=11..31)
    const veinHaloPoints: Array<[number, number, number, number]> = [
      [14, 11, 3, 4],
      [12, 14, 4, 5],
      [15, 16, 4, 5],
      [9, 18, 4, 5],
      [17, 19, 5, 5],
      [13, 21, 4, 6],
      [8, 23, 4, 6],
      [19, 24, 4, 6],
      [14, 26, 4, 6],
    ];
    for (const [vx, vy, vw, vh] of veinHaloPoints) {
      glowPixel(vx, vy, P.shadowViolet, vw, vh);
    }

    // Crisp 1-2px bright Curse Glow vein lightning channels
    const veinCorePoints: Array<[number, number, number, number]> = [
      [15, 11, 1, 4],
      [13, 15, 2, 2],
      [16, 16, 2, 2],
      [11, 18, 2, 2],
      [18, 19, 2, 3],
      [14, 20, 2, 4],
      [10, 23, 2, 2],
      [13, 24, 2, 3],
      [20, 25, 2, 3],
      [15, 27, 2, 4],
      [9, 27, 2, 3],
      [21, 28, 2, 3],
    ];
    for (const [cx, cy, cw, ch] of veinCorePoints) {
      glowPixel(cx, cy, P.curseGlow, cw, ch);
    }

    return {
      albedo: toCrispTexture(canvas, 1, 1, true),
      emissive: toCrispTexture(emCanvas, 1, 1, true),
    };
  }

  private static createIronArmorTexture(): THREE.CanvasTexture {
    const [canvas, ctx] = makePixelCanvas(16);
    const P = SHADOWBOUND_PALETTE;

    // Grounded weathered gunmetal iron calibrated for ACESFilmicToneMapping + forge lights
    px(ctx, 0, 0, P.abyssalShadow, 16, 16);
    px(ctx, 1, 1, P.darkSlate, 14, 14);
    px(ctx, 2, 2, P.oldIronShadow, 12, 12);
    // Crisp Old Iron ridge & small rivets
    px(ctx, 2, 2, P.oldIron, 11, 2);
    px(ctx, 3, 2, P.paleAsh, 2, 1);
    // Segmented plate groove
    px(ctx, 1, 7, P.abyssalShadow, 14, 2);
    px(ctx, 2, 9, P.oldIron, 10, 2);
    px(ctx, 3, 4, P.oldIronHigh, 1, 1);
    px(ctx, 12, 4, P.oldIronHigh, 1, 1);
    px(ctx, 3, 12, P.oldIronHigh, 1, 1);
    px(ctx, 12, 12, P.oldIronHigh, 1, 1);

    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createTunicTexture(): THREE.CanvasTexture {
    const [canvas, ctx] = makePixelCanvas(16);
    const P = SHADOWBOUND_PALETTE;

    px(ctx, 0, 0, P.ashBlackDeep, 16, 16);
    px(ctx, 1, 1, P.ashBlack, 14, 14);
    px(ctx, 2, 1, P.darkSlate, 12, 2);
    px(ctx, 3, 6, P.darkSlate, 10, 2);
    px(ctx, 2, 11, P.ashBlackDeep, 12, 2);
    px(ctx, 4, 13, P.darkSlate, 8, 1);

    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createTrousersTexture(): THREE.CanvasTexture {
    const [canvas, ctx] = makePixelCanvas(16);
    const P = SHADOWBOUND_PALETTE;

    px(ctx, 0, 0, P.ashBlackDeep, 16, 16);
    px(ctx, 1, 1, P.ashBlack, 14, 14);
    px(ctx, 3, 2, P.darkSlate, 4, 11);
    px(ctx, 9, 4, P.darkSlate, 4, 9);
    px(ctx, 7, 1, P.ashBlackDeep, 2, 14);

    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createBootsTexture(): THREE.CanvasTexture {
    const [canvas, ctx] = makePixelCanvas(16);
    const P = SHADOWBOUND_PALETTE;

    // Cuffed leather boot shaft + dark sole
    px(ctx, 0, 0, P.wornLeatherShadow, 16, 16);
    // Top turned-over leather cuff (y=0..4)
    px(ctx, 1, 0, P.wornLeatherHigh, 14, 3);
    px(ctx, 1, 3, P.wornLeather, 14, 2);
    px(ctx, 1, 5, P.abyssalShadow, 14, 1);
    // Boot shaft (y=6..12)
    px(ctx, 2, 6, P.wornLeather, 12, 6);
    px(ctx, 3, 7, P.wornLeatherHigh, 3, 4);
    px(ctx, 9, 8, P.wornLeatherShadow, 3, 3);
    // Grounded dark sole (y=12..15)
    px(ctx, 0, 12, P.ashBlackDeep, 16, 4);
    px(ctx, 2, 12, P.ashBlack, 12, 1);

    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createHammerTexture(): THREE.CanvasTexture {
    const [canvas, ctx] = makePixelCanvas(16);
    const P = SHADOWBOUND_PALETTE;

    // Dark forged steel head with warm Ember Copper strike-face temper
    px(ctx, 0, 0, P.abyssalShadow, 16, 16);
    px(ctx, 1, 1, P.darkSlate, 14, 14);
    px(ctx, 2, 2, P.oldIronShadow, 12, 9);
    px(ctx, 2, 2, P.oldIron, 10, 2);
    px(ctx, 3, 2, P.oldIronHigh, 3, 1);
    // Central forge collar groove
    px(ctx, 6, 1, P.abyssalShadow, 4, 13);
    px(ctx, 7, 2, P.ashBlackDeep, 2, 11);
    // Restrained Ember Copper heat-scorch along lower & strike edges
    px(ctx, 1, 11, P.wornLeatherShadow, 14, 4);
    px(ctx, 2, 12, P.emberCopper, 4, 2);
    px(ctx, 10, 12, P.emberCopper, 4, 2);
    px(ctx, 12, 12, P.emberCopperBright, 2, 1);

    return toCrispTexture(canvas, 1, 1, true);
  }
}
