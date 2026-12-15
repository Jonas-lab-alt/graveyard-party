import { Vec2 } from './types';

// Organic outer cliff-bounded plateau polygon (world units)
export const OUTER_WORLD_POLYGON: Vec2[] = [
  { x: -64, z: -26 },
  { x: -55, z: -48 },
  { x: -28, z: -53 },
  { x: 4, z: -53 },
  { x: 26, z: -49 },
  { x: 54, z: -26 },
  { x: 66, z: -6 },
  { x: 64, z: 24 },
  { x: 44, z: 38 },
  { x: 20, z: 49 },
  { x: 0, z: 50 },
  { x: -24, z: 49 },
  { x: -58, z: 47 },
  { x: -64, z: 24 },
  { x: -66, z: -2 },
];

export type RoadTier = 'main' | 'secondary' | 'trail';
export type RoadStyle = 'cobble' | 'stone_trail' | 'dirt';

export interface RoadSpline {
  id: string;
  tier: RoadTier;
  style: RoadStyle;
  width: number;
  points: Vec2[];
}

export interface RoadJunction {
  id: string;
  position: Vec2;
  radius: number;
  style: RoadStyle;
}

/**
 * Evaluates a smooth centripetal-like Catmull-Rom 2D spline through `points`.
 * Pure math helper shared by Three.js geometry builders, prop clearance checks, and the SVG overview map.
 */
export function sampleSpline2D(points: readonly Vec2[], subdivisionsPerSpan = 8): Vec2[] {
  if (points.length < 2) return [...points];
  if (points.length === 2) {
    const out: Vec2[] = [];
    for (let i = 0; i <= subdivisionsPerSpan; i++) {
      const t = i / subdivisionsPerSpan;
      out.push({
        x: points[0].x + (points[1].x - points[0].x) * t,
        z: points[0].z + (points[1].z - points[0].z) * t,
      });
    }
    return out;
  }

  const out: Vec2[] = [];
  const n = points.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(n - 1, i + 2)];

    const steps = subdivisionsPerSpan;
    const startStep = i === 0 ? 0 : 1;
    for (let s = startStep; s <= steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const z =
        0.5 *
        (2 * p1.z +
          (-p0.z + p2.z) * t +
          (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 +
          (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3);
      out.push({ x, z });
    }
  }
  return out;
}

// Designed road junctions that unify intersecting curves into readable plazas
export const WORLD_JUNCTIONS: RoadJunction[] = [
  { id: 'j_cemetery_cross', position: { x: -30, z: -0.3 }, radius: 2.9, style: 'cobble' },
  { id: 'j_cemetery_west', position: { x: -42, z: -0.5 }, radius: 2.4, style: 'cobble' },
  { id: 'j_cemetery_north', position: { x: -40, z: -14 }, radius: 2.4, style: 'cobble' },
  { id: 'j_grove_trailhead', position: { x: 27, z: 2.0 }, radius: 2.6, style: 'dirt' },
  { id: 'j_pilgrim_cross', position: { x: 0.4, z: 30.2 }, radius: 3.2, style: 'cobble' },
  { id: 'j_pilgrim_south', position: { x: 0, z: 39.2 }, radius: 2.8, style: 'cobble' },
  { id: 'j_chapel_approach', position: { x: 4, z: -28.4 }, radius: 3.1, style: 'cobble' },
  { id: 'j_mine_yard', position: { x: -37.5, z: 36.0 }, radius: 2.8, style: 'cobble' },
];

