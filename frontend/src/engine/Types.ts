export const health = {
  ledger_lallu: 950,
  granite_gopal: 1200,
  orchard_outrider: 1000,
  quiet_quartermaster: 980,
  tiffin_tempest: 1020,
  meter_maharaja: 1000,
  rivet_rani: 1150,
  monsoon_marshal: 1040,
  carnival_comet: 960,
  lantern_lad: 999,
  deadline_dev: 940,
  pocket_pavan: 970,
  retake_raja: 1100,
  ticket_titan: 1400,
  dryland_dada: 1060,
  cloud_clerk: 990,
  drumbeat_dara: 1020,
  switchboard_shashi: 1050,
  prism_planner: 1010,
  garden_mediator: 970,
  bridge_builder_bala: 1000,
  chrome_courier: 980,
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