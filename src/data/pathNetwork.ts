import { RegionAccessState, RegionId, Vec2 } from './types';
import { RoadSpline, RoadTier, WORLD_JUNCTIONS, WORLD_ROADS } from './worldLayout';

export type PathType = 'primary' | 'secondary' | 'trail';

export interface PathDefinition {
  pathId: string;
  name: string;
  regionId: RegionId;
  pathType: PathType;
  startPoint: Vec2;
  endPoint: Vec2;
  width: number;
  points: readonly Vec2[];
  connectedPathIds: readonly string[];
  connectedRegionIds: readonly RegionId[];
  junctionIds: readonly string[];
  accessState: RegionAccessState;
  isTraversable: boolean;
  accessRequirement?: string;
}

export interface PoiDefinition {
  id: string;
  name: string;
  regionId: RegionId;
  category: string;
  position: Vec2;
  approachPoint: Vec2;
  linkedPathId: string;
  accessState: RegionAccessState;
  isLocked: boolean;
  maxApproachDistance: number;
}

interface PathMetadata {
  name: string;
  regionId: RegionId;
  connectedPathIds: readonly string[];
  connectedRegionIds: readonly RegionId[];
  accessState: RegionAccessState;
  isTraversable: boolean;
  accessRequirement?: string;
}

function tierToPathType(tier: RoadTier): PathType {
  if (tier === 'main') return 'primary';
  if (tier === 'secondary') return 'secondary';
  return 'trail';
}

