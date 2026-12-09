import type { SceneFrame } from './Scene'

export class ClipRecorder {
  private ring: SceneFrame[] = []
  private cursor = 0
  private last = -1

  capture(frame: SceneFrame) {
    const tick = frame.state.tick
    if (tick % 3 || tick === this.last) return
    this.last = tick
    const compact: SceneFrame = {
      ...frame,
      events: frame.events.filter((e) => tick - e.tick <= 34),
    }
    this.ring[this.cursor] = structuredClone(compact)
    this.cursor = (this.cursor + 1) % 200
  }

  async save() {
    const frames =
      this.ring.length < 200
        ? this.ring
        : [...this.ring.slice(this.cursor), ...this.ring.slice(0, this.cursor)]
    if (!frames.length) throw Error('Play a few frames to record a clip.')
    const worker = new Worker(new URL('./gif.worker.ts', import.meta.url), { type: 'module' })
    try {
      const data = await new Promise<ArrayBuffer>((resolve, reject) => {
        worker.onmessage = (e) => (e.data.error ? reject(Error(e.data.error)) : resolve(e.data))
        worker.onerror = (e) => reject(Error(e.message))
        worker.postMessage(frames)
      })
      const url = URL.createObjectURL(new Blob([data], { type: 'image/gif' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'TFI-MemeStars-KO.gif'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
    } finally {
      worker.terminate()
    }
  }
}
