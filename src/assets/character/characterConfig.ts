export const CHARACTER_ID = 'the_shadowbound' as const;

export const CHARACTER_TEXTURE_KEYS = {
  face: 'shadowbound_face',
  faceEmissive: 'shadowbound_face_emissive',
  hood: 'shadowbound_hood',
  apron: 'shadowbound_apron',
  cloak: 'shadowbound_cloak',
  cursedArm: 'shadowbound_cursed_arm',
  cursedArmEmissive: 'shadowbound_cursed_arm_emissive',
  iron: 'shadowbound_iron',
  tunic: 'shadowbound_tunic',
  trousers: 'shadowbound_trousers',
  boots: 'shadowbound_boots',
  hammer: 'shadowbound_hammer',
} as const;

export const CHARACTER_TEXTURE_SPECS: Record<
  (typeof CHARACTER_TEXTURE_KEYS)[keyof typeof CHARACTER_TEXTURE_KEYS],
  { size: 16 | 32; isColor: boolean; description: string }
> = {
  shadowbound_face: { size: 32, isColor: true, description: '32x32 deep hood void cavity with narrow violet eyes' },
  shadowbound_face_emissive: { size: 32, isColor: true, description: '32x32 masked violet eye glow map' },
  shadowbound_hood: { size: 32, isColor: true, description: '32x32 ash-black pointed cloth hood & neck cowl folds' },
  shadowbound_apron: { size: 32, isColor: true, description: '32x32 stitched smith leather apron, cross-strap, belt, buckle & tongs' },
  shadowbound_cloak: { size: 32, isColor: true, description: '32x32 tattered short mantle & back cloth folds' },
  shadowbound_cursed_arm: { size: 32, isColor: true, description: '32x32 charred obsidian left arm with runes & violet corruption veins' },
  shadowbound_cursed_arm_emissive: { size: 32, isColor: true, description: '32x32 masked rune & vein emissive map' },
  shadowbound_iron: { size: 16, isColor: true, description: '16x16 segmented weathered iron pauldron & bracer plates' },
  shadowbound_tunic: { size: 16, isColor: true, description: '16x16 dark ash-slate layered tunic sleeve & torso sides' },
  shadowbound_trousers: { size: 16, isColor: true, description: '16x16 tucked dark slate cloth trousers' },
  shadowbound_boots: { size: 16, isColor: true, description: '16x16 cuffed worn leather boots & dark sole' },
  shadowbound_hammer: { size: 16, isColor: true, description: '16x16 compact iron hammer head with ember-copper strike face' },
};

export const CHARACTER_MATERIAL_KEYS = {
  hood: 'shadowbound_hood',
  face: 'shadowbound_face',
  tunicCloak: 'shadowbound_tunic_cloak',
  tunic: 'shadowbound_tunic',
  apronBelt: 'shadowbound_apron_belt',
  ironArmor: 'shadowbound_iron_armor',
  cursedArm: 'shadowbound_cursed_arm',
  hammer: 'shadowbound_hammer',
  trousers: 'shadowbound_trousers',
  boots: 'shadowbound_boots',
  leatherTrim: 'shadowbound_leather',
  // Reused from existing world MaterialLibrary:
  contactShadow: 'contact_shadow',
  inkOutline: 'ink_outline_backside',
} as const;

export const CHARACTER_GEOMETRY_KEYS = {
  contactShadow: 'shadowbound_contact_shadow',
  legTrouser: 'shadowbound_leg_trouser',
  legBoot: 'shadowbound_leg_boot',
  torso: 'shadowbound_torso',
  apronHem: 'shadowbound_apron_hem',
  beltBand: 'shadowbound_belt_band',
  beltBuckle: 'shadowbound_belt_buckle',
  beltRing: 'shadowbound_belt_ring',
  beltTongs: 'shadowbound_belt_tongs',
  beltPouch: 'shadowbound_belt_pouch',
  neckCowl: 'shadowbound_neck_cowl',
  cloakBack: 'shadowbound_cloak_back',
  cloakShoulderCap: 'shadowbound_cloak_shoulder_cap',
  headHood: 'shadowbound_head_hood',
  hoodCrownPeak: 'shadowbound_hood_crown_peak',
  hoodBrow: 'shadowbound_hood_brow',
  hoodTail: 'shadowbound_hood_tail',
  pauldronUpper: 'shadowbound_pauldron_upper',
  pauldronLower: 'shadowbound_pauldron_lower',
  pauldronBoss: 'shadowbound_pauldron_boss',
  armSleeve: 'shadowbound_arm_sleeve',
  armBracer: 'shadowbound_arm_bracer',
  armGlove: 'shadowbound_arm_glove',
  cursedArm: 'shadowbound_cursed_arm',
  cursedHand: 'shadowbound_cursed_hand',
  hammerHandle: 'shadowbound_hammer_handle',
  hammerPommel: 'shadowbound_hammer_pommel',
  hammerHead: 'shadowbound_hammer_head',
  hammerStrikeTrim: 'shadowbound_hammer_strike_trim',
} as const;

