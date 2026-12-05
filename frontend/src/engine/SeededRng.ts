export function nextRandom(state: { rng: number }) {
  let n = (state.rng = (state.rng + 0x6d2b79f5) >>> 0)
  n = Math.imul(n ^ (n >>> 15), n | 1)
  n ^= n + Math.imul(n ^ (n >>> 7), n | 61)
  return (n ^ (n >>> 14)) >>> 0
}
