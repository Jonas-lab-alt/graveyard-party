export const CollisionLayer = {
  NONE: 0,
  PLAYER: 1 << 0,
  ENVIRONMENT: 1 << 1,
  BUILDING: 1 << 2,
  FENCE: 1 << 3,
  LOCKED_GATE: 1 << 4,
  BOUNDARY: 1 << 5,
} as const;

export type CollisionLayerMask = number;

export const ALL_STATIC_COLLISION_MASK: number =
  CollisionLayer.ENVIRONMENT |
  CollisionLayer.BUILDING |
  CollisionLayer.FENCE |
  CollisionLayer.LOCKED_GATE |
  CollisionLayer.BOUNDARY;

export interface PlayerMovementConfig {
  /** Base horizontal movement speed in world units per second. */
  movementSpeed: number;
  /** Normalize combined horizontal/vertical axes so diagonals match cardinal speed. */
  diagonalNormalization: boolean;
  /** Ground footprint circle radius centered around the player's feet. */
  colliderRadius: number;
  /** Horizontal collider center offset relative to player origin (world XZ). */
  colliderOffsetX: number;
  /** Depth collider center offset relative to player origin (world XZ). */
  colliderOffsetZ: number;
  /** Master toggle for static collision detection & resolution. */
  collisionEnabled: boolean;
  /** Minimum collision substeps per update tick to prevent high-dt tunneling. */
  collisionSubsteps: number;
  /** Master toggle allowing player movement input processing. */
  movementEnabled: boolean;
  /** Angular interpolation speed (rad/s factor) when rotating toward movement direction. */
  turnSpeed: number;
  /** Collision layer bit assigned to the player footprint collider. */
  collisionLayer: number;
  /** Collision mask bits the player footprint collider tests against. */
  collisionMask: number;
}

export const DEFAULT_PLAYER_MOVEMENT_CONFIG: Readonly<PlayerMovementConfig> = Object.freeze({
  movementSpeed: 8.4,
  diagonalNormalization: true,
  colliderRadius: 0.52,
  colliderOffsetX: 0,
  colliderOffsetZ: 0,
  collisionEnabled: true,
  collisionSubsteps: 2,
  movementEnabled: true,
  turnSpeed: 16,
  collisionLayer: CollisionLayer.PLAYER,
  collisionMask: ALL_STATIC_COLLISION_MASK,
});
