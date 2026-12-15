import * as THREE from 'three';
import { AssetManager } from '../core/AssetManager';
import { AudioManager } from '../core/AudioManager';
import { InputManager } from '../core/InputManager';
import { PlayerMovementConfig } from '../data/playerMovementConfig';
import { CollisionSystem } from '../systems/CollisionSystem';
import { applyRenderOrder, RENDER_ORDER } from '../rendering/RenderOrder';
import { PlayerCollider } from './PlayerCollider';
import { PlayerMovementController, PlayerMovementState } from './PlayerMovementController';

export class PlayerEntity {
  readonly group = new THREE.Group();
  readonly movementController: PlayerMovementController;
  private readonly bodyPivot = new THREE.Group();
  private readonly leftLeg: THREE.Mesh;
  private readonly rightLeg: THREE.Mesh;
  private readonly rightArm: THREE.Group;
  private readonly leftArm: THREE.Mesh;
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

    // Contact shadow grounding plane
    const shadowGeo = new THREE.PlaneGeometry(1.45, 1.45);
    shadowGeo.rotateX(-Math.PI / 2);
    this.disposables.push(shadowGeo);
    this.shadowMesh = new THREE.Mesh(shadowGeo, assets.getMaterial('contact_shadow')!);
    this.shadowMesh.position.y = this.getGroundElevation() + 0.032;
    this.shadowMesh.renderOrder = RENDER_ORDER.CONTACT_SHADOW;
    this.group.add(this.shadowMesh);

    this.bodyPivot.position.y = this.getGroundElevation(); // Stands cleanly on courtyard / terrain
    this.group.add(this.bodyPivot);

    const tunicMat = assets.getMaterial('player_tunic')!;
    const helmetMat = assets.getMaterial('player_helmet')!;
    const bootMat = assets.getMaterial('player_boot')!;
    const outlineMat = assets.getMaterial('ink_outline_backside')!;
    const ironMat = assets.getMaterial('iron_forged')!;
    const steelMat = assets.getMaterial('steel_anvil')!;
    const woodMat = assets.getMaterial('wood_plank')!;
    const apronMat = assets.getMaterial('player_apron')!;
    const faceMat = assets.getMaterial('player_face')!;

    const attachInkShell = (
      mesh: THREE.Mesh,
      geo: THREE.BufferGeometry,
      sx = 1.14,
      sy = 1.1,
      sz = 1.14
    ): void => {
      const shell = new THREE.Mesh(geo, outlineMat);
      shell.scale.set(sx, sy, sz);
      mesh.add(shell);
    };

    // 1. Boots / Legs (bottom-pivoted at hip)
    const legGeo = new THREE.BoxGeometry(0.24, 0.42, 0.26);
    legGeo.translate(0, -0.21, 0);
    this.disposables.push(legGeo);

    this.leftLeg = new THREE.Mesh(legGeo, bootMat);
    this.leftLeg.position.set(-0.18, 0.44, 0);
    this.leftLeg.castShadow = true;
    attachInkShell(this.leftLeg, legGeo, 1.2, 1.08, 1.2);
    this.rightLeg = new THREE.Mesh(legGeo, bootMat);
    this.rightLeg.position.set(0.18, 0.44, 0);
    this.rightLeg.castShadow = true;
    attachInkShell(this.rightLeg, legGeo, 1.2, 1.08, 1.2);
    this.bodyPivot.add(this.leftLeg, this.rightLeg);

    // 2. Torso with pixel-art blacksmith apron & tunic
    const torsoGeo = new THREE.BoxGeometry(0.66, 0.62, 0.44);
    torsoGeo.translate(0, 0.72, 0);
    this.disposables.push(torsoGeo);
    const torso = new THREE.Mesh(torsoGeo, [
      tunicMat,
      tunicMat,
      tunicMat,
      tunicMat,
      apronMat, // front +Z
      tunicMat,
    ]);
    torso.castShadow = true;
    const torsoOutlineGeo = new THREE.BoxGeometry(0.76, 0.72, 0.54);
    torsoOutlineGeo.translate(0, 0.72, 0);
    this.disposables.push(torsoOutlineGeo);
    torso.add(new THREE.Mesh(torsoOutlineGeo, outlineMat));
    this.bodyPivot.add(torso);

    // 3. Iron Shoulder Pauldrons
    const pauldronGeo = new THREE.BoxGeometry(0.25, 0.23, 0.47);
    this.disposables.push(pauldronGeo);
    const pL = new THREE.Mesh(pauldronGeo, ironMat);
    pL.position.set(-0.4, 0.94, 0);
    attachInkShell(pL, pauldronGeo, 1.22, 1.22, 1.14);
    const pR = new THREE.Mesh(pauldronGeo, ironMat);
    pR.position.set(0.4, 0.94, 0);
    attachInkShell(pR, pauldronGeo, 1.22, 1.22, 1.14);
    this.bodyPivot.add(pL, pR);

    // 4. Head / Hooded Smith Helmet with glowing cyan visor eyes
    const headGeo = new THREE.BoxGeometry(0.58, 0.54, 0.54);
    headGeo.translate(0, 1.32, 0);
    this.disposables.push(headGeo);
    const head = new THREE.Mesh(headGeo, [
      helmetMat,
      helmetMat,
      helmetMat,
      helmetMat,
      faceMat,
      helmetMat,
    ]);
    head.castShadow = true;
    const headOutlineGeo = new THREE.BoxGeometry(0.68, 0.64, 0.64);
    headOutlineGeo.translate(0, 1.32, 0);
    this.disposables.push(headOutlineGeo);
    head.add(new THREE.Mesh(headOutlineGeo, outlineMat));
    this.bodyPivot.add(head);

    // 5. Left Arm
    const armGeo = new THREE.BoxGeometry(0.2, 0.46, 0.22);
    armGeo.translate(0, -0.18, 0);
    this.disposables.push(armGeo);
    this.leftArm = new THREE.Mesh(armGeo, tunicMat);
    this.leftArm.position.set(-0.44, 0.86, 0);
    attachInkShell(this.leftArm, armGeo, 1.22, 1.08, 1.22);
    this.bodyPivot.add(this.leftArm);

    // 6. Right Arm + Blacksmith Hammer
    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.44, 0.86, 0);
    const rArmMesh = new THREE.Mesh(armGeo, tunicMat);
    attachInkShell(rArmMesh, armGeo, 1.22, 1.08, 1.22);
    this.rightArm.add(rArmMesh);

    const handleGeo = new THREE.BoxGeometry(0.1, 0.1, 0.65);
    this.disposables.push(handleGeo);
    const handle = new THREE.Mesh(handleGeo, woodMat);
    handle.position.set(0, -0.34, 0.24);
    this.rightArm.add(handle);

    const hammerHeadGeo = new THREE.BoxGeometry(0.32, 0.22, 0.22);
    this.disposables.push(hammerHeadGeo);
    const hammerHead = new THREE.Mesh(hammerHeadGeo, steelMat);
    hammerHead.position.set(0, -0.34, 0.56);
    hammerHead.castShadow = true;
    attachInkShell(hammerHead, hammerHeadGeo, 1.18, 1.24, 1.24);
    this.rightArm.add(hammerHead);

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
      const swing = Math.sin(this.walkCycle) * 0.58;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.7;
      this.rightArm.rotation.x = swing * 0.65;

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
