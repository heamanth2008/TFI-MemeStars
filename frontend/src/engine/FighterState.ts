import { FP } from './Constants'
import { history } from './InputBuffer'
import { body } from './Hitbox'
import {
  health,
  type FighterId,
  type FighterStateSnapshot,
  type Slot,
  type Mode,
  type MoveId,
  type MoveDefinition,
} from './Types'
export function fighter(id: FighterId, slot: Slot): FighterStateSnapshot {
  return {
    id,
    x: (slot ? 1320 : 1080) * FP,
    y: 0,
    vy: 0,
    facing: slot ? -1 : 1,
    hp: health[id],
    hype: 0,
    mode: 'IDLE',
    age: 0,
    lock: 0,
    move: null,
    connected: false,
    history: history(),
    rage:0, healed:false, armorSpent:false, lastSpecial:null, copied:null,chain:0,chainTick:-90,
    guardAge: 0,
    combo: 0,
    juggle: 0,
    twistUsed: false,
    twist: 0,
    grabBy: null,
    grabTime: 0,
  }
}
export function enter(f: FighterStateSnapshot, mode: Mode, lock = 0) {
  f.mode = mode
  f.age = 0
  f.lock = lock
  f.move = null
}
export function meter(f: FighterStateSnapshot, gain: number) {
  f.hype = Math.min(100, Math.max(0, f.hype + gain))
}
function strike(
  id: MoveId,
  startup: number,
  active: number,
  recovery: number,
  damage: number,
  reach: number,
  hitstop: number,
  overrides: Partial<MoveDefinition> = {},
): MoveDefinition {
  return {
    id,
    startup,
    active,
    recovery,
    damage,
    chipDamage: 0,
    hitstun: 14,
    blockstun: 8,
    hitstop,
    pushback: 12,
    launchVelocity: 0,
    hitboxes: [{ x: 12, y: 38, w: reach, h: 82 }],
    hurtboxes: [body],
    isLow: false,
    isOverhead: false,
    hasArmor: false,
    invulnFrames: 0,
    meterGain: hitstop === 3 ? 6 : 10,
    meterCost: 0,
    comicWord: 'PHAT!',
    voiceCue: id,
    expressionOverride: 'DETERMINED_RAGE',
    isSpecialOrSuper: false,
    voiceKey: id,
    subtitleText: '',
    faceExpression: 'attack',
    delivery: 'strike',
    ...overrides,
  }
}
// Universal combat profiles. Fighter-specific move lists are loaded by the roster layer.
export const moves: Record<MoveId, MoveDefinition> = {
  sweep:strike('sweep',6,3,7,54,110,6,{isLow:true,comicWord:'PHAT!'}),
  flurry:strike('flurry',1,15,12,23,170,10,{comicWord:'NANNU KOTTARU ENTI?!'}),
  punch: strike('punch', 4, 3, 8, 40, 85, 3, { hitstun: 17 }),
  kick: strike('kick', 7, 4, 13, 65, 104, 6, { comicWord: 'TAP!' }),
  jumpPunch: strike('jumpPunch', 5, 6, 10, 55, 86, 6, {
    isOverhead: true,
    comicWord: 'DHADA!',
  }),
  jumpKick: strike('jumpKick', 7, 8, 12, 70, 102, 6, {
    isOverhead: true,
    comicWord: 'TAP!',
  }),
  grab: strike('grab', 4, 2, 16, 85, 50, 10, {
    delivery: 'throw',
    comicWord: 'DHADA!',
  }),
  forwardPunch: strike('forwardPunch', 8, 3, 12, 80, 150, 10, {
    comicWord: 'DHOOM!',
    chipDamage: 4,
  }),
  forwardKick: strike('forwardKick', 9, 1, 18, 80, 66, 10, {
    delivery: 'projectile',
    chipDamage: 5,
    isSpecialOrSuper: true,
  }),
  downPunch: strike('downPunch', 6, 4, 16, 75, 92, 10, {
    launchVelocity: 16,
    isOverhead: true,
    comicWord: 'KOTTA!',
    isSpecialOrSuper: true,
  }),
  downKick: strike('downKick', 10, 1, 18, 55, 80, 10, {
    delivery: 'trap',
    isLow: true,
    launchVelocity: 11,
    comicWord: 'KOTTA!',
    isSpecialOrSuper: true,
  }),
  ex: strike('ex', 5, 4, 18, 120, 170, 10, {
    meterCost: 50,
    hasArmor: true,
    launchVelocity: 19,
    chipDamage: 8,
    comicWord: 'BAM!',
    isSpecialOrSuper: true,
  }),
  super: strike('super', 5, 6, 25, 240, 250, 22, {
    meterCost: 100,
    invulnFrames: 5,
    comicWord: 'PACKUP!',
    chipDamage: 12,
    isSpecialOrSuper: true,
  }),
}
