import * as THREE from 'three';
import { AssetManager } from '../core/AssetManager';
import { BuildingAssetRegistry } from './buildings/BuildingAssetRegistry';
import { CharacterAssetRegistry } from './character/CharacterAssetRegistry';

export type AssetKind = 'texture' | 'material' | 'geometry' | 'building';
export type AssetIntegrationStatus = 'integrated' | 'shared_unit' | 'cloned_repeat';

export interface AssetRegistryEntry {
  id: string;
  name: string;
  kind: AssetKind;
  sourcePath: string;
  category: string;
  region: string;
  textureDimensions: string;
  worldDimensions: string;
  pivot: string;
  materialConfig: string;
  status: AssetIntegrationStatus;
}

export interface AssetAuditReport {
  totalRegisteredEntries: number;
  textureCount: number;
  materialCount: number;
  geometryCount: number;
  buildingFootprintCount: number;
  missingMaterialRefs: string[];
  invalidTextureFilters: string[];
  invalidColorSpaces: string[];
  unregisteredSceneMaterials: string[];
  unusedTextures: string[];
  unusedMaterials: string[];
  unusedGeometries: string[];
}

interface AssetSourceMeta {
  sourcePath: string;
  category: string;
  region: string;
  pivot?: string;
  worldDimensions?: string;
  materialConfig?: string;
}

