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
  kill_bill_pandu: { specialProp: 'bag', finaleProp: 'chair', finaleCount: 1, glyph: '🧳', rigGlyph: '⚔' },
  simham_babai: { specialProp: 'car', finaleProp: 'car', finaleCount: 3, glyph: '🪨', rigGlyph: '✦' },
  pushpa_raju: { specialProp: 'axe', finaleProp: 'log', finaleCount: 5, glyph: '🪓', rigGlyph: '🪓' },
  deadpan_babu: { specialProp: 'rifle', finaleProp: 'rifle', finaleCount: 1, glyph: '✦', rigGlyph: '◉' },
  tiger_chari: { specialProp: 'ladle', finaleProp: 'mace', finaleCount: 2, glyph: '🍚', rigGlyph: '🥄' },
  power_gabbar: { specialProp: 'mic', finaleProp: 'mic', finaleCount: 4, glyph: '◎', rigGlyph: '🎙' },
  mahishmati_rebel: { specialProp: 'bull', finaleProp: 'pillar', finaleCount: 2, glyph: '🪨', rigGlyph: '⚔' },
  megaboss_indra: { specialProp: 'veena', finaleProp: 'veena', finaleCount: 3, glyph: '♫', rigGlyph: '♫' },
  mass_khiladi: { specialProp: 'auto', finaleProp: 'auto', finaleCount: 2, glyph: '♪', rigGlyph: '♬' },
  burning_star_sampoo: { specialProp: 'banana', finaleProp: 'banana', finaleCount: 1, glyph: '🍌', rigGlyph: '🍌' },
  techie_kishore: { specialProp: 'printer', finaleProp: 'printer', finaleCount: 9, glyph: '☣', rigGlyph: '▰' },
  boondi_sunil: { specialProp: 'pot', finaleProp: 'pot', finaleCount: 5, glyph: '●', rigGlyph: '🍿' },
  boss_director_spoof: { specialProp: 'slate', finaleProp: 'slate', finaleCount: 2, glyph: '🎬', rigGlyph: '📣' },
  boss_box_office_titan: { specialProp: 'reel', finaleProp: 'reel', finaleCount: 4, glyph: '✦', rigGlyph: '♛' },
  farmhouse_boss: { specialProp: 'pot', finaleProp: 'pot', finaleCount: 4, glyph: '☕', rigGlyph: '☕' },
  global_techie: { specialProp: 'printer', finaleProp: 'printer', finaleCount: 5, glyph: '💬', rigGlyph: '📱' },
  dhammu_chief: { specialProp: 'car', finaleProp: 'car', finaleCount: 3, glyph: '🚌', rigGlyph: '📣' },
  button_master: { specialProp: 'note', finaleProp: 'note', finaleCount: 6, glyph: '💰', rigGlyph: '🔴' },
  vision_senior: { specialProp: 'reel', finaleProp: 'reel', finaleCount: 4, glyph: '⚡', rigGlyph: '🚲' },
  peace_apostle: { specialProp: 'auto', finaleProp: 'auto', finaleCount: 3, glyph: '🚁', rigGlyph: '🚁' },
  paalammina_star: { specialProp: 'pot', finaleProp: 'pot', finaleCount: 5, glyph: '🥛', rigGlyph: '🥛' },
  blade_bhakth: { specialProp: 'slate', finaleProp: 'slate', finaleCount: 6, glyph: '🪒', rigGlyph: '🎬' },
}
