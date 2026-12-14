import * as THREE from 'three';

export interface LoadingProgress {
  loaded: number;
  total: number;
  ready: boolean;
}

export class LoadingManager {
  readonly threeManager: THREE.LoadingManager;
  private progress: LoadingProgress = { loaded: 0, total: 1, ready: false };
  private listeners = new Set<(p: LoadingProgress) => void>();

  constructor() {
    this.threeManager = new THREE.LoadingManager(
      () => {
        this.progress = { loaded: this.progress.total, total: this.progress.total, ready: true };
        this.notify();
      },
      (_url, loaded, total) => {
        this.progress = { loaded, total: Math.max(1, total), ready: loaded >= total };
        this.notify();
      }
    );
  }

  markProceduralBatchComplete(totalAssets: number): void {
    this.progress = { loaded: totalAssets, total: totalAssets, ready: true };
    this.notify();
  }

  getProgress(): LoadingProgress {
    return this.progress;
  }

  subscribe(fn: (p: LoadingProgress) => void): () => void {
    this.listeners.add(fn);
    fn(this.progress);
    return () => this.listeners.delete(fn);
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn(this.progress));
  }
}
