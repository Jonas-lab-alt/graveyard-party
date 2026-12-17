import * as THREE from 'three';
import {
  CHARACTER_DIMENSIONS,
  CHARACTER_GEOMETRY_KEYS,
  CHARACTER_MATERIAL_KEYS,
} from '../assets/character/characterConfig';
import { AssetManager } from '../core/AssetManager';
import { AudioManager } from '../core/AudioManager';
import { InputManager } from '../core/InputManager';
import { PlayerMovementConfig } from '../data/playerMovementConfig';
import { applyRenderOrder, RENDER_ORDER } from '../rendering/RenderOrder';
import { CollisionSystem } from '../systems/CollisionSystem';
import { PlayerCollider } from './PlayerCollider';
import { PlayerMovementController, PlayerMovementState } from './PlayerMovementController';

export class PlayerEntity {
  readonly group = new THREE.Group();
  readonly movementController: PlayerMovementController;
  private readonly bodyPivot = new THREE.Group();
  private readonly leftLeg: THREE.Group;
  private readonly rightLeg: THREE.Group;
  private readonly rightArm: THREE.Group;
  private readonly leftArm: THREE.Group;
  private readonly shadowMesh: THREE.Mesh;
  private readonly disposables: THREE.BufferGeometry[] = [];

  private x = 0;
  private z = 4.6; // Spawn at Soul Forge Hearth central courtyard
  private walkCycle = 0;
  private isMoving = false;