const TEXTURE_META: Record<string, AssetSourceMeta> = {
  ground_dirt: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'terrain', region: 'shared_outer_plateau', worldDimensions: 'Tile ~8.5x10u (14x12)' },
  ground_hearth: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'terrain', region: 'soul_forge_hearth', worldDimensions: 'Tile 6x6u (5x5)' },
  ground_cemetery: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'terrain', region: 'old_cemetery', worldDimensions: 'Tile 12x12u (4x4)' },
  ground_grove: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'terrain', region: 'mourning_grove', worldDimensions: 'Tile 12x12u (4x4)' },
  ground_pilgrim: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'terrain', region: 'broken_pilgrim_road', worldDimensions: 'Tile 10x10u (4x4)' },
  ground_crypt: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'terrain', region: 'sealed_crypt', worldDimensions: 'Tile 6.4x6.4u (5x5)' },
  ground_chapel: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'terrain', region: 'forgotten_chapel', worldDimensions: 'Tile 7x7u (6x6)' },
  ground_mine: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'terrain', region: 'forgotten_mine', worldDimensions: 'Tile 11x11u (4x4)' },
  ground_decals_atlas: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'decal_atlas', region: 'all_regions', worldDimensions: '4x2 cells (~2.0x2.0u each)' },
  bump_flagstone: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'bump_map', region: 'shared', materialConfig: 'NoColorSpace / NearestFilter' },
  bump_brick: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'bump_map', region: 'shared', materialConfig: 'NoColorSpace / NearestFilter' },
  bump_cobble: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'bump_map', region: 'shared', materialConfig: 'NoColorSpace / NearestFilter' },
  bump_wood: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'bump_map', region: 'shared', materialConfig: 'NoColorSpace / NearestFilter' },
  bump_noise: { sourcePath: 'src/assets/environment/terrain/TerrainAssets.ts', category: 'bump_map', region: 'shared', materialConfig: 'NoColorSpace / NearestFilter' },

  cobble_road: { sourcePath: 'src/assets/environment/roads/RoadAssets.ts', category: 'road', region: 'shared_primary_roads', worldDimensions: 'Width 3.6-4.1u' },
  cobble_forge: { sourcePath: 'src/assets/environment/roads/RoadAssets.ts', category: 'road_floor', region: 'soul_forge_hearth', worldDimensions: 'Octagon r=8.6-9.1u' },
  stone_trail: { sourcePath: 'src/assets/environment/roads/RoadAssets.ts', category: 'road', region: 'shared_secondary_roads', worldDimensions: 'Width 2.5-3.2u' },
  dirt_path: { sourcePath: 'src/assets/environment/roads/RoadAssets.ts', category: 'road', region: 'shared_trails', worldDimensions: 'Width 1.7-2.6u' },
  junction_cobble: { sourcePath: 'src/assets/environment/roads/RoadAssets.ts', category: 'road_junction', region: 'shared_intersections', worldDimensions: 'Diameter 7.3-9.5u' },
  junction_dirt: { sourcePath: 'src/assets/environment/roads/RoadAssets.ts', category: 'road_junction', region: 'shared_intersections', worldDimensions: 'Diameter 5.6-6.9u' },

  vegetation_atlas: { sourcePath: 'src/assets/environment/vegetation/VegetationAssets.ts', category: 'foliage_atlas', region: 'all_regions', worldDimensions: '4x2 crossed-card cells (0.52-1.38u)' },
  dead_bark: { sourcePath: 'src/assets/environment/trees/TreeAssets.ts', category: 'tree_bark', region: 'all_regions', worldDimensions: 'Trees 2.35-4.35u tall' },
  mossy_bark: { sourcePath: 'src/assets/environment/trees/TreeAssets.ts', category: 'tree_bark', region: 'mourning_grove', worldDimensions: 'Trees 3.4-4.35u tall' },
  tree_twigs_alpha: { sourcePath: 'src/assets/environment/trees/TreeAssets.ts', category: 'tree_canopy', region: 'all_regions', worldDimensions: '2.1x1.45u crown card' },
  gravestones_atlas: { sourcePath: 'src/assets/environment/gravestones/GravestoneAssets.ts', category: 'gravestone_atlas', region: 'old_cemetery', worldDimensions: '4x2 cells (0.58-1.64u tall)' },
  mausoleum_gate_alpha: { sourcePath: 'src/assets/environment/cemetery/CemeteryAssets.ts', category: 'architectural_door', region: 'old_cemetery / sealed_crypt', worldDimensions: '1.36x2.05u plane' },

  stone_brick: { sourcePath: 'src/assets/environment/buildings/BuildingAssets.ts', category: 'architecture_stone', region: 'all_regions' },
  gothic_arch_relief: { sourcePath: 'src/assets/environment/buildings/BuildingAssets.ts', category: 'architecture_relief', region: 'old_cemetery / forgotten_chapel / sealed_crypt' },
  cliff_rock: { sourcePath: 'src/assets/environment/buildings/BuildingAssets.ts', category: 'terrain_cliff', region: 'outer_rim / sealed_crypt / forgotten_mine' },
  roof_slate: { sourcePath: 'src/assets/environment/buildings/BuildingAssets.ts', category: 'architecture_roof', region: 'old_cemetery / forgotten_chapel / sealed_crypt' },
  rune_door: { sourcePath: 'src/assets/environment/buildings/BuildingAssets.ts', category: 'architectural_door', region: 'forgotten_chapel / sealed_crypt' },
  chapel_window: { sourcePath: 'src/assets/environment/buildings/BuildingAssets.ts', category: 'architecture_window', region: 'forgotten_chapel' },
  chapel_rose_window: { sourcePath: 'src/assets/environment/buildings/BuildingAssets.ts', category: 'architecture_window', region: 'forgotten_chapel' },
  forge_fire: { sourcePath: 'src/assets/environment/buildings/BuildingAssets.ts', category: 'vfx_emissive', region: 'soul_forge_hearth' },
  quench_water: { sourcePath: 'src/assets/environment/buildings/BuildingAssets.ts', category: 'facility_water', region: 'soul_forge_hearth' },

  crystal_blue: { sourcePath: 'src/assets/environment/mining/MiningAssets.ts', category: 'mineral_crystal', region: 'forgotten_mine' },
  crystal_purple: { sourcePath: 'src/assets/environment/mining/MiningAssets.ts', category: 'mineral_crystal', region: 'sealed_crypt' },
  mineral_ore_rock: { sourcePath: 'src/assets/environment/mining/MiningAssets.ts', category: 'mineral_ore', region: 'forgotten_mine' },

  wood_plank: { sourcePath: 'src/assets/environment/props/PropAssets.ts', category: 'architecture_wood', region: 'all_regions' },
  chest_wood: { sourcePath: 'src/assets/environment/props/PropAssets.ts', category: 'prop', region: 'soul_forge_hearth / broken_pilgrim_road / forgotten_mine' },
  barrel_wood: { sourcePath: 'src/assets/environment/props/PropAssets.ts', category: 'prop', region: 'soul_forge_hearth / broken_pilgrim_road / forgotten_mine' },
  crate_wood: { sourcePath: 'src/assets/environment/props/PropAssets.ts', category: 'prop', region: 'soul_forge_hearth / broken_pilgrim_road / forgotten_mine / mourning_grove' },
  iron_forged: { sourcePath: 'src/assets/environment/props/PropAssets.ts', category: 'metal', region: 'all_regions' },
  urn_clay: { sourcePath: 'src/assets/environment/props/PropAssets.ts', category: 'prop', region: 'all_regions' },
  skull_bone: { sourcePath: 'src/assets/environment/props/PropAssets.ts', category: 'prop', region: 'old_cemetery / sealed_crypt' },
  cobweb_alpha: { sourcePath: 'src/assets/environment/props/PropAssets.ts', category: 'prop_decal', region: 'old_cemetery / forgotten_chapel / sealed_crypt' },
  contact_shadow: { sourcePath: 'src/assets/environment/props/PropAssets.ts', category: 'actor_shadow', region: 'player_entity' },
  moon_disc: { sourcePath: 'src/assets/environment/props/PropAssets.ts', category: 'atmosphere_sky', region: 'global_sky' },
  props_atlas: { sourcePath: 'src/assets/environment/props/PropAssets.ts', category: 'props_atlas', region: 'soul_forge_hearth / broken_pilgrim_road / forgotten_mine' },

  weathered_stone_wall: { sourcePath: 'src/assets/buildings/shared/BuildingShared.ts', category: 'architecture_stone', region: 'all_regions' },
  mossy_grave_stone: { sourcePath: 'src/assets/buildings/shared/BuildingShared.ts', category: 'architecture_stone', region: 'all_regions' },
  aged_timber_wall: { sourcePath: 'src/assets/buildings/shared/BuildingShared.ts', category: 'architecture_wood', region: 'all_regions' },
  timber_frame_plaster: { sourcePath: 'src/assets/buildings/shared/BuildingShared.ts', category: 'architecture_wall', region: 'old_cemetery / forgotten_mine' },
  wood_shingle_roof: { sourcePath: 'src/assets/buildings/shared/BuildingShared.ts', category: 'architecture_roof', region: 'all_regions' },
  mossy_roof_slate: { sourcePath: 'src/assets/buildings/shared/BuildingShared.ts', category: 'architecture_roof', region: 'all_regions' },
  rusted_iron_trim: { sourcePath: 'src/assets/buildings/shared/BuildingShared.ts', category: 'metal', region: 'soul_forge_hearth / broken_pilgrim_road / forgotten_mine' },
  ancient_rune_stone: { sourcePath: 'src/assets/buildings/shared/BuildingShared.ts', category: 'architecture_rune', region: 'mourning_grove / sealed_crypt' },

  forge_sign_emblem: { sourcePath: 'src/assets/buildings/blacksmith/BlacksmithBuildings.ts', category: 'signage', region: 'soul_forge_hearth' },
  cemetery_plaque: { sourcePath: 'src/assets/buildings/cemetery/CemeteryBuildings.ts', category: 'signage', region: 'old_cemetery / broken_pilgrim_road' },
  hollow_bark_tex: { sourcePath: 'src/assets/buildings/grove/GroveBuildings.ts', category: 'tree_bark', region: 'mourning_grove' },
  grove_thatch_moss: { sourcePath: 'src/assets/buildings/grove/GroveBuildings.ts', category: 'architecture_roof', region: 'mourning_grove' },
  pilgrim_canvas_tarp: { sourcePath: 'src/assets/buildings/pilgrim_road/PilgrimRoadBuildings.ts', category: 'architecture_roof', region: 'broken_pilgrim_road' },
  corrugated_iron_roof: { sourcePath: 'src/assets/buildings/mine/MineBuildings.ts', category: 'architecture_roof', region: 'forgotten_mine' },

  ...CharacterAssetRegistry.getTextureMetadata(),
  shadowbound_leather: {
    sourcePath: 'src/assets/character/CharacterMaterialFactory.ts',
    category: 'character',
    region: 'player_entity',
    worldDimensions: 'Worn leather trim, glove, pouch & hammer shaft',
  },
};

