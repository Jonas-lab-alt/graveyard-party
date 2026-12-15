# Player Collider Guide (Phase 1.4.2)

## Footprint-Based Design
For a 2.5D top-down orthographic game, the physical collider represents the **character's ground footprint at their feet**, rather than the full 3D visual silhouette (`0.62 × 1.60 × 0.50` hero mesh + hammer swing).

- **Implementation**: `src/entities/PlayerCollider.ts`
- **Shape**: XZ Circle (`CircleColliderParams`)
- **Default Radius**: `0.52` world units (`1.04` diameter — fits cleanly through `1.40+` unit courtyard gaps and `3.0–5.0` unit gateways while comfortably framing the boots + pauldrons footprint)

## Configurable Properties
| Property | Default | Description |
| :--- | :--- | :--- |
| `radius` | `0.52` | Circle footprint radius in world XZ units (minimum clamped `>= 0.05`). |
| `offsetX` | `0` | Local XZ X offset from `PlayerEntity` root origin. |
| `offsetZ` | `0` | Local XZ Z offset from `PlayerEntity` root origin. |
| `layer` | `CollisionLayer.PLAYER` (`1`) | Bitmask identifying the player collider layer. |
| `mask` | `ALL_STATIC_COLLISION_MASK` (`0x3e`) | Bitmask of static layers tested against the player. |
| `enabled` | `true` | Enables/disables player collision resolution independently of movement. |

## Rotation Alignment Rule
`PlayerEntity` rotates `this.bodyPivot.rotation.y` toward `facingAngle`, while the player root group remains axis-aligned in world space (`this.group.position.set(x, 0, z)`). `PlayerCollider.getWorldCenter(playerX, playerZ, out)` computes `(playerX + offsetX, playerZ + offsetZ)`, ensuring the ground footprint **never wobbles or rotates asymmetrically** during 8-directional turning or hammer walk cycles.

## Sync & Debug Inspection
- Call `collider.syncFromConfig(config)` if `PlayerMovementConfig` values are updated at runtime.
- In Debug Mode (`KeyG` / `F3` / HUD Bug button), `CollisionDebugVisualizer` renders the active `PlayerCollider` ring in cyan (`#22d3ee`) scaled dynamically to `collider.radius` around `(playerX + offsetX, playerZ + offsetZ)`.