  constructor(
    scene: THREE.Scene,
    assets: AssetManager,
    configOverrides: Partial<PlayerMovementConfig> = {}
  ) {
    this.movementController = new PlayerMovementController(configOverrides);
    this.group.name = 'PlayerBlacksmith';
    this.group.position.set(this.x, 0, this.z);

    const D = CHARACTER_DIMENSIONS;
    const GK = CHARACTER_GEOMETRY_KEYS;
    const MK = CHARACTER_MATERIAL_KEYS;

    const geo = (key: string): THREE.BufferGeometry => {
      const found = assets.getGeometry(key);
      if (!found) {
        throw new Error(`PlayerEntity: missing character geometry "${key}"`);
      }
      return found;
    };

    const mat = (key: string): THREE.Material => {
      const found = assets.getMaterial(key);
      if (!found) {
        throw new Error(`PlayerEntity: missing character material "${key}"`);
      }
      return found;
    };

    // Contact shadow grounding plane
    this.shadowMesh = new THREE.Mesh(geo(GK.contactShadow), mat(MK.contactShadow));
    this.shadowMesh.position.y = this.getGroundElevation() + 0.032;
    this.shadowMesh.renderOrder = RENDER_ORDER.CONTACT_SHADOW;
    this.group.add(this.shadowMesh);

    this.bodyPivot.position.y = this.getGroundElevation(); // Stands cleanly on courtyard / terrain
    this.group.add(this.bodyPivot);

    const outlineMat = mat(MK.inkOutline);
    const hoodMat = mat(MK.hood);
    const faceMat = mat(MK.face);
    const cloakMat = mat(MK.tunicCloak);
    const tunicMat = mat(MK.tunic);
    const apronMat = mat(MK.apronBelt);
    const ironMat = mat(MK.ironArmor);
    const cursedArmMat = mat(MK.cursedArm);
    const hammerMat = mat(MK.hammer);
    const trousersMat = mat(MK.trousers);
    const bootsMat = mat(MK.boots);
    const leatherMat = mat(MK.leatherTrim);

    const attachInkShell = (
      mesh: THREE.Mesh,
      geometry: THREE.BufferGeometry,
      sx = 1.14,
      sy = 1.1,
      sz = 1.14
    ): void => {
      const shell = new THREE.Mesh(geometry, outlineMat);
      shell.scale.set(sx, sy, sz);
      mesh.add(shell);
    };

    // 1. Lower Body: Tucked Trousers & Cuffed Worn Leather Boots (hip-pivoted)
    const trouserGeo = geo(GK.legTrouser);
    const bootGeo = geo(GK.legBoot);
    const buildLeg = (offsetX: number): THREE.Group => {
      const legGroup = new THREE.Group();
      legGroup.position.set(offsetX, D.hipY, 0);

      const trouserMesh = new THREE.Mesh(trouserGeo, trousersMat);
      trouserMesh.position.set(0, D.legTrouser.offsetY, 0);
      trouserMesh.castShadow = true;
      attachInkShell(trouserMesh, trouserGeo, 1.14, 1.05, 1.14);
      legGroup.add(trouserMesh);

      const bootMesh = new THREE.Mesh(bootGeo, bootsMat);
      bootMesh.position.set(0, D.legBoot.offsetY, 0);
      bootMesh.castShadow = true;
      attachInkShell(bootMesh, bootGeo, 1.14, 1.05, 1.13);
      legGroup.add(bootMesh);

      return legGroup;
    };

    this.leftLeg = buildLeg(-D.hipOffsetX);
    this.rightLeg = buildLeg(D.hipOffsetX);
    this.bodyPivot.add(this.leftLeg, this.rightLeg);

    // 2. Torso with Stitched Smithing Apron, Belt & Cloak Back
    const torsoGeo = geo(GK.torso);
    const torso = new THREE.Mesh(torsoGeo, [
      tunicMat,
      tunicMat,
      tunicMat,
      tunicMat,
      apronMat, // front +Z
      cloakMat, // back -Z
    ]);
    torso.position.set(0, D.torso.centerY, 0);
    torso.castShadow = true;
    attachInkShell(torso, torsoGeo, 1.11, 1.08, 1.15);
    this.bodyPivot.add(torso);

    // Notched lower apron flap below waist
    const apronHemGeo = geo(GK.apronHem);
    const apronHem = new THREE.Mesh(apronHemGeo, leatherMat);
    apronHem.position.set(...D.apronHem.pos);
    attachInkShell(apronHem, apronHemGeo, 1.1, 1.14, 1.35);
    this.bodyPivot.add(apronHem);

    // Waist Utility Belt, Buckle, Ring (-X), Tongs (+X front), Tool Pouch (+X side)
    const beltBand = new THREE.Mesh(geo(GK.beltBand), leatherMat);
    beltBand.position.set(0, D.beltBand.centerY, 0);
    this.bodyPivot.add(beltBand);

    const beltBuckle = new THREE.Mesh(geo(GK.beltBuckle), ironMat);
    beltBuckle.position.set(...D.beltBuckle.pos);
    this.bodyPivot.add(beltBuckle);

    const beltRing = new THREE.Mesh(geo(GK.beltRing), ironMat);
    beltRing.position.set(...D.beltRing.pos);
    this.bodyPivot.add(beltRing);

    const beltTongs = new THREE.Mesh(geo(GK.beltTongs), ironMat);
    beltTongs.position.set(...D.beltTongs.pos);
    this.bodyPivot.add(beltTongs);

    const pouchGeo = geo(GK.beltPouch);
    const beltPouch = new THREE.Mesh(pouchGeo, leatherMat);
    beltPouch.position.set(...D.beltPouch.pos);
    beltPouch.castShadow = true;
    attachInkShell(beltPouch, pouchGeo, 1.24, 1.18, 1.2);
    this.bodyPivot.add(beltPouch);

    // 3. Neck Cowl & Short Tattered Cloak (Back + +X Inner Shoulder Cap)
    const cowlGeo = geo(GK.neckCowl);
    const neckCowl = new THREE.Mesh(cowlGeo, hoodMat);
    neckCowl.position.set(...D.neckCowl.pos);
    neckCowl.castShadow = true;
    attachInkShell(neckCowl, cowlGeo, 1.1, 1.16, 1.12);
    this.bodyPivot.add(neckCowl);

    const cloakBackGeo = geo(GK.cloakBack);
    const cloakBack = new THREE.Mesh(cloakBackGeo, cloakMat);
    cloakBack.position.set(...D.cloakBack.pos);
    cloakBack.rotation.x = D.cloakBack.rotX;
    cloakBack.castShadow = true;
    attachInkShell(cloakBack, cloakBackGeo, 1.1, 1.08, 1.28);
    this.bodyPivot.add(cloakBack);

    const cloakCapGeo = geo(GK.cloakShoulderCap);
    const cloakShoulderCap = new THREE.Mesh(cloakCapGeo, cloakMat);
    cloakShoulderCap.position.set(...D.cloakShoulderCap.pos);
    cloakShoulderCap.rotation.z = D.cloakShoulderCap.rotZ;
    cloakShoulderCap.castShadow = true;
    attachInkShell(cloakShoulderCap, cloakCapGeo, 1.16, 1.22, 1.14);
    this.bodyPivot.add(cloakShoulderCap);

    // 4. Deep Cloth Hood, Void Face w/ Subtle Violet Eyes, Brow Overhang & Rear Pointed Tail
    const headGeo = geo(GK.headHood);
    const head = new THREE.Mesh(headGeo, [
      hoodMat,
      hoodMat,
      hoodMat,
      hoodMat,
      faceMat, // front +Z
      hoodMat,
    ]);
    head.position.set(0, D.headHood.centerY, 0);
    head.castShadow = true;
    attachInkShell(head, headGeo, 1.11, 1.11, 1.11);
    this.bodyPivot.add(head);

    const crownPeakGeo = geo(GK.hoodCrownPeak);
    const hoodCrownPeak = new THREE.Mesh(crownPeakGeo, hoodMat);
    hoodCrownPeak.position.set(...D.hoodCrownPeak.pos);
    hoodCrownPeak.castShadow = true;
    attachInkShell(hoodCrownPeak, crownPeakGeo, 1.14, 1.24, 1.14);
    this.bodyPivot.add(hoodCrownPeak);

    const browGeo = geo(GK.hoodBrow);
    const hoodBrow = new THREE.Mesh(browGeo, hoodMat);
    hoodBrow.position.set(...D.hoodBrow.pos);
    hoodBrow.castShadow = true;
    attachInkShell(hoodBrow, browGeo, 1.1, 1.22, 1.24);
    this.bodyPivot.add(hoodBrow);

    const tailGeo = geo(GK.hoodTail);
    const hoodTail = new THREE.Mesh(tailGeo, hoodMat);
    hoodTail.position.set(...D.hoodTail.pos);
    hoodTail.rotation.x = D.hoodTail.rotX;
    hoodTail.castShadow = true;
    attachInkShell(hoodTail, tailGeo, 1.16, 1.18, 1.18);
    this.bodyPivot.add(hoodTail);

    // 5. Asymmetric Right Shoulder (-X) Lightweight 2-Tier Iron Pauldron & Arm
    const pUpperGeo = geo(GK.pauldronUpper);
    const pauldronUpper = new THREE.Mesh(pUpperGeo, ironMat);
    pauldronUpper.position.set(...D.pauldronUpper.pos);
    pauldronUpper.rotation.z = D.pauldronUpper.rotZ;
    pauldronUpper.castShadow = true;
    attachInkShell(pauldronUpper, pUpperGeo, 1.16, 1.24, 1.14);

    const pLowerGeo = geo(GK.pauldronLower);
    const pauldronLower = new THREE.Mesh(pLowerGeo, ironMat);
    pauldronLower.position.set(...D.pauldronLower.pos);
    pauldronLower.rotation.z = D.pauldronLower.rotZ;
    pauldronLower.castShadow = true;
    attachInkShell(pauldronLower, pLowerGeo, 1.16, 1.24, 1.14);

    const pBossGeo = geo(GK.pauldronBoss);
    const pauldronBoss = new THREE.Mesh(pBossGeo, ironMat);
    pauldronBoss.position.set(...D.pauldronBoss.pos);
    attachInkShell(pauldronBoss, pBossGeo, 1.25, 1.25, 1.25);

    this.bodyPivot.add(pauldronUpper, pauldronLower, pauldronBoss);

    // -X side: Anatomical Right Arm (dark sleeve + riveted iron bracer + leather glove)
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-D.shoulderOffsetX, D.shoulderY, 0);
    this.leftArm.rotation.z = -0.06;