function describeTextureDims(tex: THREE.Texture): string {
  const img = tex.image as { width?: number; height?: number } | undefined;
  if (!img || typeof img.width !== 'number' || typeof img.height !== 'number') {
    return 'Procedural/Unknown';
  }
  const rep =
    tex.repeat.x !== 1 || tex.repeat.y !== 1 ? ` (repeat ${tex.repeat.x}x${tex.repeat.y})` : '';
  return `${img.width}x${img.height}px${rep}`;
}

function describeMaterialConfig(mat: THREE.Material): string {
  const parts: string[] = [mat.type];
  if (mat instanceof THREE.MeshStandardMaterial) {
    parts.push(`r=${mat.roughness.toFixed(2)}`, `m=${mat.metalness.toFixed(2)}`);
    if (mat.alphaTest > 0) parts.push(`alphaTest=${mat.alphaTest}`);
    if (mat.bumpMap) parts.push('bump');
    if (mat.emissiveIntensity > 0) parts.push(`emissive=${mat.emissiveIntensity.toFixed(2)}`);
    if (mat.polygonOffset) parts.push(`polyOff=${mat.polygonOffsetFactor}`);
  } else if (mat instanceof THREE.MeshBasicMaterial) {
    if (mat.transparent) parts.push(`alpha=${mat.opacity.toFixed(2)}`);
    if (!mat.depthWrite) parts.push('depthWrite=false');
    if (mat.side === THREE.BackSide) parts.push('BackSide');
  }
  return parts.join(', ');
}

