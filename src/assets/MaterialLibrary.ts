import * as THREE from 'three';
import { AssetManager } from '../core/AssetManager';
import { PALETTE } from './Palette';

interface GothicShaderOptions {
  ditheredEdge?: boolean;
  enableInkRim?: boolean;
  stepStrength?: number;
}

function applyGothicPixelShader(
  mat: THREE.MeshStandardMaterial,
  options: GothicShaderOptions = {}
): THREE.MeshStandardMaterial {
  const {
    ditheredEdge = false,
    enableInkRim = true,
    stepStrength = 0.46,
  } = options;

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
${ditheredEdge ? 'attribute float aEdgeFade;\nvarying float vEdgeFade;\nvarying vec2 vDitherXZ;' : ''}
varying vec3 vInkNormalView;
varying vec3 vInkViewDir;`
      )
      .replace(
        '#include <defaultnormal_vertex>',
        `#include <defaultnormal_vertex>
vInkNormalView = normalize(transformedNormal);`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vInkViewDir = normalize(-mvPosition.xyz);
${ditheredEdge ? 'vEdgeFade = aEdgeFade;\nvDitherXZ = (modelMatrix * vec4(transformed, 1.0)).xz;' : ''}`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vInkNormalView;
varying vec3 vInkViewDir;
${
  ditheredEdge
    ? `varying float vEdgeFade;
varying vec2 vDitherXZ;

float bayer4x4(vec2 cell) {
  int x = int(mod(cell.x, 4.0));
  int y = int(mod(cell.y, 4.0));
  int idx = x + y * 4;
  if (idx == 0) return 0.0625;
  if (idx == 1) return 0.5625;
  if (idx == 2) return 0.1875;
  if (idx == 3) return 0.6875;
  if (idx == 4) return 0.8125;
  if (idx == 5) return 0.3125;
  if (idx == 6) return 0.9375;
  if (idx == 7) return 0.4375;
  if (idx == 8) return 0.2500;
  if (idx == 9) return 0.7500;
  if (idx == 10) return 0.1250;
  if (idx == 11) return 0.6250;
  if (idx == 12) return 1.0000;
  if (idx == 13) return 0.5000;
  if (idx == 14) return 0.8750;
  return 0.3750;
}`
    : ''
}`
      )
      .replace(
        '#include <alphatest_fragment>',
        ditheredEdge
          ? `#include <alphatest_fragment>
if (vEdgeFade < 0.999) {
  float threshold = bayer4x4(floor(vDitherXZ * 4.0));
  if (vEdgeFade <= threshold) discard;
}`
          : '#include <alphatest_fragment>'
      )
      .replace(
        '#include <dithering_fragment>',
        `// Pixel-art tonal stepping + dark-ink silhouette edge separation
{
  float pxLum = max(dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114)), 0.0005);
  float bands = 9.0;
  float steppedLum = floor(pxLum * bands + 0.38) / bands;
  float lumScale = mix(1.0, clamp(steppedLum / pxLum, 0.65, 1.32), ${stepStrength.toFixed(2)});
  gl_FragColor.rgb *= lumScale;
  ${
    enableInkRim
      ? `float ndotv = clamp(abs(dot(normalize(vInkNormalView), normalize(vInkViewDir))), 0.0, 1.0);
  float inkFactor = smoothstep(0.14, 0.42, ndotv);
  gl_FragColor.rgb = mix(gl_FragColor.rgb * 0.22 + vec3(0.015, 0.024, 0.025), gl_FragColor.rgb, inkFactor);`
      : ''
  }
}
#include <dithering_fragment>`
      );
  };

  mat.customProgramCacheKey = () =>
    `gothic_px_v2_${ditheredEdge ? 'dither' : 'solid'}_${enableInkRim ? 'ink' : 'flat'}_${stepStrength}`;
  return mat;
}

function createDitheredGroundMaterial(
  map: THREE.Texture,
  bumpMap: THREE.Texture | undefined,
  roughness: number,
  metalness: number,
  bumpScale = 0.08
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale,
    roughness,
    metalness,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  return applyGothicPixelShader(mat, {
    ditheredEdge: true,
    enableInkRim: false,
    stepStrength: 0.35,
  });
}

