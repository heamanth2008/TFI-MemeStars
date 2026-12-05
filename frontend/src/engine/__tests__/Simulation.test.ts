import { describe, test, expect } from 'vitest'
import { Simulation } from '../Simulation'
import { FP, damage } from '../Constants'
import { Input as I, record, history, command } from '../InputBuffer'
import { moves } from '../FighterState'
import type { MoveId } from '../Types'

function duel() {
  const sim = new Simulation(
    ['kill_bill_pandu', 'simham_babai'],
    'Infinite',
    42,
  )
  sim.state.fighters[1].x = sim.state.fighters[0].x + 65 * FP
  return sim
}
function ticks(sim: Simulation, n: number, a = 0, b = 0) {
  for (let i = 0; i < n; i++) sim.step(a, b)
}
describe('combat clock', () => {
  test.each([
    [I.Punch, 'punch', 3],
    [I.Kick, 'kick', 6],
    [I.Right | I.Punch, 'forwardPunch', 10],
  ] as const)('contact for input %i', (mask, id, n) => {
    const sim = duel()
    sim.step(mask)
    ticks(sim, moves[id].startup)
    expect(sim.state.freeze).toBe(n)
    expect(sim.state.fighters[1].hp).toBe(1200 - moves[id].damage)
    const ages = sim.state.fighters.map((f) => f.age)
    ticks(sim, n)
    expect(sim.state.freeze).toBe(0)
    expect(sim.state.fighters.map((f) => f.age)).toEqual(ages)
    sim.step()
    expect(sim.state.fighters[0].age).toBe(ages[0] + 1)
  })
  test('super spends full Hype and freezes the cast for 22 ticks', () => {
    const sim = duel()
    sim.state.fighters[0].hype = 100
    sim.step(I.Super)
    expect(sim.state.freeze).toBe(22)
    const age = sim.state.fighters.map((f) => f.age)
    ticks(sim, 22)
    expect(sim.state.fighters.map((f) => f.age)).toEqual(age)
    sim.step()
    expect(sim.state.fighters[0]).toMatchObject({
      mode: 'SUPER_ACTIVE',
      hype: 0,
    })
    ticks(sim, 5)
    expect(sim.state.fighters[1].hp).toBe(1180)
  })
  test('counter-hit upgrades light freeze to ten frames', () => {
    const sim = duel()
    sim.step(I.Punch)
    sim.step(0, I.Kick)
    ticks(sim, 3)
    expect(sim.state.freeze).toBe(10)
  })
  test('combo scaling reaches the 30 percent floor', () => {
    expect(Array.from({ length: 10 }, (_, i) => damage(100, i, false))).toEqual(
      [100, 90, 80, 70, 60, 50, 40, 30, 30, 30],
    )
    const sim = duel()
    sim.step(I.Punch)
    ticks(sim, 7)
    ticks(sim, 8)
    sim.step(I.Punch)
    ticks(sim, 6)
    expect(sim.state.fighters[1].hp).toBe(1124)
  })
})
test.each([1, 2, 3, 4, 5])('guard age %i at contact', (age) => {
  const sim = duel()
  sim.step(I.Right | I.Punch)
  ticks(sim, moves.forwardPunch.startup - age)
  ticks(sim, age, 0, I.Right)
  expect(sim.state.fighters[1]).toMatchObject(
    age <= 4
      ? { hp: 1200, hype: 12, mode: 'PARRY' }
      : { hp: 1196, hype: 3, mode: 'BLOCK_HIGH' },
  )
  if (age <= 4)
    expect(sim.state.fighters[0].lock - sim.state.fighters[1].lock).toBe(4)
})
test.each([1, 7, 8])('throw escape on frame %i', (n) => {
  const sim = duel()
  sim.step(I.Grab)
  ticks(sim, 4)
  expect(sim.state.fighters[1].grabBy).toBe(0)
  ticks(sim, n - 1)
  const events = sim.step(0, I.Grab)
  expect(events.some((e) => e.type === 'throwTech')).toBe(n <= 7)
  expect(sim.state.fighters[1].hp).toBe(n <= 7 ? 1200 : 1115)
})
test('Interval Twist waits for recovery, lasts 600 ticks and only fires once per match', () => {
  const sim = duel(),
    f = sim.state.fighters[1]
  f.hp = 300
  sim.step()
  expect(f.twistUsed).toBe(false)
  f.hp--
  f.mode = 'HITSTUN'
  f.lock = 2
  ticks(sim, 3)
  expect(f.twist).toBe(0)
  sim.step()
  expect(f).toMatchObject({ hp: 299, hype: 25, twist: 600 })
  sim.step(0, I.Punch)
  ticks(sim, 5)
  expect(sim.state.fighters[0].hp).toBe(904)
  ticks(sim, 3 + 593)
  expect(f.twist).toBe(1)
  sim.step()
  expect(f.twist).toBe(0)
  sim.state.fighters[0].hp = 0
  sim.step()
  ticks(sim, 90)
  sim.state.fighters[1].hp = 290
  sim.step()
  expect(sim.state.fighters[1].twist).toBe(0)
})
test('late buffered jab executes on recovery and held attack does not repeat', () => {
  const sim = duel()
  sim.step(I.Kick)
  ticks(sim, 22)
  sim.step(I.Punch)
  ticks(sim, 9, I.Punch)
  expect(sim.state.fighters[0].move).toBe('punch')
  ticks(sim, 40, I.Punch)
  expect(sim.state.fighters[0].move).toBeNull()
})
test('taunt lock, cancel and completion', () => {
  const sim = duel()
  sim.step(I.Taunt)
  ticks(sim, 20)
  sim.step(I.Punch)
  expect(sim.state.fighters[0].mode).toBe('TAUNT')
  ticks(sim, 9)
  expect(sim.state.fighters[0].move).toBe('punch')
  expect(sim.state.fighters[0].hype).toBe(0)
  const full = duel()
  full.step(I.Taunt)
  ticks(full, 44)
  expect(full.state.fighters[0].hype).toBe(0)
  full.step()
  expect(full.state.fighters[0].hype).toBe(15)
})
test('mirrored directions, double taps, and ten frame ring wrapping', () => {
  expect(command(I.Left | I.Kick, I.Kick, -1)).toBe('forwardKick')
  expect(command(I.Left | I.Kick | I.Punch, I.Punch, -1)).toBe('ex')
  const h = history()
  for (let n = 0; n < 13; n++) record(h, 0, 1)
  record(h, I.Right, 1)
  record(h, 0, 1)
  expect(record(h, I.Right, 1).doubleTap).toBe(true)
  expect(h.frames).toHaveLength(10)
})
test.each([
  [I.SpecialSimple, 'forwardKick'],
  [I.Down | I.Kick, 'downKick'],
] as [number, MoveId][])('entity contact consumes the entity', (mask, id) => {
  const sim = duel()
  sim.step(mask)
  ticks(sim, moves[id].startup,mask)
  expect(sim.state.fighters[1].hp).toBe(1200 - moves[id].damage)
  expect([...sim.state.projectiles, ...sim.state.traps]).toHaveLength(0)
})
test('simultaneous lethal hits at one round each enter a 15 second climax', () => {
  const sim = duel(),
    s = sim.state
  s.round = 3
  s.wins = [1, 1]
  s.fighters.forEach((f) => (f.hp = 1))
  sim.step(0, I.Punch)
  sim.step(I.Punch)
  ticks(sim, 4)
  expect(s.fighters.map((f) => f.hp)).toEqual([0, 0])
  ticks(sim, 90)
  expect(s).toMatchObject({ time: 900, climax: true, phase: 'fight' })
  expect(s.fighters.map((f) => [f.hp, f.hype])).toEqual([
    [237, 100],
    [300, 100],
  ])
})
test.each([60, 99] as const)('timer %i and first to two wins', (timer) => {
  const sim = new Simulation(undefined, timer)
  expect(sim.state.time).toBe(timer * 60)
  for (let round = 1; round <= 2; round++) {
    sim.state.time = 1
    sim.state.fighters[1].hp--
    sim.step()
    expect(sim.state.wins[0]).toBe(round)
    if (round === 1) ticks(sim, 90)
  }
  expect(sim.state.phase).toBe('matchOver')
})
test('snapshot replay preserves every byte of state and event sequence', () => {
  const sim = duel()
  sim.step(I.Punch)
  ticks(sim, 4)
  const before = sim.cloneSnapshot(),
    encoded = JSON.stringify(before)
  function replay() {
    return Array.from({ length: 1000 }, (_, i) =>
      sim.step(
        i % 23 === 0 ? I.SpecialSimple : i % 17 === 0 ? I.Kick : I.Right,
        i % 31 === 0 ? I.Kick : I.Left,
      ),
    )
  }
  const events = replay(),
    end = JSON.stringify(sim.state)
  sim.restoreSnapshot(JSON.parse(encoded))
  expect(replay()).toEqual(events)
  expect(JSON.stringify(sim.state)).toBe(end)
  expect(JSON.stringify(before)).toBe(encoded)
})
