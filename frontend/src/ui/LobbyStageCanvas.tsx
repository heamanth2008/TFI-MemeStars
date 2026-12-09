import { useEffect, useRef } from 'react'
import { drawFighter, faces } from '../render/FighterRig'
import { background } from '../render/StageRenderer'
import { memeFaces } from '../render/MemeFaceManager'
import type { FighterId } from '../engine/Types'

export function LobbyStageCanvas({
  stage,
  ids,
  palettes,
}: {
  stage: number
  ids: [FighterId, FighterId]
  palettes: [number, number]
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef({ stage, ids, palettes })
  stateRef.current = { stage, ids, palettes }

  useEffect(() => {
    let raf = 0
    let tick = 0
    let last = 0
    let acc = 0
    const STEP_MS = 1000 / 60
    const unsub = memeFaces.subscribe(() => {
      // Next RAF frame automatically picks up newly hydrated stickers
    })

    const paint = (now: number) => {
      raf = requestAnimationFrame(paint)
      if (document.hidden) {
        last = now
        return
      }
      acc += Math.min(100, now - (last || now))
      last = now
      if (acc < STEP_MS) return
      while (acc >= STEP_MS) {
        acc -= STEP_MS
        tick++
      }

      const canvas = ref.current
      if (!canvas) return
      const c = canvas.getContext('2d')
      if (!c) return
      const cur = stateRef.current
      c.clearRect(0, 0, 1280, 720)
      background(c, cur.stage, tick, 0, 0, false, false, false, 0, false)

      const p1Taunt = tick % 260 > 210
      const p2Taunt = (tick + 130) % 260 > 210
      const p1Yaw = 0.36 + Math.sin(tick * 0.025) * 0.14
      const p2Yaw = 0.36 - Math.sin(tick * 0.025) * 0.14

      // Soft ground contact shadows
      c.fillStyle = '#09112466'
      c.beginPath()
      c.ellipse(195, 598, 76, 15, 0, 0, Math.PI * 2)
      c.ellipse(1085, 598, 76, 15, 0, 0, Math.PI * 2)
      c.fill()

      // Left Fighter (1P • YOU) in 3D perspective
      c.save()
      c.translate(195, 592)
      c.scale(1.92, 1.92)
      drawFighter(c, {
        id: cur.ids[0],
        face: p1Taunt ? faces[4] : faces[0],
        tick,
        action: p1Taunt ? 'TAUNT' : 'IDLE',
        palette: cur.palettes[0],
        yaw: p1Yaw,
      })
      c.restore()

      // Right Fighter (CPU / 2P) facing P1 in 3D perspective
      c.save()
      c.translate(1085, 592)
      c.scale(-1.92, 1.92)
      drawFighter(c, {
        id: cur.ids[1],
        face: p2Taunt ? faces[4] : faces[0],
        tick: tick + 27,
        action: p2Taunt ? 'TAUNT' : 'IDLE',
        palette: cur.palettes[1],
        yaw: p2Yaw,
      })
      c.restore()
    }

    raf = requestAnimationFrame(paint)
    return () => {
      cancelAnimationFrame(raf)
      unsub()
    }
  }, [])

  return (
    <canvas
      ref={ref}
      width={1280}
      height={720}
      className="lobby-stage-canvas"
      aria-hidden="true"
    />
  )
}
