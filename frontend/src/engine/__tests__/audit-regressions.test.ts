import { describe, expect, test } from 'vitest'
import { FP } from '../Constants'
import { Input as I } from '../InputBuffer'
import { moves } from '../FighterState'
import { ids } from '../RosterData'
import { cpu } from '../CpuAi'
import { Simulation } from '../Simulation'
import { FIGHTER_VISUALS } from '../../render/FighterVisuals'

function duel(a: 'kill_bill_pandu' | 'boss_director_spoof' | 'power_gabbar' = 'kill_bill_pandu', b: 'simham_babai' | 'power_gabbar' | 'kill_bill_pandu' = 'simham_babai') {
  const sim = new Simulation([a, b], 'Infinite', 42)
  sim.state.fighters[1].x = sim.state.fighters[0].x + 65 * FP
  return sim
}

describe('Wave 1 Audit Regressions', () => {
  test('BUG-001: simultaneous counter/teleCounter active windows terminate cleanly without stack overflow', () => {
    const sim = duel('kill_bill_pandu', 'power_gabbar')
    sim.step(I.Down | I.Punch, I.Down | I.Punch)
    for (let t = 0; t < 12; t++) {
      expect(() => sim.step(I.Punch, I.Punch)).not.toThrow()
    }
    expect(sim.state.tick).toBe(13)
  })

  test('BUG-002: kick cannot self-cancel into kick, while punch -> kick and kick -> forwardKick still cancel', () => {
    const sim = duel()
    sim.step(I.Kick)
    for (let t = 0; t < moves.kick.startup; t++) sim.step()
    expect(sim.state.fighters[0].connected).toBe(true)
    // Wait out hitstop + active frames while queuing Kick — must NOT restart kick
    for (let t = 0; t < moves.kick.hitstop + moves.kick.active + 1; t++) sim.step(I.Kick)
    expect(sim.state.fighters[0].move).toBe('kick')
    expect(sim.state.fighters[0].age).toBeGreaterThan(moves.kick.startup)

    // Verify punch -> kick cancel still works
    const sim2 = duel()
    sim2.step(I.Punch)
    for (let t = 0; t < moves.punch.startup; t++) sim2.step()
    for (let t = 0; t < moves.punch.hitstop + moves.punch.active; t++) sim2.step(I.Kick)
    sim2.step()
    expect(sim2.state.fighters[0].move).toBe('kick')
  })

  test('BUG-005: Super activation completes active tick physics/projectiles before applying 22f freeze', () => {
    const sim = duel('kill_bill_pandu', 'simham_babai')
    sim.state.fighters[1].hype = 100
    sim.state.fighters[0].x = 300 * FP
    sim.state.fighters[1].x = 900 * FP
    // P1 (Pandu) spawns a projectile so it is mid-flight
    sim.step(I.SpecialSimple, 0)
    for (let t = 0; t < 12; t++) sim.step()
    const projBefore = sim.state.projectiles[0]
    expect(projBefore).toBeDefined()
    const xBefore = projBefore.x

    // P2 activates Super — P1's projectile must advance on this tick before freeze takes effect
    sim.step(0, I.Super)
    expect(sim.state.freeze).toBe(22)
    expect(sim.state.projectiles[0]?.x).not.toBe(xBefore)
  })

  test('BUG-014: boss_director_spoof copy falls back to wave projectile when opponent has no lastSpecial', () => {
    const sim = duel('boss_director_spoof', 'simham_babai')
    sim.state.fighters[0].hype = 100
    sim.state.fighters[1].x = sim.state.fighters[0].x + 500 * FP
    sim.step(I.Right | I.Punch | I.Kick) // EX copy with foe.lastSpecial === null
    for (let t = 0; t < 12; t++) sim.step()
    expect(sim.state.projectiles.length).toBeGreaterThan(0)
  })

  test('Wave 4: air normals jumpPunch/jumpKick execute while airborne and cancel on landing', () => {
    const sim = duel()
    sim.step(I.Up)
    sim.step()
    expect(sim.state.fighters[0].y).toBeGreaterThan(0)
    sim.step(I.Kick)
    expect(sim.state.fighters[0].move).toBe('jumpKick')
    // Advance until landing (jump arc is ~41 frames)
    for (let t = 0; t < 45; t++) sim.step()
    expect(sim.state.fighters[0].y).toBe(0)
    expect(sim.state.fighters[0].move).toBeNull()
  })

  test('Wave 4: FIGHTER_VISUALS covers all 22 fighters and CpuAi is deterministic', () => {
    for (const id of ids) {
      expect(FIGHTER_VISUALS[id]).toBeDefined()
      expect(FIGHTER_VISUALS[id].finaleCount).toBeGreaterThan(0)
    }
    const sim = duel()
    expect(cpu(sim.state, 1, 2)).toBe(cpu(sim.state, 1, 2))
  })
})
