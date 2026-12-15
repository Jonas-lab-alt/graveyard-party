import { EventBus } from '../core/EventBus';
import { WORLD_REGIONS } from '../data/regions';
import {
  LockedEntranceDef,
  LockedEntranceProximity,
  RegionDefinition,
  RegionDiscoverySnapshot,
  RegionId,
} from '../data/types';
import { DiscoveryTracker } from './region/DiscoveryTracker';
import { RegionDetector } from './region/RegionDetector';

export interface RegionManagerOptions {
  regions?: readonly RegionDefinition[];
  hysteresisMargin?: number;
  entranceExitMargin?: number;
  initialSpawn?: { x: number; z: number };
}

/**
 * Centralized Region & Location Manager for Phase 1.4.3.
 * Registers all world regions, tracks current/previous region and discovery state,
 * detects locked entrance proximity, and emits EventBus events only on state transitions.
 */
export class RegionManager {
  private readonly bus: EventBus;
  private readonly detector: RegionDetector;
  private readonly discovery = new DiscoveryTracker();

  private readonly regionsById = new Map<RegionId, RegionDefinition>();
  private readonly regions: RegionDefinition[] = [];
  private readonly sortedRegions: RegionDefinition[] = [];
  private readonly lockedEntrances: LockedEntranceDef[] = [];

  private currentRegion: RegionDefinition;
  private previousRegion: RegionDefinition | null = null;
  private nearbyLockedEntrance: LockedEntranceProximity | null = null;

  constructor(bus: EventBus, options: RegionManagerOptions = {}) {
    this.bus = bus;
    this.detector = new RegionDetector({
      ...(options.hysteresisMargin !== undefined
        ? { hysteresisMargin: options.hysteresisMargin }
        : {}),
      ...(options.entranceExitMargin !== undefined
        ? { entranceExitMargin: options.entranceExitMargin }
        : {}),
    });

    const initialList = options.regions ?? WORLD_REGIONS;
    for (const def of initialList) {
      this.registerRegion(def);
    }

    this.currentRegion = this.regions[0];
    const spawn = options.initialSpawn ?? { x: 0, z: 4.6 };
    this.resetSession(spawn.x, spawn.z);
  }

  registerRegion(region: RegionDefinition): void {
    const existingIdx = this.regions.findIndex((r) => r.id === region.id);
    if (existingIdx >= 0) {
      this.regions[existingIdx] = region;
    } else {
      this.regions.push(region);
    }
    this.regionsById.set(region.id, region);

    this.sortedRegions.length = 0;
    this.sortedRegions.push(...this.regions);
    this.sortedRegions.sort((a, b) => b.priority - a.priority);

    this.lockedEntrances.length = 0;
    for (const reg of this.regions) {
      if (reg.accessState === 'locked' && reg.lockedEntrance) {
        this.lockedEntrances.push(reg.lockedEntrance);
      }
    }
  }

  /**
   * Resets discovery and region tracking cleanly for a new game session at spawn coordinates.
   */
  resetSession(spawnX = 0, spawnZ = 4.6): RegionDefinition {
    const initialIds: RegionId[] = [];
    for (const reg of this.regions) {
      if (reg.initiallyDiscovered) {
        initialIds.push(reg.id);
      }
    }
    this.discovery.reset(initialIds);
    this.previousRegion = null;
    this.nearbyLockedEntrance = null;
    return this.initializeAt(spawnX, spawnZ);
  }

  /**
   * Initializes currentRegion at (x, z) without emitting transition/discovery spam on startup.
   */
  initializeAt(x: number, z: number): RegionDefinition {
    const matched = this.detector.resolveRawRegion(x, z, this.sortedRegions) ?? this.regions[0];
    this.currentRegion = matched;
    this.discovery.markDiscovered(matched.id);
    this.nearbyLockedEntrance = this.detector.detectLockedEntrance(
      x,
      z,
      this.lockedEntrances,
      null
    );
    return this.currentRegion;
  }

  getAllRegions(): readonly RegionDefinition[] {
    return this.regions;
  }

  getCurrentRegion(): RegionDefinition {
    return this.currentRegion;
  }

  getPreviousRegion(): RegionDefinition | null {
    return this.previousRegion;
  }

  getRegionById(id: RegionId): RegionDefinition | undefined {
    return this.regionsById.get(id);
  }

  isRegionDiscovered(id: RegionId): boolean {
    return this.discovery.isDiscovered(id);
  }

  isRegionUnlocked(id: RegionId): boolean {
    const reg = this.regionsById.get(id);
    return reg ? reg.accessState !== 'locked' : false;
  }

  getDiscoveredRegionIds(): RegionId[] {
    return this.discovery.getDiscoveredIds();
  }

  getDiscoverySnapshot(): RegionDiscoverySnapshot {
    return this.discovery.toSnapshot();
  }

  getNearbyLockedEntrance(): LockedEntranceProximity | null {
    return this.nearbyLockedEntrance;
  }

  /**
   * Programmatically enters a registered region by ID and emits transition/discovery events
   * only if the region actually changes.
   */
  enterRegion(regionId: RegionId): boolean {
    const next = this.regionsById.get(regionId);
    if (!next || next.id === this.currentRegion.id) {
      return false;
    }

    const exited = this.currentRegion;
    this.previousRegion = exited;
    this.currentRegion = next;

    // Locked regions remain undiscovered until unlocked in a later progression phase
    const firstDiscovery =
      next.accessState !== 'locked' ? this.discovery.markDiscovered(next.id) : false;

    this.bus.emit('region:exited', {
      regionId: exited.id,
      name: exited.name,
      nextRegionId: next.id,
    });

    if (firstDiscovery) {
      this.bus.emit('region:discovered', {
        regionId: next.id,
        name: next.name,
        subtitle: next.subtitle,
        description: next.description,
        accessState: next.accessState,
        discoveredCount: this.discovery.getDiscoveredCount(),
        totalRegions: this.regions.length,
      });
    }

    this.bus.emit('region:entered', {
      regionId: next.id,
      name: next.name,
      subtitle: next.subtitle,
      description: next.description,
      accessState: next.accessState,
      previousRegionId: exited.id,
      discovered: firstDiscovery,
    });

    this.bus.emit('region:changed', {
      regionId: next.id,
      name: next.name,
      accessState: next.accessState,
    });

    return true;
  }

  /**
   * Evaluates player world XZ coordinates once per gameplay frame.
   * Emits EventBus transitions strictly on region or locked-entrance state changes.
   */
  update(x: number, z: number): RegionDefinition {
    const matched = this.detector.detectRegion(
      x,
      z,
      this.currentRegion,
      this.sortedRegions
    );
    if (matched && matched.id !== this.currentRegion.id) {
      this.enterRegion(matched.id);
    }

    const nextEntrance = this.detector.detectLockedEntrance(
      x,
      z,
      this.lockedEntrances,
      this.nearbyLockedEntrance
    );

    const prevId = this.nearbyLockedEntrance?.entranceId ?? null;
    const nextId = nextEntrance?.entranceId ?? null;
    this.nearbyLockedEntrance = nextEntrance;

    if (prevId !== nextId) {
      this.bus.emit('region:locked-entrance-nearby', {
        entrance: nextEntrance ? { ...nextEntrance } : null,
      });
    }

    return this.currentRegion;
  }
}
