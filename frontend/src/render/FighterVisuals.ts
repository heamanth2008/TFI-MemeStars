import type { FighterId } from '../engine/Types'

export type Prop =
  | 'chair'
  | 'car'
  | 'log'
  | 'rifle'
  | 'mace'
  | 'mic'
  | 'pillar'
  | 'veena'
  | 'auto'
  | 'banana'
  | 'printer'
  | 'pot'
  | 'slate'
  | 'reel'
  | 'axe'
  | 'bag'
  | 'note'
  | 'ladle'
  | 'bull'
  | 'chappal'

export interface FighterVisualSpec {
  specialProp: Prop
  finaleProp: Prop
  finaleCount: number
  glyph: string
  rigGlyph: string
}

export const FIGHTER_VISUALS: Record<FighterId, FighterVisualSpec> = {
  ledger_lallu: { specialProp: 'bag', finaleProp: 'chair', finaleCount: 1, glyph: '🧳', rigGlyph: '⚔' },
  granite_gopal: { specialProp: 'car', finaleProp: 'car', finaleCount: 3, glyph: '🪨', rigGlyph: '✦' },
  orchard_outrider: { specialProp: 'axe', finaleProp: 'log', finaleCount: 5, glyph: '🪓', rigGlyph: '🪓' },
  quiet_quartermaster: { specialProp: 'rifle', finaleProp: 'rifle', finaleCount: 1, glyph: '✦', rigGlyph: '◉' },
  tiffin_tempest: { specialProp: 'ladle', finaleProp: 'mace', finaleCount: 2, glyph: '🍚', rigGlyph: '🥄' },
  meter_maharaja: { specialProp: 'mic', finaleProp: 'mic', finaleCount: 4, glyph: '◎', rigGlyph: '🎙' },
  rivet_rani: { specialProp: 'bull', finaleProp: 'pillar', finaleCount: 2, glyph: '🪨', rigGlyph: '⚔' },
  monsoon_marshal: { specialProp: 'veena', finaleProp: 'veena', finaleCount: 3, glyph: '♫', rigGlyph: '♫' },
  carnival_comet: { specialProp: 'auto', finaleProp: 'auto', finaleCount: 2, glyph: '♪', rigGlyph: '♬' },
  lantern_lad: { specialProp: 'banana', finaleProp: 'banana', finaleCount: 1, glyph: '🍌', rigGlyph: '🍌' },
  deadline_dev: { specialProp: 'printer', finaleProp: 'printer', finaleCount: 9, glyph: '☣', rigGlyph: '▰' },
  pocket_pavan: { specialProp: 'pot', finaleProp: 'pot', finaleCount: 5, glyph: '●', rigGlyph: '🍿' },
  retake_raja: { specialProp: 'slate', finaleProp: 'slate', finaleCount: 2, glyph: '🎬', rigGlyph: '📣' },
  ticket_titan: { specialProp: 'reel', finaleProp: 'reel', finaleCount: 4, glyph: '✦', rigGlyph: '♛' },
  dryland_dada: { specialProp: 'pot', finaleProp: 'pot', finaleCount: 4, glyph: '☕', rigGlyph: '☕' },
  cloud_clerk: { specialProp: 'printer', finaleProp: 'printer', finaleCount: 5, glyph: '💬', rigGlyph: '📱' },
  drumbeat_dara: { specialProp: 'car', finaleProp: 'car', finaleCount: 3, glyph: '🚌', rigGlyph: '📣' },
  switchboard_shashi: { specialProp: 'note', finaleProp: 'note', finaleCount: 6, glyph: '💰', rigGlyph: '🔴' },
  prism_planner: { specialProp: 'reel', finaleProp: 'reel', finaleCount: 4, glyph: '⚡', rigGlyph: '🚲' },
  garden_mediator: { specialProp: 'auto', finaleProp: 'auto', finaleCount: 3, glyph: '🚁', rigGlyph: '🚁' },
  bridge_builder_bala: { specialProp: 'pot', finaleProp: 'pot', finaleCount: 5, glyph: '🥛', rigGlyph: '🥛' },
  chrome_courier: { specialProp: 'slate', finaleProp: 'slate', finaleCount: 6, glyph: '🪒', rigGlyph: '🎬' },
}