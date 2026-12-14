import { AudioManager } from '../core/AudioManager';
import { EventBus } from '../core/EventBus';
import { InteractableObject } from '../data/types';
import { distance2D } from '../utils/geometryMath';

export class InteractionSystem {
  private readonly interactables: readonly InteractableObject[];
  private readonly bus: EventBus;
  private readonly audio: AudioManager;
  private activeTarget: InteractableObject | null = null;

  constructor(
    interactables: readonly InteractableObject[],
    bus: EventBus,
    audio: AudioManager
  ) {
    this.interactables = interactables;
    this.bus = bus;
    this.audio = audio;
  }

  update(playerX: number, playerZ: number): InteractableObject | null {
    let nearest: InteractableObject | null = null;
    let bestDist = Infinity;

    for (const item of this.interactables) {
      const d = distance2D(playerX, playerZ, item.position.x, item.position.z);
      if (d <= item.radius && d < bestDist) {
        bestDist = d;
        nearest = item;
      }
    }

    if (nearest?.id !== this.activeTarget?.id) {
      this.activeTarget = nearest;
      this.bus.emit('interactable:nearby', { interactable: nearest });
    }

    return this.activeTarget;
  }

  triggerActive(): void {
    if (!this.activeTarget) return;
    this.audio.playInteract(this.activeTarget.isLocked);
    this.bus.emit('interactable:triggered', { interactable: this.activeTarget });
    this.bus.emit('toast:show', { message: this.activeTarget.message });
  }

  getActiveTarget(): InteractableObject | null {
    return this.activeTarget;
  }
}