    const sleeveGeo = geo(GK.armSleeve);
    const sleeveMesh = new THREE.Mesh(sleeveGeo, tunicMat);
    sleeveMesh.position.set(0, D.armSleeve.offsetY, 0);
    sleeveMesh.castShadow = true;
    attachInkShell(sleeveMesh, sleeveGeo, 1.16, 1.08, 1.16);
    this.leftArm.add(sleeveMesh);

    const bracerGeo = geo(GK.armBracer);
    const bracerMesh = new THREE.Mesh(bracerGeo, ironMat);
    bracerMesh.position.set(0, D.armBracer.offsetY, 0);
    bracerMesh.castShadow = true;
    attachInkShell(bracerMesh, bracerGeo, 1.15, 1.1, 1.15);
    this.leftArm.add(bracerMesh);

    const gloveGeo = geo(GK.armGlove);
    const gloveMesh = new THREE.Mesh(gloveGeo, leatherMat);
    gloveMesh.position.set(0, D.armGlove.offsetY, D.armGlove.offsetZ);
    gloveMesh.castShadow = true;
    attachInkShell(gloveMesh, gloveGeo, 1.16, 1.16, 1.16);
    this.leftArm.add(gloveMesh);

    this.bodyPivot.add(this.leftArm);

    // 6. +X side: Anatomical Left Arm — THE SHADOW-CURSED ARM & COMPACT HAMMER
    this.rightArm = new THREE.Group();
    this.rightArm.position.set(D.shoulderOffsetX, D.shoulderY, 0);
    this.rightArm.rotation.z = 0.08;

