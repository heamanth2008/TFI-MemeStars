import type { FaceExpression, FighterId } from './Types'

export type BehaviorId =
  | 'strike'
  | 'sweep'
  | 'multi'
  | 'projectile'
  | 'counter'
  | 'trap'
  | 'charge'
  | 'reflect'
  | 'pillars'
  | 'boomerang'
  | 'uppercut'
  | 'slide'
  | 'ricochet'
  | 'dodge'
  | 'stance'
  | 'arcTrap'
  | 'wave'
  | 'teleCounter'
  | 'spin'
  | 'catapult'
  | 'shield'
  | 'overhead'
  | 'steal'
  | 'banana'
  | 'heal'
  | 'cloud'
  | 'teleport'
  | 'pellets'
  | 'copy'
  | 'finale'

export type VoiceSpec = {
  voiceKey: string
  subtitleText: string
  faceExpression: FaceExpression
}

export const DEFENSIVE_BEHAVIORS = new Set<string>([
  'stance',
  'heal',
  'teleport',
  'reflect',
  'counter',
  'dodge',
  'teleCounter',
  'shield',
])

export const PROJECTILE_BEHAVIORS = new Set<string>([
  'projectile',
  'boomerang',
  'ricochet',
  'banana',
  'cloud',
  'pellets',
  'wave',
  'catapult',
  'pillars',
  'steal',
  'arcTrap',
])

export const FIGHTER_PATTERNS: Record<FighterId, [BehaviorId, BehaviorId, BehaviorId]> = {
  kill_bill_pandu: ['projectile', 'counter', 'trap'],
  simham_babai: ['charge', 'reflect', 'pillars'],
  pushpa_raju: ['boomerang', 'uppercut', 'slide'],
  deadpan_babu: ['ricochet', 'dodge', 'slide'],
  tiger_chari: ['uppercut', 'stance', 'arcTrap'],
  power_gabbar: ['wave', 'teleCounter', 'spin'],
  mahishmati_rebel: ['charge', 'catapult', 'uppercut'],
  megaboss_indra: ['wave', 'shield', 'overhead'],
  mass_khiladi: ['charge', 'steal', 'multi'],
  burning_star_sampoo: ['banana', 'heal', 'spin'],
  techie_kishore: ['cloud', 'teleport', 'charge'],
  boondi_sunil: ['pellets', 'dodge', 'multi'],
  boss_director_spoof: ['copy', 'wave', 'teleport'],
  boss_box_office_titan: ['charge', 'wave', 'pillars'],
  farmhouse_boss: ['counter', 'wave', 'charge'],
  global_techie: ['charge', 'pellets', 'uppercut'],
  dhammu_chief: ['charge', 'projectile', 'wave'],
  button_master: ['arcTrap', 'reflect', 'charge'],
  vision_senior: ['shield', 'charge', 'ricochet'],
  peace_apostle: ['multi', 'arcTrap', 'spin'],
  paalammina_star: ['wave', 'uppercut', 'pellets'],
  blade_bhakth: ['counter', 'spin', 'wave'],
}

export const FIGHTER_META: Record<
  FighterId,
  { chapter: 1 | 2 | 'boss'; team: string; skins: string[]; color: string; speed: number }
> = {
  kill_bill_pandu: { chapter: 1, team: 'Team Frustration', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#fbbf24', speed: 7 },
  simham_babai: { chapter: 1, team: 'Team Rayalaseema', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#2dd4bf', speed: 4 },
  pushpa_raju: { chapter: 1, team: 'Team Syndicate', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#fb7185', speed: 7 },
  deadpan_babu: { chapter: 1, team: 'Team Mind Block', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#38bdf8', speed: 6 },
  tiger_chari: { chapter: 1, team: 'Team Adhurs', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#f59e0b', speed: 6 },
  power_gabbar: { chapter: 1, team: 'Team Antakshari', skins: ['Theatrical', 'Midnight', 'Premiere Gold', 'Deputy Power'], color: '#f43f5e', speed: 7 },
  mahishmati_rebel: { chapter: 1, team: 'Team Mahishmati', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#eab308', speed: 4 },
  megaboss_indra: { chapter: 1, team: 'Team Megastar', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#818cf8', speed: 5 },
  mass_khiladi: { chapter: 1, team: 'Team Kick', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#ef4444', speed: 8 },
  burning_star_sampoo: { chapter: 1, team: 'Team Burning Star', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#67e8f9', speed: 5 },
  techie_kishore: { chapter: 1, team: 'Team IT Escalation', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#34d399', speed: 7 },
  boondi_sunil: { chapter: 1, team: 'Team Boondi', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#60a5fa', speed: 6 },
  boss_director_spoof: { chapter: 'boss', team: 'Team Studio Boss', skins: ['Director Safari', 'Midnight', 'Premiere Gold'], color: '#a78bfa', speed: 6 },
  boss_box_office_titan: { chapter: 'boss', team: 'Team 1000 Crore', skins: ['Golden Titan', 'Midnight', 'Premiere Gold'], color: '#facc15', speed: 4 },
  farmhouse_boss: { chapter: 2, team: 'Team Erravelli', skins: ['Pink Shawl', 'Farmhouse White', 'Assembly Gold'], color: '#f472b6', speed: 5 },
  global_techie: { chapter: 2, team: 'Team Cyberabad', skins: ['Navy Nehru', 'HITEC Blue', 'Summit Gold'], color: '#38bdf8', speed: 7 },
  dhammu_chief: { chapter: 2, team: 'Team Praja', skins: ['Crisp White', 'Praja Tricolor', 'Campaign Gold'], color: '#34d399', speed: 7 },
  button_master: { chapter: 2, team: 'Team Welfare', skins: ['Yatra Blue', 'Podium White', 'Welfare Gold'], color: '#60a5fa', speed: 5 },
  vision_senior: { chapter: 2, team: 'Team Cyber Cycle', skins: ['Cycle Yellow', 'Vision White', 'Tech Gold'], color: '#fde047', speed: 6 },
  peace_apostle: { chapter: 2, team: 'Team Helicopter', skins: ['Flashy Suit', 'Chopper White', 'Global Gold'], color: '#c084fc', speed: 7 },
  paalammina_star: { chapter: 2, team: 'Team Tuphan', skins: ['Silk Festive', 'Dairy White', 'Campus Gold'], color: '#38bdf8', speed: 6 },
  blade_bhakth: { chapter: 2, team: 'Team Blockbuster', skins: ['Producer Red', 'Premiere Black', '7 OClock Gold'], color: '#fb7185', speed: 6 },
}
