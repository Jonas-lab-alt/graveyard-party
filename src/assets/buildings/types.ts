export type BuildingRegionId =
  | 'soul_forge_hearth'
  | 'old_cemetery'
  | 'mourning_grove'
  | 'broken_pilgrim_road'
  | 'forgotten_chapel'
  | 'sealed_crypt'
  | 'forgotten_mine';

export type BuildingCategory =
  | 'workshop'
  | 'facility'
  | 'defense'
  | 'mausoleum'
  | 'chapel'
  | 'shrine'
  | 'monument'
  | 'shelter'
  | 'ruin'
  | 'gate'
  | 'crypt'
  | 'mine'
  | 'mining'
  | 'bridge';

export interface BuildingFootprint {
  id: string;
  name: string;
  regionId: BuildingRegionId;
  category: BuildingCategory;
  position: { x: number; y: number; z: number };
  dimensions: { width: number; depth: number; height: number };
  rotationY: number;
  colliderTag: 'building' | 'fence' | 'locked_gate' | 'gravestone';
  materials: string[];
  landmarkPurpose: string;
  futureInteractionHook?: string;
}
