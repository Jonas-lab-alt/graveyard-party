import * as THREE from 'three';
import { AssetManager } from '../../../core/AssetManager';
import {
  createAtlasPlaneGeometry,
  makePixelCanvas,
  mergeBufferGeometries,
  toCrispTexture,
} from '../pixelCanvas';

export class PropAssets {
  static registerTextures(assets: AssetManager): void {
    assets.registerTexture('wood_plank', this.createWoodPlank());
    assets.registerTexture('chest_wood', this.createChestWood());
    assets.registerTexture('barrel_wood', this.createBarrelWood());
    assets.registerTexture('crate_wood', this.createCrateWood());
    assets.registerTexture('iron_forged', this.createIronForged());
    assets.registerTexture('urn_clay', this.createUrnClay());
    assets.registerTexture('skull_bone', this.createSkullBone());
    assets.registerTexture('cobweb_alpha', this.createCobwebAlpha());
    assets.registerTexture('contact_shadow', this.createContactShadow());
    assets.registerTexture('moon_disc', this.createMoonDisc());
    assets.registerTexture('props_atlas', this.createPropsAtlas());
  }

  static registerGeometries(assets: AssetManager): void {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    unitBox.translate(0, 0.5, 0);
    assets.registerGeometry('unit_box_bottom', unitBox);

    const fencePost = new THREE.BoxGeometry(0.36, 1.35, 0.36);
    fencePost.translate(0, 0.675, 0);
    assets.registerGeometry('fence_post', fencePost);

    const fenceRail = new THREE.BoxGeometry(2.0, 0.15, 0.14);
    fenceRail.translate(0, 0.075, 0);
    assets.registerGeometry('fence_rail', fenceRail);

    const fenceBar = new THREE.BoxGeometry(0.1, 0.9, 0.1);
    fenceBar.translate(0, 0.45, 0);
    assets.registerGeometry('fence_bar', fenceBar);

    const brazierBowl = new THREE.CylinderGeometry(0.46, 0.28, 0.35, 6);
    brazierBowl.translate(0, 0.175, 0);
    assets.registerGeometry('brazier_bowl', brazierBowl);

    const ingotBar = new THREE.BoxGeometry(0.36, 0.16, 0.18);
    ingotBar.translate(0, 0.08, 0);
    assets.registerGeometry('ingot_bar', ingotBar);

    const stoneCurb = new THREE.BoxGeometry(0.42, 0.1, 0.28);
    stoneCurb.translate(0, 0.05, 0);
    assets.registerGeometry('stone_curb', stoneCurb);

    const lanternGlass = new THREE.BoxGeometry(0.3, 0.38, 0.3);
    lanternGlass.translate(0, 0.19, 0);
    assets.registerGeometry('lantern_glass', lanternGlass);

    const candleStick = new THREE.CylinderGeometry(0.06, 0.075, 0.34, 6);
    candleStick.translate(0, 0.17, 0);
    assets.registerGeometry('candle_stick', candleStick);

    const candleFlame = new THREE.ConeGeometry(0.055, 0.14, 4);
    candleFlame.translate(0, 0.07, 0);
    assets.registerGeometry('candle_flame', candleFlame);

    const candelabraStem = new THREE.CylinderGeometry(0.05, 0.11, 1.1, 6);
    candelabraStem.translate(0, 0.55, 0);
    assets.registerGeometry('candelabra_stem', candelabraStem);

    const candelabraBar = new THREE.BoxGeometry(0.68, 0.07, 0.07);
    assets.registerGeometry('candelabra_bar', candelabraBar);

    const urnPot = new THREE.CylinderGeometry(0.19, 0.14, 0.44, 7);
    urnPot.translate(0, 0.22, 0);
    assets.registerGeometry('urn_pot', urnPot);

    const skullCranium = new THREE.BoxGeometry(0.26, 0.24, 0.28);
    skullCranium.translate(0, 0.12, 0);
    assets.registerGeometry('skull_cranium', skullCranium);

    const cobwebPlane = new THREE.PlaneGeometry(1.15, 1.15);
    assets.registerGeometry('cobweb_plane', cobwebPlane);

    const chestBody = new THREE.BoxGeometry(0.92, 0.62, 0.62);
    chestBody.translate(0, 0.31, 0);
    assets.registerGeometry('chest_body', chestBody);

    // Pixel-art sprite cards sliced from props_atlas (4x2 32x32)
    assets.registerGeometry(
      'weapon_rack_card',
      createAtlasPlaneGeometry(1.42, 1.05, 0, 0, 4, 2, false)
    );
    assets.registerGeometry(
      'tool_rack_card',
      createAtlasPlaneGeometry(1.36, 1.05, 1, 0, 4, 2, false)
    );
    assets.registerGeometry(
      'cart_wheel_spoked',
      createAtlasPlaneGeometry(1.22, 1.22, 2, 0, 4, 2, false)
    );
    assets.registerGeometry(
      'sign_arrow_card',
      createAtlasPlaneGeometry(1.15, 0.42, 3, 0, 4, 2, false)
    );

    // Sculpted Leather Bellows beside Soul Forge Furnace
    const bBot = new THREE.BoxGeometry(1.05, 0.14, 0.72);
    bBot.translate(0, 0.14, 0);
    const bFold = new THREE.BoxGeometry(0.86, 0.32, 0.56);
    bFold.translate(-0.08, 0.36, 0);
    const bTop = new THREE.BoxGeometry(1.02, 0.12, 0.68);
    bTop.rotateZ(0.22);
    bTop.translate(0, 0.56, 0);
    const bNozzle = new THREE.CylinderGeometry(0.08, 0.14, 0.48, 6);
    bNozzle.rotateZ(-Math.PI / 2);
    bNozzle.translate(0.68, 0.24, 0);
    assets.registerGeometry(
      'forge_bellows',
      mergeBufferGeometries([bBot, bFold, bTop, bNozzle])
    );
  }

