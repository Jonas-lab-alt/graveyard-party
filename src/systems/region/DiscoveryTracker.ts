import { RegionDiscoverySnapshot, RegionId } from '../../data/types';

/**
 * In-memory, serializable tracker of discovered world regions for the current game session.
 * Designed for clean future persistence integration without writing to IndexedDB/storage yet.
 */
export class DiscoveryTracker {
  private readonly discovered = new Set<RegionId>();
  private readonly timestamps: Partial<Record<RegionId, number>> = {};

  constructor(initiallyDiscovered: readonly RegionId[] = []) {
    this.reset(initiallyDiscovered);
  }

  reset(initiallyDiscovered: readonly RegionId[] = []): void {
    this.discovered.clear();
    for (const key of Object.keys(this.timestamps) as RegionId[]) {
      delete this.timestamps[key];
    }

    const now = Date.now();
    for (const id of initiallyDiscovered) {
      this.discovered.add(id);
      this.timestamps[id] = now;
    }
  }

  isDiscovered(regionId: RegionId): boolean {
    return this.discovered.has(regionId);
  }

  /**
   * Marks a region as discovered. Returns true only on the first discovery transition.
   */
  markDiscovered(regionId: RegionId, timestamp = Date.now()): boolean {
    if (this.discovered.has(regionId)) {
      return false;
    }
    this.discovered.add(regionId);
    this.timestamps[regionId] = timestamp;
    return true;
  }

  getDiscoveredIds(): RegionId[] {
    return Array.from(this.discovered);
  }

  getDiscoveredCount(): number {
    return this.discovered.size;
  }

  toSnapshot(): RegionDiscoverySnapshot {
    return {
      discoveredIds: Array.from(this.discovered),
      timestamps: { ...this.timestamps },
    };
  }

  fromSnapshot(snapshot: RegionDiscoverySnapshot): void {
    this.discovered.clear();
    for (const key of Object.keys(this.timestamps) as RegionId[]) {
      delete this.timestamps[key];
    }
    for (const id of snapshot.discoveredIds) {
      this.discovered.add(id);
      if (snapshot.timestamps[id] !== undefined) {
        this.timestamps[id] = snapshot.timestamps[id];
      }
    }
  }
}
