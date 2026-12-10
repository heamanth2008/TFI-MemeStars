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
        fighterId: 'ledger_lallu',
        moveId: 'forwardKick',
        voiceKey: 'lallu_sp1_case',
        subtitleText: 'Courier case from the capital! Catch!',
        priority: 2,
        durationFrames: 60,
      })
      const sp2 = mgr.playMoveVoice({
        fighterSlot: 0,
        fighterId: 'ledger_lallu',
        moveId: 'downPunch',
        voiceKey: 'lallu_sp2_hit_me',
        subtitleText: 'WHY DID YOU HIT ME?!',
        priority: 2,
        durationFrames: 60,
      })
      const sup = mgr.playMoveVoice({
        fighterSlot: 0,
        fighterId: 'ledger_lallu',
        moveId: 'super',
        voiceKey: 'lallu_super',
        subtitleText: 'WHO DARES OPPOSE ME?! WRAP UP!',
        priority: 1,
        durationFrames: 90,
      })

      expect(sp1).toBe(true)
      expect(sp2).toBe(true)
      expect(sup).toBe(true)
      expect(mgr.activeSpeech[0]?.text).toBe('WHO DARES OPPOSE ME?! WRAP UP!')
    } finally {
      ;(globalThis as Record<string, unknown>).AudioContext = orig
    }
  })
})