    const cursedArmGeo = geo(GK.cursedArm);
    const cursedArmMesh = new THREE.Mesh(cursedArmGeo, cursedArmMat);
    cursedArmMesh.position.set(0, D.cursedArm.offsetY, 0);
    cursedArmMesh.castShadow = true;
    attachInkShell(cursedArmMesh, cursedArmGeo, 1.16, 1.07, 1.16);
    this.rightArm.add(cursedArmMesh);

    const cursedHandGeo = geo(GK.cursedHand);
    const cursedHandMesh = new THREE.Mesh(cursedHandGeo, cursedArmMat);
    cursedHandMesh.position.set(0, D.cursedHand.offsetY, D.cursedHand.offsetZ);
    cursedHandMesh.castShadow = true;
    attachInkShell(cursedHandMesh, cursedHandGeo, 1.16, 1.16, 1.16);
    this.rightArm.add(cursedHandMesh);

    const handleGeo = geo(GK.hammerHandle);
    const handle = new THREE.Mesh(handleGeo, leatherMat);
    handle.position.set(...D.hammerHandle.pos);
    handle.rotation.set(D.hammerHandle.rotX, D.hammerHandle.rotY, 0);
    attachInkShell(handle, handleGeo, 1.24, 1.24, 1.06);
    this.rightArm.add(handle);

    const pommelGeo = geo(GK.hammerPommel);
    const pommel = new THREE.Mesh(pommelGeo, ironMat);
    pommel.position.set(...D.hammerPommel.pos);
    pommel.rotation.set(D.hammerPommel.rotX, D.hammerPommel.rotY, 0);
    this.rightArm.add(pommel);

    const hammerHeadGeo = geo(GK.hammerHead);
    const hammerHead = new THREE.Mesh(hammerHeadGeo, hammerMat);
    hammerHead.position.set(...D.hammerHead.pos);
    hammerHead.rotation.set(D.hammerHead.rotX, D.hammerHead.rotY, 0);
    hammerHead.castShadow = true;
    attachInkShell(hammerHead, hammerHeadGeo, 1.16, 1.22, 1.22);
    this.rightArm.add(hammerHead);

