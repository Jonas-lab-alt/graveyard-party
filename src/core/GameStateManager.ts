import { DayPhase, GamePhaseState } from '../data/types';
import { EventBus } from './EventBus';

export class GameStateManager {
  private state: GamePhaseState = 'title';
  private day = 1;
  private dayPhase: DayPhase = 'Night';
  private debugMode = false;
  private readonly bus: EventBus;

  constructor(bus: EventBus) {
    this.bus = bus;
  }

  getState(): GamePhaseState {
    return this.state;
  }

  setState(next: GamePhaseState): void {
    if (this.state === next) return;
    this.state = next;
    this.bus.emit('state:changed', { state: next });
  }

  togglePause(): void {
    if (this.state === 'playing') {
      this.setState('paused');
    } else if (this.state === 'paused') {
      this.setState('playing');
    }
  }

  getDay(): number {
    return this.day;
  }

  getDayPhase(): DayPhase {
    return this.dayPhase;
  }

  setDayPhase(phase: DayPhase): void {
    this.dayPhase = phase;
  }

  isDebugMode(): boolean {
    return this.debugMode;
  }

  toggleDebugMode(): boolean {
    this.debugMode = !this.debugMode;
    this.bus.emit('debug:toggled', { enabled: this.debugMode });
    return this.debugMode;
  }
}