const PATH_METADATA: Record<string, PathMetadata> = {
  main_hearth_to_cemetery: {
    name: 'West Hearth–Cemetery Causeway',
    regionId: 'soul_forge_hearth',
    connectedPathIds: [
      'main_hearth_to_grove',
      'main_hearth_to_pilgrim',
      'main_cemetery_to_crypt',
      'main_cemetery_to_chapel',
      'sec_cem_ossuary',
      'sec_cem_west_tomb',
    ],
    connectedRegionIds: ['soul_forge_hearth', 'old_cemetery'],
    accessState: 'explorable',
    isTraversable: true,
  },
  main_cemetery_to_crypt: {
    name: 'North Cemetery–Crypt Ascent',
    regionId: 'old_cemetery',
    connectedPathIds: [
      'main_hearth_to_cemetery',
      'main_cemetery_to_chapel',
      'sec_cem_ossuary',
      'sec_cem_north_mausoleum',
    ],
    connectedRegionIds: ['old_cemetery', 'sealed_crypt'],
    accessState: 'explorable',
    isTraversable: true,
    accessRequirement: 'Leads to Sealed Crypt outer doors (crypt interior locked)',
  },
  main_cemetery_to_chapel: {
    name: 'Northeast Cemetery–Chapel Ridge Road',
    regionId: 'old_cemetery',
    connectedPathIds: [
      'main_hearth_to_cemetery',
      'main_cemetery_to_crypt',
      'sec_cem_ossuary',
      'main_grove_to_chapel',
      'main_chapel_courtyard',
    ],
    connectedRegionIds: ['old_cemetery', 'forgotten_chapel'],
    accessState: 'explorable',
    isTraversable: true,
    accessRequirement: 'Leads to Forgotten Chapel forecourt',
  },
  main_hearth_to_grove: {
    name: 'East Hearth–Grove Timber Road',
    regionId: 'soul_forge_hearth',
    connectedPathIds: [
      'main_hearth_to_cemetery',
      'main_hearth_to_pilgrim',
      'main_grove_to_chapel',
      'main_grove_to_mine',
      'trail_grove_east_loop',
    ],
    connectedRegionIds: ['soul_forge_hearth', 'mourning_grove'],
    accessState: 'explorable',
    isTraversable: true,
  },
  main_grove_to_chapel: {
    name: 'North Grove–Chapel Stone Trail',
    regionId: 'mourning_grove',
    connectedPathIds: [
      'main_hearth_to_grove',
      'main_grove_to_mine',
      'main_cemetery_to_chapel',
      'main_chapel_courtyard',
    ],
    connectedRegionIds: ['mourning_grove', 'forgotten_chapel'],
    accessState: 'explorable',
    isTraversable: true,
    accessRequirement: 'Leads to Forgotten Chapel forecourt',
  },
  main_chapel_courtyard: {
    name: 'Forgotten Chapel Forecourt Approach',
    regionId: 'forgotten_chapel',
    connectedPathIds: ['main_cemetery_to_chapel', 'main_grove_to_chapel'],
    connectedRegionIds: ['forgotten_chapel', 'old_cemetery', 'mourning_grove'],
    accessState: 'locked',
    isTraversable: true,
    accessRequirement: 'Approachable to sealed chapel portal; sanctuary interior locked',
  },
  main_hearth_to_pilgrim: {
    name: 'South Hearth–Pilgrim Highway',
    regionId: 'soul_forge_hearth',
    connectedPathIds: [
      'main_hearth_to_cemetery',
      'main_hearth_to_grove',
      'sec_pilgrim_shrine',
      'main_pilgrim_to_mine',
      'main_grove_to_mine',
    ],
    connectedRegionIds: ['soul_forge_hearth', 'broken_pilgrim_road'],
    accessState: 'explorable',
    isTraversable: true,
  },
  main_pilgrim_to_mine: {
    name: 'West Pilgrim–Mine Quarry Road',
    regionId: 'broken_pilgrim_road',
    connectedPathIds: ['main_hearth_to_pilgrim', 'main_grove_to_mine'],
    connectedRegionIds: ['broken_pilgrim_road', 'forgotten_mine'],
    accessState: 'explorable',
    isTraversable: true,
    accessRequirement: 'Leads to Forgotten Mine yard & barricaded tunnel entrance',
  },
  main_grove_to_mine: {
    name: 'South Grove–Mine Winding Bypass',
    regionId: 'mourning_grove',
    connectedPathIds: [
      'main_hearth_to_grove',
      'main_grove_to_chapel',
      'trail_grove_east_loop',
      'main_hearth_to_pilgrim',
      'main_pilgrim_to_mine',
    ],
    connectedRegionIds: ['mourning_grove', 'broken_pilgrim_road', 'forgotten_mine'],
    accessState: 'explorable',
    isTraversable: true,
  },
  sec_cem_west_tomb: {
    name: 'West Tomb Burial Path',
    regionId: 'old_cemetery',
    connectedPathIds: ['main_hearth_to_cemetery', 'trail_cem_south_loop'],
    connectedRegionIds: ['old_cemetery'],
    accessState: 'explorable',
    isTraversable: true,
  },
  sec_cem_north_mausoleum: {
    name: 'Warden Mausoleum Spur',
    regionId: 'old_cemetery',
    connectedPathIds: ['main_cemetery_to_crypt'],
    connectedRegionIds: ['old_cemetery'],
    accessState: 'explorable',
    isTraversable: true,
  },
  sec_cem_ossuary: {
    name: 'Ossuary Monument Walk',
    regionId: 'old_cemetery',
    connectedPathIds: [
      'main_hearth_to_cemetery',
      'main_cemetery_to_crypt',
      'main_cemetery_to_chapel',
      'trail_cem_south_loop',
    ],
    connectedRegionIds: ['old_cemetery'],
    accessState: 'explorable',
    isTraversable: true,
  },
  trail_cem_south_loop: {
    name: 'Southern Graves Exploration Trail',
    regionId: 'old_cemetery',
    connectedPathIds: ['sec_cem_ossuary', 'sec_cem_west_tomb'],
    connectedRegionIds: ['old_cemetery'],
    accessState: 'explorable',
    isTraversable: true,
  },
  trail_grove_east_loop: {
    name: 'Whispering Roots Woodland Loop',
    regionId: 'mourning_grove',
    connectedPathIds: ['main_hearth_to_grove', 'main_grove_to_mine'],
    connectedRegionIds: ['mourning_grove'],
    accessState: 'explorable',
    isTraversable: true,
  },
  sec_pilgrim_shrine: {
    name: 'Roadside Pilgrim Shrine Spur',
    regionId: 'broken_pilgrim_road',
    connectedPathIds: ['main_hearth_to_pilgrim'],
    connectedRegionIds: ['broken_pilgrim_road'],
    accessState: 'explorable',
    isTraversable: true,
  },
};