/**
 * Revised heroic proportions calibrated to THE SHADOWBOUND concept art & courtyard props
 * (0.62u chest, 0.86u workbench, 0.90u barrel, 1.08u anvil):
 * Total Height: 2.00u (32px at 16 px/u) | Shoulder Span: ~1.04u | Forward: +Z | Ground pivot: (0, 0, 0)
 * Head ~22% | Torso ~33.3% | Legs ~37% | Clear trouser separation between apron & boots
 */
export const CHARACTER_DIMENSIONS = {
  totalHeight: 2.0,
  shoulderSpan: 1.04,
  colliderRadius: 0.52,
  contactShadowSize: 1.62,
  hipY: 0.74,
  hipOffsetX: 0.172,
  shoulderY: 1.345,
  shoulderOffsetX: 0.38,
  legTrouser: { w: 0.226, h: 0.415, d: 0.238, offsetY: -0.208 },
  legBoot: { w: 0.244, h: 0.336, d: 0.28, offsetY: -0.572 },
  torso: { w: 0.548, h: 0.666, d: 0.357, centerY: 1.072 },
  apronHem: { w: 0.393, h: 0.166, d: 0.043, pos: [0, 0.69, 0.173] as const },
  beltBand: { w: 0.565, h: 0.095, d: 0.387, centerY: 0.88 },
  beltBuckle: { w: 0.113, h: 0.105, d: 0.043, pos: [0, 0.88, 0.202] as const },
  beltRing: { w: 0.083, h: 0.083, d: 0.042, pos: [-0.292, 0.833, 0.071] as const },
  beltTongs: { w: 0.069, h: 0.238, d: 0.042, pos: [0.131, 0.81, 0.202] as const },
  beltPouch: { w: 0.113, h: 0.172, d: 0.19, pos: [0.321, 0.821, 0.024] as const },
  neckCowl: { w: 0.512, h: 0.131, d: 0.393, pos: [0, 1.417, -0.012] as const },
  cloakBack: { w: 0.595, h: 0.643, d: 0.089, pos: [0, 1.071, -0.208] as const, rotX: -0.08 },
  cloakShoulderCap: { w: 0.202, h: 0.107, d: 0.298, pos: [0.327, 1.369, -0.012] as const, rotZ: -0.22 },
  headHood: { w: 0.428, h: 0.44, d: 0.428, centerY: 1.696 },
  hoodCrownPeak: { w: 0.262, h: 0.09, d: 0.274, pos: [0, 1.955, -0.036] as const },
  hoodBrow: { w: 0.44, h: 0.06, d: 0.065, pos: [0, 1.899, 0.196] as const },
  hoodTail: { w: 0.226, h: 0.202, d: 0.214, pos: [0, 1.81, -0.25] as const, rotX: 0.48 },
  pauldronUpper: { w: 0.25, h: 0.131, d: 0.333, pos: [-0.381, 1.423, 0] as const, rotZ: 0.18 },
  pauldronLower: { w: 0.226, h: 0.101, d: 0.286, pos: [-0.411, 1.327, 0] as const, rotZ: 0.22 },
  pauldronBoss: { w: 0.086, h: 0.086, d: 0.069, pos: [-0.304, 1.387, 0.167] as const },
  armSleeve: { w: 0.173, h: 0.321, d: 0.19, offsetY: -0.143 },
  armBracer: { w: 0.196, h: 0.214, d: 0.214, offsetY: -0.381 },
  armGlove: { w: 0.173, h: 0.131, d: 0.185, offsetY: -0.53, offsetZ: 0.012 },
  cursedArm: { w: 0.179, h: 0.512, d: 0.196, offsetY: -0.232 },
  cursedHand: { w: 0.173, h: 0.131, d: 0.185, offsetY: -0.524, offsetZ: 0.024 },
  hammerHandle: { w: 0.067, h: 0.067, d: 0.595, pos: [0.077, -0.551, 0.195] as const, rotY: 0.42, rotX: 0.16 },
  hammerPommel: { w: 0.088, h: 0.088, d: 0.054, pos: [-0.044, -0.508, -0.073] as const, rotY: 0.42, rotX: 0.16 },
  hammerHead: { w: 0.262, h: 0.167, d: 0.167, pos: [0.189, -0.592, 0.442] as const, rotY: 0.42, rotX: 0.16 },
  hammerStrikeTrim: { w: 0.095, h: 0.185, d: 0.185, pos: [0.189, -0.592, 0.442] as const, rotY: 0.42, rotX: 0.16 },
} as const;
