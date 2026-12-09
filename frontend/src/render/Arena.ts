import { VIEW_HEIGHT, VIEW_WIDTH } from '../engine/Constants'
import { drawScene, type SceneFrame } from './Scene'

export async function arena(host: HTMLElement, initial: SceneFrame) {
  const canvas = document.createElement('canvas')
  canvas.width = VIEW_WIDTH
  canvas.height = VIEW_HEIGHT
  canvas.dataset.renderer = 'canvas-2d'
  const ctx = canvas.getContext('2d')!
  drawScene(ctx, initial)
  host.replaceChildren(canvas)
  return {
    paint: (frame: SceneFrame) => drawScene(ctx, frame),
    dispose: () => canvas.remove(),
  }
}
