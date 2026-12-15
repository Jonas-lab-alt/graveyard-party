# Boundary Configuration Reference

Centralized configuration lives in `/src/data/worldBoundaries.ts`.

## 1. `WorldBoundaryConfig` Interface

```ts
export interface WorldBoundaryConfig {
  id: string;
  regionId: RegionId | 'world_perimeter';
  boundaryType: 'cliff_perimeter' | 'irregular_polygon';
  shape: 'segment' | 'polygon';
  coordinates: WorldBoundarySegmentCoordinates | WorldBoundaryPolygonCoordinates;
  collisionEnabled: boolean;
  visualReference?: string;
}
```

### Constants
- `WORLD_PLATEAU_EDGE_MARGIN = 1.25` — inward safety buffer inside `OUTER_WORLD_POLYGON`.
- `WORLD_CLIFF_SEGMENT_THICKNESS = 0.72` — capsule thickness applied to each perimeter segment collider.

## 2. Perimeter Segment Table (`WORLD_BOUNDARY_SEGMENTS`)

| ID | Region | Start `(ax, az)` | End `(bx, bz)` | Visual Reference |
| --- | --- | --- | --- | --- |
| `world_cliff_boundary_0` | `old_cemetery` | `(-64, -26)` | `(-55, -48)` | `outer_plateau_cliff` |
| `world_cliff_boundary_1` | `sealed_crypt` | `(-55, -48)` | `(-28, -53)` | `outer_plateau_cliff` |
| `world_cliff_boundary_2` | `forgotten_chapel` | `(-28, -53)` | `(4, -53)` | `outer_plateau_cliff` |
| `world_cliff_boundary_3` | `forgotten_chapel` | `(4, -53)` | `(26, -49)` | `outer_plateau_cliff` |
| `world_cliff_boundary_4` | `mourning_grove` | `(26, -49)` | `(54, -26)` | `outer_plateau_cliff` |
| `world_cliff_boundary_5` | `mourning_grove` | `(54, -26)` | `(66, -6)` | `outer_plateau_cliff` |
| `world_cliff_boundary_6` | `mourning_grove` | `(66, -6)` | `(64, 24)` | `outer_plateau_cliff` |
| `world_cliff_boundary_7` | `mourning_grove` | `(64, 24)` | `(44, 38)` | `outer_plateau_cliff` |
| `world_cliff_boundary_8` | `broken_pilgrim_road` | `(44, 38)` | `(20, 49)` | `outer_plateau_cliff` |
| `world_cliff_boundary_9` | `broken_pilgrim_road` | `(20, 49)` | `(0, 50)` | `outer_plateau_cliff` |
| `world_cliff_boundary_10` | `broken_pilgrim_road` | `(0, 50)` | `(-24, 49)` | `outer_plateau_cliff` |
| `world_cliff_boundary_11` | `forgotten_mine` | `(-24, 49)` | `(-58, 47)` | `outer_plateau_cliff` |
| `world_cliff_boundary_12` | `forgotten_mine` | `(-58, 47)` | `(-64, 24)` | `outer_plateau_cliff` |
| `world_cliff_boundary_13` | `old_cemetery` | `(-64, 24)` | `(-66, -2)` | `outer_plateau_cliff` |
| `world_cliff_boundary_14` | `old_cemetery` | `(-66, -2)` | `(-64, -26)` | `outer_plateau_cliff` |

## 3. Polygon & Camera Configuration

- **`WORLD_PLATEAU_POLYGON_BOUNDARY`**: `id: 'world_plateau_polygon'`, `boundaryType: 'irregular_polygon'`, `shape: 'polygon'`, `margin: 1.25`.
- **`CAMERA_BOUNDARY_CONFIG`**:
  - `worldBounds`: `{ minX: -66, maxX: 66, minZ: -53, maxZ: 50 }`
  - `cameraExtent`: `{ minX: -52, maxX: 52, minZ: -44, maxZ: 42, frustumWidth: 40.0, frustumHeight: 22.5, minZoom: 0.72, maxZoom: 1.35 }`
  - `clampingEnabled`: `true`
