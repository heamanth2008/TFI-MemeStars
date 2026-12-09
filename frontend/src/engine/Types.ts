export const health = {
  kill_bill_pandu: 950,
  simham_babai: 1200,
  pushpa_raju: 1000,
  deadpan_babu: 980,
  tiger_chari: 1020,
  power_gabbar: 1000,
  mahishmati_rebel: 1150,
  megaboss_indra: 1040,
  mass_khiladi: 960,
  burning_star_sampoo: 999,
  techie_kishore: 940,
  boondi_sunil: 970,
  boss_director_spoof: 1100,
  boss_box_office_titan: 1400,
  farmhouse_boss: 1060,
  global_techie: 990,
  dhammu_chief: 1020,
  button_master: 1050,
  vision_senior: 1010,
  peace_apostle: 970,
  paalammina_star: 1000,
  blade_bhakth: 980,
} as const
export type FighterId = keyof typeof health
export type FaceExpression = 'neutral' | 'attack' | 'shocked' | 'confused' | 'smug' | 'ko'
export type Slot = 0 | 1
export type Facing = -1 | 1
export type Mode =
  | 'IDLE'
  | 'WALK'
  | 'CROUCH'
  | 'JUMP'
  | 'DASH'
  | 'BACKDASH'
  | 'BLOCK_HIGH'
  | 'BLOCK_LOW'
  | 'PARRY'
  | 'ATTACK'
  | 'EX_SPECIAL'
  | 'SUPER_FREEZE'
  | 'SUPER_ACTIVE'
  | 'HITSTUN'
  | 'LAUNCHED'
  | 'KNOCKDOWN'
  | 'WALL_BOUNCE'
  | 'DIZZY_STUN'
  | 'TAUNT'
  | 'KO'
export interface Box {
  x: number
  y: number
  w: number
  h: number
}
export type MoveId =
  | 'sweep'
  | 'flurry'
  | 'punch'
  | 'kick'
  | 'jumpPunch'
  | 'jumpKick'
  | 'grab'
  | 'forwardPunch'
  | 'forwardKick'
  | 'downPunch'
  | 'downKick'
  | 'ex'
  | 'super'
export interface MoveDefinition {
  title?:string; behavior?:string; count?:number
  id: MoveId
  startup: number
  active: number
  recovery: number
  damage: number
  chipDamage: number
  hitstun: number
  blockstun: number
  hitstop: number
  pushback: number
  launchVelocity: number
  hitboxes: Box[]
  hurtboxes: Box[]
  isLow: boolean
  isOverhead: boolean
  hasArmor: boolean
  invulnFrames: number
  meterGain: number
  meterCost: number
  comicWord: string
  voiceCue: string
  expressionOverride: string
  isSpecialOrSuper: boolean
  voiceKey: string
  subtitleText: string
  faceExpression: FaceExpression
  delivery: 'strike' | 'throw' | 'projectile' | 'trap'
}
export interface InputHistory {
  frames: number[]
  cursor: number
  count: number
  queued: MoveId | null
  ttl: number
}
export interface FighterStateSnapshot {
  id: FighterId
  x: number
  y: number
  vy: number
  facing: Facing
  hp: number
  hype: number
  mode: Mode
  age: number
  lock: number
  move: MoveId | null
  connected: boolean
  rage:number; healed:boolean; armorSpent:boolean; lastSpecial:MoveId|null; copied:{id:FighterId;key:MoveId}|null; chain:number; chainTick:number; altStyle?:number
  history: InputHistory
  guardAge: number
  combo: number
  juggle: number
  twistUsed: boolean
  twist: number
  grabBy: Slot | null
  grabTime: number
}
export interface ProjectileEntity {
  source?:FighterId; vy?:number; bounced?:number; returned?:boolean; lastHit?:number
  id: number
  owner: Slot
  x: number
  y: number
  vx: number
  ttl: number
  move: MoveId
}
export interface FloorTrapEntity extends ProjectileEntity {
  selfHit: boolean
}
export interface GameEvent {
  tick: number
  type:
    | 'start'
    | 'hit'
    | 'block'
    | 'parry'
    | 'throwTech'
    | 'twist'
    | 'taunt'
    | 'round'
    | 'super'
    | 'grab'
    | 'PLAY_MOVE_VOICE'
  actor: Slot
  cue: string
  seed: number
  move?: MoveId
  fighterSlot?: Slot
  fighterId?: FighterId
  moveId?: MoveId | 'taunt'
  voiceKey?: string
  subtitleText?: string
  priority?: 1 | 2
  durationFrames?: number
}
export interface MatchSnapshot {
  tick: number
  rng: number
  fighters: [FighterStateSnapshot, FighterStateSnapshot]
  freeze: number
  round: number
  wins: [number, number]
  time: number
  timer: 60 | 99 | 'Infinite'
  climax: boolean
  phase: 'fight' | 'roundOver' | 'matchOver'
  roundWait: number
  projectiles: ProjectileEntity[]
  traps: FloorTrapEntity[]
  nextId: number
}
