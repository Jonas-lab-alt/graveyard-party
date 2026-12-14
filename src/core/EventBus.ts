import { GamePhaseState, InteractableObject, RegionAccessState, RegionId } from '../data/types';

export interface GameEvents {
  'state:changed': { state: GamePhaseState };
  'region:changed': { regionId: RegionId; name: string; accessState: RegionAccessState };
  'interactable:nearby': { interactable: InteractableObject | null };
  'interactable:triggered': { interactable: InteractableObject };
  'audio:muteChanged': { isMuted: boolean };
  'debug:toggled': { enabled: boolean };
  'toast:show': { message: string };
}

type Listener<T> = (payload: T) => void;

export class EventBus {
  private listeners = new Map<keyof GameEvents, Set<Listener<never>>>();

  on<K extends keyof GameEvents>(event: K, listener: Listener<GameEvents[K]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as Listener<never>);
    return () => {
      set?.delete(listener as Listener<never>);
    };
  }

  emit<K extends keyof GameEvents>(event: K, payload: GameEvents[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    set.forEach((fn) => {
      (fn as Listener<GameEvents[K]>)(payload);
    });
  }

  clear(): void {
    this.listeners.clear();
  }
}
