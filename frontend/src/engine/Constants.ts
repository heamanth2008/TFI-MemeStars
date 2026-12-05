export const FIXED_DT_MS = 1000 / 60
export const STAGE_WIDTH = 2400,
  VIEW_WIDTH = 1920,
  VIEW_HEIGHT = 1080
export const FP = 16
export const HITSTOP = {
  light: 3,
  medium: 6,
  heavy: 10,
  special: 10,
  counter: 10,
  super: 22,
} as const
export const PARRY_WINDOW_FRAMES = 4,
  THROW_TECH_WINDOW_FRAMES = 7
export const TAUNT_TOTAL_FRAMES = 45,
  TAUNT_LOCK_FRAMES = 30,
  TAUNT_HYPE_GAIN = 15
export const INTERVAL_TWIST_HP_RATIO = 0.25,
  INTERVAL_TWIST_HYPE_GAIN = 25
export const INTERVAL_TWIST_DMG_MULT = 1.15,
  INTERVAL_TWIST_DURATION_FRAMES = 600
export const COMBO_SCALING = [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3] as const
export function damage(base: number, priorHits: number, twist: boolean) {
  const percent = Math.round(COMBO_SCALING[Math.min(7, priorHits)] * 100)
  return Math.floor((base * percent * (twist ? 115 : 100)) / 10000)
}
