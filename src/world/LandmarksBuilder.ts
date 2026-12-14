import * as THREE from 'three';
import { AssetManager } from '../core/AssetManager';
import { ColliderBox } from '../data/types';

export interface LandmarksResult {
  group: THREE.Group;
  colliders: ColliderBox[];
  lockedBarriers: THREE.Mesh[];
}

export class LandmarksBuilder {
  static build(
    scene: THREE.Scene,
    assets: AssetManager,
    disposables: THREE.BufferGeometry[]
  ): LandmarksResult {
    const group = new THREE.Group();
    group.name = 'WorldLandmarks';
    const colliders: ColliderBox[] = [];
    const lockedBarriers: THREE.Mesh[] = [];

    const stoneMat = assets.getMaterial('stone_brick_tiled')!;
    const stoneSingleMat = assets.getMaterial('stone_brick')!;
    const roofMat = assets.getMaterial('roof_slate')!;
    const cliffMat = assets.getMaterial('cliff_rock')!;
    const woodMat = assets.getMaterial('wood_plank')!;
    const ironMat = assets.getMaterial('iron_forged')!;
    const oreMat = assets.getMaterial('ore_pile')!;
    const runeDoorMat = assets.getMaterial('rune_door')!;
    const windowMat = assets.getMaterial('chapel_window')!;
    const roseWindowMat = assets.getMaterial('chapel_rose_window')!;
    const crystalMat = assets.getMaterial('crystal_blue')!;
    const crystalPurpleMat = assets.getMaterial('crystal_purple')!;
    const mineralOreMat = assets.getMaterial('mineral_ore_rock')!;
    const barrierMat = assets.getMaterial('lock_barrier')!;
    const lanternCyanMat = assets.getMaterial('lantern_cyan')!;
    const lanternPurpleMat = assets.getMaterial('lantern_purple')!;
    const lanternWarmMat = assets.getMaterial('lantern_warm')!;
    const archReliefMat = assets.getMaterial('gothic_arch_relief')!;
    const waxMat = assets.getMaterial('candle_wax')!;
    const flameMat = assets.getMaterial('candle_flame')!;
    const urnMat = assets.getMaterial('urn_clay')!;
    const skullMat = assets.getMaterial('skull_bone')!;
    const cobwebMat = assets.getMaterial('cobweb_alpha')!;
    const rootMat = assets.getMaterial('root_gnarled')!;
    const chestMat = assets.getMaterial('chest_wood')!;
    const crateMat = assets.getMaterial('crate_wood')!;
    const barrelMat = assets.getMaterial('barrel_wood')!;
    const gateMat = assets.getMaterial('mausoleum_gate_alpha')!;
    const propsAtlasMat = assets.getMaterial('props_atlas')!;
    const decalsMat = assets.getMaterial('ground_decals_atlas')!;

    // Proportionate doorway template (~2.45u tall vs 1.6u player height)
    const doorGeo = new THREE.BoxGeometry(2.2, 2.55, 0.32);
    disposables.push(doorGeo);
    const barrierGeo = new THREE.PlaneGeometry(4.2, 2.9);
    disposables.push(barrierGeo);

    const benchGeo = assets.getGeometry('bench_stone')!;
    const ruinedPillarGeo = assets.getGeometry('pillar_ruined')!;
    const brazierGeo = assets.getGeometry('brazier_bowl')!;
    const rockGeo = assets.getGeometry('rock_chunk')!;
    const crystalClusterGeo = assets.getGeometry('crystal_cluster')!;
    const crossUpGeo = assets.getGeometry('cross_upright')!;
    const crossBarGeo = assets.getGeometry('cross_bar')!;
    const candleGeo = assets.getGeometry('candle_stick')!;
    const flameGeo = assets.getGeometry('candle_flame')!;
    const candelabraStemGeo = assets.getGeometry('candelabra_stem')!;
    const candelabraBarGeo = assets.getGeometry('candelabra_bar')!;
    const urnGeo = assets.getGeometry('urn_pot')!;
    const skullGeo = assets.getGeometry('skull_cranium')!;
    const cobwebGeo = assets.getGeometry('cobweb_plane')!;
    const archPanelGeo = assets.getGeometry('arch_panel')!;
    const rubbleGeo = assets.getGeometry('rubble_brick')!;
    const chestGeo = assets.getGeometry('chest_body')!;
    const rootGeo = assets.getGeometry('root_tendril')!;
    const buttressGeo = assets.getGeometry('gothic_buttress')!;
    const gargoyleGeo = assets.getGeometry('gargoyle_sculpted')!;
    const statueHoodedBodyGeo = assets.getGeometry('statue_hooded_body')!;
    const statueHoodedHeadGeo = assets.getGeometry('statue_hooded_head')!;
    const gatePlaneGeo = assets.getGeometry('mausoleum_gate_plane')!;
    const minecartWheelGeo = assets.getGeometry('minecart_wheel')!;
    const pickHeadGeo = assets.getGeometry('pickaxe_head')!;
    const shovelBladeGeo = assets.getGeometry('shovel_blade')!;
    const milestoneGeo = assets.getGeometry('milestone_carved')!;
    const wheelSpokedGeo = assets.getGeometry('cart_wheel_spoked')!;
    const signArrowGeo = assets.getGeometry('sign_arrow_card')!;
    const decalGlassGeo = assets.getGeometry('decal_glass')!;
    const decalRuneGeo = assets.getGeometry('decal_rune')!;
    const decalGravelGeo = assets.getGeometry('decal_gravel')!;

    const addCandleCluster = (parent: THREE.Group, x: number, y: number, z: number, count = 3) => {
      const offsets: Array<[number, number, number]> = [
        [0, 0, 1.0],
        [0.16, 0.08, 0.72],
        [-0.14, 0.11, 0.58],
      ];
      for (let i = 0; i < Math.min(count, offsets.length); i++) {
        const [ox, oz, scaleH] = offsets[i];
        const stick = new THREE.Mesh(candleGeo, waxMat);
        stick.position.set(x + ox, y, z + oz);
        stick.scale.set(1, scaleH, 1);
        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.set(x + ox, y + 0.34 * scaleH, z + oz);
        parent.add(stick, flame);
      }
    };

    const addCandelabra = (parent: THREE.Group, x: number, y: number, z: number) => {
      const c = new THREE.Group();
      c.position.set(x, y, z);
      c.add(new THREE.Mesh(candelabraStemGeo, ironMat));
      const bar = new THREE.Mesh(candelabraBarGeo, ironMat);
      bar.position.y = 1.06;
      c.add(bar);
      for (const cx of [-0.26, 0, 0.26]) {
        const stick = new THREE.Mesh(candleGeo, waxMat);
        stick.position.set(cx, 1.08, 0);
        stick.scale.set(0.85, cx === 0 ? 1.0 : 0.78, 0.85);
        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.set(cx, 1.08 + 0.34 * (cx === 0 ? 1.0 : 0.78), 0);
        c.add(stick, flame);
      }
      parent.add(c);
    };

    // ====================================================================
    // 1. FORGOTTEN CHAPEL (North: 4, -39) - Gothic Courtyard & Architecture
    // ====================================================================
    const chapel = new THREE.Group();
    chapel.position.set(4, 0, -39);

    // Ruined stone courtyard perimeter walls + broken courtyard pillars
    const courtyardWallGeo = new THREE.BoxGeometry(3.8, 1.35, 0.75);
    courtyardWallGeo.translate(0, 0.675, 0);
    disposables.push(courtyardWallGeo);
    for (const wx of [-7.5, 7.5]) {
      const cw = new THREE.Mesh(courtyardWallGeo, stoneMat);
      cw.position.set(wx, 0, 8.8);
      cw.castShadow = true;
      chapel.add(cw);
    }

    for (const px of [-9.4, 9.4]) {
      const pillar = new THREE.Mesh(ruinedPillarGeo, stoneSingleMat);
      pillar.position.set(px, 0, 8.6);
      pillar.castShadow = true;
      chapel.add(pillar);
    }

    // Two Sculpted Hooded Stone Statues flanking the courtyard steps
    const plinthGeo = new THREE.BoxGeometry(1.15, 0.9, 1.15);
    plinthGeo.translate(0, 0.45, 0);
    disposables.push(plinthGeo);

    for (const sx of [-4.2, 4.2]) {
      const statue = new THREE.Group();
      statue.position.set(sx, 0, 8.6);
      const body = new THREE.Mesh(statueHoodedBodyGeo, stoneSingleMat);
      body.position.y = 0.9;
      body.castShadow = true;
      const head = new THREE.Mesh(statueHoodedHeadGeo, stoneSingleMat);
      head.position.y = 2.28;
      head.castShadow = true;
      statue.add(new THREE.Mesh(plinthGeo, stoneSingleMat), body, head);
      chapel.add(statue);
      colliders.push({
        id: `chapel_statue_${sx}`,
        minX: 4 + sx - 0.7,
        maxX: 4 + sx + 0.7,
        minZ: -39 + 8.6 - 0.7,
        maxZ: -39 + 8.6 + 0.7,
        tag: 'building',
      });
    }

    // Stone benches flanking outside of courtyard road (x = ±4.3 -> world 0.3 & 8.3)
    for (const bx of [-4.3, 4.3]) {
      const bench = new THREE.Mesh(benchGeo, stoneSingleMat);
      bench.position.set(bx, 0, 6.2);
      bench.rotation.y = bx < 0 ? 0.25 : -0.25;
      bench.castShadow = true;
      chapel.add(bench);
      colliders.push({
        id: `chapel_bench_${bx}`,
        minX: 4 + bx - 0.9,
        maxX: 4 + bx + 0.9,
        minZ: -39 + 6.2 - 0.45,
        maxZ: -39 + 6.2 + 0.45,
        tag: 'building',
      });
    }

    // 4-step stone staircase leading up to chapel plinth
    for (let s = 0; s < 4; s++) {
      const stepGeo = new THREE.BoxGeometry(5.8 - s * 0.35, 0.25, 1.0);
      stepGeo.translate(0, 0.125 + s * 0.22, 6.6 - s * 0.85);
      disposables.push(stepGeo);
      const step = new THREE.Mesh(stepGeo, stoneMat);
      step.receiveShadow = true;
      chapel.add(step);
    }

    // Raised chapel plinth
    const chapelBaseGeo = new THREE.BoxGeometry(12.2, 0.9, 8.6);
    chapelBaseGeo.translate(0, 0.45, 0);
    disposables.push(chapelBaseGeo);
    chapel.add(new THREE.Mesh(chapelBaseGeo, stoneMat));

    // Religious Cross Altar on upper courtyard terrace
    const altarGroup = new THREE.Group();
    altarGroup.position.set(-3.4, 0.9, 3.6);
    const altarBaseGeo = new THREE.BoxGeometry(1.1, 0.5, 0.85);
    altarBaseGeo.translate(0, 0.25, 0);
    disposables.push(altarBaseGeo);
    altarGroup.add(new THREE.Mesh(altarBaseGeo, stoneSingleMat));
    const altarCrossUp = new THREE.Mesh(crossUpGeo, stoneSingleMat);
    altarCrossUp.position.y = 0.5;
    const altarCrossBar = new THREE.Mesh(crossBarGeo, stoneSingleMat);
    altarCrossBar.position.y = 1.32;
    altarGroup.add(altarCrossUp, altarCrossBar);
    chapel.add(altarGroup);

    // Main Gothic nave (complete readable silhouette, fits camera zoom cleanly)
    const naveGeo = new THREE.BoxGeometry(8.6, 4.1, 6.2);
    naveGeo.translate(0, 2.95, -0.6);
    disposables.push(naveGeo);
    const nave = new THREE.Mesh(naveGeo, stoneMat);
    nave.castShadow = true;
    nave.receiveShadow = true;
    chapel.add(nave);

    // Pitched slate roof (compact peak keeps full spire clear of top screen edge)
    const roofGeo = new THREE.ConeGeometry(5.8, 2.05, 4);
    roofGeo.rotateY(Math.PI / 4);
    roofGeo.scale(1.1, 1, 0.82);
    roofGeo.translate(0, 5.95, -0.6);
    disposables.push(roofGeo);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.castShadow = true;
    chapel.add(roof);

    // Damaged timber roof rafters exposed on east slope
    const rafterGeo = new THREE.BoxGeometry(2.4, 0.16, 0.18);
    disposables.push(rafterGeo);
    for (let r = 0; r < 3; r++) {
      const rafter = new THREE.Mesh(rafterGeo, woodMat);
      rafter.position.set(2.3, 5.35 - r * 0.2, -0.8 + r * 0.9);
      rafter.rotation.z = -0.48;
      chapel.add(rafter);
    }

    // Flanking twin Gothic bell towers with spires + sculpted winged gargoyles + nave buttresses
    const towerGeo = new THREE.BoxGeometry(2.0, 4.6, 2.1);
    towerGeo.translate(0, 2.3, 0);
    disposables.push(towerGeo);
    const towerCapGeo = new THREE.ConeGeometry(1.5, 1.6, 4);
    towerCapGeo.rotateY(Math.PI / 4);
    disposables.push(towerCapGeo);

    for (const tx of [-4.8, 4.8]) {
      const tower = new THREE.Mesh(towerGeo, stoneSingleMat);
      tower.position.set(tx, 0.9, 1.3);
      tower.castShadow = true;
      chapel.add(tower);

      const cap = new THREE.Mesh(towerCapGeo, roofMat);
      cap.position.set(tx, 6.3, 1.3);
      chapel.add(cap);

      const gargoyle = new THREE.Mesh(gargoyleGeo, stoneSingleMat);
      gargoyle.position.set(tx, 5.42, 2.38);
      gargoyle.castShadow = true;
      chapel.add(gargoyle);
    }

    // Stepped Gothic stone buttresses bracing the nave sidewalls
    for (const bx of [-4.6, 4.6]) {
      for (const bz of [-0.1, -2.0]) {
        const buttress = new THREE.Mesh(buttressGeo, stoneSingleMat);
        buttress.position.set(bx, 0.9, bz);
        buttress.rotation.y = bx < 0 ? -Math.PI / 2 : Math.PI / 2;
        buttress.castShadow = true;
        chapel.add(buttress);
      }
    }

    // Stained-glass purple lancets + tracery rose window
    const winGeo = new THREE.BoxGeometry(1.05, 2.1, 0.22);
    disposables.push(winGeo);
    for (const wx of [-2.8, 2.8]) {
      const win = new THREE.Mesh(winGeo, windowMat);
      win.position.set(wx, 3.1, 2.65);
      chapel.add(win);
    }
    const roseGeo = new THREE.CylinderGeometry(0.88, 0.88, 0.22, 12);
    roseGeo.rotateX(Math.PI / 2);
    disposables.push(roseGeo);
    const rose = new THREE.Mesh(roseGeo, roseWindowMat);
    rose.position.set(0, 4.65, 2.65);
    chapel.add(rose);

    // Proportionate Locked Main Entrance & Barrier
    const chapelDoor = new THREE.Mesh(doorGeo, runeDoorMat);
    chapelDoor.position.set(0, 2.18, 2.65);
    chapel.add(chapelDoor);

    const chapelBarrier = new THREE.Mesh(barrierGeo, barrierMat);
    chapelBarrier.position.set(0, 1.9, 4.1);
    chapel.add(chapelBarrier);
    lockedBarriers.push(chapelBarrier);

    // Broken wing walls
    const wingWallGeo = new THREE.BoxGeometry(4.4, 2.0, 0.9);
    wingWallGeo.translate(0, 1.0, 0);
    disposables.push(wingWallGeo);
    for (const sx of [-8.0, 8.0]) {
      const wing = new THREE.Mesh(wingWallGeo, stoneMat);
      wing.position.set(sx, 0, 2.1);
      wing.castShadow = true;
      chapel.add(wing);
    }

    // Small surrounding priest tombs flanking the chapel grounds
    const priestTombGeo = new THREE.BoxGeometry(1.4, 0.85, 2.2);
    priestTombGeo.translate(0, 0.425, 0);
    disposables.push(priestTombGeo);
    for (const [ptx, ptz] of [[-9.8, 3.8], [9.8, 3.8], [-11.5, 6.2], [11.5, 6.2]]) {
      const tomb = new THREE.Mesh(priestTombGeo, stoneSingleMat);
      tomb.position.set(ptx, 0, ptz);
      tomb.castShadow = true;
      chapel.add(tomb);
      colliders.push({
        id: `priest_tomb_${ptx}_${ptz}`,
        minX: 4 + ptx - 0.8,
        maxX: 4 + ptx + 0.8,
        minZ: -39 + ptz - 1.2,
        maxZ: -39 + ptz + 1.2,
        tag: 'gravestone',
      });
    }

    // Gothic micro-details: recessed lancet relief panels, candelabras, candles, cobwebs, urns, roots
    for (const wx of [-7.5, 7.5]) {
      const panel = new THREE.Mesh(archPanelGeo, archReliefMat);
      panel.position.set(wx, 0, 9.22);
      panel.scale.set(1.1, 0.62, 1);
      chapel.add(panel);
    }
    for (const tx of [-4.8, 4.8]) {
      const towerPanel = new THREE.Mesh(archPanelGeo, archReliefMat);
      towerPanel.position.set(tx, 1.05, 2.38);
      towerPanel.scale.set(0.85, 1.0, 1);
      chapel.add(towerPanel);

      const web = new THREE.Mesh(cobwebGeo, cobwebMat);
      web.position.set(tx + (tx < 0 ? 0.55 : -0.55), 5.05, 2.42);
      web.rotation.z = tx < 0 ? 0 : Math.PI / 2;
      chapel.add(web);
    }

    addCandelabra(chapel, -2.6, 0.9, 4.75);
    addCandelabra(chapel, 2.6, 0.9, 4.75);
    addCandleCluster(chapel, -3.4, 1.4, 3.65, 3);
    addCandleCluster(chapel, 2.1, 0.9, 3.9, 3);

    const chapelUrn = new THREE.Mesh(urnGeo, urnMat);
    chapelUrn.position.set(-2.35, 0.9, 3.4);
    const chapelUrn2 = new THREE.Mesh(urnGeo, urnMat);
    chapelUrn2.position.set(3.6, 0.9, 3.5);
    chapelUrn2.rotation.z = 0.25;
    chapel.add(chapelUrn, chapelUrn2);

    for (const [rx, rz, ry] of [
      [-6.2, 4.35, 0.6],
      [6.2, 4.35, -2.5],
      [-8.8, 8.2, 1.1],
      [8.8, 8.2, 2.2],
    ]) {
      const root = new THREE.Mesh(rootGeo, rootMat);
      root.position.set(rx, 0.04, rz);
      root.rotation.y = ry;
      chapel.add(root);
    }

    for (const [bx, bz, ry] of [
      [-6.4, 7.6, 0.3],
      [6.8, 7.4, -0.5],
      [-3.1, 7.9, 0.8],
      [3.3, 7.8, -0.4],
    ]) {
      const rb = new THREE.Mesh(rubbleGeo, stoneSingleMat);
      rb.position.set(bx, 0, bz);
      rb.rotation.y = ry;
      chapel.add(rb);
    }

    // Shattered stained-glass shard decals on the chapel terrace flagstones
    for (const [gx, gy, gz, rot] of [
      [-2.3, 0.915, 3.4, 0.4],
      [2.4, 0.915, 3.5, -0.8],
      [-4.9, 0.04, 7.2, 0.2],
    ]) {
      const glassDecal = new THREE.Mesh(decalGlassGeo, decalsMat);
      glassDecal.position.set(gx, gy, gz);
      glassDecal.rotation.y = rot;
      chapel.add(glassDecal);
    }

    const chapelWarmLight = new THREE.PointLight(0xffb247, 34, 16, 1.45);
    chapelWarmLight.position.set(0, 2.3, 5.1);
    chapel.add(chapelWarmLight);

    // Muted moonlit violet-silver glow (distinct from Crypt deep purple)
    const chapelGlow = new THREE.PointLight(0x9a82e8, 22, 19, 1.5);
    chapelGlow.position.set(0, 3.9, 3.2);
    chapel.add(chapelGlow);

    group.add(chapel);
    colliders.push({
      id: 'chapel_main_block',
      minX: -6.5,
      maxX: 14.5,
      minZ: -43.8,
      maxZ: -34.4,
      tag: 'locked_gate',
    });

    // ====================================================================
    // 2. SEALED CRYPT (Northwest: -40, -41) - Proportionate Tomb & Courtyard
    // ====================================================================
    const crypt = new THREE.Group();
    crypt.position.set(-40, 0, -41);

    // Sculpted angular cliff outcrop cluster + glowing purple crystal veins behind Sealed Crypt
    for (const [cx, cy, cz, sx, sy, sz] of [
      [0, 1.8, -1.8, 3.2, 2.2, 2.0],
      [-3.4, 1.2, -1.2, 2.2, 1.5, 1.7],
      [3.4, 1.2, -1.2, 2.2, 1.5, 1.7],
    ]) {
      const crag = new THREE.Mesh(rockGeo, cliffMat);
      crag.position.set(cx, cy, cz);
      crag.scale.set(sx, sy, sz);
      crag.rotation.y = cx * 0.25;
      crag.castShadow = true;
      crag.receiveShadow = true;
      crypt.add(crag);
    }

    for (const [px, py, pz, rz] of [[-4.8, 1.4, 0.2, 0.35], [4.8, 1.3, 0.3, -0.38]]) {
      const pCrystal = new THREE.Mesh(crystalClusterGeo, crystalPurpleMat);
      pCrystal.position.set(px, py, pz);
      pCrystal.rotation.z = rz;
      pCrystal.scale.set(0.85, 0.95, 0.85);
      crypt.add(pCrystal);
    }

    // Stone tomb facade with cornice pediment
    const cryptFacadeGeo = new THREE.BoxGeometry(6.4, 3.8, 2.6);
    cryptFacadeGeo.translate(0, 1.9, 1.0);
    disposables.push(cryptFacadeGeo);
    const cryptFacade = new THREE.Mesh(cryptFacadeGeo, stoneMat);
    cryptFacade.castShadow = true;
    crypt.add(cryptFacade);

    const corniceGeo = new THREE.BoxGeometry(7.0, 0.45, 3.0);
    corniceGeo.translate(0, 3.95, 1.0);
    disposables.push(corniceGeo);
    crypt.add(new THREE.Mesh(corniceGeo, roofMat));

    // Carved crypt front columns flanking the doorway
    const cryptColGeo = new THREE.CylinderGeometry(0.28, 0.34, 3.6, 8);
    cryptColGeo.translate(0, 1.8, 0);
    disposables.push(cryptColGeo);
    for (const cx of [-2.15, 2.15]) {
      const col = new THREE.Mesh(cryptColGeo, stoneSingleMat);
      col.position.set(cx, 0, 2.45);
      col.castShadow = true;
      crypt.add(col);
    }

    // Proportionate ancient rune double doors
    const cryptDoor = new THREE.Mesh(doorGeo, runeDoorMat);
    cryptDoor.position.set(0, 1.75, 2.38);
    crypt.add(cryptDoor);

    const cryptBarrier = new THREE.Mesh(barrierGeo, barrierMat);
    cryptBarrier.position.set(0, 1.75, 3.3);
    crypt.add(cryptBarrier);
    lockedBarriers.push(cryptBarrier);

    // 4-step stone staircase leading up to crypt platform
    for (let s = 0; s < 4; s++) {
      const stGeo = new THREE.BoxGeometry(4.8 - s * 0.25, 0.24, 0.95);
      stGeo.translate(0, 0.12 + s * 0.2, 5.9 - s * 0.85);
      disposables.push(stGeo);
      const step = new THREE.Mesh(stGeo, stoneMat);
      step.receiveShadow = true;
      crypt.add(step);
    }

    // Flanking mini-mausoleum alcoves + sculpted hooded guardian statues + rune braziers
    const alcoveGeo = new THREE.BoxGeometry(2.6, 2.4, 2.2);
    alcoveGeo.translate(0, 1.2, 0);
    disposables.push(alcoveGeo);
    const alcoveRoofGeo = new THREE.ConeGeometry(2.0, 1.1, 4);
    alcoveRoofGeo.rotateY(Math.PI / 4);
    disposables.push(alcoveRoofGeo);

    for (const ax of [-5.0, 5.0]) {
      const alc = new THREE.Mesh(alcoveGeo, stoneSingleMat);
      alc.position.set(ax, 0, 2.2);
      alc.castShadow = true;
      crypt.add(alc);

      const alcRoof = new THREE.Mesh(alcoveRoofGeo, roofMat);
      alcRoof.position.set(ax, 2.95, 2.2);
      crypt.add(alcRoof);

      const orb = new THREE.Mesh(assets.getGeometry('lantern_glass')!, lanternPurpleMat);
      orb.position.set(ax * 0.72, 2.65, 3.35);
      crypt.add(orb);
    }

    // Sculpted hooded tomb guardian stone statues & purple rune braziers framing the approach
    for (const gx of [-3.1, 3.1]) {
      const guardian = new THREE.Group();
      guardian.position.set(gx, 0, 4.4);
      const gBody = new THREE.Mesh(statueHoodedBodyGeo, stoneSingleMat);
      gBody.position.y = 0.9;
      gBody.castShadow = true;
      const gHead = new THREE.Mesh(statueHoodedHeadGeo, stoneSingleMat);
      gHead.position.y = 2.28;
      gHead.castShadow = true;
      guardian.add(new THREE.Mesh(plinthGeo, stoneSingleMat), gBody, gHead);
      crypt.add(guardian);

      const brazier = new THREE.Group();
      brazier.position.set(gx * 0.9, 0, 6.7);
      const basePillar = new THREE.Mesh(ruinedPillarGeo, stoneSingleMat);
      basePillar.scale.set(0.65, 0.48, 0.65);
      const bowl = new THREE.Mesh(brazierGeo, ironMat);
      bowl.position.y = 0.88;
      const flame = new THREE.Mesh(assets.getGeometry('lantern_glass')!, lanternPurpleMat);
      flame.position.y = 1.08;
      brazier.add(basePillar, bowl, flame);
      crypt.add(brazier);
    }

    // Arcane rune slab floor decals flanking outside the crypt approach road
    for (const [rx, rz] of [[-4.8, 7.6], [4.8, 7.6]]) {
      const runeSlab = new THREE.Mesh(decalRuneGeo, decalsMat);
      runeSlab.position.set(rx, 0.038, rz);
      crypt.add(runeSlab);
    }

    // Ruined courtyard walls & small ancient rune obelisks
    const runeObeliskGeo = new THREE.CylinderGeometry(0.24, 0.42, 2.1, 4);
    runeObeliskGeo.rotateY(Math.PI / 4);
    runeObeliskGeo.translate(0, 1.05, 0);
    disposables.push(runeObeliskGeo);

    for (const ox of [-7.2, 7.2]) {
      const ob = new THREE.Mesh(runeObeliskGeo, runeDoorMat);
      ob.position.set(ox, 0, 5.2);
      ob.castShadow = true;
      crypt.add(ob);

      const cWall = new THREE.Mesh(courtyardWallGeo, stoneMat);
      cWall.position.set(ox, 0, 7.1);
      cWall.scale.set(0.8, 0.9, 0.85);
      crypt.add(cWall);

      colliders.push({
        id: `crypt_courtyard_${ox}`,
        minX: -40 + ox - 1.3,
        maxX: -40 + ox + 1.3,
        minZ: -41 + 4.8,
        maxZ: -41 + 7.6,
        tag: 'building',
      });
    }

    // Crypt gothic reliefs, corner cobwebs, gnarled roots, candelabras, skulls & urns
    for (const ax of [-5.0, 5.0]) {
      const alcPanel = new THREE.Mesh(archPanelGeo, archReliefMat);
      alcPanel.position.set(ax, 0.15, 3.35);
      alcPanel.scale.set(0.95, 0.92, 1);
      crypt.add(alcPanel);

      const alcWeb = new THREE.Mesh(cobwebGeo, cobwebMat);
      alcWeb.position.set(ax + (ax < 0 ? 0.65 : -0.65), 2.15, 3.38);
      alcWeb.rotation.z = ax < 0 ? 0 : Math.PI / 2;
      crypt.add(alcWeb);

      const alcRoot = new THREE.Mesh(rootGeo, rootMat);
      alcRoot.position.set(ax, 0.04, 3.55);
      alcRoot.rotation.y = ax < 0 ? 0.5 : -2.6;
      crypt.add(alcRoot);
    }

    addCandelabra(crypt, -2.05, 0.12, 6.2);
    addCandelabra(crypt, 2.05, 0.12, 6.2);
    addCandleCluster(crypt, -1.65, 0.4, 3.65, 3);
    addCandleCluster(crypt, 1.65, 0.4, 3.65, 3);

    for (const [sx, sy, sz, ry] of [
      [-2.45, 0, 6.5, 0.35],
      [2.55, 0, 6.45, -0.45],
      [-1.8, 0, 6.85, 0.8],
      [1.85, 0, 6.9, -0.9],
    ]) {
      const sk = new THREE.Mesh(skullGeo, skullMat);
      sk.position.set(sx, sy, sz);
      sk.rotation.y = ry;
      crypt.add(sk);
    }

    const cryptUrn = new THREE.Mesh(urnGeo, urnMat);
    cryptUrn.position.set(-2.9, 0, 5.5);
    const cryptUrn2 = new THREE.Mesh(urnGeo, urnMat);
    cryptUrn2.position.set(2.9, 0, 5.5);
    crypt.add(cryptUrn, cryptUrn2);

    const cryptWarmLight = new THREE.PointLight(0xffb247, 28, 14, 1.45);
    cryptWarmLight.position.set(0, 1.9, 6.0);
    crypt.add(cryptWarmLight);

    const cryptLight = new THREE.PointLight(0x9333ea, 28, 17, 1.5);
    cryptLight.position.set(0, 2.8, 3.6);
    crypt.add(cryptLight);

    group.add(crypt);
    colliders.push({
      id: 'sealed_crypt_block',
      minX: -46.5,
      maxX: -33.5,
      minZ: -45,
      maxZ: -37.2,
      tag: 'locked_gate',
    });

    // ====================================================================
    // 3. FORGOTTEN MINE (Southwest: -46, 38) - Complete Excavation Yard
    // ====================================================================
    const mine = new THREE.Group();
    mine.position.set(-46, 0, 38);

    // Stratified cliff backdrop BEHIND the timber portal so entrance & rails remain visible
    const mineCliffGeo = new THREE.DodecahedronGeometry(3.4, 0);
    mineCliffGeo.scale(1.75, 1.05, 0.82);
    mineCliffGeo.translate(0, 2.2, 3.6);
    disposables.push(mineCliffGeo);
    const mineCliff = new THREE.Mesh(mineCliffGeo, cliffMat);
    mineCliff.castShadow = true;
    mine.add(mineCliff);

    const sideCliffGeo = new THREE.DodecahedronGeometry(2.6, 0);
    sideCliffGeo.scale(1.05, 0.95, 1.15);
    disposables.push(sideCliffGeo);
    const cLeft = new THREE.Mesh(sideCliffGeo, cliffMat);
    cLeft.position.set(-5.0, 1.4, 1.6);
    const cRight = new THREE.Mesh(sideCliffGeo, cliffMat);
    cRight.position.set(5.0, 1.3, 1.8);
    mine.add(cLeft, cRight);

    // Multi-shard glowing blue crystal clusters protruding from flanking cliff faces
    for (const [vx, vy, vz, rz] of [[-4.8, 1.75, 0.3, 0.45], [-5.4, 1.3, 0.8, 0.25], [4.9, 1.65, 0.5, -0.4], [5.5, 1.2, 1.1, -0.6]]) {
      const vein = new THREE.Mesh(crystalClusterGeo, crystalMat);
      vein.position.set(vx, vy, vz);
      vein.rotation.z = rz;
      vein.scale.set(0.72, 0.88, 0.72);
      mine.add(vein);
    }

    // Proportionate timber-shored mine entrance archway + diagonal knee-braces
    const mineFramePostGeo = new THREE.BoxGeometry(0.52, 2.9, 0.6);
    mineFramePostGeo.translate(0, 1.45, 0);
    disposables.push(mineFramePostGeo);
    const postL = new THREE.Mesh(mineFramePostGeo, woodMat);
    postL.position.set(-1.75, 0, -1.2);
    const postR = new THREE.Mesh(mineFramePostGeo, woodMat);
    postR.position.set(1.75, 0, -1.2);
    mine.add(postL, postR);

    const beamGeo = new THREE.BoxGeometry(4.4, 0.52, 0.78);
    disposables.push(beamGeo);
    const topBeam = new THREE.Mesh(beamGeo, woodMat);
    topBeam.position.set(0, 2.85, -1.2);
    mine.add(topBeam);

    const braceGeo = new THREE.BoxGeometry(0.22, 0.85, 0.24);
    disposables.push(braceGeo);
    const braceL = new THREE.Mesh(braceGeo, woodMat);
    braceL.position.set(-1.35, 2.38, -1.2);
    braceL.rotation.z = -0.78;
    const braceR = new THREE.Mesh(braceGeo, woodMat);
    braceR.position.set(1.35, 2.38, -1.2);
    braceR.rotation.z = 0.78;
    mine.add(braceL, braceR);

    const tunnelGeo = new THREE.BoxGeometry(3.1, 2.6, 2.2);
    tunnelGeo.translate(0, 1.3, 0.1);
    disposables.push(tunnelGeo);
    const tunnelDark = new THREE.Mesh(
      tunnelGeo,
      new THREE.MeshBasicMaterial({ color: 0x05040a })
    );
    mine.add(tunnelDark);

    // Locked timber & iron chain barricade
    const barricadeGeo = new THREE.BoxGeometry(3.3, 0.28, 0.24);
    disposables.push(barricadeGeo);
    const bar1 = new THREE.Mesh(barricadeGeo, woodMat);
    bar1.position.set(0, 1.05, -1.32);
    bar1.rotation.z = 0.14;
    const bar2 = new THREE.Mesh(barricadeGeo, ironMat);
    bar2.position.set(0, 1.85, -1.32);
    bar2.rotation.z = -0.11;
    mine.add(bar1, bar2);

    // Primary railway tracks & wooden ties extending into the yard
    const railGeo = new THREE.BoxGeometry(0.12, 0.1, 11.2);
    disposables.push(railGeo);
    const tieGeo = new THREE.BoxGeometry(1.5, 0.08, 0.26);
    disposables.push(tieGeo);

    const trackGroup = new THREE.Group();
    trackGroup.position.set(1.4, 0.08, -5.8);
    trackGroup.rotation.y = -0.45;
    const railL = new THREE.Mesh(railGeo, ironMat);
    railL.position.x = -0.48;
    const railR = new THREE.Mesh(railGeo, ironMat);
    railR.position.x = 0.48;
    trackGroup.add(railL, railR);
    for (let t = -5; t <= 5; t += 1.0) {
      const tie = new THREE.Mesh(tieGeo, woodMat);
      tie.position.z = t;
      trackGroup.add(tie);
    }
    mine.add(trackGroup);

    // Secondary broken spur rail diverging toward ore pile
    const spurGroup = new THREE.Group();
    spurGroup.position.set(3.2, 0.08, -3.4);
    spurGroup.rotation.y = 0.35;
    const spurRailGeo = new THREE.BoxGeometry(0.1, 0.09, 4.6);
    disposables.push(spurRailGeo);
    const sL = new THREE.Mesh(spurRailGeo, ironMat);
    sL.position.x = -0.42;
    const sR = new THREE.Mesh(spurRailGeo, ironMat);
    sR.position.x = 0.42;
    spurGroup.add(sL, sR);
    for (let t = -2; t <= 2; t += 1.0) {
      const tie = new THREE.Mesh(tieGeo, woodMat);
      tie.position.z = t;
      spurGroup.add(tie);
    }
    mine.add(spurGroup);

    // Abandoned minecart with flanged iron wheels & crystal cluster ore payload
    const cartGroup = new THREE.Group();
    cartGroup.position.set(2.9, 0.16, -8.2);
    cartGroup.rotation.y = -0.45;
    const cartBodyGeo = new THREE.BoxGeometry(1.2, 0.82, 1.65);
    cartBodyGeo.translate(0, 0.56, 0);
    disposables.push(cartBodyGeo);
    cartGroup.add(new THREE.Mesh(cartBodyGeo, ironMat));
    for (const [wx, wz] of [[-0.64, -0.54], [0.64, -0.54], [-0.64, 0.54], [0.64, 0.54]]) {
      const w = new THREE.Mesh(minecartWheelGeo, ironMat);
      w.position.set(wx, 0.24, wz);
      if (wx < 0) w.rotation.y = Math.PI;
      cartGroup.add(w);
    }
    const oreChunk = new THREE.Mesh(crystalClusterGeo, crystalMat);
    oreChunk.position.set(0, 0.72, 0);
    oreChunk.scale.set(0.75, 0.6, 0.75);
    cartGroup.add(oreChunk);
    mine.add(cartGroup);

    // Ore piles + Coal/Stone Hopper & Wooden Scaffolding with diagonal braces
    const hopperGroup = new THREE.Group();
    hopperGroup.position.set(-4.6, 0, -1.6);
    const scaffoldPostGeo = new THREE.BoxGeometry(0.24, 2.4, 0.24);
    scaffoldPostGeo.translate(0, 1.2, 0);
    disposables.push(scaffoldPostGeo);
    for (const [sx, sz] of [[-0.85, -0.75], [0.85, -0.75], [-0.85, 0.75], [0.85, 0.75]]) {
      const sp = new THREE.Mesh(scaffoldPostGeo, woodMat);
      sp.position.set(sx, 0, sz);
      hopperGroup.add(sp);
    }
    const hBraceL = new THREE.Mesh(braceGeo, woodMat);
    hBraceL.position.set(-0.45, 1.2, -0.75);
    hBraceL.rotation.z = -0.78;
    const hBraceR = new THREE.Mesh(braceGeo, woodMat);
    hBraceR.position.set(0.45, 1.2, -0.75);
    hBraceR.rotation.z = 0.78;
    hopperGroup.add(hBraceL, hBraceR);

    const chuteGeo = new THREE.BoxGeometry(2.1, 1.05, 1.85);
    disposables.push(chuteGeo);
    const chute = new THREE.Mesh(chuteGeo, woodMat);
    chute.position.y = 1.95;
    chute.castShadow = true;
    hopperGroup.add(chute);
    mine.add(hopperGroup);

    // Mineral-veined ore pile mounds next to hopper & spur track
    for (const [ox, oz, sc] of [[-4.4, -3.2, 0.9], [4.9, -1.4, 1.05], [5.8, -2.0, 0.78]]) {
      const mound = new THREE.Mesh(rockGeo, mineralOreMat);
      mound.position.set(ox, -0.08, oz);
      mound.scale.set(sc * 1.35, sc * 0.75, sc * 1.2);
      mine.add(mound);
    }

    // Abandoned mining equipment (iron-bound crate + oak barrel + sculpted pickaxe & shovel rack)
    const equipCrateGeo = new THREE.BoxGeometry(0.95, 0.85, 0.95);
    equipCrateGeo.translate(0, 0.425, 0);
    disposables.push(equipCrateGeo);
    const mineBarrelGeo = new THREE.CylinderGeometry(0.38, 0.42, 0.86, 10);
    mineBarrelGeo.translate(0, 0.43, 0);
    disposables.push(mineBarrelGeo);
    const eq1 = new THREE.Mesh(equipCrateGeo, crateMat);
    eq1.position.set(-3.2, 0, -4.6);
    const eq2 = new THREE.Mesh(mineBarrelGeo, barrelMat);
    eq2.position.set(-4.2, 0, -5.2);
    mine.add(eq1, eq2);

    const toolRack = new THREE.Group();
    toolRack.position.set(-2.9, 0, -3.5);
    toolRack.rotation.y = 0.55;
    const trPostGeo = new THREE.BoxGeometry(0.14, 1.35, 0.14);
    trPostGeo.translate(0, 0.675, 0);
    disposables.push(trPostGeo);
    const trL = new THREE.Mesh(trPostGeo, woodMat);
    trL.position.x = -0.55;
    const trR = new THREE.Mesh(trPostGeo, woodMat);
    trR.position.x = 0.55;
    const trBarGeo = new THREE.BoxGeometry(1.3, 0.14, 0.16);
    disposables.push(trBarGeo);
    const trBar = new THREE.Mesh(trBarGeo, woodMat);
    trBar.position.y = 1.22;
    const pickHead = new THREE.Mesh(pickHeadGeo, ironMat);
    pickHead.position.set(-0.2, 1.05, 0.12);
    const pickHandleGeo = new THREE.BoxGeometry(0.08, 0.95, 0.08);
    disposables.push(pickHandleGeo);
    const pickHandle = new THREE.Mesh(pickHandleGeo, woodMat);
    pickHandle.position.set(-0.2, 0.6, 0.12);
    const shovelBlade = new THREE.Mesh(shovelBladeGeo, ironMat);
    shovelBlade.position.set(0.24, 0.25, 0.12);
    const shovelHandle = new THREE.Mesh(pickHandleGeo, woodMat);
    shovelHandle.position.set(0.24, 0.74, 0.12);
    toolRack.add(trL, trR, trBar, pickHead, pickHandle, shovelBlade, shovelHandle);
    mine.add(toolRack);

    const mineChest = new THREE.Mesh(chestGeo, chestMat);
    mineChest.position.set(-3.75, 0, -3.7);
    mineChest.rotation.y = 0.4;
    mineChest.castShadow = true;
    const mineUrn = new THREE.Mesh(urnGeo, urnMat);
    mineUrn.position.set(-2.35, 0, -4.4);
    mine.add(mineChest, mineUrn);

    // Scattered mineral ore gravel decals in the excavation yard
    for (const [gx, gz, rot] of [[-1.5, -3.0, 0.3], [4.2, -5.8, -0.4], [-3.8, -2.5, 0.8]]) {
      const gr = new THREE.Mesh(decalGravelGeo, decalsMat);
      gr.position.set(gx, 0.038, gz);
      gr.rotation.y = rot;
      mine.add(gr);
    }

    const mineLantern = new THREE.Mesh(assets.getGeometry('lantern_glass')!, lanternWarmMat);
    mineLantern.position.set(1.75, 2.25, -1.6);
    mine.add(mineLantern);

    const mineWarmLight = new THREE.PointLight(0xff9f38, 18, 11, 1.5);
    mineWarmLight.position.set(1.75, 2.2, -2.0);
    mine.add(mineWarmLight);

    const mineCrystalLight = new THREE.PointLight(0x38bdf8, 36, 23, 1.45);
    mineCrystalLight.position.set(-2.5, 2.4, -4.2);
    mine.add(mineCrystalLight);

    group.add(mine);
    colliders.push({
      id: 'forgotten_mine_block',
      minX: -54,
      maxX: -40,
      minZ: 36.2,
      maxZ: 46,
      tag: 'locked_gate',
    });

    // ====================================================================
    // 4. OLD CEMETERY MAUSOLEUMS & OSSUARY MONUMENT
    // ====================================================================
    const buildMausoleum = (mx: number, mz: number, ry: number, id: string) => {
      const m = new THREE.Group();
      m.position.set(mx, 0, mz);
      m.rotation.y = ry;

      const baseGeo = new THREE.BoxGeometry(4.6, 0.4, 3.9);
      baseGeo.translate(0, 0.2, 0);
      disposables.push(baseGeo);
      m.add(new THREE.Mesh(baseGeo, stoneMat));

      const bodyGeo = new THREE.BoxGeometry(3.9, 2.55, 3.2);
      bodyGeo.translate(0, 1.65, 0);
      disposables.push(bodyGeo);
      const body = new THREE.Mesh(bodyGeo, stoneMat);
      body.castShadow = true;
      body.receiveShadow = true;
      m.add(body);

      const mRoofGeo = new THREE.ConeGeometry(3.0, 1.55, 4);
      mRoofGeo.rotateY(Math.PI / 4);
      mRoofGeo.scale(1.1, 1, 0.9);
      mRoofGeo.translate(0, 3.68, 0);
      disposables.push(mRoofGeo);
      const mRoof = new THREE.Mesh(mRoofGeo, roofMat);
      mRoof.castShadow = true;
      m.add(mRoof);

      // Wrought-iron spear mausoleum gate
      const mDoor = new THREE.Mesh(gatePlaneGeo, gateMat);
      mDoor.position.set(0, 0.4, 1.63);
      m.add(mDoor);

      const mLantern = new THREE.Mesh(assets.getGeometry('lantern_glass')!, lanternCyanMat);
      mLantern.position.set(1.25, 2.05, 1.72);
      m.add(mLantern);

      // Gothic arch reliefs on mausoleum side walls, eaves cobwebs, creeping roots, skulls & candles
      for (const sx of [-1.98, 1.98]) {
        const sidePanel = new THREE.Mesh(archPanelGeo, archReliefMat);
        sidePanel.position.set(sx, 0.4, 0);
        sidePanel.rotation.y = sx < 0 ? -Math.PI / 2 : Math.PI / 2;
        sidePanel.scale.set(0.95, 0.95, 1);
        m.add(sidePanel);

        const mRoot = new THREE.Mesh(rootGeo, rootMat);
        mRoot.position.set(sx, 0.04, 0.6);
        mRoot.rotation.y = sx < 0 ? 0.6 : -2.5;
        m.add(mRoot);
      }

      const mWeb = new THREE.Mesh(cobwebGeo, cobwebMat);
      mWeb.position.set(-1.35, 2.24, 1.66);
      mWeb.scale.set(0.85, 0.85, 1);
      m.add(mWeb);

      addCandleCluster(m, -1.25, 0.4, 1.8, 2);
      const mUrn = new THREE.Mesh(urnGeo, urnMat);
      mUrn.position.set(1.45, 0.4, 1.75);
      const mSkull = new THREE.Mesh(skullGeo, skullMat);
      mSkull.position.set(-1.6, 0.4, 1.85);
      mSkull.rotation.y = 0.4;
      const mCandleLight = new THREE.PointLight(0xffaa44, 12, 9, 1.5);
      mCandleLight.position.set(-1.25, 1.15, 2.15);
      m.add(mUrn, mSkull, mCandleLight);

      group.add(m);
      colliders.push({
        id,
        minX: mx - 2.3,
        maxX: mx + 2.3,
        minZ: mz - 2.0,
        maxZ: mz + 2.0,
        tag: 'building',
      });
    };

    buildMausoleum(-46, -15, 0.14, 'cemetery_mausoleum_n');
    buildMausoleum(-55, 4, 0.42, 'cemetery_mausoleum_w');
    buildMausoleum(-31.5, -24, -0.25, 'cemetery_mausoleum_ne');

    // Monument of Pale Ash (Ossuary Obelisk)
    const obeliskGroup = new THREE.Group();
    obeliskGroup.position.set(-33, 0, 10);
    const obBaseGeo = new THREE.BoxGeometry(2.2, 0.65, 2.2);
    obBaseGeo.translate(0, 0.325, 0);
    disposables.push(obBaseGeo);
    obeliskGroup.add(new THREE.Mesh(obBaseGeo, stoneSingleMat));
    const obShaftGeo = new THREE.CylinderGeometry(0.4, 0.7, 3.1, 4);
    obShaftGeo.rotateY(Math.PI / 4);
    obShaftGeo.translate(0, 2.2, 0);
    disposables.push(obShaftGeo);
    const shaft = new THREE.Mesh(obShaftGeo, stoneSingleMat);
    shaft.castShadow = true;
    obeliskGroup.add(shaft);
    addCandleCluster(obeliskGroup, 0.75, 0.65, 0.75, 3);
    const obSkull = new THREE.Mesh(skullGeo, skullMat);
    obSkull.position.set(-0.75, 0.65, 0.8);
    obSkull.rotation.y = -0.35;
    const obLight = new THREE.PointLight(0xffaa44, 12, 9, 1.5);
    obLight.position.set(0.8, 1.6, 1.1);
    obeliskGroup.add(obSkull, obLight);
    group.add(obeliskGroup);
    colliders.push({
      id: 'cemetery_ossuary',
      minX: -34.2,
      maxX: -31.8,
      minZ: 8.8,
      maxZ: 11.2,
      tag: 'building',
    });

    // ====================================================================
    // 5. BROKEN PILGRIM ROAD (Bridge, Toll Pillars, Shrine, Wagon & Carts)
    // ====================================================================
    // Damaged Stone Bridge / Culvert Parapets spanning southern gully at z = 43
    const bridgeParapetGeo = new THREE.BoxGeometry(0.65, 0.95, 4.8);
    bridgeParapetGeo.translate(0, 0.475, 0);
    disposables.push(bridgeParapetGeo);
    for (const bx of [-2.7, 2.7]) {
      const parapet = new THREE.Mesh(bridgeParapetGeo, stoneMat);
      parapet.position.set(bx, 0, 43.2);
      parapet.castShadow = true;
      group.add(parapet);
      colliders.push({
        id: `pilgrim_bridge_parapet_${bx}`,
        minX: bx - 0.42,
        maxX: bx + 0.42,
        minZ: 40.7,
        maxZ: 45.7,
        tag: 'fence',
      });
    }
    // Masonry culvert retaining embankments beside the bridge road
    const bankGeo = new THREE.BoxGeometry(3.2, 0.32, 1.2);
    disposables.push(bankGeo);
    for (const gx of [-4.4, 4.4]) {
      const bankN = new THREE.Mesh(bankGeo, cliffMat);
      bankN.position.set(gx, 0.14, 41.4);
      const bankS = new THREE.Mesh(bankGeo, cliffMat);
      bankS.position.set(gx, 0.14, 45.0);
      group.add(bankN, bankS);
    }

    // Ruined Toll Checkpoint Pillars framing northern pilgrim entrance
    for (const px of [-3.3, 3.3]) {
      const tollPillar = new THREE.Mesh(ruinedPillarGeo, stoneSingleMat);
      tollPillar.position.set(px, 0, 17.5);
      tollPillar.castShadow = true;
      group.add(tollPillar);
      colliders.push({
        id: `pilgrim_toll_${px}`,
        minX: px - 0.45,
        maxX: px + 0.45,
        minZ: 17.05,
        maxZ: 17.95,
        tag: 'fence',
      });
    }

    // Roadside Pilgrim Shrine at end of sec_pilgrim_shrine (-11.6, 25.0)
    const shrineGroup = new THREE.Group();
    shrineGroup.position.set(-11.6, 0, 25.0);
    shrineGroup.rotation.y = 0.45;
    shrineGroup.add(new THREE.Mesh(plinthGeo, stoneSingleMat));
    const shrineNicheGeo = new THREE.BoxGeometry(0.95, 1.4, 0.72);
    shrineNicheGeo.translate(0, 1.6, 0);
    disposables.push(shrineNicheGeo);
    shrineGroup.add(new THREE.Mesh(shrineNicheGeo, stoneMat));
    const shrineCapGeo = new THREE.ConeGeometry(0.8, 0.7, 4);
    shrineCapGeo.rotateY(Math.PI / 4);
    shrineCapGeo.translate(0, 2.65, 0);
    disposables.push(shrineCapGeo);
    shrineGroup.add(new THREE.Mesh(shrineCapGeo, roofMat));
    const shrineLantern = new THREE.Mesh(assets.getGeometry('lantern_glass')!, lanternWarmMat);
    shrineLantern.position.set(0, 1.5, 0.42);
    shrineGroup.add(shrineLantern);
    addCandleCluster(shrineGroup, -0.35, 0.9, 0.45, 2);
    const shrineUrn = new THREE.Mesh(urnGeo, urnMat);
    shrineUrn.position.set(0.75, 0, 0.45);
    shrineGroup.add(shrineUrn);
    const shrineLight = new THREE.PointLight(0xffa94d, 20, 13, 1.5);
    shrineLight.position.set(0, 1.9, 0.8);
    shrineGroup.add(shrineLight);
    group.add(shrineGroup);
    colliders.push({
      id: 'pilgrim_shrine',
      minX: -12.3,
      maxX: -10.9,
      minZ: 24.3,
      maxZ: 25.7,
      tag: 'building',
    });

    // Abandoned Carts & Broken Wagon
    const buildRuinedCart = (cx: number, cz: number, rot: number, id: string, withRibs = false) => {
      const cart = new THREE.Group();
      cart.position.set(cx, 0, cz);
      cart.rotation.y = rot;

      const bedGeo = new THREE.BoxGeometry(2.0, 0.22, 2.9);
      disposables.push(bedGeo);
      const bed = new THREE.Mesh(bedGeo, woodMat);
      bed.position.y = 0.62;
      bed.rotation.z = 0.16;
      bed.castShadow = true;
      cart.add(bed);

      const sideGeo = new THREE.BoxGeometry(0.16, 0.68, 2.8);
      disposables.push(sideGeo);
      const sideL = new THREE.Mesh(sideGeo, woodMat);
      sideL.position.set(-0.92, 0.98, 0);
      sideL.rotation.z = 0.16;
      const sideR = new THREE.Mesh(sideGeo, woodMat);
      sideR.position.set(0.92, 0.88, 0);
      sideR.rotation.z = 0.22;
      cart.add(sideL, sideR);

      if (withRibs) {
        const hoopGeo = new THREE.BoxGeometry(1.9, 0.12, 0.12);
        disposables.push(hoopGeo);
        for (const hz of [-0.9, 0, 0.9]) {
          const hoop = new THREE.Mesh(hoopGeo, woodMat);
          hoop.position.set(0, 1.65, hz);
          hoop.rotation.z = 0.14;
          cart.add(hoop);
        }
      }

      // Spoked pixel-art wooden wheels + cargo crate
      const w1 = new THREE.Mesh(wheelSpokedGeo, propsAtlasMat);
      w1.position.set(-1.05, 0.02, 0.72);
      w1.rotation.y = Math.PI / 2;
      const w2 = new THREE.Mesh(wheelSpokedGeo, propsAtlasMat);
      w2.position.set(1.18, 0.08, -0.78);
      w2.rotation.x = Math.PI / 2 - 0.15;
      cart.add(w1, w2);

      const spilledCrate = new THREE.Mesh(equipCrateGeo, crateMat);
      spilledCrate.position.set(1.4, 0, 1.1);
      spilledCrate.rotation.y = 0.4;
      spilledCrate.scale.set(0.75, 0.7, 0.75);
      cart.add(spilledCrate);

      group.add(cart);
      colliders.push({
        id,
        minX: cx - 1.5,
        maxX: cx + 1.5,
        minZ: cz - 1.5,
        maxZ: cz + 1.5,
        tag: 'building',
      });
    };

    buildRuinedCart(-9.5, 29, 0.45, 'pilgrim_cart_1');
    buildRuinedCart(10.5, 31.5, -0.7, 'pilgrim_cart_2');
    buildRuinedCart(12.2, 26.5, 0.85, 'pilgrim_broken_wagon', true);

    const pilgrimChest = new THREE.Mesh(chestGeo, chestMat);
    pilgrimChest.position.set(10.6, 0, 26.4);
    pilgrimChest.rotation.y = 0.6;
    pilgrimChest.castShadow = true;
    const pilgrimUrn = new THREE.Mesh(urnGeo, urnMat);
    pilgrimUrn.position.set(-8.1, 0, 28.4);
    pilgrimUrn.rotation.z = 0.55;
    group.add(pilgrimChest, pilgrimUrn);

    // Roadside stone ruins + carved stone milestones along Broken Pilgrim Road
    const ruinWallGeo = new THREE.BoxGeometry(3.2, 1.55, 0.75);
    ruinWallGeo.translate(0, 0.775, 0);
    disposables.push(ruinWallGeo);
    const ruin1 = new THREE.Mesh(ruinWallGeo, stoneMat);
    ruin1.position.set(-6.5, 0, 21.2);
    ruin1.rotation.y = 0.2;
    ruin1.castShadow = true;
    const ruin2 = new THREE.Mesh(ruinWallGeo, stoneMat);
    ruin2.position.set(6.8, 0, 32.5);
    ruin2.rotation.y = -0.35;
    ruin2.castShadow = true;
    group.add(ruin1, ruin2);

    colliders.push(
      { id: 'pilgrim_ruin_1', minX: -8.2, maxX: -4.8, minZ: 20.5, maxZ: 21.9, tag: 'building' },
      { id: 'pilgrim_ruin_2', minX: 5.1, maxX: 8.5, minZ: 31.8, maxZ: 33.2, tag: 'building' }
    );

    for (const [mx, mz] of [[-2.9, 21.2], [3.2, 34.6], [-15.8, 30.0]]) {
      const ms = new THREE.Mesh(milestoneGeo, stoneSingleMat);
      ms.position.set(mx, 0, mz);
      ms.rotation.y = 0.2;
      ms.castShadow = true;
      group.add(ms);
    }

    // Directional Wooden Signpost with carved pixel arrow signboards at Crossroads (4.5, 26)
    const signGroup = new THREE.Group();
    signGroup.position.set(4.5, 0, 26);
    const signPostGeo = new THREE.BoxGeometry(0.24, 2.3, 0.24);
    signPostGeo.translate(0, 1.15, 0);
    disposables.push(signPostGeo);
    signGroup.add(new THREE.Mesh(signPostGeo, woodMat));

    const armW = new THREE.Mesh(signArrowGeo, propsAtlasMat);
    armW.position.set(-0.48, 1.72, 0.14);
    armW.rotation.y = Math.PI - 0.15;
    const armE = new THREE.Mesh(signArrowGeo, propsAtlasMat);
    armE.position.set(0.48, 1.38, -0.08);
    armE.rotation.y = 0.25;
    signGroup.add(armW, armE);

    const signLantern = new THREE.Mesh(assets.getGeometry('lantern_glass')!, lanternWarmMat);
    signLantern.position.set(0, 2.42, 0);
    signGroup.add(signLantern);
    group.add(signGroup);
    colliders.push({
      id: 'pilgrim_signpost',
      minX: 4.0,
      maxX: 5.0,
      minZ: 25.5,
      maxZ: 26.5,
      tag: 'building',
    });

    // ====================================================================
    // 6. MOURNING GROVE RUINS (Whispering Rune Stone & Sanctuary Arch)
    // ====================================================================
    const runeStone = new THREE.Group();
    runeStone.position.set(45, 0, 3);
    const rsGeo = new THREE.BoxGeometry(1.4, 3.0, 0.8);
    rsGeo.translate(0, 1.5, 0);
    disposables.push(rsGeo);
    const rsMesh = new THREE.Mesh(rsGeo, runeDoorMat);
    rsMesh.castShadow = true;
    runeStone.add(rsMesh);
    const groveLight = new THREE.PointLight(0x8b5cf6, 22, 18, 1.5);
    groveLight.position.set(0, 2.2, 0);
    runeStone.add(groveLight);
    group.add(runeStone);
    colliders.push({
      id: 'grove_monolith',
      minX: 44.1,
      maxX: 45.9,
      minZ: 2.3,
      maxZ: 3.7,
      tag: 'building',
    });

    const archGroup = new THREE.Group();
    archGroup.position.set(35, 0, 18);
    archGroup.rotation.y = 0.08;
    const archColGeo = new THREE.BoxGeometry(0.88, 3.0, 0.88);
    archColGeo.translate(0, 1.5, 0);
    disposables.push(archColGeo);
    const aL = new THREE.Mesh(archColGeo, stoneSingleMat);
    aL.position.x = -2.5;
    const aR = new THREE.Mesh(archColGeo, stoneSingleMat);
    aR.position.x = 2.5;
    const aTopGeo = new THREE.BoxGeometry(6.0, 0.65, 1.0);
    disposables.push(aTopGeo);
    const aTop = new THREE.Mesh(aTopGeo, stoneMat);
    aTop.position.y = 3.2;
    archGroup.add(aL, aR, aTop);
    group.add(archGroup);
    colliders.push(
      { id: 'grove_arch_l', minX: 32.0, maxX: 33.0, minZ: 17.6, maxZ: 18.6, tag: 'building' },
      { id: 'grove_arch_r', minX: 37.0, maxX: 38.0, minZ: 17.4, maxZ: 18.4, tag: 'building' }
    );

    // Small ruined shrine stone pillars deep in Mourning Grove
    for (const [rx, rz] of [[49.5, -5.5], [55.5, 13.5]]) {
      const rp = new THREE.Mesh(ruinedPillarGeo, stoneSingleMat);
      rp.position.set(rx, 0, rz);
      rp.rotation.set(0.08, rx, -0.06);
      rp.castShadow = true;
      group.add(rp);
      colliders.push({
        id: `grove_ruin_pillar_${rx}`,
        minX: rx - 0.5,
        maxX: rx + 0.5,
        minZ: rz - 0.5,
        maxZ: rz + 0.5,
        tag: 'building',
      });
    }

    scene.add(group);
    return { group, colliders, lockedBarriers };
  }
}
