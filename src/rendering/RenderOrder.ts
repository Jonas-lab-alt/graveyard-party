import * as THREE from 'three';

/**
 * Centralized deterministic renderOrder layers for Graveyard Blacksmith: Soul-Forger.
 * Guarantees consistent depth layering across terrain, dithered region overlays,
 * decals, roads, junctions, contact shadows, instanced props, buildings, actor,
 * overhead roofs, translucent barriers, and atmospheric particles.
 */
export const RENDER_ORDER = {
  SKY_MOON: 0,
  GROUND_BASE: 1,
  GROUND_REGION: 2,
  GROUND_DECALS: 4,
  ROAD_DIRT: 5,
  ROAD_TRAIL: 6,
  ROAD_COBBLE: 7,
  JUNCTION: 8,
  ROAD_CURBS: 9,
  CONTACT_SHADOW: 10,
  STATIC_PROPS: 12,
  BUILDINGS: 14,
  ACTOR: 16,
  OVERHEAD_ROOF: 18,
  LOCKED_BARRIERS: 22,
  PARTICLES: 25,
} as const;

export type RenderOrderLayer = (typeof RENDER_ORDER)[keyof typeof RENDER_ORDER];

export function applyRenderOrder(object: THREE.Object3D, order: RenderOrderLayer): void {
  object.traverse((child) => {
    if (
      child instanceof THREE.Mesh ||
      child instanceof THREE.InstancedMesh ||
      child instanceof THREE.Points
    ) {
      child.renderOrder = order;
    }
  });
}
