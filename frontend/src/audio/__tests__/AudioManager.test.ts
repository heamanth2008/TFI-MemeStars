import { describe, expect, test } from 'vitest'
import { AudioManager } from '../AudioManager'

function mockAudioContext() {
  let now = 10
  const makeGain = () => ({
    gain: {
      value: 0.26,
      setValueAtTime: () => {},
      linearRampToValueAtTime: () => {},
      exponentialRampToValueAtTime: () => {},
      cancelScheduledValues: () => {},
      setTargetAtTime: () => {},
    },
    connect: () => {},
    disconnect: () => {},
  })
  const makeOsc = () => ({
    type: 'triangle',
    frequency: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} },
    connect: () => {},
    disconnect: () => {},
    start: () => {},
    stop: () => {},
    onended: null as null | (() => void),
  })
  return {
    get currentTime() { return now },
    set currentTime(v: number) { now = v },
    state: 'running',
    destination: {},
    createGain: makeGain,
    createOscillator: makeOsc,
    resume: async () => {},
  }
}

describe('AudioManager anti-mute & per-move voice rules', () => {
  test('light-hit priority-1 cues keep 1.8s cooldown while Special/EX/Taunt/Super play back-to-back without cooldown blocking', async () => {
    const mockCtx = mockAudioContext()
    const orig = (globalThis as Record<string, unknown>).AudioContext
    ;(globalThis as Record<string, unknown>).AudioContext = function () { return mockCtx }
    try {
      const mgr = new AudioManager()
      await mgr.start()

      // First generic priority-1 cue plays; immediate second priority-1 cue within 1.8s is blocked
      expect(mgr.cue('Ouch!', 0, 1)).toBe(true)
      expect(mgr.cue('Ouch again!', 0, 1)).toBe(false)

      // Back-to-back Special / EX / Taunt / Super moves NEVER get blocked by the 1.8s grunt cooldown
      const sp1 = mgr.playMoveVoice({
        fighterSlot: 0,
        fighterId: 'kill_bill_pandu',
        moveId: 'forwardKick',
        voiceKey: 'pandu_sp1_gajala',
        subtitleText: 'Gajala from Washington DC! Suitcase catch!',
        priority: 2,
        durationFrames: 60,
      })
      const sp2 = mgr.playMoveVoice({
        fighterSlot: 0,
        fighterId: 'kill_bill_pandu',
        moveId: 'downPunch',
        voiceKey: 'pandu_sp2_nannu_kottaru',
        subtitleText: 'NANNU KOTTARU ENTI?!',
        priority: 2,
        durationFrames: 60,
      })
      const sup = mgr.playMoveVoice({
        fighterSlot: 0,
        fighterId: 'kill_bill_pandu',
        moveId: 'super',
        voiceKey: 'pandu_super',
        subtitleText: 'EVADU RA NAAKU OPPOSITE?! PACKUP!',
        priority: 1,
        durationFrames: 90,
      })

      expect(sp1).toBe(true)
      expect(sp2).toBe(true)
      expect(sup).toBe(true)
      expect(mgr.activeSpeech[0]?.text).toBe('EVADU RA NAAKU OPPOSITE?! PACKUP!')
    } finally {
      ;(globalThis as Record<string, unknown>).AudioContext = orig
    }
  })
})
