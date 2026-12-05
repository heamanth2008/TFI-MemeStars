import type { Facing, InputHistory, MoveId } from './Types'
export enum Input {
  Left = 1,
  Right = 2,
  Up = 4,
  Down = 8,
  Punch = 16,
  Kick = 32,
  Grab = 64,
  Super = 128,
  Dash = 256,
  Taunt = 512,
  SpecialSimple = 1024,
}
export function history(): InputHistory {
  return {
    frames: Array(10).fill(0),
    cursor: 0,
    count: 0,
    queued: null,
    ttl: 0,
  }
}
export function past(h: InputHistory, ago: number) {
  return ago < h.count ? h.frames[(h.cursor + 9 - ago) % 10] : 0
}
export function forward(f: Facing) {
  return f === 1 ? Input.Right : Input.Left
}
export function back(f: Facing) {
  return forward(f === 1 ? -1 : 1)
}
export function command(
  mask: number,
  pressed: number,
  facing: Facing,
): MoveId | null {
  const both = Input.Punch | Input.Kick
  if (pressed & Input.Super) return 'super'
  if (pressed & both && (mask & both) === both)
    return mask & forward(facing) ? 'ex' : 'grab'
  if (pressed & Input.Grab) return 'grab'
  if (pressed & Input.SpecialSimple) return 'forwardKick'
  if (pressed & Input.Punch)
    return mask & Input.Down
      ? 'downPunch'
      : mask & forward(facing)
        ? 'forwardPunch'
        : 'punch'
  if (pressed & Input.Kick)
    return mask & Input.Down
      ? mask & back(facing)
        ? 'sweep'
        : 'downKick'
      : mask & forward(facing)
        ? 'forwardKick'
        : 'kick'
  return null
}
export function record(h: InputHistory, mask: number, facing: Facing) {
  const pressed = mask & ~past(h, 0),
    direction = pressed & (Input.Left | Input.Right)
  let doubleTap = false
  if (direction)
    for (let i = 1; i < h.count - 1; i++) {
      if (past(h, i) & direction && !(past(h, i + 1) & direction)) {
        doubleTap = true
        break
      }
    }
  h.frames[h.cursor] = mask
  h.cursor = (h.cursor + 1) % 10
  h.count = Math.min(10, h.count + 1)
  const move = command(mask, pressed, facing)
  if (move) {
    h.queued = move
    h.ttl = 10
  } else if (h.ttl > 0 && --h.ttl === 0) h.queued = null
  return { pressed, doubleTap }
}
