import { PlayerMovementConfig } from '../data/playerMovementConfig';
import { Vec2 } from '../data/types';
import { CircleColliderParams } from '../systems/CollisionSystem';

/**
 * Physical ground-footprint circle collider representing the area occupied
 * by the player character's feet in the XZ plane, independent of visual sprite bounds
 * and independent of character facing rotation.
 */
export class PlayerCollider implements CircleColliderParams {
  radius: number;
  offsetX: number;
  offsetZ: number;
  layer: number;
  mask: number;
  enabled: boolean;

  constructor(config: Pick<
    PlayerMovementConfig,
    'colliderRadius' | 'colliderOffsetX' | 'colliderOffsetZ' | 'collisionLayer' | 'collisionMask' | 'collisionEnabled'
  >) {
    this.radius = config.colliderRadius;
    this.offsetX = config.colliderOffsetX;
    this.offsetZ = config.colliderOffsetZ;
    this.layer = config.collisionLayer;
    this.mask = config.collisionMask;
    this.enabled = config.collisionEnabled;
  }

  getWorldCenter(playerX: number, playerZ: number, out: Vec2 = { x: 0, z: 0 }): Vec2 {
    out.x = playerX + this.offsetX;
    out.z = playerZ + this.offsetZ;
    return out;
  }

  syncFromConfig(config: PlayerMovementConfig): void {
    this.radius = config.colliderRadius;
    this.offsetX = config.colliderOffsetX;
    this.offsetZ = config.colliderOffsetZ;
    this.layer = config.collisionLayer;
    this.mask = config.collisionMask;
    this.enabled = config.collisionEnabled;
  }
}
