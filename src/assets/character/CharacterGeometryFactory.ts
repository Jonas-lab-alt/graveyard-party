import * as THREE from 'three';
import { AssetManager } from '../../core/AssetManager';
import { CHARACTER_DIMENSIONS, CHARACTER_GEOMETRY_KEYS } from './characterConfig';

export class CharacterGeometryFactory {
  static registerGeometries(assets: AssetManager): void {
    const D = CHARACTER_DIMENSIONS;
    const K = CHARACTER_GEOMETRY_KEYS;

    const registerBox = (key: string, w: number, h: number, d: number): void => {
      if (!assets.hasGeometry(key)) {
        assets.registerGeometry(key, new THREE.BoxGeometry(w, h, d));
      }
    };

    if (!assets.hasGeometry(K.contactShadow)) {
      const shadowGeo = new THREE.PlaneGeometry(D.contactShadowSize, D.contactShadowSize);
      shadowGeo.rotateX(-Math.PI / 2);
      assets.registerGeometry(K.contactShadow, shadowGeo);
    }

    // Lower body
    registerBox(K.legTrouser, D.legTrouser.w, D.legTrouser.h, D.legTrouser.d);
    registerBox(K.legBoot, D.legBoot.w, D.legBoot.h, D.legBoot.d);

    // Torso, apron & belt gear
    registerBox(K.torso, D.torso.w, D.torso.h, D.torso.d);
    registerBox(K.apronHem, D.apronHem.w, D.apronHem.h, D.apronHem.d);
    registerBox(K.beltBand, D.beltBand.w, D.beltBand.h, D.beltBand.d);
    registerBox(K.beltBuckle, D.beltBuckle.w, D.beltBuckle.h, D.beltBuckle.d);
    registerBox(K.beltRing, D.beltRing.w, D.beltRing.h, D.beltRing.d);
    registerBox(K.beltTongs, D.beltTongs.w, D.beltTongs.h, D.beltTongs.d);
    registerBox(K.beltPouch, D.beltPouch.w, D.beltPouch.h, D.beltPouch.d);

    // Cloak & neck cowl
    registerBox(K.neckCowl, D.neckCowl.w, D.neckCowl.h, D.neckCowl.d);
    registerBox(K.cloakBack, D.cloakBack.w, D.cloakBack.h, D.cloakBack.d);
    registerBox(K.cloakShoulderCap, D.cloakShoulderCap.w, D.cloakShoulderCap.h, D.cloakShoulderCap.d);

    // Hood & head assembly
    registerBox(K.headHood, D.headHood.w, D.headHood.h, D.headHood.d);
    registerBox(K.hoodCrownPeak, D.hoodCrownPeak.w, D.hoodCrownPeak.h, D.hoodCrownPeak.d);
    registerBox(K.hoodBrow, D.hoodBrow.w, D.hoodBrow.h, D.hoodBrow.d);
    registerBox(K.hoodTail, D.hoodTail.w, D.hoodTail.h, D.hoodTail.d);

    // Right shoulder (-X) light iron armor & normal arm
    registerBox(K.pauldronUpper, D.pauldronUpper.w, D.pauldronUpper.h, D.pauldronUpper.d);
    registerBox(K.pauldronLower, D.pauldronLower.w, D.pauldronLower.h, D.pauldronLower.d);
    registerBox(K.pauldronBoss, D.pauldronBoss.w, D.pauldronBoss.h, D.pauldronBoss.d);
    registerBox(K.armSleeve, D.armSleeve.w, D.armSleeve.h, D.armSleeve.d);
    registerBox(K.armBracer, D.armBracer.w, D.armBracer.h, D.armBracer.d);
    registerBox(K.armGlove, D.armGlove.w, D.armGlove.h, D.armGlove.d);

    // Left arm (+X) Shadow-Cursed Arm + compact blacksmith hammer
    registerBox(K.cursedArm, D.cursedArm.w, D.cursedArm.h, D.cursedArm.d);
    registerBox(K.cursedHand, D.cursedHand.w, D.cursedHand.h, D.cursedHand.d);
    registerBox(K.hammerHandle, D.hammerHandle.w, D.hammerHandle.h, D.hammerHandle.d);
    registerBox(K.hammerPommel, D.hammerPommel.w, D.hammerPommel.h, D.hammerPommel.d);
    registerBox(K.hammerHead, D.hammerHead.w, D.hammerHead.h, D.hammerHead.d);
    registerBox(K.hammerStrikeTrim, D.hammerStrikeTrim.w, D.hammerStrikeTrim.h, D.hammerStrikeTrim.d);
  }
}
