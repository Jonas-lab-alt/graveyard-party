import { TimeOfDayPresetId } from './lightingPresets';

export type RegionId =
  | 'soul_forge_hearth'
  | 'old_cemetery'
  | 'mourning_grove'
  | 'broken_pilgrim_road'
  | 'forgotten_chapel'
  | 'sealed_crypt'
  | 'forgotten_mine';

export type RegionAccessState = 'safe_hub' | 'explorable' | 'locked';

export type RegionType = 'hub' | 'cemetery' | 'grove' | 'chapel' | 'crypt' | 'road' | 'mine';

export type GamePhaseState = 'title' | 'playing' | 'paused';

export type DayPhase = 'Twilight' | 'Dusk' | 'Midnight' | 'Dawn' | 'Day' | 'Overcast Day' | 'Night';

export interface Vec2 {
  x: number;
  z: number;
}

export interface RegionDimensions {
  width: number;
  depth: number;
}

export interface RectBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface RegionGateway {
  id: string;
  label: string;
  targetRegionId: RegionId;
  position: Vec2;
  isLocked?: boolean;
}

export interface LandmarkDef {
  id: string;
  name: string;
  position: Vec2;
  radius: number;
  description: string;
  interactPrompt?: string;
  lockedMessage?: string;
  isLocked?: boolean;
}

export interface RegionEnvironmentConfig {
  groundMaterialKey: string;
  groundTint: number;
  fogDensityMultiplier: number;
  ambientAccentColor: number;
  particleType: 'embers' | 'soul_motes' | 'purple_wisps' | 'crystal_dust' | 'dust';
}

export interface RegionLightingConfig {
  primaryColor: number;
  secondaryColor: number;
  ambientIntensity: number;
}

export interface LockedEntranceDef {
  id: string;
  label: string;
  regionId: RegionId;
  regionName: string;
  position: Vec2;
  proximityRadius: number;
  lockedMessage: string;
}

export interface LockedEntranceProximity {
  entranceId: string;
  label: string;
  regionId: RegionId;
  regionName: string;
  lockedMessage: string;
  distance: number;
}

export interface RegionDiscoverySnapshot {
  discoveredIds: RegionId[];
  timestamps: Partial<Record<RegionId, number>>;
}

export interface RegionDefinition {
  id: RegionId;
  name: string;
  subtitle: string;
  description: string;
  type: RegionType;
  accessState: RegionAccessState;
  initiallyDiscovered?: boolean;
  worldPosition: Vec2;
  dimensions: RegionDimensions;
  bounds: RectBounds;
  polygon: Vec2[];
  entrances: RegionGateway[];
  exits: RegionGateway[];
  connectedRegionIds: RegionId[];
  priority: number;
  lockedEntrance?: LockedEntranceDef;
  environment: RegionEnvironmentConfig;
  lighting: RegionLightingConfig;
  landmarks: LandmarkDef[];
  futureHooks: {
    supportsEnemySpawning: boolean;
    supportsMining: boolean;
    supportsLoot: boolean;
    supportsExplorationEvents: boolean;
    supportsBossEncounter: boolean;
    unlockConditionKey?: string;
  };
}

export interface ColliderBox {
  id: string;
  objectId?: string;
  shape?: 'aabb' | 'obb' | 'circle' | 'segment';
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  x?: number;
  z?: number;
  halfWidth?: number;
  halfDepth?: number;
  rotationY?: number;
  radius?: number;
  ax?: number;
  az?: number;
  bx?: number;
  bz?: number;
  thickness?: number;
  layer?: number;
  mask?: number;
  enabled?: boolean;
  regionId?: RegionId;
  tag: 'building' | 'cliff' | 'fence' | 'tree' | 'gravestone' | 'rock' | 'locked_gate' | 'prop' | 'ruin' | 'boundary';
}

export interface InteractableObject {
  id: string;
  label: string;
  actionText: string;
  position: Vec2;
  radius: number;
  regionId: RegionId;
  isLocked: boolean;
  message: string;
}

export interface HudSnapshot {
  day: number;
  dayPhase: DayPhase;
  gameState: GamePhaseState;
  regionId: RegionId;
  regionName: string;
  regionSubtitle: string;
  regionAccess: RegionAccessState;
  previousRegionId: RegionId | null;
  isCurrentRegionDiscovered: boolean;
  discoveredRegionIds: RegionId[];
  nearbyLockedEntrance: LockedEntranceProximity | null;
  playerX: number;
  playerZ: number;
  facingLabel: string;
  fps: number;
  isMuted: boolean;
  debugMode: boolean;
  visualPreset: TimeOfDayPresetId;
  visualPresetLabel: string;
  atmosphereEnabled: boolean;
  nearbyInteractable: InteractableObject | null;
  toastMessage: string | null;
}