function describeGeometryBounds(geo: THREE.BufferGeometry): string {
  if (!geo.boundingBox) geo.computeBoundingBox();
  const bb = geo.boundingBox;
  if (!bb) return 'Empty';
  const sx = (bb.max.x - bb.min.x).toFixed(2);
  const sy = (bb.max.y - bb.min.y).toFixed(2);
  const sz = (bb.max.z - bb.min.z).toFixed(2);
  return `${sx} x ${sy} x ${sz}u`;
}

function inferPivotRule(geo: THREE.BufferGeometry): string {
  if (!geo.boundingBox) geo.computeBoundingBox();
  const bb = geo.boundingBox;
  if (!bb) return 'unknown';
  if (Math.abs(bb.min.y) < 0.025 && bb.max.y > 0.05) return 'bottom-center (y=0)';
  if (Math.abs(bb.max.y - bb.min.y) < 0.02 && Math.abs(bb.min.y) < 0.02) return 'flat-XZ (y=0)';
  return 'centered';
}

export class AssetRegistry {
  static buildCatalog(assets: AssetManager): AssetRegistryEntry[] {
    const entries: AssetRegistryEntry[] = [];

    for (const [key, tex] of assets.getTextureEntries()) {
      const baseKey = key.replace(/_\d+x\d+$/, '');
      const meta = TEXTURE_META[baseKey];
      const isClone = baseKey !== key;
      entries.push({
        id: `tex:${key}`,
        name: key,
        kind: 'texture',
        sourcePath: meta?.sourcePath ?? 'src/assets/MaterialLibrary.ts',
        category: meta?.category ?? 'texture',
        region: meta?.region ?? 'shared',
        textureDimensions: describeTextureDims(tex),
        worldDimensions: meta?.worldDimensions ?? 'Surface tile',
        pivot: 'UV [0..1]',
        materialConfig: `${tex.colorSpace === THREE.SRGBColorSpace ? 'SRGBColorSpace' : 'NoColorSpace'} / NearestFilter / noMipmaps`,
        status: isClone ? 'cloned_repeat' : 'integrated',
      });
    }

    for (const [key, mat] of assets.getMaterialEntries()) {
      const meta = TEXTURE_META[key];
      const isCharMat = key.startsWith('shadowbound_');
      entries.push({
        id: `mat:${key}`,
        name: key,
        kind: 'material',
        sourcePath: isCharMat
          ? 'src/assets/character/CharacterMaterialFactory.ts'
          : 'src/assets/MaterialLibrary.ts',
        category: meta?.category ?? (isCharMat ? 'character' : 'material'),
        region: meta?.region ?? (isCharMat ? 'player_entity' : 'shared'),
        textureDimensions:
          mat instanceof THREE.MeshStandardMaterial && mat.map
            ? describeTextureDims(mat.map)
            : 'Solid / Emissive',
        worldDimensions: meta?.worldDimensions ?? 'Material shader',
        pivot: 'N/A',
        materialConfig: describeMaterialConfig(mat),
        status: 'integrated',
      });
    }

    for (const [key, geo] of assets.getGeometryEntries()) {
      const isSharedUnit = key.startsWith('unit_') || key.startsWith('bldg_');
      const isCharGeo = key.startsWith('shadowbound_');
      entries.push({
        id: `geo:${key}`,
        name: key,
        kind: 'geometry',
        sourcePath: isCharGeo
          ? 'src/assets/character/CharacterGeometryFactory.ts'
          : 'src/assets/GeometryLibrary.ts',
        category: isCharGeo
          ? 'character'
          : key.startsWith('decal_')
          ? 'decal'
          : key.startsWith('gravestone_') || key.startsWith('grave_') || key.startsWith('cross_')
          ? 'cemetery_prop'
          : key.startsWith('tree_') || key.startsWith('fallen_') || key.startsWith('root_')
          ? 'tree'
          : 'architecture_or_prop',
        region: isCharGeo ? 'player_entity' : 'shared',
        textureDimensions: 'N/A',
        worldDimensions: describeGeometryBounds(geo),
        pivot: inferPivotRule(geo),
        materialConfig: `${geo.attributes.position.count} verts`,
        status: isSharedUnit ? 'shared_unit' : 'integrated',
      });
    }

    for (const fp of BuildingAssetRegistry.getFootprints()) {
      entries.push({
        id: `bldg:${fp.id}`,
        name: fp.name,
        kind: 'building',
        sourcePath: 'src/world/buildings/*',
        category: fp.category,
        region: fp.regionId,
        textureDimensions: 'Multi-material',
        worldDimensions: `${fp.dimensions.width} x ${fp.dimensions.height} x ${fp.dimensions.depth}u`,
        pivot: `ground-placed (y=${fp.position.y})`,
        materialConfig: fp.materials.join(', '),
        status: 'integrated',
      });
    }

    return entries;
  }

