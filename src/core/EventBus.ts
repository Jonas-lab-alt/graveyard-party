import { TimeOfDayPresetId } from '../data/lightingPresets';
import {
  GamePhaseState,
  InteractableObject,
  LockedEntranceProximity,
  RegionAccessState,
  RegionId,
} from '../data/types';

export interface RegionTransitionPayload {
  regionId: RegionId;
  name: string;
  subtitle: string;
  description: string;
  accessState: RegionAccessState;
  previousRegionId: RegionId | null;
  discovered: boolean;
}

export interface RegionExitPayload {
  regionId: RegionId;
  name: string;
  nextRegionId: RegionId;
}

export interface RegionDiscoveredPayload {
  regionId: RegionId;
  name: string;
  subtitle: string;
  description: string;
  accessState: RegionAccessState;
  discoveredCount: number;
  totalRegions: number;
}

export interface LockedEntranceNearbyPayload {
  entrance: LockedEntranceProximity | null;
}

export interface GameEvents {
  'state:changed': { state: GamePhaseState };
  'region:changed': { regionId: RegionId; name: string; accessState: RegionAccessState };
  'region:entered': RegionTransitionPayload;
  'region:exited': RegionExitPayload;
  'region:discovered': RegionDiscoveredPayload;
  'region:locked-entrance-nearby': LockedEntranceNearbyPayload;
  'interactable:nearby': { interactable: InteractableObject | null };
  'interactable:triggered': { interactable: InteractableObject };
  'audio:muteChanged': { isMuted: boolean };
  'debug:toggled': { enabled: boolean };
  'visual:presetChanged': { presetId: TimeOfDayPresetId; label: string };
  'atmosphere:toggled': { enabled: boolean };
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