    const strikeTrimGeo = geo(GK.hammerStrikeTrim);
    const strikeTrim = new THREE.Mesh(strikeTrimGeo, ironMat);
    strikeTrim.position.set(...D.hammerStrikeTrim.pos);
    strikeTrim.rotation.set(D.hammerStrikeTrim.rotX, D.hammerStrikeTrim.rotY, 0);
    this.rightArm.add(strikeTrim);

    this.bodyPivot.add(this.rightArm);
    applyRenderOrder(this.bodyPivot, RENDER_ORDER.ACTOR);
    scene.add(this.group);
  }

  getX(): number {
    return this.x;
  }

  getZ(): number {
    return this.z;
  }

  getCollider(): PlayerCollider {
    return this.movementController.collider;
  }

  getMovementState(): PlayerMovementState {
    return this.movementController.getState();
  }

  getFacingAngle(): number {
    return this.movementController.getFacingAngle();
  }

  setPosition(x: number, z: number): void {
    this.x = x;
    this.z = z;
    const groundY = this.getGroundElevation();
    this.group.position.set(this.x, 0, this.z);
    this.shadowMesh.position.y = groundY + 0.032;
    this.bodyPivot.position.y = groundY;
  }

  getFacingLabel(): string {
    const deg = ((THREE.MathUtils.radToDeg(this.movementController.getFacingAngle()) % 360) + 360) % 360;
    if (deg >= 337.5 || deg < 22.5) return 'S';
    if (deg >= 22.5 && deg < 67.5) return 'SE';
    if (deg >= 67.5 && deg < 112.5) return 'E';
    if (deg >= 112.5 && deg < 157.5) return 'NE';
    if (deg >= 157.5 && deg < 202.5) return 'N';
    if (deg >= 202.5 && deg < 247.5) return 'NW';
    if (deg >= 247.5 && deg < 292.5) return 'W';
    return 'SW';
  }

  update(
    dt: number,
    elapsed: number,
    input: InputManager,
    collision: CollisionSystem,
    audio: AudioManager
  ): void {
    const prevX = this.x;
    const prevZ = this.z;
    const step = this.movementController.step(this.x, this.z, dt, input, collision);
    this.x = step.x;
    this.z = step.z;
    this.isMoving = step.isMoving;

    if (this.isMoving) {
      this.walkCycle += dt * 13;
      const swing = Math.sin(this.walkCycle) * 0.5;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.68;
      this.rightArm.rotation.x = swing * 0.62;

      const movedDist = Math.hypot(this.x - prevX, this.z - prevZ);
      if (movedDist > 0.001) {
        const onStone = Math.hypot(this.x, this.z) < 12 || Math.abs(this.x) < 3.5;
        audio.playFootstep(onStone);
      }
    } else {
      // Gentle idle breathing pose
      this.leftLeg.rotation.x = THREE.MathUtils.damp(this.leftLeg.rotation.x, 0, 12, dt);
      this.rightLeg.rotation.x = THREE.MathUtils.damp(this.rightLeg.rotation.x, 0, 12, dt);
      this.leftArm.rotation.x = THREE.MathUtils.damp(this.leftArm.rotation.x, 0, 12, dt);
      this.rightArm.rotation.x = THREE.MathUtils.damp(
        this.rightArm.rotation.x,
        Math.sin(elapsed * 2.4) * 0.06,
        10,
        dt
      );
    }

    const groundY = this.getGroundElevation();
    if (this.isMoving) {
      this.bodyPivot.position.y = groundY + Math.abs(Math.sin(this.walkCycle)) * 0.08;
    } else {
      this.bodyPivot.position.y = groundY + Math.sin(elapsed * 3.0) * 0.03;
    }

    this.shadowMesh.position.y = groundY + 0.032;
    this.group.position.set(this.x, 0, this.z);
    this.bodyPivot.rotation.y = step.facingAngle;
  }

  private getGroundElevation(): number {
    // Smoothly step up onto the Soul Forge Hearth central courtyard
    const dist = Math.hypot(this.x, this.z);
    return dist < 8.9 ? 0.42 : 0.05;
  }

  dispose(): void {
    this.disposables.forEach((g) => g.dispose());
  }
}