  static audit(assets: AssetManager, scene?: THREE.Scene): AssetAuditReport {
    const missingMaterialRefs: string[] = [];
    const invalidTextureFilters: string[] = [];
    const invalidColorSpaces: string[] = [];
    const unregisteredSceneMaterials: string[] = [];

    const registeredMatSet = new Set<THREE.Material>();
    const usedTexSet = new Set<THREE.Texture>();
    const usedMatSet = new Set<THREE.Material>();
    const usedGeoSet = new Set<THREE.BufferGeometry>();

    for (const [key, tex] of assets.getTextureEntries()) {
      if (
        tex.minFilter !== THREE.NearestFilter ||
        tex.magFilter !== THREE.NearestFilter ||
        tex.generateMipmaps !== false
      ) {
        invalidTextureFilters.push(key);
      }
      const isBump = key.startsWith('bump_');
      const expectedCs = isBump ? THREE.NoColorSpace : THREE.SRGBColorSpace;
      if (tex.colorSpace !== expectedCs) {
        invalidColorSpaces.push(key);
      }
    }

    for (const [key, mat] of assets.getMaterialEntries()) {
      registeredMatSet.add(mat);
      if (mat instanceof THREE.MeshStandardMaterial) {
        if (mat.map) usedTexSet.add(mat.map);
        if (mat.bumpMap) usedTexSet.add(mat.bumpMap);
        if (mat.emissiveMap) usedTexSet.add(mat.emissiveMap);
      } else if (mat instanceof THREE.MeshBasicMaterial && mat.map) {
        usedTexSet.add(mat.map);
      }
      if (!mat) missingMaterialRefs.push(key);
    }

    if (scene) {
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
          usedGeoSet.add(obj.geometry);
          const sourceGeos = obj.userData?.sourceGeometries as THREE.BufferGeometry[] | undefined;
          if (Array.isArray(sourceGeos)) {
            for (const sg of sourceGeos) {
              usedGeoSet.add(sg);
            }
          }
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (!m) {
              missingMaterialRefs.push(obj.name || obj.uuid);
              continue;
            }
            usedMatSet.add(m);
            if (!registeredMatSet.has(m)) {
              unregisteredSceneMaterials.push(obj.name || m.name || m.uuid);
            }
            if (m instanceof THREE.MeshStandardMaterial) {
              if (m.map) usedTexSet.add(m.map);
              if (m.bumpMap) usedTexSet.add(m.bumpMap);
              if (m.emissiveMap) usedTexSet.add(m.emissiveMap);
            } else if (m instanceof THREE.MeshBasicMaterial && m.map) {
              usedTexSet.add(m.map);
            }
          }
        }
      });
    }

    const usedBaseTexNames = new Set<string>();
    for (const [k, t] of assets.getTextureEntries()) {
      if (usedTexSet.has(t)) {
        usedBaseTexNames.add(k.replace(/_\d+x\d+$/, ''));
      }
    }

    const unusedTextures = assets
      .getTextureEntries()
      .filter(([k, t]) => !usedTexSet.has(t) && !usedBaseTexNames.has(k))
      .map(([k]) => k);
    const unusedMaterials = scene
      ? assets
          .getMaterialEntries()
          .filter(([, m]) => !usedMatSet.has(m))
          .map(([k]) => k)
      : [];
    const unusedGeometries = scene
      ? assets
          .getGeometryEntries()
          .filter(([, g]) => !usedGeoSet.has(g))
          .map(([k]) => k)
      : [];

    const texEntries = assets.getTextureEntries().length;
    const matEntries = assets.getMaterialEntries().length;
    const geoEntries = assets.getGeometryEntries().length;
    const fpCount = BuildingAssetRegistry.getFootprints().length;

    return {
      totalRegisteredEntries: texEntries + matEntries + geoEntries + fpCount,
      textureCount: texEntries,
      materialCount: matEntries,
      geometryCount: geoEntries,
      buildingFootprintCount: fpCount,
      missingMaterialRefs,
      invalidTextureFilters,
      invalidColorSpaces,
      unregisteredSceneMaterials,
      unusedTextures,
      unusedMaterials,
      unusedGeometries,
    };
  }
}
