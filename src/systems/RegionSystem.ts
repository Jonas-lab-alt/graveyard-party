import { EventBus } from '../core/EventBus';
import { WORLD_REGIONS } from '../data/regions';
import { RegionDefinition, RegionId } from '../data/types';
import { pointInPolygon } from '../utils/geometryMath';

export class RegionSystem {
  private currentRegion: RegionDefinition = WORLD_REGIONS[0];
  private readonly bus: EventBus;
  private readonly sortedRegions: RegionDefinition[];

  constructor(bus: EventBus) {
    this.bus = bus;
    this.sortedRegions = [...WORLD_REGIONS].sort((a, b) => b.priority - a.priority);
  }

  getCurrentRegion(): RegionDefinition {
    return this.currentRegion;
  }

  update(x: number, z: number): RegionDefinition {
    let matched: RegionDefinition | null = null;

    for (const region of this.sortedRegions) {
      if (
        x >= region.bounds.minX &&
        x <= region.bounds.maxX &&
        z >= region.bounds.minZ &&
        z <= region.bounds.maxZ &&
        pointInPolygon(x, z, region.polygon)
      ) {
        matched = region;
        break;
      }
    }

    // Fallback to nearest region center if standing on a narrow road seam
    if (!matched) {
      let bestDist = Infinity;
      for (const region of this.sortedRegions) {
        const cx = (region.bounds.minX + region.bounds.maxX) * 0.5;
        const cz = (region.bounds.minZ + region.bounds.maxZ) * 0.5;
        const d = Math.hypot(x - cx, z - cz);
        if (d < bestDist) {
          bestDist = d;
          matched = region;
        }
      }
    }

    if (matched && matched.id !== this.currentRegion.id) {
      this.currentRegion = matched;
      this.bus.emit('region:changed', {
        regionId: matched.id as RegionId,
        name: matched.name,
        accessState: matched.accessState,
      });
    }

    return this.currentRegion;
  }
}
