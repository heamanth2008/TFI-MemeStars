import type { MutableRefObject, RefObject } from 'react'
import { health, type FighterId, type MatchSnapshot, type MoveId } from '../engine/Types'
import { roster } from '../engine/RosterData'
import { sound } from '../audio/AudioManager'
import { stages } from '../render/StageRenderer'
import type { Room } from '../net/Room'
import { TouchHud } from './TouchHud'
import { Portrait } from './Portrait'
import type { Setup } from './Battle'

export interface BattleHudProps {
  config: Setup
  state: MatchSnapshot
  ladder: number
  watchStage: number
  spec: boolean
  train: boolean
  room?: Room
  hostRef: RefObject<HTMLDivElement | null>
  trailHp: [number, number]
  anchor: { tag: string; text: string } | null
  intro: boolean
  paused: boolean
  setPause: (v: boolean) => void
  network: string
  isMatchOver: boolean
  won: boolean
  verdict: string
  stats: { hits: number; maxCombo: number }
  gif: string
  emoji: string
  headline: string
  netFrames: number
  boxes: boolean
  setBoxes: (v: boolean) => void
  dummy: string
  setDummy: (v: string) => void
  recording: boolean
  onToggleRecord: () => void
  trial: number
  trials: readonly (readonly string[])[]
  done: number[]
  onSelectTrial: (idx: number) => void
  remaining: (slot: number) => number
  touchRef: MutableRefObject<number>
  home: () => void
  swap: () => void
  again: () => void
  next: (won: boolean) => void
  exportClip: () => void
  vsTagline: (a: FighterId, b: FighterId) => string
}