export class MaterialLibrary {
  static buildAll(assets: AssetManager): void {
    const tex = (key: string, rx = 1, ry = 1): THREE.Texture => {
      const base = assets.getTexture(key)!;
      if (rx === 1 && ry === 1) return base;
      const cloned = base.clone();
      cloned.repeat.set(rx, ry);
      cloned.needsUpdate = true;
      assets.registerTexture(`${key}_${rx}x${ry}`, cloned);
      return cloned;
    };

    const optTex = (key: string, rx = 1, ry = 1): THREE.Texture | undefined => {
      if (!assets.getTexture(key)) return undefined;
      return tex(key, rx, ry);
    };

    // Base neutral plateau ground
    assets.registerMaterial(
      'ground_dirt',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('ground_dirt', 14, 12),
          bumpMap: optTex('bump_noise', 14, 12),
          bumpScale: 0.06,
          roughness: 0.96,
          metalness: 0.02,
        }),
        { enableInkRim: false, stepStrength: 0.32 }
      )
    );

    // 7 Region-specific ground materials with world-space Bayer pixel-dithered borders + beveled stone bump
    assets.registerMaterial(
      'ground_hearth',
      createDitheredGroundMaterial(
        tex('ground_hearth', 5, 5),
        optTex('bump_flagstone', 5, 5),
        0.84,
        0.08,
        0.11
      )
    );
    assets.registerMaterial(
      'ground_cemetery',
      createDitheredGroundMaterial(
        tex('ground_cemetery', 4, 4),
        optTex('bump_noise', 4, 4),
        0.93,
        0.03,
        0.07
      )
    );
    assets.registerMaterial(
      'ground_grove',
      createDitheredGroundMaterial(
        tex('ground_grove', 4, 4),
        optTex('bump_noise', 4, 4),
        0.95,
        0.02,
        0.07
      )
    );
    assets.registerMaterial(
      'ground_pilgrim',
      createDitheredGroundMaterial(
        tex('ground_pilgrim', 4, 4),
        optTex('bump_noise', 4, 4),
        0.94,
        0.03,
        0.08
      )
    );
    assets.registerMaterial(
      'ground_crypt',
      createDitheredGroundMaterial(
        tex('ground_crypt', 5, 5),
        optTex('bump_flagstone', 5, 5),
        0.84,
        0.08,
        0.12
      )
    );
    assets.registerMaterial(
      'ground_chapel',
      createDitheredGroundMaterial(
        tex('ground_chapel', 6, 6),
        optTex('bump_flagstone', 6, 6),
        0.84,
        0.06,
        0.12
      )
    );
    assets.registerMaterial(
      'ground_mine',
      createDitheredGroundMaterial(
        tex('ground_mine', 4, 4),
        optTex('bump_noise', 4, 4),
        0.92,
        0.06,
        0.09
      )
    );

    // Curved Road Ribbons & Junctions (alphaTest preserves crisp organic pixel-art edges)
    assets.registerMaterial(
      'cobble_road',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('cobble_road', 1, 1),
          bumpMap: optTex('bump_cobble', 1, 1),
          bumpScale: 0.1,
          roughness: 0.82,
          metalness: 0.06,
          alphaTest: 0.25,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
        { enableInkRim: false, stepStrength: 0.36 }
      )
    );

    assets.registerMaterial(
      'stone_trail',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('stone_trail', 1, 1),
          bumpMap: optTex('bump_cobble', 1, 1),
          bumpScale: 0.09,
          roughness: 0.88,
          metalness: 0.04,
          alphaTest: 0.25,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
        { enableInkRim: false, stepStrength: 0.36 }
      )
    );

    assets.registerMaterial(
      'dirt_path',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('dirt_path', 1, 1),
          bumpMap: optTex('bump_noise', 1, 1),
          bumpScale: 0.06,
          roughness: 0.94,
          metalness: 0.02,
          alphaTest: 0.25,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
        { enableInkRim: false, stepStrength: 0.3 }
      )
    );

    assets.registerMaterial(
      'junction_cobble',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('junction_cobble', 1, 1),
          roughness: 0.82,
          metalness: 0.06,
          alphaTest: 0.25,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
        { enableInkRim: false, stepStrength: 0.36 }
      )
    );

    assets.registerMaterial(
      'junction_dirt',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('junction_dirt', 1, 1),
          roughness: 0.94,
          metalness: 0.02,
          alphaTest: 0.25,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
        { enableInkRim: false, stepStrength: 0.3 }
      )
    );

    assets.registerMaterial(
      'cobble_forge',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('cobble_forge', 4, 4),
          bumpMap: optTex('bump_flagstone', 4, 4),
          bumpScale: 0.12,
          roughness: 0.76,
          metalness: 0.12,
        }),
        { enableInkRim: false, stepStrength: 0.38 }
      )
    );

    assets.registerMaterial(
      'stone_brick',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('stone_brick', 1, 1),
          bumpMap: optTex('bump_brick', 1, 1),
          bumpScale: 0.12,
          roughness: 0.84,
          metalness: 0.08,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'stone_brick_tiled',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('stone_brick', 2, 2),
          bumpMap: optTex('bump_brick', 2, 2),
          bumpScale: 0.12,
          roughness: 0.84,
          metalness: 0.08,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'gothic_arch_relief',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('gothic_arch_relief', 1, 1),
          bumpMap: optTex('bump_brick', 1, 1),
          bumpScale: 0.11,
          roughness: 0.85,
          metalness: 0.06,
        }),
        { enableInkRim: true, stepStrength: 0.45 }
      )
    );

    assets.registerMaterial(
      'cliff_rock',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('cliff_rock', 2, 2),
          bumpMap: optTex('bump_noise', 2, 2),
          bumpScale: 0.14,
          roughness: 0.94,
          metalness: 0.05,
        }),
        { enableInkRim: true, stepStrength: 0.5 }
      )
    );

    assets.registerMaterial(
      'wood_plank',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('wood_plank', 1, 1),
          bumpMap: optTex('bump_wood', 1, 1),
          bumpScale: 0.08,
          roughness: 0.88,
          metalness: 0.04,
        }),
        { enableInkRim: true, stepStrength: 0.45 }
      )
    );

    assets.registerMaterial(
      'chest_wood',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('chest_wood', 1, 1),
          roughness: 0.78,
          metalness: 0.25,
        }),
        { enableInkRim: true, stepStrength: 0.45 }
      )
    );

    assets.registerMaterial(
      'iron_forged',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('iron_forged', 1, 1),
          roughness: 0.36,
          metalness: 0.82,
        }),
        { enableInkRim: true, stepStrength: 0.4 }
      )
    );

    assets.registerMaterial(
      'steel_anvil',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          color: PALETTE.steelLight,
          roughness: 0.28,
          metalness: 0.86,
        }),
        { enableInkRim: true, stepStrength: 0.42 }
      )
    );

    assets.registerMaterial(
      'ingot_iron',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          color: 0x5c6b78,
          roughness: 0.32,
          metalness: 0.85,
        }),
        { enableInkRim: true, stepStrength: 0.42 }
      )
    );

    assets.registerMaterial(
      'ore_pile',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          color: 0x222c33,
          roughness: 0.88,
          metalness: 0.18,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'roof_slate',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('roof_slate', 2, 2),
          bumpMap: optTex('bump_flagstone', 2, 2),
          bumpScale: 0.1,
          roughness: 0.8,
          metalness: 0.1,
        }),
        { enableInkRim: true, stepStrength: 0.5 }
      )
    );

    assets.registerMaterial(
      'dead_bark',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('dead_bark', 1, 2),
          bumpMap: optTex('bump_wood', 1, 2),
          bumpScale: 0.1,
          roughness: 0.95,
          metalness: 0.02,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'root_gnarled',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          color: 0x452d1d,
          roughness: 0.92,
          metalness: 0.02,
        }),
        { enableInkRim: true, stepStrength: 0.5 }
      )
    );

    assets.registerMaterial(
      'moss_stone',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          color: 0x22362e,
          roughness: 0.94,
          metalness: 0.02,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'grave_soil',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          color: 0x2c211b,
          roughness: 0.96,
          metalness: 0.0,
        }),
        { enableInkRim: true, stepStrength: 0.4 }
      )
    );

    assets.registerMaterial(
      'urn_clay',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('urn_clay', 1, 1),
          roughness: 0.88,
          metalness: 0.05,
        }),
        { enableInkRim: true, stepStrength: 0.5 }
      )
    );

    assets.registerMaterial(
      'skull_bone',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('skull_bone', 1, 1),
          roughness: 0.82,
          metalness: 0.04,
        }),
        { enableInkRim: true, stepStrength: 0.5 }
      )
    );

    assets.registerMaterial(
      'candle_wax',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          color: 0xd9cbb2,
          emissive: 0x5c3614,
          emissiveIntensity: 0.35,
          roughness: 0.72,
          metalness: 0.0,
        }),
        { enableInkRim: true, stepStrength: 0.45 }
      )
    );

    assets.registerMaterial(
      'candle_flame',
      new THREE.MeshBasicMaterial({
        color: 0xffdf7a,
      })
    );

    assets.registerMaterial(
      'cobweb_alpha',
      new THREE.MeshStandardMaterial({
        map: tex('cobweb_alpha', 1, 1),
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.9,
        depthWrite: true,
      })
    );

    assets.registerMaterial(
      'rune_door',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('rune_door'),
          emissive: PALETTE.arcanePurple,
          emissiveMap: assets.getTexture('rune_door'),
          emissiveIntensity: 0.75,
          roughness: 0.72,
          metalness: 0.18,
        }),
        { enableInkRim: true, stepStrength: 0.42 }
      )
    );

    assets.registerMaterial(
      'chapel_window',
      new THREE.MeshStandardMaterial({
        map: assets.getTexture('chapel_window'),
        emissive: 0xd8b4fe,
        emissiveMap: assets.getTexture('chapel_window'),
        emissiveIntensity: 0.85,
        roughness: 0.35,
        metalness: 0.1,
      })
    );

    assets.registerMaterial(
      'crystal_blue',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('crystal_blue'),
          emissive: PALETTE.crystalBlue,
          emissiveMap: assets.getTexture('crystal_blue'),
          emissiveIntensity: 0.65,
          roughness: 0.24,
          metalness: 0.25,
        }),
        { enableInkRim: true, stepStrength: 0.4 }
      )
    );

    assets.registerMaterial(
      'forge_fire',
      new THREE.MeshStandardMaterial({
        map: assets.getTexture('forge_fire'),
        emissive: PALETTE.forgeOrange,
        emissiveIntensity: 2.15,
        roughness: 0.4,
        metalness: 0.0,
      })
    );

    assets.registerMaterial(
      'lantern_warm',
      new THREE.MeshStandardMaterial({
        color: PALETTE.forgeAmber,
        emissive: PALETTE.forgeOrange,
        emissiveIntensity: 1.95,
        roughness: 0.3,
      })
    );

    assets.registerMaterial(
      'lantern_cyan',
      new THREE.MeshStandardMaterial({
        color: PALETTE.soulCyan,
        emissive: PALETTE.spectralTeal,
        emissiveIntensity: 1.55,
        roughness: 0.3,
      })
    );

    assets.registerMaterial(
      'lantern_purple',
      new THREE.MeshStandardMaterial({
        color: PALETTE.arcaneMagenta,
        emissive: PALETTE.arcanePurple,
        emissiveIntensity: 1.65,
        roughness: 0.3,
      })
    );

    assets.registerMaterial(
      'lock_barrier',
      new THREE.MeshBasicMaterial({
        color: PALETTE.arcaneMagenta,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );

    assets.registerMaterial(
      'tunnel_void_dark',
      new THREE.MeshBasicMaterial({
        color: 0x05040a,
      })
    );

    assets.registerMaterial(
      'ink_outline_backside',
      new THREE.MeshBasicMaterial({
        color: 0x070a0b,
        side: THREE.BackSide,
      })
    );

    assets.registerMaterial(
      'player_boot',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          color: 0x161214,
          roughness: 0.9,
          metalness: 0.15,
        }),
        { enableInkRim: true, stepStrength: 0.45 }
      )
    );

    assets.registerMaterial(
      'moon_disc',
      new THREE.MeshBasicMaterial({
        map: assets.getTexture('moon_disc'),
        transparent: true,
        depthWrite: false,
        fog: false,
      })
    );

    assets.registerMaterial(
      'contact_shadow',
      new THREE.MeshBasicMaterial({
        map: assets.getTexture('contact_shadow'),
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
      })
    );

    assets.registerMaterial(
      'player_face',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('player_face'),
          roughness: 0.52,
          metalness: 0.32,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'player_apron',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('player_apron'),
          roughness: 0.78,
          metalness: 0.12,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'player_tunic',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('player_tunic'),
          roughness: 0.82,
          metalness: 0.1,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'player_helmet',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('player_helmet'),
          roughness: 0.38,
          metalness: 0.72,
        }),
        { enableInkRim: true, stepStrength: 0.45 }
      )
    );

    // Phase 1.3 Environment Production Materials
    assets.registerMaterial(
      'ground_decals_atlas',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('ground_decals_atlas'),
          alphaTest: 0.35,
          roughness: 0.92,
          metalness: 0.04,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
        }),
        { enableInkRim: false, stepStrength: 0.25 }
      )
    );

    assets.registerMaterial(
      'vegetation_atlas',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('vegetation_atlas'),
          alphaTest: 0.35,
          side: THREE.DoubleSide,
          roughness: 0.92,
          metalness: 0.02,
        }),
        { enableInkRim: false, stepStrength: 0.26 }
      )
    );

    assets.registerMaterial(
      'vegetation_mushroom',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('vegetation_atlas'),
          alphaTest: 0.35,
          side: THREE.DoubleSide,
          emissive: 0x6b21a8,
          emissiveIntensity: 0.42,
          roughness: 0.55,
          metalness: 0.05,
        }),
        { enableInkRim: false, stepStrength: 0.22 }
      )
    );

    assets.registerMaterial(
      'tree_twigs_alpha',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('tree_twigs_alpha'),
          alphaTest: 0.35,
          side: THREE.DoubleSide,
          roughness: 0.94,
          metalness: 0.02,
        }),
        { enableInkRim: false, stepStrength: 0.26 }
      )
    );

    assets.registerMaterial(
      'mossy_bark',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('mossy_bark', 1, 2),
          bumpMap: optTex('bump_wood', 1, 2),
          bumpScale: 0.1,
          roughness: 0.95,
          metalness: 0.02,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'gravestones_atlas',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('gravestones_atlas'),
          bumpMap: optTex('bump_flagstone', 1, 1),
          bumpScale: 0.1,
          roughness: 0.85,
          metalness: 0.08,
        }),
        { enableInkRim: true, stepStrength: 0.46 }
      )
    );

    assets.registerMaterial(
      'mausoleum_gate_alpha',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('mausoleum_gate_alpha'),
          alphaTest: 0.35,
          side: THREE.DoubleSide,
          roughness: 0.42,
          metalness: 0.78,
        }),
        { enableInkRim: false, stepStrength: 0.32 }
      )
    );

    assets.registerMaterial(
      'props_atlas',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('props_atlas'),
          alphaTest: 0.35,
          side: THREE.DoubleSide,
          roughness: 0.65,
          metalness: 0.25,
        }),
        { enableInkRim: false, stepStrength: 0.28 }
      )
    );

    assets.registerMaterial(
      'barrel_wood',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('barrel_wood'),
          bumpMap: optTex('bump_wood', 1, 1),
          bumpScale: 0.08,
          roughness: 0.84,
          metalness: 0.14,
        }),
        { enableInkRim: true, stepStrength: 0.45 }
      )
    );

    assets.registerMaterial(
      'crate_wood',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('crate_wood'),
          bumpMap: optTex('bump_wood', 1, 1),
          bumpScale: 0.08,
          roughness: 0.86,
          metalness: 0.1,
        }),
        { enableInkRim: true, stepStrength: 0.45 }
      )
    );

    assets.registerMaterial(
      'bellows_leather',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          color: 0x633320,
          roughness: 0.82,
          metalness: 0.08,
        }),
        { enableInkRim: true, stepStrength: 0.45 }
      )
    );

    assets.registerMaterial(
      'quench_water',
      new THREE.MeshStandardMaterial({
        map: assets.getTexture('quench_water'),
        emissive: 0x0e7490,
        emissiveIntensity: 0.42,
        roughness: 0.22,
        metalness: 0.2,
      })
    );

    assets.registerMaterial(
      'chapel_rose_window',
      new THREE.MeshStandardMaterial({
        map: assets.getTexture('chapel_rose_window'),
        emissive: 0xd8b4fe,
        emissiveMap: assets.getTexture('chapel_rose_window'),
        emissiveIntensity: 0.82,
        roughness: 0.34,
        metalness: 0.1,
      })
    );

    assets.registerMaterial(
      'crystal_purple',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('crystal_purple'),
          emissive: PALETTE.arcanePurple,
          emissiveMap: assets.getTexture('crystal_purple'),
          emissiveIntensity: 0.78,
          roughness: 0.24,
          metalness: 0.25,
        }),
        { enableInkRim: true, stepStrength: 0.4 }
      )
    );

    assets.registerMaterial(
      'mineral_ore_rock',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('mineral_ore_rock'),
          bumpMap: optTex('bump_noise', 1, 1),
          bumpScale: 0.12,
          roughness: 0.88,
          metalness: 0.24,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    // Phase 1.3.4 Building & Landmark Production Materials
    assets.registerMaterial(
      'weathered_stone_wall',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('weathered_stone_wall', 2, 2),
          bumpMap: optTex('bump_brick', 2, 2),
          bumpScale: 0.12,
          roughness: 0.86,
          metalness: 0.06,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'mossy_grave_stone',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('mossy_grave_stone', 1, 1),
          bumpMap: optTex('bump_brick', 1, 1),
          bumpScale: 0.12,
          roughness: 0.88,
          metalness: 0.05,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'aged_timber_wall',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('aged_timber_wall', 1, 1),
          bumpMap: optTex('bump_wood', 1, 1),
          bumpScale: 0.09,
          roughness: 0.88,
          metalness: 0.05,
        }),
        { enableInkRim: true, stepStrength: 0.46 }
      )
    );

    assets.registerMaterial(
      'timber_frame_plaster',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('timber_frame_plaster', 1, 1),
          roughness: 0.9,
          metalness: 0.04,
        }),
        { enableInkRim: true, stepStrength: 0.44 }
      )
    );

    assets.registerMaterial(
      'wood_shingle_roof',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('wood_shingle_roof', 2, 2),
          bumpMap: optTex('bump_flagstone', 2, 2),
          bumpScale: 0.1,
          roughness: 0.85,
          metalness: 0.04,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'mossy_roof_slate',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('mossy_roof_slate', 2, 2),
          bumpMap: optTex('bump_flagstone', 2, 2),
          bumpScale: 0.1,
          roughness: 0.84,
          metalness: 0.08,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'rusted_iron_trim',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('rusted_iron_trim', 1, 1),
          roughness: 0.56,
          metalness: 0.68,
        }),
        { enableInkRim: true, stepStrength: 0.44 }
      )
    );

    assets.registerMaterial(
      'ancient_rune_stone',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('ancient_rune_stone'),
          emissive: PALETTE.arcanePurple,
          emissiveMap: assets.getTexture('ancient_rune_stone'),
          emissiveIntensity: 0.62,
          roughness: 0.72,
          metalness: 0.16,
        }),
        { enableInkRim: true, stepStrength: 0.44 }
      )
    );

    assets.registerMaterial(
      'forge_sign_emblem',
      new THREE.MeshStandardMaterial({
        map: assets.getTexture('forge_sign_emblem'),
        emissive: 0xd97706,
        emissiveMap: assets.getTexture('forge_sign_emblem'),
        emissiveIntensity: 0.38,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.55,
        metalness: 0.4,
      })
    );

    assets.registerMaterial(
      'cemetery_plaque',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: assets.getTexture('cemetery_plaque'),
          roughness: 0.85,
          metalness: 0.05,
        }),
        { enableInkRim: false, stepStrength: 0.36 }
      )
    );

    assets.registerMaterial(
      'hollow_bark_tex',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('hollow_bark_tex', 1, 2),
          bumpMap: optTex('bump_wood', 1, 2),
          bumpScale: 0.11,
          roughness: 0.94,
          metalness: 0.03,
        }),
        { enableInkRim: true, stepStrength: 0.48 }
      )
    );

    assets.registerMaterial(
      'grove_thatch_moss',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('grove_thatch_moss', 2, 2),
          roughness: 0.92,
          metalness: 0.02,
        }),
        { enableInkRim: true, stepStrength: 0.46 }
      )
    );

    assets.registerMaterial(
      'pilgrim_canvas_tarp',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('pilgrim_canvas_tarp', 2, 2),
          roughness: 0.9,
          metalness: 0.02,
        }),
        { enableInkRim: true, stepStrength: 0.42 }
      )
    );

    assets.registerMaterial(
      'corrugated_iron_roof',
      applyGothicPixelShader(
        new THREE.MeshStandardMaterial({
          map: tex('corrugated_iron_roof', 2, 2),
          roughness: 0.62,
          metalness: 0.58,
        }),
        { enableInkRim: true, stepStrength: 0.46 }
      )
    );
  }
}
