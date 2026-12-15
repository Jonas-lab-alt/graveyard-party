# Player Movement System (Phase 1.4.2)

## Overview
Player navigation in **Graveyard Blacksmith: Soul-Forger** operates on the XZ ground plane under the 2.5D top-down orthographic camera (`-Z` = North, `+Z` = South, `-X` = West, `+X` = East).

Movement is decoupled across three layers:
1. **Input Sampling (`src/core/InputManager.ts`)**: Captures raw keyboard state (`WASD` and Arrow keys) into zero-allocation axis values (`getRawMovementAxes`), clearing cleanly on key release or window blur/visibility loss.
2. **Movement Controller (`src/entities/PlayerMovementController.ts`)**: Reads raw directional input, normalizes diagonal vectors (`dir / hypot(dx, dz)`), scales displacement by `movementSpeed * dt` using the main `Engine` loop `deltaTime`, tracks movement state (`'idle' | 'moving'`), tracks facing direction & smooth angular interpolation, and delegates depenetration to `CollisionSystem`.
3. **Visual Entity (`src/entities/PlayerEntity.ts`)**: Consumes the resolved `(x, z)` position and `facingAngle` to drive walk-cycle limb animation, ground elevation stepping (`0.42` inside Soul Forge courtyard vs `0.05` on terrain), contact shadow height, and footstep audio.

## Supported Controls
| Key(s) | Direction | Normalized Vector `(x, z)` | Facing Label |
| :--- | :--- | :--- | :--- |
| `W` / `ArrowUp` | North | `(0, -1)` | `N` |
| `S` / `ArrowDown` | South | `(0, 1)` | `S` |
| `A` / `ArrowLeft` | West | `(-1, 0)` | `W` |
| `D` / `ArrowRight` | East | `(1, 0)` | `E` |
| `W+D` / `Up+Right` | Northeast | `(+0.7071, -0.7071)` | `NE` |
| `W+A` / `Up+Left` | Northwest | `(-0.7071, -0.7071)` | `NW` |
| `S+D` / `Down+Right` | Southeast | `(+0.7071, +0.7071)` | `SE` |
| `S+A` / `Down+Left` | Southwest | `(-0.7071, +0.7071)` | `SW` |

Opposing simultaneous inputs (e.g. `A + D`) cancel cleanly to `0`, transitioning the controller immediately to `'idle'`.

## Centralized Configuration (`src/data/playerMovementConfig.ts`)
`DEFAULT_PLAYER_MOVEMENT_CONFIG` (`PlayerMovementConfig`):
- `movementSpeed`: `8.4` world units / second
- `diagonalNormalization`: `true`
- `colliderRadius`: `0.52` world units
- `colliderOffsetX`: `0`
- `colliderOffsetZ`: `0`
- `collisionLayer`: `CollisionLayer.PLAYER` (`1 << 0`)
- `collisionMask`: `ALL_STATIC_COLLISION_MASK` (`ENVIRONMENT | BUILDING | FENCE | LOCKED_GATE | BOUNDARY`)
- `collisionEnabled`: `true`
- `collisionSubsteps`: `2` (adaptive substepping scales up automatically for large displacements)
- `movementEnabled`: `true`
- `turnSpeed`: `16` rad/s interpolation factor

## Frame-Rate & Loop Discipline
- Uses `Engine` `clock.getDelta()` clamped to `dt <= 0.05s`.
- Zero independent `requestAnimationFrame` loops.
- Zero per-frame heap allocations (`rawAxes`, `effectiveCollider`, `resolutionResult`, and `stepResult` are preallocated scratch objects).
- Camera follow (`CameraController.follow(px, pz, dt)`) runs in `WorldScene.update()` strictly **after** `PlayerEntity.update()` has resolved collisions.
