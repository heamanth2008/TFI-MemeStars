import { Simulation } from '../engine/Simulation'
import type { FighterStateSnapshot, MatchSnapshot, Slot } from '../engine/Types'

function hashStep(h: number, n: number): number {
  return Math.imul(h ^ (n | 0), 16777619)
}

function hashStr(h: number, s: string): number {
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  }
  return h
}

export function checksum(s: MatchSnapshot): number {
  let h = 2166136261
  h = hashStep(h, s.tick)
  h = hashStep(h, s.rng)
  h = hashStep(h, s.freeze)
  h = hashStep(h, s.round)
  h = hashStep(h, s.wins[0])
  h = hashStep(h, s.wins[1])
  h = hashStep(h, s.time)
  h = hashStep(h, s.roundWait)
  h = hashStep(h, s.nextId)
  h = hashStr(h, s.phase)
  for (const f of s.fighters) {
    h = hashStr(h, f.id)
    h = hashStr(h, f.mode)
    h = hashStep(h, f.x)
    h = hashStep(h, f.y)
    h = hashStep(h, f.vy)
    h = hashStep(h, f.facing)
    h = hashStep(h, f.hp)
    h = hashStep(h, f.hype)
    h = hashStep(h, f.age)
    h = hashStep(h, f.lock)
    h = hashStep(h, f.combo)
    h = hashStep(h, f.juggle)
    h = hashStep(h, f.twist)
    h = hashStep(h, f.history.cursor)
    h = hashStep(h, f.history.ttl)
    if (f.move) h = hashStr(h, f.move)
  }
  h = hashStep(h, s.projectiles.length)
  for (const p of s.projectiles) {
    h = hashStep(h, p.id)
    h = hashStep(h, p.x)
    h = hashStep(h, p.y)
    h = hashStep(h, p.vx)
    h = hashStep(h, p.ttl)
  }
  h = hashStep(h, s.traps.length)
  for (const t of s.traps) {
    h = hashStep(h, t.id)
    h = hashStep(h, t.x)
    h = hashStep(h, t.ttl)
  }
  return h >>> 0
}

function cloneFighter(f: FighterStateSnapshot): FighterStateSnapshot {
  return {
    ...f,
    copied: f.copied ? { ...f.copied } : null,
    history: {
      ...f.history,
      frames: f.history.frames.slice(),
    },
  }
}

export function cloneMatchSnapshot(s: MatchSnapshot): MatchSnapshot {
  return {
    ...s,
    wins: [s.wins[0], s.wins[1]],
    fighters: [cloneFighter(s.fighters[0]), cloneFighter(s.fighters[1])],
    projectiles: s.projectiles.map((p) => ({ ...p })),
    traps: s.traps.map((t) => ({ ...t })),
  }
}

export class RollbackManager {
  private local = new Map<number, number>()
  private remote = new Map<number, number>()
  private used = new Map<number, number>()
  private saved = new Map<number, MatchSnapshot>()
  confirmed = 0
  rollback = 0
  private sent = -1

  constructor(
    readonly sim: Simulation,
    readonly slot: Slot,
    readonly delay: 1 | 2 = 2,
  ) {
    this.reset(cloneMatchSnapshot(sim.state))
  }

  reset(snapshot: MatchSnapshot) {
    this.sim.state = cloneMatchSnapshot(snapshot)
    this.sim.events = []
    this.local.clear()
    this.remote.clear()
    this.used.clear()
    this.saved.clear()
    this.confirmed = snapshot.tick
    this.sent = snapshot.tick
    for (let n = 1; n <= this.delay; n++) {
      this.remote.set(snapshot.tick + n, 0)
      this.local.set(snapshot.tick + n, 0)
      this.confirmed++
    }
  }

  receive(tick: number, mask: number) {
    if (tick <= this.confirmed || tick > this.sim.state.tick + 120) return
    this.remote.set(tick, mask)
    while (this.remote.has(this.confirmed + 1)) this.confirmed++
    const end = this.sim.state.tick
    const start = this.saved.get(tick)
    if (start && this.used.get(tick) !== mask) {
      this.rollback = end - tick + 1
      this.sim.state = cloneMatchSnapshot(start)
      this.sim.events = []
      for (let t = tick; t <= end; t++) this.run(t)
    }
  }

  private run(tick: number) {
    const remote = this.remote.get(tick) ?? this.used.get(tick - 1) ?? 0
    const local = this.local.get(tick) ?? 0
    this.saved.set(tick, cloneMatchSnapshot(this.sim.state))
    this.used.set(tick, remote)
    return this.slot === 0 ? this.sim.step(local, remote) : this.sim.step(remote, local)
  }

  advance(mask: number, send: (tick: number, mask: number) => void) {
    const tick = this.sim.state.tick + 1
    const target = tick + this.delay
    if (this.sent < target) {
      this.sent = target
      this.local.set(target, mask)
      send(target, mask)
    }
    if (tick > this.confirmed + 5 || this.sim.state.phase === 'matchOver') return []
    const result = this.run(tick)
    const expired = tick - 100
    for (const map of [this.saved, this.remote, this.local, this.used]) map.delete(expired)
    return result
  }

  digest(tick: number) {
    const s = this.saved.get(tick + 1) ?? (this.sim.state.tick === tick ? this.sim.state : null)
    return s ? checksum(s) : null
  }
}
