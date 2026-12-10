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
  ledger_lallu: ['projectile', 'counter', 'trap'],
  granite_gopal: ['charge', 'reflect', 'pillars'],
  orchard_outrider: ['boomerang', 'uppercut', 'slide'],
  quiet_quartermaster: ['ricochet', 'dodge', 'slide'],
  tiffin_tempest: ['uppercut', 'stance', 'arcTrap'],
  meter_maharaja: ['wave', 'teleCounter', 'spin'],
  rivet_rani: ['charge', 'catapult', 'uppercut'],
  monsoon_marshal: ['wave', 'shield', 'overhead'],
  carnival_comet: ['charge', 'steal', 'multi'],
  lantern_lad: ['banana', 'heal', 'spin'],
  deadline_dev: ['cloud', 'teleport', 'charge'],
  pocket_pavan: ['pellets', 'dodge', 'multi'],
  retake_raja: ['copy', 'wave', 'teleport'],
  ticket_titan: ['charge', 'wave', 'pillars'],
  dryland_dada: ['counter', 'wave', 'charge'],
  cloud_clerk: ['charge', 'pellets', 'uppercut'],
  drumbeat_dara: ['charge', 'projectile', 'wave'],
  switchboard_shashi: ['arcTrap', 'reflect', 'charge'],
  prism_planner: ['shield', 'charge', 'ricochet'],
  garden_mediator: ['multi', 'arcTrap', 'spin'],
  bridge_builder_bala: ['wave', 'uppercut', 'pellets'],
  chrome_courier: ['counter', 'spin', 'wave'],
}

export const FIGHTER_META: Record<
  FighterId,
  { chapter: 1 | 2 | 'boss'; team: string; skins: string[]; color: string; speed: number }
> = {
  ledger_lallu: { chapter: 1, team: 'Team Frustration', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#fbbf24', speed: 7 },
  granite_gopal: { chapter: 1, team: 'Team Rayalaseema', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#2dd4bf', speed: 4 },
  orchard_outrider: { chapter: 1, team: 'Team Syndicate', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#fb7185', speed: 7 },
  quiet_quartermaster: { chapter: 1, team: 'Team Mind Block', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#38bdf8', speed: 6 },
  tiffin_tempest: { chapter: 1, team: 'Team Adhurs', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#f59e0b', speed: 6 },
  meter_maharaja: { chapter: 1, team: 'Team Antakshari', skins: ['Theatrical', 'Midnight', 'Premiere Gold', 'Deputy Power'], color: '#f43f5e', speed: 7 },
  rivet_rani: { chapter: 1, team: 'Team Mahishmati', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#eab308', speed: 4 },
  monsoon_marshal: { chapter: 1, team: 'Team Megastar', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#818cf8', speed: 5 },
  carnival_comet: { chapter: 1, team: 'Team Kick', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#ef4444', speed: 8 },
  lantern_lad: { chapter: 1, team: 'Team Burning Star', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#67e8f9', speed: 5 },
  deadline_dev: { chapter: 1, team: 'Team IT Escalation', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#34d399', speed: 7 },
  pocket_pavan: { chapter: 1, team: 'Team Boondi', skins: ['Theatrical', 'Midnight', 'Premiere Gold'], color: '#60a5fa', speed: 6 },
  retake_raja: { chapter: 'boss', team: 'Team Studio Boss', skins: ['Director Safari', 'Midnight', 'Premiere Gold'], color: '#a78bfa', speed: 6 },
  ticket_titan: { chapter: 'boss', team: 'Team 1000 Crore', skins: ['Golden Titan', 'Midnight', 'Premiere Gold'], color: '#facc15', speed: 4 },
  dryland_dada: { chapter: 2, team: 'Team Erravelli', skins: ['Pink Shawl', 'Farmhouse White', 'Assembly Gold'], color: '#f472b6', speed: 5 },
  cloud_clerk: { chapter: 2, team: 'Team Cyberabad', skins: ['Navy Nehru', 'HITEC Blue', 'Summit Gold'], color: '#38bdf8', speed: 7 },
  drumbeat_dara: { chapter: 2, team: 'Team Praja', skins: ['Crisp White', 'Praja Tricolor', 'Campaign Gold'], color: '#34d399', speed: 7 },
  switchboard_shashi: { chapter: 2, team: 'Team Welfare', skins: ['Yatra Blue', 'Podium White', 'Welfare Gold'], color: '#60a5fa', speed: 5 },
  prism_planner: { chapter: 2, team: 'Team Cyber Cycle', skins: ['Cycle Yellow', 'Vision White', 'Tech Gold'], color: '#fde047', speed: 6 },
  garden_mediator: { chapter: 2, team: 'Team Helicopter', skins: ['Flashy Suit', 'Chopper White', 'Global Gold'], color: '#c084fc', speed: 7 },
  bridge_builder_bala: { chapter: 2, team: 'Team Tuphan', skins: ['Silk Festive', 'Dairy White', 'Campus Gold'], color: '#38bdf8', speed: 6 },
  chrome_courier: { chapter: 2, team: 'Team Blockbuster', skins: ['Producer Red', 'Premiere Black', '7 OClock Gold'], color: '#fb7185', speed: 6 },
}