function findNearbyJunctionIds(spline: RoadSpline): string[] {
  const ids: string[] = [];
  for (const j of WORLD_JUNCTIONS) {
    const hits = spline.points.some(
      (pt) => Math.hypot(pt.x - j.position.x, pt.z - j.position.z) <= j.radius + 1.0
    );
    if (hits) ids.push(j.id);
  }
  return ids;
}

export function buildWorldPaths(): PathDefinition[] {
  return WORLD_ROADS.map((spline) => {
    const meta = PATH_METADATA[spline.id];
    const startPoint = spline.points[0];
    const endPoint = spline.points[spline.points.length - 1];
    return {
      pathId: spline.id,
      name: meta?.name ?? spline.id,
      regionId: meta?.regionId ?? 'soul_forge_hearth',
      pathType: tierToPathType(spline.tier),
      startPoint: { x: startPoint.x, z: startPoint.z },
      endPoint: { x: endPoint.x, z: endPoint.z },
      width: spline.width,
      points: spline.points,
      connectedPathIds: meta?.connectedPathIds ?? [],
      connectedRegionIds: meta?.connectedRegionIds ?? [],
      junctionIds: findNearbyJunctionIds(spline),
      accessState: meta?.accessState ?? 'explorable',
      isTraversable: meta?.isTraversable ?? true,
      accessRequirement: meta?.accessRequirement,
    };
  });
}

export const WORLD_PATHS: readonly PathDefinition[] = buildWorldPaths();