export function BattleHud(props: BattleHudProps) {
  const {
    config,
    state: s,
    ladder,
    watchStage,
    spec,
    train,
    room,
    hostRef,
    trailHp,
    anchor,
    intro,
    paused,
    setPause,
    network,
    isMatchOver,
    won,
    verdict,
    stats,
    gif,
    emoji,
    headline,
    netFrames,
    boxes,
    setBoxes,
    dummy,
    setDummy,
    recording,
    onToggleRecord,
    trial,
    trials,
    done,
    onSelectTrial,
    remaining,
    touchRef,
    home,
    swap,
    again,
    next,
    exportClip,
    vsTagline,
  } = props

  return (
    <section className="battle">
      <div className="section-head battle-top">
        <div>
          <small>
            {config.mode}
            {config.mode === 'Arcade Story' ? ' · Bout ' + (ladder + 1) + '/8' : ''}
          </small>
          <h2>{stages[spec ? watchStage : config.stage]?.[1] ?? stages[0][1]}</h2>
        </div>
        <div className="actions">
          {!room && <button onClick={() => setPause(!paused)}>{paused ? 'Resume' : 'Pause'}</button>}
          <button onClick={home}>Exit match</button>
        </div>
      </div>
      <div className="screen">
        <div className="canvas-host" ref={hostRef} />
        <div className="healthbar">
          {s.fighters.map((f, i) => {
            const maxHp = health[f.id]
            const pct = Math.max(0, (100 * f.hp) / maxHp)
            const trailPct = Math.max(pct, (100 * trailHp[i]) / maxHp)
            return (
              <div className={'meter side' + i} key={i}>
                <div className="meter-badge">
                  <Portrait
                    id={f.id}
                    closeup
                    palette={config.palettes[i]}
                    face={f.hp === 0 ? 'KNOCKOUT_DERP' : f.combo ? 'SHOCKED_EYEPOP' : 'NEUTRAL_SWAG'}
                  />
                </div>
                <div className="meter-info">
                  <b>{roster[f.id].name}</b>
                  <div className={'strip ' + (f.hp / maxHp < 0.25 ? 'danger' : '')}>
                    <span className="trail" style={{ width: trailPct + '%' }} />
                    <i style={{ width: pct + '%' }} />
                  </div>
                  <small>
                    {f.hp} HP　{'★'.repeat(s.wins[i])}
                  </small>
                </div>
              </div>
            )
          })}
        </div>
        <div className="clap">
          <small>ROUND {s.round}</small>
          {s.time < 0 ? '∞' : Math.ceil(s.time / 60)}
        </div>
        <div className="demand">
          {s.fighters.map((f, i) => (
            <div key={i} className={f.hype === 100 ? 'ready' : ''}>
              <small>{f.hype === 100 ? 'HOUSEFULL 100% READY!' : 'SUPER / HYPE'} · {f.hype}%</small>
              <progress max="100" value={f.hype} />
            </div>
          ))}
        </div>
        {anchor && (
          <div className="anchor-banner">
            <small>{anchor.tag}</small>
            <strong>{anchor.text}</strong>
          </div>
        )}
        {Math.max(...s.fighters.map((f) => f.combo)) > 1 && (
          <strong className="combo">{Math.max(...s.fighters.map((f) => f.combo))} HIT COMBO</strong>
        )}
        {intro && (
          <div className="veil">
            <h2>
              {roster[config.ids[0]].name} vs {roster[config.ids[1]].name}
            </h2>
            <small>{vsTagline(config.ids[0], config.ids[1])}</small>
          </div>
        )}
        {paused && !isMatchOver && (
          <div className="veil">
            <h2>{network || 'Intermission'}</h2>
            {!room && <button onClick={() => setPause(false)}>Resume match</button>}
          </div>
        )}
        {isMatchOver && (
          <div className="veil verdict">
            <small>TFI MEMESTARS · BOX OFFICE REPORT</small>
            <h2>{verdict}</h2>
            <p>
              {s.wins.join(' – ')} rounds　·　{stats.hits} hits　·　Best combo {stats.maxCombo}
            </p>
            <div className="actions">
              {!spec && (
                <button
                  onClick={() => {
                    room?.send({ type: 'rematch' })
                    again()
                  }}
                >
                  Rematch
                </button>
              )}
              {!room && <button onClick={swap}>Swap fighter</button>}
              {config.mode === 'Arcade Story' && (
                <button onClick={() => next(won)}>{won ? 'Continue run' : 'Retry rival'}</button>
              )}
              <button disabled={gif === 'Encoding…'} onClick={exportClip}>
                Save Funny Moment (GIF)
              </button>
            </div>
            {gif}
          </div>
        )}
        {sound.subtitleUntil > performance.now() && <span className="subtitle">{sound.subtitle}</span>}
        {!spec && !paused && !isMatchOver && (
          <TouchHud
            onChange={(m) => {
              touchRef.current = m
            }}
            facing={s.fighters[room?.seat === 1 ? 1 : 0].facing}
            simple={config.simple}
          />
        )}
        {emoji && <span className="emoji">{emoji}</span>}
      </div>
      <div className="ticker">
        <b>TFI BREAKING</b>
        <span>{headline}</span>
      </div>
      {room && (
        <p>
          {network} · {room.ping} ms · {netFrames} rollback frames　
          {['🔥', '🎬', '👏', '😂'].map((e) => (
            <button key={e} onClick={() => room.signal({ type: 'emoji', emoji: e })}>
              {e}
            </button>
          ))}
        </p>
      )}
      {train && (
        <div className="training">
          <button aria-pressed={boxes} onClick={() => setBoxes(!boxes)}>
            Hitboxes {boxes ? 'on' : 'off'}
          </button>
          <label>
            Dummy{' '}
            <select value={dummy} onChange={(e) => setDummy(e.target.value)}>
              {['Stand', 'Crouch', 'Auto-Block', 'CPU', 'Playback'].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <button onClick={onToggleRecord}>{recording ? 'Finish recording' : 'Record P2'}</button>
          <b>Frame advantage {remaining(1) - remaining(0)}f</b>
          <label>
            Combo trial{' '}
            <select value={trial} onChange={(e) => onSelectTrial(+e.target.value)}>
              {trials.map((v, i) => (
                <option key={i} value={i}>
                  {done.includes(i) ? '✓ ' : ''}
                  {v.map((k) => roster[config.ids[0]].moves[k as MoveId].title).join(' → ')}
                </option>
              ))}
            </select>
          </label>
          <button onClick={exportClip}>{gif || 'Export practice GIF'}</button>
        </div>
      )}
      <details>
        <summary>Controls &amp; move list</summary>
        <p>
          WASD move · J punch · K kick · I grab · Shift dash · T taunt · L super · Hold back to guard. P2 uses arrows
          and numpad 1, 2, 3, 5, 0.
        </p>
        <p>
          {['→ + K', '↓ + J', '↓ + K'].map((v, i) => v + '　' + roster[config.ids[0]].specials[i]).join('　 /　 ')}
        </p>
      </details>
    </section>
  )
}
