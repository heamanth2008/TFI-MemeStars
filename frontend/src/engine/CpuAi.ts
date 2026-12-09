import { Input as I, back, forward } from './InputBuffer'
import { FP } from './Constants'
import { profile } from './RosterData'
import type { MatchSnapshot, Slot } from './Types'

export const difficulties = ['Junior Artist', 'Hero', 'Megastar', 'Final Boss'] as const

const REACT_DELAY_FRAMES = [14, 11, 8, 6] as const

export function cpu(s: MatchSnapshot, slot: Slot, level: number): number {
  const f = s.fighters[slot]
  const t = s.fighters[1 - slot]
  const range = Math.abs(t.x - f.x) / FP
  const toward = forward(f.facing)
  const away = back(f.facing)
  const clampedLevel = Math.max(0, Math.min(3, level))
  const reactDelay = REACT_DELAY_FRAMES[clampedLevel]
  const stepCadence = 11 - clampedLevel * 2
  const beat = Math.floor(s.tick / stepCadence)
  const choice = ((Math.imul(beat + 17, 2654435761) >>> 12) ^ s.round) % 19

  // Realistic human-like reaction window before guarding incoming attacks
  if (t.move && range < 155) {
    const tm = profile(t, t.move)
    if (t.age >= reactDelay && t.age < tm.startup + tm.active && choice % 5 <= clampedLevel) {
      return away | (tm.isLow ? I.Down : 0)
    }
    // Whiff-punish opponent during move recovery
    if (!t.connected && t.age >= tm.startup + tm.active && s.tick % stepCadence === 0) {
      if (f.hype >= 50 && clampedLevel >= 2) return toward | I.Punch | I.Kick
      return range < 105 ? I.Kick : toward | I.Punch
    }
  }

  // Anti-air reaction after air approach exceeds reaction threshold
  if (t.y > 45 * FP && range < 165 && t.age >= Math.max(4, reactDelay - 4)) {
    return I.Down | I.Punch
  }

  // Long-range spacing / approach
  if (range > 140) {
    if (range > 300 && choice % 4 === 0) return I.SpecialSimple
    return toward | (choice === 1 ? I.Dash : 0)
  }

  if (s.tick % stepCadence !== 0) return choice % 6 === 0 ? away : 0

  if (clampedLevel >= 2 && (t.lock > 0 || t.move)) {
    if (f.hype === 100) return I.Super
    if (f.hype >= 50) return toward | I.Punch | I.Kick
  }

  return [
    I.Punch,
    I.Kick,
    I.Grab,
    toward | I.Punch,
    I.SpecialSimple,
    I.Down | I.Kick,
    I.Down | I.Punch,
    clampedLevel === 0 ? I.Taunt : I.Kick,
  ][choice % 8]
}