export const WORLD_POIS: readonly PoiDefinition[] = [
  // Soul Forge Hearth
  {
    id: 'poi_hearth_workshop',
    name: 'Main Blacksmith Workshop',
    regionId: 'soul_forge_hearth',
    category: 'workshop',
    position: { x: 0, z: -2.5 },
    approachPoint: { x: 0, z: -0.2 },
    linkedPathId: 'main_hearth_to_pilgrim',
    accessState: 'safe_hub',
    isLocked: false,
    maxApproachDistance: 3.4,
  },
  {
    id: 'poi_hearth_furnace',
    name: 'Soul Furnace',
    regionId: 'soul_forge_hearth',
    category: 'landmark',
    position: { x: 0, z: -1.3 },
    approachPoint: { x: 0, z: -0.2 },
    linkedPathId: 'main_hearth_to_pilgrim',
    accessState: 'safe_hub',
    isLocked: false,
    maxApproachDistance: 2.2,
  },
  {
    id: 'poi_hearth_anvil',
    name: 'Blacksmith Anvil',
    regionId: 'soul_forge_hearth',
    category: 'station',
    position: { x: 2.0, z: 0.9 },
    approachPoint: { x: 1.5, z: 2.0 },
    linkedPathId: 'main_hearth_to_grove',
    accessState: 'safe_hub',
    isLocked: false,
    maxApproachDistance: 2.2,
  },
  {
    id: 'poi_hearth_storage_wood',
    name: 'Wood & Ore Storage',
    regionId: 'soul_forge_hearth',
    category: 'facility',
    position: { x: 4.2, z: -3.6 },
    approachPoint: { x: 4.5, z: -5.0 },
    linkedPathId: 'main_hearth_to_grove',
    accessState: 'safe_hub',
    isLocked: false,
    maxApproachDistance: 2.8,
  },
  {
    id: 'poi_hearth_main_gate',
    name: 'Main South Hearth Gate',
    regionId: 'soul_forge_hearth',
    category: 'gate',
    position: { x: 0, z: 14.2 },
    approachPoint: { x: 0, z: 14.2 },
    linkedPathId: 'main_hearth_to_pilgrim',
    accessState: 'safe_hub',
    isLocked: false,
    maxApproachDistance: 1.0,
  },
  // Old Cemetery
  {
    id: 'poi_cem_mausoleum',
    name: 'Warden Family Mausoleum',
    regionId: 'old_cemetery',
    category: 'mausoleum',
    position: { x: -46, z: -15 },
    approachPoint: { x: -42.5, z: -14.5 },
    linkedPathId: 'sec_cem_north_mausoleum',
    accessState: 'explorable',
    isLocked: false,
    maxApproachDistance: 3.8,
  },
  {
    id: 'poi_cem_monument',
    name: 'Monument of Pale Ash',
    regionId: 'old_cemetery',
    category: 'monument',
    position: { x: -34.2, z: 8.8 },
    approachPoint: { x: -31.2, z: 9.8 },
    linkedPathId: 'sec_cem_ossuary',
    accessState: 'explorable',
    isLocked: false,
    maxApproachDistance: 3.4,
  },
  {
    id: 'poi_cem_burial_chapel',
    name: 'Old Burial Chapel',
    regionId: 'old_cemetery',
    category: 'landmark',
    position: { x: -28.0, z: -19.5 },
    approachPoint: { x: -25.5, z: -21.0 },
    linkedPathId: 'main_cemetery_to_chapel',
    accessState: 'explorable',
    isLocked: false,
    maxApproachDistance: 4.0,
  },
  {
    id: 'poi_cem_tomb_west',
    name: 'Sunken Ironwright Tomb',
    regionId: 'old_cemetery',
    category: 'tomb',
    position: { x: -55, z: 4 },
    approachPoint: { x: -51.0, z: 3.6 },
    linkedPathId: 'sec_cem_west_tomb',
    accessState: 'explorable',
    isLocked: false,
    maxApproachDistance: 3.8,
  },
  // Mourning Grove
  {
    id: 'poi_grove_hollow_tree',
    name: 'Ancient Hollow Tree',
    regionId: 'mourning_grove',
    category: 'monument',
    position: { x: 40.5, z: -11.5 },
    approachPoint: { x: 39.0, z: -13.0 },
    linkedPathId: 'main_grove_to_chapel',
    accessState: 'explorable',
    isLocked: false,
    maxApproachDistance: 3.0,
  },
  {
    id: 'poi_grove_shrine',
    name: 'Forgotten Forest Shrine',
    regionId: 'mourning_grove',
    category: 'shrine',
    position: { x: 47.5, z: 7.2 },
    approachPoint: { x: 47.5, z: 9.5 },
    linkedPathId: 'trail_grove_east_loop',
    accessState: 'explorable',
    isLocked: false,
    maxApproachDistance: 3.2,
  },
  {
    id: 'poi_grove_ruins',
    name: 'Overgrown Sanctuary Arch',
    regionId: 'mourning_grove',
    category: 'ruin',
    position: { x: 35, z: 18 },
    approachPoint: { x: 35, z: 18 },
    linkedPathId: 'main_grove_to_mine',
    accessState: 'explorable',
    isLocked: false,
    maxApproachDistance: 1.5,
  },
  {
    id: 'poi_grove_clearing',
    name: 'Whispering Rune Clearing',
    regionId: 'mourning_grove',
    category: 'clearing',
    position: { x: 42.5, z: 3.0 },
    approachPoint: { x: 42.5, z: 3.0 },
    linkedPathId: 'main_hearth_to_grove',
    accessState: 'explorable',
    isLocked: false,
    maxApproachDistance: 1.5,
  },
  // Broken Pilgrim Road
  {
    id: 'poi_pilgrim_shrine',
    name: 'Roadside Pilgrim Shrine',
    regionId: 'broken_pilgrim_road',
    category: 'shrine',
    position: { x: -11.6, z: 25.0 },
    approachPoint: { x: -9.8, z: 24.8 },
    linkedPathId: 'sec_pilgrim_shrine',
    accessState: 'explorable',
    isLocked: false,
    maxApproachDistance: 2.4,
  },
  {
    id: 'poi_pilgrim_checkpoint',
    name: 'Ancient Road Checkpoint',
    regionId: 'broken_pilgrim_road',
    category: 'checkpoint',
    position: { x: 0, z: 17.5 },
    approachPoint: { x: 0, z: 17.5 },
    linkedPathId: 'main_hearth_to_pilgrim',
    accessState: 'explorable',
    isLocked: false,
    maxApproachDistance: 1.0,
  },
  {
    id: 'poi_pilgrim_caravan',
    name: 'Abandoned Caravan & Cart',
    regionId: 'broken_pilgrim_road',
    category: 'caravan',
    position: { x: 9.2, z: 22.5 },
    approachPoint: { x: 10.0, z: 20.5 },
    linkedPathId: 'main_hearth_to_pilgrim',
    accessState: 'explorable',
    isLocked: false,
    maxApproachDistance: 3.2,
  },
  {
    id: 'poi_pilgrim_junction',
    name: 'Pilgrim Crossroads Junction',
    regionId: 'broken_pilgrim_road',
    category: 'junction',
    position: { x: 0.4, z: 30.2 },
    approachPoint: { x: 0.4, z: 30.2 },
    linkedPathId: 'main_pilgrim_to_mine',
    accessState: 'explorable',
    isLocked: false,
    maxApproachDistance: 1.0,
  },
  // Forgotten Chapel
  {
    id: 'poi_chapel_entrance',
    name: 'Main Chapel Entrance',
    regionId: 'forgotten_chapel',
    category: 'entrance',
    position: { x: 4, z: -33.8 },
    approachPoint: { x: 4, z: -33.6 },
    linkedPathId: 'main_chapel_courtyard',
    accessState: 'locked',
    isLocked: true,
    maxApproachDistance: 2.5,
  },
  {
    id: 'poi_chapel_bell_tower',
    name: 'Broken Bell Tower',
    regionId: 'forgotten_chapel',
    category: 'tower',
    position: { x: 17.5, z: -38.8 },
    approachPoint: { x: 17.5, z: -41.0 },
    linkedPathId: 'main_grove_to_chapel',
    accessState: 'locked',
    isLocked: false,
    maxApproachDistance: 3.4,
  },
  {
    id: 'poi_chapel_courtyard',
    name: 'Ruined Chapel Courtyard',
    regionId: 'forgotten_chapel',
    category: 'courtyard',
    position: { x: 4, z: -30.4 },
    approachPoint: { x: 4, z: -28.4 },
    linkedPathId: 'main_chapel_courtyard',
    accessState: 'locked',
    isLocked: false,
    maxApproachDistance: 2.2,
  },
  // Sealed Crypt
  {
    id: 'poi_crypt_entrance',
    name: 'Ancient Crypt Entrance',
    regionId: 'sealed_crypt',
    category: 'entrance',
    position: { x: -40, z: -36.8 },
    approachPoint: { x: -40, z: -34.6 },
    linkedPathId: 'main_cemetery_to_crypt',
    accessState: 'locked',
    isLocked: true,
    maxApproachDistance: 2.8,
  },
  {
    id: 'poi_crypt_door',
    name: 'Main Stone Rune Door',
    regionId: 'sealed_crypt',
    category: 'door',
    position: { x: -40, z: -37.2 },
    approachPoint: { x: -40, z: -36.5 },
    linkedPathId: 'main_cemetery_to_crypt',
    accessState: 'locked',
    isLocked: true,
    maxApproachDistance: 3.0,
  },
  {
    id: 'poi_crypt_guardian_monument',
    name: 'Guardian Statues & Rune Pillars',
    regionId: 'sealed_crypt',
    category: 'monument',
    position: { x: -40, z: -34.2 },
    approachPoint: { x: -40, z: -33.2 },
    linkedPathId: 'main_cemetery_to_crypt',
    accessState: 'locked',
    isLocked: false,
    maxApproachDistance: 2.2,
  },
  // Forgotten Mine
  {
    id: 'poi_mine_entrance',
    name: 'Barricaded Mine Entrance',
    regionId: 'forgotten_mine',
    category: 'entrance',
    position: { x: -46, z: 36.2 },
    approachPoint: { x: -45.2, z: 34.0 },
    linkedPathId: 'main_pilgrim_to_mine',
    accessState: 'locked',
    isLocked: true,
    maxApproachDistance: 2.8,
  },
  {
    id: 'poi_mine_ore_processing',
    name: 'Ore Processing Shed',
    regionId: 'forgotten_mine',
    category: 'processing',
    position: { x: -46.8, z: 28.0 },
    approachPoint: { x: -46.8, z: 30.6 },
    linkedPathId: 'main_pilgrim_to_mine',
    accessState: 'locked',
    isLocked: false,
    maxApproachDistance: 3.2,
  },
  {
    id: 'poi_mine_hoist',
    name: 'Wooden Ore Hoist Tower',
    regionId: 'forgotten_mine',
    category: 'landmark',
    position: { x: -53.4, z: 38.2 },
    approachPoint: { x: -51.0, z: 35.2 },
    linkedPathId: 'main_pilgrim_to_mine',
    accessState: 'locked',
    isLocked: false,
    maxApproachDistance: 4.2,
  },
];