// Continuous curved road network implementing all Phase 1.2 connections
export const WORLD_ROADS: RoadSpline[] = [
  // =========================================================================
  // MAIN ROADS (Consistent walking width, gentle organic curves)
  // =========================================================================
  {
    id: 'main_hearth_to_cemetery',
    tier: 'main',
    style: 'cobble',
    width: 4.1,
    points: [
      { x: -8.6, z: 0 },
      { x: -16, z: 0 },
      { x: -23, z: -0.8 },
      { x: -30, z: -0.3 },
      { x: -42, z: -0.5 },
    ],
  },
  {
    id: 'main_cemetery_to_crypt',
    tier: 'main',
    style: 'cobble',
    width: 3.5,
    points: [
      { x: -30, z: -0.3 },
      { x: -35.5, z: -6.5 },
      { x: -40, z: -14 },
      { x: -40.7, z: -23 },
      { x: -40, z: -34.6 },
    ],
  },
  {
    id: 'main_cemetery_to_chapel',
    tier: 'main',
    style: 'cobble',
    width: 3.6,
    points: [
      { x: -30, z: -0.3 },
      { x: -25.5, z: -9.5 },
      { x: -20.5, z: -19.5 },
      { x: -11.5, z: -26.2 },
      { x: -2, z: -28.2 },
      { x: 4, z: -28.4 },
    ],
  },
  {
    id: 'main_hearth_to_grove',
    tier: 'main',
    style: 'dirt',
    width: 3.7,
    points: [
      { x: 8.6, z: 0 },
      { x: 16, z: 0 },
      { x: 22, z: 1.4 },
      { x: 27, z: 2.0 },
      { x: 35, z: 2.8 },
      { x: 42.5, z: 3.0 },
    ],
  },
  {
    id: 'main_grove_to_chapel',
    tier: 'main',
    style: 'stone_trail',
    width: 3.2,
    points: [
      { x: 27, z: 2.0 },
      { x: 28.8, z: -8.5 },
      { x: 25.0, z: -17.0 },
      { x: 18.0, z: -23.8 },
      { x: 10.5, z: -27.5 },
      { x: 4, z: -28.4 },
    ],
  },
  {
    id: 'main_chapel_courtyard',
    tier: 'main',
    style: 'cobble',
    width: 5.0,
    points: [
      { x: 4, z: -28.0 },
      { x: 4, z: -33.6 },
    ],
  },
  {
    id: 'main_hearth_to_pilgrim',
    tier: 'main',
    style: 'cobble',
    width: 4.5,
    points: [
      { x: 0, z: 8.6 },
      { x: 0, z: 16.0 },
      { x: -0.6, z: 23.0 },
      { x: 0.4, z: 30.2 },
      { x: 0, z: 39.2 },
      { x: 0, z: 47.0 },
    ],
  },
  {
    id: 'main_pilgrim_to_mine',
    tier: 'main',
    style: 'cobble',
    width: 3.6,
    points: [
      { x: 0.4, z: 30.2 },
      { x: -10, z: 32.1 },
      { x: -21, z: 33.8 },
      { x: -30, z: 35.0 },
      { x: -37.5, z: 35.2 },
      { x: -41.5, z: 34.5 },
      { x: -45.2, z: 34.0 },
    ],
  },
  {
    id: 'main_grove_to_mine',
    tier: 'main',
    style: 'dirt',
    width: 3.1,
    points: [
      { x: 27, z: 2.0 },
      { x: 30.8, z: 10.2 },
      { x: 35.0, z: 18.0 },
      { x: 29.0, z: 27.0 },
      { x: 19.0, z: 34.2 },
      { x: 8.5, z: 38.4 },
      { x: 0, z: 39.2 },
      { x: -13.5, z: 40.0 },
      { x: -26.5, z: 39.4 },
      { x: -34.2, z: 39.0 },
      { x: -37.5, z: 35.6 },
    ],
  },

  // =========================================================================
  // SECONDARY PATHS & NATURAL TRAILS (Narrower, organic, landmark-linked)
  // =========================================================================
  {
    id: 'sec_cem_west_tomb',
    tier: 'secondary',
    style: 'stone_trail',
    width: 2.6,
    points: [
      { x: -42, z: -0.5 },
      { x: -47.2, z: 1.8 },
      { x: -51.0, z: 3.6 },
    ],
  },
  {
    id: 'sec_cem_north_mausoleum',
    tier: 'secondary',
    style: 'stone_trail',
    width: 2.5,
    points: [
      { x: -40, z: -14 },
      { x: -41.3, z: -14.3 },
      { x: -42.5, z: -14.5 },
    ],
  },
  {
    id: 'sec_cem_ossuary',
    tier: 'secondary',
    style: 'stone_trail',
    width: 2.5,
    points: [
      { x: -30, z: -0.3 },
      { x: -30.5, z: 5.5 },
      { x: -31.2, z: 9.8 },
    ],
  },
  {
    id: 'trail_cem_south_loop',
    tier: 'trail',
    style: 'dirt',
    width: 2.2,
    points: [
      { x: -31.2, z: 9.8 },
      { x: -33.2, z: 12.2 },
      { x: -41.2, z: 12.6 },
      { x: -49.5, z: 10.2 },
      { x: -51.0, z: 4.2 },
    ],
  },
  {
    id: 'trail_grove_east_loop',
    tier: 'trail',
    style: 'dirt',
    width: 2.4,
    points: [
      { x: 42.0, z: 3.0 },
      { x: 41.8, z: -0.2 },
      { x: 46.8, z: 0.4 },
      { x: 51.8, z: 1.4 },
      { x: 53.6, z: 8.2 },
      { x: 47.0, z: 16.0 },
      { x: 39.2, z: 18.5 },
      { x: 32.8, z: 22.4 },
    ],
  },
  {
    id: 'sec_pilgrim_shrine',
    tier: 'secondary',
    style: 'stone_trail',
    width: 2.4,
    points: [
      { x: -0.6, z: 23.0 },
      { x: -5.4, z: 23.8 },
      { x: -9.8, z: 24.8 },
    ],
  },
];

export const FLOATING_ABYSS_ISLETS: Array<{ x: number; z: number; scale: number; y: number }> = [
  { x: 75, z: -22, scale: 3.6, y: -3.2 },
  { x: 78, z: 14, scale: 2.8, y: -4.1 },
  { x: 64, z: 42, scale: 3.2, y: -3.5 },
  { x: -74, z: -18, scale: 3.1, y: -3.8 },
  { x: -72, z: 32, scale: 3.5, y: -3.4 },
  { x: 32, z: 58, scale: 2.9, y: -4.0 },
  { x: -24, z: 58, scale: 2.5, y: -4.4 },
];
