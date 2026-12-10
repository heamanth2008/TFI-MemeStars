import type { FighterId } from '../engine/Types'

/**
 * Visual properties mapped by FighterId instead of roster index.
 * This replaces the index-based logic in FighterRig.ts for better maintainability.
 */

export interface FighterVisualProps {
  /** Skin tone variation */
  skinTone: number // 0-3
  /** Whether this fighter has the deputy/alt palette */
  hasDeputyPalette: boolean
  /** Pants color variant */
  pantsVariant: number // 0=dark, 1=light, 2=medium, 3=white
  /** Whether fighter wears armor */
  hasArmor: boolean
  /** Whether fighter wears glasses */
  hasGlasses: boolean
  /** Whether fighter has beard */
  hasBeard: boolean
  /** Dhoti/lungi wrap style: 0=none, 1=blue, 2=white, 3=gold */
  dhotiStyle: number
  /** Shirt/tie style: 0=none, 1=shirt+tie */
  shirtTieStyle: number
  /** Scarf/shawl style: 0=none, 1=gamcha(orange), 2=pink, 3=gold */
  scarfStyle: number
  /** Hair color variant */
  hairColorVariant: number // 0=dark, 1=purple, 2=light, 3=gold
  /** Special head accessory */
  headAccessory: number // 0=none, 1=gold crown
  /** Held prop type for special moves */
  heldPropType: number // 0=none, 1=staff, 2=tablet, 3=milkcan, 4=glyph
}

export const FIGHTER_VISUAL_PROPS: Record<FighterId, FighterVisualProps> = {
  ledger_lallu: {
    skinTone: 0,
    hasDeputyPalette: false,
    pantsVariant: 0,
    hasArmor: false,
    hasGlasses: true,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 1, // staff/satchel
  },
  granite_gopal: {
    skinTone: 1,
    hasDeputyPalette: false,
    pantsVariant: 2,
    hasArmor: false,
    hasGlasses: false,
    hasBeard: true,
    dhotiStyle: 1, // blue
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 0,
  },
  orchard_outrider: {
    skinTone: 2,
    hasDeputyPalette: false,
    pantsVariant: 1,
    hasArmor: false,
    hasGlasses: false,
    hasBeard: true,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 1, // gamcha/orange
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 1, // axe
  },
  quiet_quartermaster: {
    skinTone: 3,
    hasDeputyPalette: false,
    pantsVariant: 0,
    hasArmor: false,
    hasGlasses: true,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 1, // shirt+tie
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 1, // rifle
  },
  tiffin_tempest: {
    skinTone: 0,
    hasDeputyPalette: false,
    pantsVariant: 2,
    hasArmor: false,
    hasGlasses: false,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 1, // ladle
  },
  meter_maharaja: {
    skinTone: 1,
    hasDeputyPalette: true, // Deputy Power skin at palette 3
    pantsVariant: 1,
    hasArmor: false,
    hasGlasses: true,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 1, // gamcha/orange
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 1, // mic
  },
  rivet_rani: {
    skinTone: 2,
    hasDeputyPalette: false,
    pantsVariant: 2,
    hasArmor: true,
    hasGlasses: false,
    hasBeard: true,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 1, // sword/bull
  },
  monsoon_marshal: {
    skinTone: 3,
    hasDeputyPalette: false,
    pantsVariant: 0,
    hasArmor: false,
    hasGlasses: true,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 1, // veena
  },
  carnival_comet: {
    skinTone: 0,
    hasDeputyPalette: false,
    pantsVariant: 1,
    hasArmor: false,
    hasGlasses: true,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 1, // purple
    headAccessory: 0,
    heldPropType: 1, // auto/scooter
  },
  lantern_lad: {
    skinTone: 1,
    hasDeputyPalette: false,
    pantsVariant: 0,
    hasArmor: false,
    hasGlasses: false,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 1, // banana
  },
  deadline_dev: {
    skinTone: 2,
    hasDeputyPalette: false,
    pantsVariant: 1,
    hasArmor: false,
    hasGlasses: true,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 2, // printer/tablet
  },
  pocket_pavan: {
    skinTone: 3,
    hasDeputyPalette: false,
    pantsVariant: 1,
    hasArmor: false,
    hasGlasses: false,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 2, // pot/snack
  },
  retake_raja: {
    skinTone: 0,
    hasDeputyPalette: false,
    pantsVariant: 0,
    hasArmor: false,
    hasGlasses: false,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 3, // slate/clapper
  },
  ticket_titan: {
    skinTone: 1,
    hasDeputyPalette: false,
    pantsVariant: 2,
    hasArmor: true,
    hasGlasses: false,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 1, // gold crown
    heldPropType: 1, // reel
  },
  dryland_dada: {
    skinTone: 2,
    hasDeputyPalette: false,
    pantsVariant: 2,
    hasArmor: false,
    hasGlasses: true,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 2, // pink shawl
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 2, // pot/teacup
  },
  cloud_clerk: {
    skinTone: 3,
    hasDeputyPalette: false,
    pantsVariant: 0,
    hasArmor: false,
    hasGlasses: false,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 2, // printer/tablet
  },
  drumbeat_dara: {
    skinTone: 0,
    hasDeputyPalette: false,
    pantsVariant: 1,
    hasArmor: false,
    hasGlasses: false,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 1, // car/bus
  },
  switchboard_shashi: {
    skinTone: 1,
    hasDeputyPalette: false,
    pantsVariant: 0,
    hasArmor: false,
    hasGlasses: false,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 1, // note/button
  },
  prism_planner: {
    skinTone: 2,
    hasDeputyPalette: false,
    pantsVariant: 1,
    hasArmor: false,
    hasGlasses: true,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 1, // reel/cycle
  },
  garden_mediator: {
    skinTone: 3,
    hasDeputyPalette: false,
    pantsVariant: 0,
    hasArmor: false,
    hasGlasses: false,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 1, // auto/helicopter
  },
  bridge_builder_bala: {
    skinTone: 0,
    hasDeputyPalette: false,
    pantsVariant: 1,
    hasArmor: false,
    hasGlasses: false,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 3, // milk can
  },
  chrome_courier: {
    skinTone: 1,
    hasDeputyPalette: false,
    pantsVariant: 1,
    hasArmor: false,
    hasGlasses: false,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 3, // slate/baton
  },
}

/**
 * Get visual props for a fighter ID, with fallback defaults.
 */
export function getVisualProps(id: FighterId): FighterVisualProps {
  return FIGHTER_VISUAL_PROPS[id] ?? {
    skinTone: 0,
    hasDeputyPalette: false,
    pantsVariant: 0,
    hasArmor: false,
    hasGlasses: false,
    hasBeard: false,
    dhotiStyle: 0,
    shirtTieStyle: 0,
    scarfStyle: 0,
    hairColorVariant: 0,
    headAccessory: 0,
    heldPropType: 0,
  }
}