import { ids } from '../engine/RosterData'
import type { FaceExpression, FighterId } from '../engine/Types'
import { AssetStore } from '../storage/AssetStore'

export const MEME_EXPRESSIONS: readonly FaceExpression[] = [
  'neutral',
  'attack',
  'shocked',
  'confused',
  'smug',
  'ko',
] as const

export type FaceSource = 'custom' | 'static' | 'procedural'

interface FaceEntry {
  sticker: HTMLCanvasElement
  previewUrl: string
  source: FaceSource
  fileName?: string
}

const staticFaceFiles = import.meta.glob('/public/assets/meme-faces/**/*.{webp,png}', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>

function buildComicSticker(img: HTMLImageElement): HTMLCanvasElement {
  const w = 96
  const h = 104
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')!
  const cx = w / 2
  const cy = h / 2
  const rx = 40
  const ry = 44

  c.save()
  c.beginPath()
  c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  c.clip()

  const scale = Math.max((rx * 2) / img.naturalWidth, (ry * 2) / img.naturalHeight)
  const dw = img.naturalWidth * scale
  const dh = img.naturalHeight * scale
  c.filter = 'contrast(1.12) saturate(1.14) sepia(0.06)'
  c.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh)
  c.filter = 'none'
  c.restore()

  // 2px crisp rim highlight inside the ink border
  c.beginPath()
  c.ellipse(cx, cy, rx - 1.5, ry - 1.5, 0, 0, Math.PI * 2)
  c.strokeStyle = '#fff3d1'
  c.lineWidth = 2
  c.stroke()

  // Bold 3px dark ink comic-sticker border
  c.beginPath()
  c.ellipse(cx, cy, rx + 0.5, ry + 0.5, 0, 0, Math.PI * 2)
  c.strokeStyle = '#111111'
  c.lineWidth = 3.2
  c.stroke()

  return canvas
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Image load failed'))
    img.src = url
  })
}

export function staticFaceAssetUrl(fighterId: FighterId, expression: FaceExpression): string | null {
  const base = `/public/assets/meme-faces/${fighterId}/${expression}`
  return staticFaceFiles[`${base}.webp`] ?? staticFaceFiles[`${base}.png`] ?? null
}

class MemeFaceManagerImpl {
  private cache = new Map<string, FaceEntry>()
  private listeners = new Set<() => void>()
  private hydrated = false
  private hydrating: Promise<void> | null = null

  private key(fighterId: FighterId, expression: FaceExpression) {
    return `${fighterId}:${expression}`
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private notify() {
    for (const fn of this.listeners) fn()
  }

  async hydrateAll(): Promise<void> {
    if (this.hydrated || typeof document === 'undefined') return
    if (this.hydrating) return this.hydrating
    this.hydrating = (async () => {
      const jobs: Promise<void>[] = []
      for (const id of ids) {
        for (const exp of MEME_EXPRESSIONS) {
          jobs.push(this.resolveFace(id, exp))
        }
      }
      await Promise.all(jobs)
      this.hydrated = true
      this.notify()
    })()
    return this.hydrating
  }

  private async resolveFace(fighterId: FighterId, expression: FaceExpression): Promise<void> {
    const k = this.key(fighterId, expression)
    try {
      const stored = await AssetStore.loadFace(fighterId, expression)
      if (stored?.blob) {
        const url = URL.createObjectURL(stored.blob)
        try {
          const img = await loadImage(url)
          const sticker = buildComicSticker(img)
          this.cache.set(k, {
            sticker,
            previewUrl: url,
            source: 'custom',
            fileName: stored.fileName,
          })
          return
        } catch {
          URL.revokeObjectURL(url)
        }
      }
    } catch {
      // Fall through to static asset
    }

    const staticUrl = staticFaceAssetUrl(fighterId, expression)
    if (staticUrl) {
      try {
        const img = await loadImage(staticUrl)
        const sticker = buildComicSticker(img)
        this.cache.set(k, {
          sticker,
          previewUrl: staticUrl,
          source: 'static',
        })
        return
      } catch {
        // Fall through to procedural face
      }
    }
    this.cache.delete(k)
  }

  async setCustomFace(
    fighterId: FighterId,
    expression: FaceExpression,
    blob: Blob,
    fileName: string,
  ): Promise<void> {
    await AssetStore.saveFace(fighterId, expression, blob, fileName)
    const old = this.cache.get(this.key(fighterId, expression))
    if (old?.source === 'custom' && old.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(old.previewUrl)
    }
    await this.resolveFace(fighterId, expression)
    this.notify()
  }

  async resetFace(fighterId: FighterId, expression: FaceExpression): Promise<void> {
    await AssetStore.deleteFace(fighterId, expression)
    const old = this.cache.get(this.key(fighterId, expression))
    if (old?.source === 'custom' && old.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(old.previewUrl)
    }
    await this.resolveFace(fighterId, expression)
    this.notify()
  }

  getSticker(fighterId: FighterId, expression: FaceExpression): HTMLCanvasElement | null {
    return this.cache.get(this.key(fighterId, expression))?.sticker ?? null
  }

  getInfo(
    fighterId: FighterId,
    expression: FaceExpression,
  ): { source: FaceSource; previewUrl: string | null; fileName?: string } {
    const entry = this.cache.get(this.key(fighterId, expression))
    if (!entry) return { source: 'procedural', previewUrl: null }
    return { source: entry.source, previewUrl: entry.previewUrl, fileName: entry.fileName }
  }
}

export const memeFaces = new MemeFaceManagerImpl()
