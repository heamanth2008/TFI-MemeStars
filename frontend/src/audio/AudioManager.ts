import type { FighterId, GameEvent, MatchSnapshot, Slot } from '../engine/Types'
import { AssetStore, readPref, writePref } from '../storage/AssetStore'

export interface MoveVoiceRequest {
  fighterSlot: Slot
  fighterId: FighterId
  moveId: string
  voiceKey: string
  subtitleText: string
  priority: 1 | 2
  durationFrames: number
}

export interface ActiveSpeech {
  text: string
  fighterId: FighterId
  startedAt: number
  until: number
}

interface ActiveSlotVoice {
  src: AudioScheduledSourceNode
  gain: GainNode
}

const staticVoiceFiles = import.meta.glob('/public/assets/audio/voices/**/*.{ogg,mp3}', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>

const legacyPackFiles = import.meta.glob('/public/assets/audio/*.{ogg,mp3}', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>

export function staticVoiceAssetUrl(fighterId: FighterId, voiceKey: string): string | null {
  const base = `/public/assets/audio/voices/${fighterId}/${voiceKey}`
  return staticVoiceFiles[`${base}.ogg`] ?? staticVoiceFiles[`${base}.mp3`] ?? null
}

export class AudioManager {
  private ctx?: AudioContext
  private buses: GainNode[] = []
  private nextBeat = 0
  private beat = 0
  private last = [-10, -10]
  private priorityUntil = 0
  private voices = new Map<number, AudioScheduledSourceNode>()
  private fighterVoices = new Map<number, ActiveSlotVoice>()
  private pack = new Map<string, AudioBuffer>()
  private customVoices = new Map<string, AudioBuffer>()
  private loading = new Set<string>()
  private intensity = 0
  private listeners = new Set<() => void>()

  muted = false
  creatorSafe = readPref('fight-creator', 'memestars-creator') !== 'off'
  speechFallback = readPref('fight-speech', 'memestars-speech') === 'on'
  subtitle = ''
  subtitleUntil = 0
  activeSpeech: Partial<Record<Slot, ActiveSpeech>> = {}

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private notify() {
    for (const fn of this.listeners) fn()
  }

  setCreator(safe: boolean) {
    this.creatorSafe = safe
    writePref('fight-creator', 'memestars-creator', safe ? 'on' : 'off')
    this.notify()
  }

  setSpeechFallback(enabled: boolean) {
    this.speechFallback = enabled
    writePref('fight-speech', 'memestars-speech', enabled ? 'on' : 'off')
    this.notify()
  }

  setMuted(muted: boolean) {
    this.muted = muted
    this.notify()
  }

  async hydrateFighterVoices(fighterId: FighterId): Promise<void> {
    if (!this.ctx) return
    try {
      const keys = await AssetStore.listVoiceKeys()
      const prefix = `${fighterId}:`
      await Promise.all(
        keys
          .filter((k) => k.startsWith(prefix))
          .map((k) => this.resolveVoiceBuffer(fighterId, k.slice(prefix.length))),
      )
    } catch {
      // Ignore storage read failures
    }
  }

  async start() {
    try {
      if (!this.ctx && typeof AudioContext !== 'undefined') {
        this.ctx = new AudioContext()
        this.buses = Array.from({ length: 4 }, () => {
          const g = this.ctx!.createGain()
          g.gain.value = 0.26
          g.connect(this.ctx!.destination)
          return g
        })
      }
      if (this.ctx && this.ctx.state === 'suspended') await this.ctx.resume()
    } catch {
      // Ignore autoplay lock errors
    }
  }

  async loadPack(files: Record<string, string>) {
    await this.start()
    if (!this.ctx) return
    for (const [key, url] of Object.entries(files)) {
      const response = await fetch(url)
      if (!response.ok) throw Error('Audio pack could not load ' + key)
      this.pack.set(key, await this.ctx.decodeAudioData(await response.arrayBuffer()))
    }
  }

  private async resolveVoiceBuffer(fighterId: FighterId, voiceKey: string): Promise<AudioBuffer | null> {
    if (!this.ctx) return null
    const idKey = `${fighterId}:${voiceKey}`
    if (this.customVoices.has(idKey)) return this.customVoices.get(idKey)!
    if (this.pack.has(idKey)) return this.pack.get(idKey)!
    if (this.loading.has(idKey)) return null
    this.loading.add(idKey)
    try {
      const stored = await AssetStore.loadVoice(fighterId, voiceKey)
      if (stored?.blob) {
        const buf = await this.ctx.decodeAudioData(await stored.blob.arrayBuffer())
        this.customVoices.set(idKey, buf)
        return buf
      }
      const staticUrl = staticVoiceAssetUrl(fighterId, voiceKey)
      if (staticUrl && !this.creatorSafe) {
        const res = await fetch(staticUrl)
        if (res.ok) {
          const buf = await this.ctx.decodeAudioData(await res.arrayBuffer())
          this.pack.set(idKey, buf)
          return buf
        }
      }
    } catch {
      // Fall back to procedural synth
    } finally {
      this.loading.delete(idKey)
    }
    return null
  }

  async saveCustomVoice(fighterId: FighterId, voiceKey: string, blob: Blob, fileName: string) {
    await AssetStore.saveVoice(fighterId, voiceKey, blob, fileName)
    await this.start()
    const idKey = `${fighterId}:${voiceKey}`
    this.customVoices.delete(idKey)
    if (this.ctx) {
      try {
        const buf = await this.ctx.decodeAudioData(await blob.arrayBuffer())
        this.customVoices.set(idKey, buf)
      } catch {
        // Ignore decode failure if browser lacks codec
      }
    }
    this.notify()
  }

  async resetCustomVoice(fighterId: FighterId, voiceKey: string) {
    await AssetStore.deleteVoice(fighterId, voiceKey)
    this.customVoices.delete(`${fighterId}:${voiceKey}`)
    this.notify()
  }

  async getVoiceSource(fighterId: FighterId, voiceKey: string): Promise<'custom' | 'static' | 'synth'> {
    if (this.customVoices.has(`${fighterId}:${voiceKey}`)) return 'custom'
    try {
      const stored = await AssetStore.loadVoice(fighterId, voiceKey)
      if (stored) return 'custom'
    } catch {
      // Ignore IndexedDB absence
    }
    if (staticVoiceAssetUrl(fighterId, voiceKey)) return 'static'
    return 'synth'
  }

  private sample(key: string) {
    if (this.creatorSafe) return
    const slug = key.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const file = Object.keys(legacyPackFiles).find((p) => p.split('/').pop()?.split('.')[0] === slug)
    if (file && !this.loading.has(key) && !this.pack.has(key)) {
      this.loading.add(key)
      void this.loadPack({ [key]: legacyPackFiles[file] }).catch(() => this.loading.delete(key))
    }
  }

  private tone(bus: number, freq: number, length: number, type: OscillatorType, level: number, when = 0, cue = '') {
    const c = this.ctx
    if (!c || this.muted || !this.buses[bus]) return
    const time = c.currentTime + when
    const g = c.createGain()
    const sample = this.creatorSafe ? undefined : this.pack.get(cue)
    let src: AudioScheduledSourceNode
    if (sample) {
      const source = c.createBufferSource()
      source.buffer = sample
      src = source
      length = sample.duration
    } else {
      const osc = c.createOscillator()
      osc.type = type
      osc.frequency.setValueAtTime(freq, time)
      osc.frequency.exponentialRampToValueAtTime(Math.max(34, freq * 0.56), time + length)
      src = osc
    }
    if (bus < 2) {
      try {
        this.voices.get(bus)?.stop()
      } catch {
        // Ignore already-stopped source
      }
      this.voices.set(bus, src)
    }
    g.gain.setValueAtTime(0.001, time)
    g.gain.exponentialRampToValueAtTime(level, time + 0.009)
    g.gain.exponentialRampToValueAtTime(0.001, time + length)
    src.connect(g)
    g.connect(this.buses[bus])
    src.onended = () => {
      src.disconnect()
      g.disconnect()
      if (this.voices.get(bus) === src) this.voices.delete(bus)
    }
    src.start(time)
    src.stop(time + length + 0.01)
  }

  private fadeOutSlotVoice(slot: Slot) {
    const c = this.ctx
    const active = this.fighterVoices.get(slot)
    if (!c || !active) return
    const now = c.currentTime
    try {
      active.gain.gain.cancelScheduledValues(now)
      active.gain.gain.setValueAtTime(Math.max(0.0001, active.gain.gain.value), now)
      active.gain.gain.linearRampToValueAtTime(0.0001, now + 0.015)
      active.src.stop(now + 0.016)
    } catch {
      // Ignore stopped source
    }
    this.fighterVoices.delete(slot)
  }

  private speakFallback(text: string) {
    if (!this.speechFallback || this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return
    try {
      window.speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(text)
      utter.rate = 1.15
      utter.pitch = 1.05
      utter.volume = 0.75
      window.speechSynthesis.speak(utter)
    } catch {
      // Ignore speech synthesis errors
    }
  }

  /**
   * Plays a Special/EX/Taunt/Super voice cue.
   * Bypass rule: ALWAYS plays even if a light-hit grunt played recently on the same fighter.
   */
  playMoveVoice(req: MoveVoiceRequest): boolean {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const durMs = Math.max(1100, Math.round((req.durationFrames / 60) * 1000))
    const text = req.subtitleText || req.voiceKey

    this.subtitle = text
    this.subtitleUntil = nowMs + durMs
    this.activeSpeech[req.fighterSlot] = {
      text,
      fighterId: req.fighterId,
      startedAt: nowMs,
      until: nowMs + durMs,
    }

    if (this.muted) return false

    const c = this.ctx
    if (!c || c.state !== 'running') {
      this.speakFallback(text)
      return true
    }

    const now = c.currentTime
    // Fade out this fighter's previous grunt or voice line smoothly over 15ms
    this.fadeOutSlotVoice(req.fighterSlot)

    // Priority 1 (Super): duck BGM by -12 dB (0.26 -> 0.065)
    if (req.priority === 1 && this.buses[3]) {
      this.priorityUntil = now + 0.85
      const bgmGain = this.buses[3].gain
      bgmGain.cancelScheduledValues(now)
      bgmGain.setTargetAtTime(0.065, now, 0.02)
      bgmGain.setTargetAtTime(0.26, now + 0.9, 0.14)
    }

    const bus = req.priority === 1 ? 0 : 1
    const idKey = `${req.fighterId}:${req.voiceKey}`
    const cachedBuf = this.customVoices.get(idKey) ?? (this.creatorSafe ? undefined : this.pack.get(idKey))
    if (!cachedBuf) {
      void this.resolveVoiceBuffer(req.fighterId, req.voiceKey)
    }

    const g = c.createGain()
    let src: AudioScheduledSourceNode
    let length = req.priority === 1 ? 0.62 : 0.34
    if (cachedBuf) {
      const bufferSource = c.createBufferSource()
      bufferSource.buffer = cachedBuf
      src = bufferSource
      length = cachedBuf.duration
      g.gain.setValueAtTime(0.001, now)
      g.gain.linearRampToValueAtTime(0.95, now + 0.012)
    } else {
      const hash = Array.from(req.voiceKey).reduce((v, x) => v + x.charCodeAt(0), 0)
      const baseFreq = req.priority === 1 ? 210 + (hash % 180) : 175 + (hash % 210)
      const osc = c.createOscillator()
      osc.type = req.priority === 1 ? 'sawtooth' : 'triangle'
      osc.frequency.setValueAtTime(baseFreq, now)
      osc.frequency.exponentialRampToValueAtTime(Math.max(70, baseFreq * 0.68), now + length * 0.6)
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + length)
      src = osc
      g.gain.setValueAtTime(0.001, now)
      g.gain.exponentialRampToValueAtTime(0.32, now + 0.01)
      g.gain.exponentialRampToValueAtTime(0.001, now + length)
      this.speakFallback(text)
    }

    src.connect(g)
    g.connect(this.buses[bus] ?? c.destination)
    this.fighterVoices.set(req.fighterSlot, { src, gain: g })
    src.onended = () => {
      src.disconnect()
      g.disconnect()
      if (this.fighterVoices.get(req.fighterSlot)?.src === src) {
        this.fighterVoices.delete(req.fighterSlot)
      }
    }
    src.start(now)
    src.stop(now + length + 0.02)
    return true
  }

  cue(cue: string, actor = 0, priority = 1): boolean {
    if (!this.ctx || this.ctx.state !== 'running' || this.muted) return false
    const now = this.ctx.currentTime
    // Light-hit grunts / generic priority-1 cues keep the 1.8s per-fighter cooldown
    if (priority === 1 && (now - this.last[actor] < 1.8 || now < this.priorityUntil)) return false
    this.sample(cue)
    if (priority < 2) {
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now()
      this.subtitle = cue.match(/"([^"]+)"/)?.[1] ?? cue
      this.subtitleUntil = nowMs + 1600
    }
    if (priority === 1) this.last[actor] = now
    if (priority === 0) {
      this.priorityUntil = now + 0.8
      try {
        this.voices.get(1)?.stop()
      } catch {
        // Ignore
      }
      const gain = this.buses[3]?.gain
      if (gain) {
        gain.cancelScheduledValues(now)
        gain.setTargetAtTime(0.065, now, 0.02)
        gain.setTargetAtTime(0.26, now + 0.8, 0.12)
      }
    }
    const hash = Array.from(cue).reduce((v, x) => v + x.charCodeAt(0), 0)
    this.tone(
      priority,
      priority === 2 ? 85 + (hash % 200) : 155 + (hash % 260),
      priority === 0 ? 0.65 : priority === 1 ? 0.32 : 0.12,
      priority === 2 ? 'triangle' : 'sawtooth',
      0.3,
      0,
      cue,
    )
    return true
  }

  talkingPhase(slot: Slot): number {
    const speech = this.activeSpeech[slot]
    if (!speech) return 0
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now()
    if (nowMs > speech.until) {
      delete this.activeSpeech[slot]
      return 0
    }
    return (nowMs - speech.startedAt) / 1000
  }

  getActiveSpeeches(): Partial<Record<Slot, ActiveSpeech>> {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now()
    for (const slot of [0, 1] as const) {
      const s = this.activeSpeech[slot]
      if (s && nowMs > s.until) delete this.activeSpeech[slot]
    }
    return this.activeSpeech
  }

  update(s: MatchSnapshot, events: readonly GameEvent[]) {
    for (const e of events) {
      if (e.type === 'PLAY_MOVE_VOICE' && e.voiceKey && e.fighterId !== undefined && e.fighterSlot !== undefined) {
        this.playMoveVoice({
          fighterSlot: e.fighterSlot,
          fighterId: e.fighterId,
          moveId: e.moveId ?? 'forwardKick',
          voiceKey: e.voiceKey,
          subtitleText: e.subtitleText ?? e.cue,
          priority: e.priority ?? 2,
          durationFrames: e.durationFrames ?? 60,
        })
        continue
      }
      if (!this.ctx || this.muted) continue
      if (e.type === 'start' && (e.move === 'punch' || e.move === 'kick' || e.move === 'forwardKick' || e.move === 'downPunch' || e.move === 'downKick' || e.move === 'ex' || e.move === 'super')) {
        continue
      }
      this.cue(e.cue, e.actor, ['super', 'round', 'twist'].includes(e.type) ? 0 : e.type === 'hit' || e.type === 'block' ? 2 : 1)
    }
    if (!this.ctx || this.muted) return
    const now = this.ctx.currentTime
    if (now < this.nextBeat) return
    const fast = (s.time >= 0 && s.time < 900) || s.fighters.some((f) => f.twist)
    this.nextBeat = now + (fast ? 0.18 : 0.28)
    this.tone(3, [110, 146.8, 164.8, 98, 110, 130.8, 146.8, 82.4][this.beat % 8], 0.17, 'triangle', 0.24)
    this.tone(3, this.beat % 2 ? 145 : 68, 0.1, 'sine', 0.44)
    this.intensity += (Number(fast) - this.intensity) * 0.25
    if (this.intensity > 0.015) {
      this.tone(3, 196, 0.09, 'triangle', 0.3 * this.intensity, 0.075)
      this.tone(3, 75, 0.13, 'sine', 0.44 * this.intensity, 0.13)
    }
    this.beat++
  }
}

export const sound = new AudioManager()
