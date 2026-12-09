import { GIFEncoder } from 'gifenc'
import { drawScene, type SceneFrame } from './Scene'

const EXPORT_W = 640
const EXPORT_H = 360

self.onmessage = (event: MessageEvent<SceneFrame[]>) => {
  try {
    const canvas = new OffscreenCanvas(EXPORT_W, EXPORT_H)
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    const enc = GIFEncoder()
    const palette = Array.from({ length: 256 }, (_, i) => [
      Math.round(((i >> 5) * 255) / 7),
      Math.round((((i >> 2) & 7) * 255) / 7),
      (i & 3) * 85,
    ])
    const indices = new Uint8Array(EXPORT_W * EXPORT_H)
    for (const f of event.data) {
      ctx.save()
      ctx.setTransform(0.5, 0, 0, 0.5, 0, 0)
      drawScene(ctx, f)
      ctx.restore()
      const rgba = ctx.getImageData(0, 0, EXPORT_W, EXPORT_H).data
      for (let i = 0; i < indices.length; i++) {
        const j = i * 4
        indices[i] = (rgba[j] & 224) | ((rgba[j + 1] >> 3) & 28) | (rgba[j + 2] >> 6)
      }
      enc.writeFrame(indices, EXPORT_W, EXPORT_H, { palette, delay: 50 })
    }
    enc.finish()
    const bytes = enc.bytes().slice()
    self.postMessage(bytes.buffer, { transfer: [bytes.buffer] })
  } catch (error) {
    self.postMessage({ error: String(error) })
  }
}