  private static createWoodPlank(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#140c08';
    ctx.fillRect(0, 0, size, size);

    for (let p = 0; p < 4; p++) {
      const y = p * 8;
      ctx.fillStyle = p % 2 === 0 ? '#4d3020' : '#3e2619';
      ctx.fillRect(0, y + 1, size, 6);
      ctx.fillStyle = '#68442f';
      ctx.fillRect(0, y + 1, size, 1);
      ctx.fillStyle = '#161b1e';
      ctx.fillRect(4, y + 3, 2, 2);
      ctx.fillRect(26, y + 3, 2, 2);
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createBarrelWood(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#120a07';
    ctx.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? '#573623' : '#452a1b';
      ctx.fillRect(x, 0, 3, size);
      ctx.fillStyle = '#6e452d';
      ctx.fillRect(x, 0, 1, size);
    }
    // Wrought-iron barrel hoops
    for (const hy of [5, 22]) {
      ctx.fillStyle = '#0e1316';
      ctx.fillRect(0, hy, size, 4);
      ctx.fillStyle = '#2d3940';
      ctx.fillRect(0, hy + 1, size, 2);
      ctx.fillStyle = '#566b75';
      ctx.fillRect(4, hy + 1, 2, 2);
      ctx.fillRect(16, hy + 1, 2, 2);
      ctx.fillRect(26, hy + 1, 2, 2);
    }
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createCrateWood(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#130c08';
    ctx.fillRect(0, 0, size, size);
    // Inner plank slats
    for (let y = 3; y < 29; y += 6) {
      ctx.fillStyle = '#472d1e';
      ctx.fillRect(3, y, 26, 5);
      ctx.fillStyle = '#5e3c28';
      ctx.fillRect(3, y, 26, 1);
    }
    // Diagonal brace
    ctx.fillStyle = '#593825';
    for (let i = 4; i < 26; i++) {
      ctx.fillRect(i, i, 3, 3);
    }
    // Outer frame rails + corner iron brackets
    ctx.fillStyle = '#6b452e';
    ctx.fillRect(1, 1, 30, 3);
    ctx.fillRect(1, 28, 30, 3);
    ctx.fillRect(1, 1, 3, 30);
    ctx.fillRect(28, 1, 3, 30);
    ctx.fillStyle = '#263138';
    ctx.fillRect(1, 1, 4, 4);
    ctx.fillRect(27, 1, 4, 4);
    ctx.fillRect(1, 27, 4, 4);
    ctx.fillRect(27, 27, 4, 4);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createChestWood(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#120b07';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#573623';
    ctx.fillRect(2, 2, 28, 28);
    ctx.fillStyle = '#734930';
    ctx.fillRect(2, 2, 28, 3);
    ctx.fillStyle = '#29170e';
    for (const py of [9, 17, 24]) {
      ctx.fillRect(2, py, 28, 1);
    }
    ctx.fillStyle = '#1c2326';
    ctx.fillRect(5, 2, 4, 28);
    ctx.fillRect(23, 2, 4, 28);
    ctx.fillStyle = '#405056';
    ctx.fillRect(6, 2, 2, 28);
    ctx.fillRect(24, 2, 2, 28);
    ctx.fillStyle = '#d49a35';
    ctx.fillRect(14, 12, 4, 6);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(15, 13, 2, 2);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createIronForged(): THREE.CanvasTexture {
    const size = 16;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#0e1316';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#263036';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#3f4f57';
    ctx.fillRect(1, 1, 14, 2);
    ctx.fillStyle = '#12181b';
    ctx.fillRect(3, 3, 2, 2);
    ctx.fillRect(11, 3, 2, 2);
    ctx.fillRect(3, 11, 2, 2);
    ctx.fillRect(11, 11, 2, 2);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createUrnClay(): THREE.CanvasTexture {
    const size = 16;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#181412';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#4f3a2c';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#6b4f3b';
    ctx.fillRect(2, 2, 12, 3);
    ctx.fillStyle = '#2d2018';
    ctx.fillRect(1, 7, 14, 2);
    ctx.fillRect(5, 10, 1, 4);
    ctx.fillRect(6, 12, 2, 2);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createSkullBone(): THREE.CanvasTexture {
    const size = 16;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.fillStyle = '#2b2822';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#b8ae97';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillStyle = '#dcd3bd';
    ctx.fillRect(2, 2, 11, 4);
    ctx.fillStyle = '#111214';
    ctx.fillRect(3, 6, 4, 4);
    ctx.fillRect(9, 6, 4, 4);
    ctx.fillRect(7, 10, 2, 2);
    ctx.fillRect(4, 13, 1, 2);
    ctx.fillRect(7, 13, 1, 2);
    ctx.fillRect(10, 13, 1, 2);
    return toCrispTexture(canvas, 1, 1, true);
  }

  private static createCobwebAlpha(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.clearRect(0, 0, size, size);

    ctx.fillStyle = '#5c706d';
    for (let i = 0; i < 29; i++) {
      ctx.fillRect(i, 1, 1, 1);
      ctx.fillRect(1, i, 1, 1);
      ctx.fillRect(i, Math.floor(i * 0.45), 1, 1);
      ctx.fillRect(Math.floor(i * 0.45), i, 1, 1);
      ctx.fillRect(Math.floor(i * 0.85), Math.floor(i * 0.85), 1, 1);
    }
    ctx.fillStyle = '#798f8c';
    for (const r of [7, 14, 21, 27]) {
      for (let t = 0; t <= 16; t++) {
        const a = (t / 16) * (Math.PI * 0.5);
        const wx = Math.floor(Math.cos(a) * r);
        const wy = Math.floor(Math.sin(a) * r);
        if (wx < size && wy < size) {
          ctx.fillRect(wx, wy, 1, 1);
        }
      }
    }
    return toCrispTexture(canvas, 1, 1, true, true, true);
  }

  private static createContactShadow(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.clearRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (x - 15.5) / 14;
        const dy = (y - 15.5) / 14;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 1) {
          const alpha = d < 0.55 ? 0.65 : 0.32;
          ctx.fillStyle = `rgba(4, 7, 8, ${alpha})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    return toCrispTexture(canvas, 1, 1, true, true, true);
  }

  private static createMoonDisc(): THREE.CanvasTexture {
    const size = 32;
    const [canvas, ctx] = makePixelCanvas(size);
    ctx.clearRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (x - 15.5) / 13;
        const dy = (y - 15.5) / 13;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= 1) {
          const crater =
            (x - 11) ** 2 + (y - 12) ** 2 < 10 || (x - 19) ** 2 + (y - 18) ** 2 < 7;
          ctx.fillStyle = crater ? '#cbd5e1' : d > 0.85 ? '#e2e8f0' : '#f8fafc';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    return toCrispTexture(canvas, 1, 1, true, true, true);
  }

  // 128x64 Transparent Pixel-Art Equipment & Sign Props Atlas (4x2 32x32)
  private static createPropsAtlas(): THREE.CanvasTexture {
    const [canvas, ctx] = makePixelCanvas(128, 64);
    ctx.clearRect(0, 0, 128, 64);

    // (0,0) Forged Swords & Halberd Silhouette for Weapon Rack
    // Sword 1
    ctx.fillStyle = '#090c0e';
    ctx.fillRect(5, 4, 6, 24);
    ctx.fillStyle = '#8b9eab';
    ctx.fillRect(7, 5, 2, 16);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(7, 5, 1, 14);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(5, 20, 6, 2);
    ctx.fillStyle = '#472a18';
    ctx.fillRect(7, 22, 2, 4);
    // Broadsword 2 (center)
    ctx.fillStyle = '#090c0e';
    ctx.fillRect(13, 3, 7, 26);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(15, 4, 3, 17);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(15, 4, 1, 16);
    ctx.fillStyle = '#526069';
    ctx.fillRect(13, 20, 7, 2);
    ctx.fillStyle = '#6b4228';
    ctx.fillRect(15, 22, 3, 5);
    // Battle Axe 3 (right)
    ctx.fillStyle = '#090c0e';
    ctx.fillRect(22, 4, 8, 24);
    ctx.fillStyle = '#5e3c26';
    ctx.fillRect(25, 5, 2, 22);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(22, 6, 5, 7);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(22, 7, 1, 5);

    // (1,0) Forging Tools (Tongs, Heavy Hammer, Cleaver)
    const t0 = 32;
    ctx.fillStyle = '#090c0e';
    ctx.fillRect(t0 + 5, 5, 6, 23);
    ctx.fillRect(t0 + 13, 4, 7, 24);
    ctx.fillRect(t0 + 22, 5, 6, 23);
    // Tongs
    ctx.fillStyle = '#64748b';
    ctx.fillRect(t0 + 7, 6, 2, 20);
    ctx.fillRect(t0 + 6, 6, 4, 4);
    // Smith Hammer
    ctx.fillStyle = '#5e3c26';
    ctx.fillRect(t0 + 16, 11, 2, 16);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(t0 + 14, 5, 6, 6);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(t0 + 14, 5, 6, 1);
    // Shears/Chisel
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(t0 + 24, 6, 2, 14);
    ctx.fillStyle = '#7c3f20';
    ctx.fillRect(t0 + 24, 20, 2, 6);

    // (2,0) Spoked Wagon Cart Wheel with iron rim & hub
    const w0 = 64;
    const cx = w0 + 15.5;
    const cy = 15.5;
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        const dx = x - 15.5;
        const dy = y - 15.5;
        const d = Math.hypot(dx, dy);
        if (d <= 14.2 && d >= 9.6) {
          ctx.fillStyle = d > 13.0 ? '#111619' : d > 11.8 ? '#2b363c' : '#573623';
          ctx.fillRect(w0 + x, y, 1, 1);
        } else if (d < 3.4) {
          ctx.fillStyle = d < 1.5 ? '#0b0e10' : '#404f57';
          ctx.fillRect(w0 + x, y, 1, 1);
        } else if (d < 9.8) {
          const ang = Math.atan2(dy, dx);
          const spoke = Math.abs(Math.sin(ang * 4)) < 0.16;
          if (spoke) {
            ctx.fillStyle = '#573623';
            ctx.fillRect(w0 + x, y, 1, 1);
          }
        }
      }
    }
    void cx;
    void cy;

    // (3,0) Carved Arrow Wooden Signboard
    const s0 = 96;
    ctx.fillStyle = '#0e0907';
    ctx.fillRect(s0 + 2, 10, 22, 12);
    ctx.fillRect(s0 + 24, 12, 4, 8);
    ctx.fillRect(s0 + 28, 14, 2, 4);
    ctx.fillStyle = '#5c3a26';
    ctx.fillRect(s0 + 3, 11, 20, 10);
    ctx.fillRect(s0 + 23, 13, 4, 6);
    ctx.fillRect(s0 + 27, 15, 2, 2);
    ctx.fillStyle = '#7c5136';
    ctx.fillRect(s0 + 3, 11, 20, 2);
    // Carved direction runes
    ctx.fillStyle = '#291910';
    ctx.fillRect(s0 + 6, 15, 14, 2);

    return toCrispTexture(canvas, 1, 1, true, true, true);
  }
}
