import { FP, STAGE_WIDTH } from './Constants'
import type { Box, FighterStateSnapshot } from './Types'
export function overlaps(a: Box, b: Box) {
  return (
    a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
  )
}
export function world(f: FighterStateSnapshot, b: Box): Box {
  return {
    x: f.x + (f.facing === 1 ? b.x : -b.x - b.w) * FP,
    y: f.y + b.y * FP,
    w: b.w * FP,
    h: b.h * FP,
  }
}
export const body: Box = { x: -28, y: 0, w: 56, h: 156 }
export function limit(x: number) {
  return Math.max(28 * FP, Math.min((STAGE_WIDTH - 28) * FP, x))
}
export function separate(a: FighterStateSnapshot, b: FighterStateSnapshot) {
  a.x = limit(a.x)
  b.x = limit(b.x)
  if (!overlaps(world(a, body), world(b, body))) return
  const [left, right] = a.x <= b.x ? [a, b] : [b, a]
  const gap = 56 * FP
  left.x = limit(
    Math.min(
      left.x - Math.ceil((gap - right.x + left.x) / 2),
      limit(Infinity) - gap,
    ),
  )
  right.x = left.x + gap
}
