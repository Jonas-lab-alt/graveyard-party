import { InputManager, MovementAxes } from '../core/InputManager';
import {
  DEFAULT_PLAYER_MOVEMENT_CONFIG,
  PlayerMovementConfig,
} from '../data/playerMovementConfig';
import { Vec2 } from '../data/types';
import {
  CircleColliderParams,
  CollisionSystem,
  MovementResolutionResult,
} from '../systems/CollisionSystem';
import { PlayerCollider } from './PlayerCollider';

export type PlayerMovementState = 'idle' | 'moving';

export interface MovementStepResult {
  x: number;
  z: number;
  state: PlayerMovementState;
  isMoving: boolean;
  inputX: number;
  inputZ: number;
  dirX: number;
  dirZ: number;
  facingAngle: number;
  collided: boolean;
  blockedDirX: number;
  blockedDirZ: number;
  contactCount: number;
}

export class PlayerMovementController {
  readonly config: PlayerMovementConfig;
  readonly collider: PlayerCollider;

  private state: PlayerMovementState = 'idle';
  private facingAngle = 0;
  private readonly facingDirection: Vec2 = { x: 0, z: 1 };
  private readonly inputDirection: Vec2 = { x: 0, z: 0 };

  // Preallocated scratch objects (zero per-frame allocations)
  private readonly rawAxes: MovementAxes = { x: 0, z: 0 };
  private readonly effectiveCollider: CircleColliderParams = {
    radius: 0.52,
    offsetX: 0,
    offsetZ: 0,
    layer: 1,
    mask: 0xffffffff,
    enabled: true,
  };
  private readonly resolutionResult: MovementResolutionResult = {
    x: 0,
    z: 0,
    collided: false,
    contactCount: 0,
    blockedDirX: 0,
    blockedDirZ: 0,
  };
  private readonly stepResult: MovementStepResult = {
    x: 0,
    z: 4.6,
    state: 'idle',
    isMoving: false,
    inputX: 0,
    inputZ: 0,
    dirX: 0,
    dirZ: 0,
    facingAngle: 0,
    collided: false,
    blockedDirX: 0,
    blockedDirZ: 0,
    contactCount: 0,
  };

  constructor(overrides: Partial<PlayerMovementConfig> = {}) {
    this.config = { ...DEFAULT_PLAYER_MOVEMENT_CONFIG, ...overrides };
    this.collider = new PlayerCollider(this.config);
  }

  getState(): PlayerMovementState {
    return this.state;
  }

  getFacingAngle(): number {
    return this.facingAngle;
  }

  setFacingAngle(angle: number): void {
    this.facingAngle = angle;
    this.facingDirection.x = Math.sin(angle);
    this.facingDirection.z = Math.cos(angle);
  }

  getFacingDirection(): Readonly<Vec2> {
    return this.facingDirection;
  }

  getInputDirection(): Readonly<Vec2> {
    return this.inputDirection;
  }

  getLastStepResult(): Readonly<MovementStepResult> {
    return this.stepResult;
  }

  /**
   * Reads 8-directional keyboard input (WASD / Arrow keys) and separates
   * raw input processing from velocity calculation and collision resolution.
   */
  readInputDirection(input: InputManager): Readonly<Vec2> {
    if (!this.config.movementEnabled) {
      this.rawAxes.x = 0;
      this.rawAxes.z = 0;
      this.inputDirection.x = 0;
      this.inputDirection.z = 0;
      return this.inputDirection;
    }

    input.getRawMovementAxes(this.rawAxes);
    let dx = this.rawAxes.x;
    let dz = this.rawAxes.z;

    if (dx !== 0 && dz !== 0 && this.config.diagonalNormalization) {
      const invLen = 1 / Math.hypot(dx, dz);
      dx *= invLen;
      dz *= invLen;
    }

    this.inputDirection.x = dx;
    this.inputDirection.z = dz;
    return this.inputDirection;
  }

  /**
   * Executes one frame-rate-independent movement + collision step using GameLoop deltaTime.
   */
  step(
    currentX: number,
    currentZ: number,
    dt: number,
    input: InputManager,
    collision: CollisionSystem
  ): Readonly<MovementStepResult> {
    const dir = this.readInputDirection(input);
    const hasInput = dir.x !== 0 || dir.z !== 0;

    if (!hasInput || dt <= 0) {
      this.state = 'idle';
      this.stepResult.x = currentX;
      this.stepResult.z = currentZ;
      this.stepResult.state = 'idle';
      this.stepResult.isMoving = false;
      this.stepResult.inputX = this.rawAxes.x;
      this.stepResult.inputZ = this.rawAxes.z;
      this.stepResult.dirX = 0;
      this.stepResult.dirZ = 0;
      this.stepResult.facingAngle = this.facingAngle;
      this.stepResult.collided = false;
      this.stepResult.blockedDirX = 0;
      this.stepResult.blockedDirZ = 0;
      this.stepResult.contactCount = 0;
      return this.stepResult;
    }

    this.state = 'moving';

    const desiredDx = dir.x * this.config.movementSpeed * dt;
    const desiredDz = dir.z * this.config.movementSpeed * dt;

    this.effectiveCollider.radius = this.collider.radius;
    this.effectiveCollider.offsetX = this.collider.offsetX;
    this.effectiveCollider.offsetZ = this.collider.offsetZ;
    this.effectiveCollider.layer = this.collider.layer;
    this.effectiveCollider.mask = this.collider.mask;
    this.effectiveCollider.enabled = this.config.collisionEnabled && this.collider.enabled;

    collision.resolveCircleMovement(
      currentX,
      currentZ,
      desiredDx,
      desiredDz,
      this.effectiveCollider,
      this.config.collisionSubsteps,
      this.resolutionResult
    );

    // Update facing smoothly toward intended movement direction
    const targetAngle = Math.atan2(dir.x, dir.z);
    let diff = targetAngle - this.facingAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.facingAngle += diff * Math.min(1, dt * this.config.turnSpeed);
    this.facingDirection.x = Math.sin(this.facingAngle);
    this.facingDirection.z = Math.cos(this.facingAngle);

    this.stepResult.x = this.resolutionResult.x;
    this.stepResult.z = this.resolutionResult.z;
    this.stepResult.state = 'moving';
    this.stepResult.isMoving = true;
    this.stepResult.inputX = this.rawAxes.x;
    this.stepResult.inputZ = this.rawAxes.z;
    this.stepResult.dirX = dir.x;
    this.stepResult.dirZ = dir.z;
    this.stepResult.facingAngle = this.facingAngle;
    this.stepResult.collided = this.resolutionResult.collided;
    this.stepResult.blockedDirX = this.resolutionResult.blockedDirX;
    this.stepResult.blockedDirZ = this.resolutionResult.blockedDirZ;
    this.stepResult.contactCount = this.resolutionResult.contactCount;

    return this.stepResult;
  }
}
