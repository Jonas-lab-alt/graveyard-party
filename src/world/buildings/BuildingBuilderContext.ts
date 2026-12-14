import * as THREE from 'three';
import { AssetManager } from '../../core/AssetManager';
import { ColliderBox } from '../../data/types';

export interface BuildingBuildContext {
  group: THREE.Group;
  assets: AssetManager;
  disposables: THREE.BufferGeometry[];
  colliders: ColliderBox[];
  lockedBarriers: THREE.Mesh[];
  addCandleCluster: (parent: THREE.Group, x: number, y: number, z: number, count?: number) => void;
  addCandelabra: (parent: THREE.Group, x: number, y: number, z: number) => void;
}
