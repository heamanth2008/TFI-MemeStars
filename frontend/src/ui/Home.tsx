import { useState } from 'react'
import { ids, roster } from '../engine/RosterData'
import type { FighterId } from '../engine/Types'
import { stages } from '../render/StageRenderer'
import { sound } from '../audio/AudioManager'
import { LobbyStageCanvas } from './LobbyStageCanvas'
import { Portrait } from './Portrait'
import type { Mode, Setup } from './Battle'

export function Icon({ name }: { name: string }) {
  const icons: Record<string, string> = {
    bolt: 'M14 2 4 14h7l-2 9 12-15h-8z',
    ticket: 'm3 7 2-3 16 6-2 4q-4-1-4 3l-1 3-16-6 2-4q4 1 4-2z',
    pad: 'M6 7h12q3 0 4 9t-6-1H8q-6 8-6 1t4-9zm1 3v5m-2-2.5h4m6-1h.1m3 2h.1',
    fist: 'M4 13V8q0-3 3-1V5q2-3 4 0V4q2-3 4 0v2q3-3 4 1v6l2-3q3-1 2 3l-6 8H8z',
    reel: 'M12 2a10 10 0 1 0 .1 0zm0 4v2m6 3h-2m-3 6v-2m-7-3h2',
    sound: 'M4 9h4l6-5v16l-6-5H4zm13-1q4 4 0 8m3-11q6 7 0 14',
    globe: 'M12 2a10 10 0 1 0 .1 0zm0 0q-9 11 0 20 9-10 0-20zM2 12h20',
    cup: 'M6 3h12v4q0 9-6 10-6-1-6-10zm0 3H2q0 7 6 7m10-7h4q0 7-6 7m-4 4v4m-4 0h8',
  }
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  )
}

const CHAPTER_1_IDS = ids.slice(0, 14)
const CHAPTER_2_IDS = ids.slice(14)

export function Home({
  config,
  slot,
  setSlot,
  setFighter,
  cycleSkin,
  setStage,
  setLevel,
  setLocal2P,
  local2P,
  onFight,
  onPickMode,
  onOpenStudio,
  onOpenSettings,
  onOpenHelp,
  onOpenNews,
  onOpenStyles,
  onInstallApp,
  muted,
  onToggleMute,
}: {
  config: Setup
  slot: 0 | 1
  setSlot: (s: 0 | 1) => void
  setFighter: (id: FighterId, targetSlot?: 0 | 1) => void
  cycleSkin: (targetSlot: 0 | 1) => void
  setStage: (stageIdx: number) => void
  setLevel: (lvl: number) => void
  setLocal2P: (v: boolean) => void
  local2P: boolean
  onFight: (mode: Mode) => void
  onPickMode: (mode: Mode) => void
  onOpenStudio: () => void
  onOpenSettings: () => void
  onOpenHelp: () => void
  onOpenNews: () => void
  onOpenStyles: () => void
  onInstallApp: () => void
  muted: boolean
  onToggleMute: () => void
}) {
  const [hoveredId, setHoveredId] = useState<FighterId | null>(null)
  const p1 = roster[config.ids[0]]
  const p2 = roster[config.ids[1]]
  const p1Skin = p1.skins[config.palettes[0]] ?? p1.skins[0]
  const p2Skin = p2.skins[config.palettes[1]] ?? p2.skins[0]

  const pickRandom = () => {
    const pool = ids
    const pick = pool[Math.floor(Math.random() * pool.length)]
    void sound.start().then(() => sound.cue(roster[pick].taunt)).catch(() => {})
    setFighter(pick, slot)
  }

  const renderTile = (id: FighterId, isBoss = false) => {
    const f = roster[id]
    const isP1 = config.ids[0] === id
    const isP2 = config.ids[1] === id
    const activeForSlot = config.ids[slot] === id
    return (
      <button
        key={id}
        type="button"
        className={'dock-tile' + (activeForSlot ? ' active' : '') + (isP1 ? ' p1-sel' : '') + (isP2 ? ' p2-sel' : '')}
        onMouseEnter={() => {
          setHoveredId(id)
          void sound.start().then(() => sound.cue(f.taunt)).catch(() => {})
        }}
        onMouseLeave={() => setHoveredId(null)}
        onClick={() => {
          void sound.start().then(() => sound.cue(f.taunt)).catch(() => {})
          setFighter(id, slot)
        }}
      >
        <Portrait
          id={id}
          closeup
          palette={isP1 ? config.palettes[0] : isP2 ? config.palettes[1] : 0}
          face={hoveredId === id || activeForSlot ? 'DETERMINED_RAGE' : 'NEUTRAL_SWAG'}
        />
        <span className="tile-badges">
          {isP1 && <em className="badge-p1">1P</em>}
          {isP2 && <em className="badge-cpu">{local2P ? '2P' : 'CPU'}</em>}
          {isBoss && !isP1 && !isP2 && <em className="badge-boss">BOSS</em>}
        </span>
        <span className="tile-name">{f.name}</span>
      </button>
    )
  }

  return (
    <section className="lobby-shell">
      <LobbyStageCanvas stage={config.stage} ids={config.ids} palettes={config.palettes} />
      <div className="lobby-vignette" aria-hidden="true" />

      {/* Top Floating Bar */}
      <header className="lobby-topbar">
        <div className="pill-stack">
          <button type="button" className="glass-pill" onClick={onOpenHelp}>? HOW TO PLAY</button>
          <button type="button" className="glass-pill" onClick={onOpenNews}>
            TFI NEWS <span className="new-badge">NEW</span>
          </button>
          <button type="button" className="glass-pill" onClick={onOpenStudio}>MEME STUDIO</button>
          <button type="button" className="glass-pill" onClick={onInstallApp}>INSTALL APP</button>
        </div>

        <div className="lobby-title">
          <small>TFI MemeStars</small>
          <h1>SELECT YOUR MEMESTAR</h1>
        </div>

        <div className="pill-stack right">
          <button type="button" className="glass-pill" onClick={onOpenStyles}>STYLES</button>
          <button type="button" className="glass-pill" onClick={() => onFight('Training Dojo')}>TRAINING</button>
          <button type="button" className="glass-pill" onClick={onOpenSettings}>⚙ SETTINGS</button>
          <button type="button" className="glass-pill icon-only" aria-label={muted ? 'Unmute sound' : 'Mute sound'} onClick={onToggleMute}>
            <Icon name="sound" />
          </button>
        </div>
      </header>

      {/* Center Floating Translucent Dark-Glass Dock */}
      <div className="lobby-dock-wrap">
        <div className="vs-emblem" aria-hidden="true">VS</div>

        <div className="lobby-dock">
          {/* Top 2-Tab Selector */}
          <div className="dock-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={slot === 0}
              className={'dock-tab p1' + (slot === 0 ? ' active' : '')}
              onClick={() => setSlot(0)}
            >
              1P PLAY AS
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={slot === 1}
              className={'dock-tab cpu' + (slot === 1 ? ' active' : '')}
              onClick={() => setSlot(1)}
            >
              {local2P ? '2P FIGHT AGAINST' : 'CPU FIGHT AGAINST'}
            </button>
          </div>

          {/* Chapter 1 & Chapter 2 Grids */}
          <div className="dock-scroll">
            <div className="chapter-head">CHAPTER 1 • TFI CINEMA STARS</div>
            <div className="dock-grid">
              {CHAPTER_1_IDS.map((id, idx) => renderTile(id, idx >= 12))}
              <button type="button" className="dock-tile random-tile" onClick={pickRandom}>
                <span className="rand-q">?</span>
                <span className="tile-name">RANDOM</span>
              </button>
            </div>

            <div className="chapter-head ch2">CHAPTER 2 • TELANGANA &amp; AP NETAS</div>
            <div className="dock-grid">
              {CHAPTER_2_IDS.map((id) => renderTile(id, false))}
            </div>
          </div>

          {/* Inline Stage & CPU Difficulty Selectors */}
          <div className="dock-selectors">
            <div className="selector-row">
              <span className="sel-label">STAGE</span>
              <div className="pill-row">
                {stages.map((st, idx) => (
                  <button
                    key={st[0]}
                    type="button"
                    className={'mini-pill' + (config.stage === idx ? ' active' : '')}
                    onClick={() => setStage(idx)}
                  >
                    {st[1].toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="selector-row cpu-row">
              <span className="sel-label">CPU</span>
              <div className="pill-row">
                {(['EASY', 'NORMAL', 'HARD'] as const).map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    className={'mini-pill' + (!local2P && config.level === idx ? ' active' : '')}
                    onClick={() => {
                      setLocal2P(false)
                      setLevel(idx)
                    }}
                  >
                    {lbl}
                  </button>
                ))}
                <button
                  type="button"
                  className={'mini-pill' + (local2P ? ' active' : '')}
                  onClick={() => setLocal2P(!local2P)}
                >
                  2P COUCH
                </button>
              </div>
            </div>
          </div>

          {/* Bottom 3 Chunky CTA Buttons */}
          <div className="dock-ctas">
            <button type="button" className="cta-find" onClick={() => onPickMode('Online Room')}>
              FIND MATCH
            </button>
            <button type="button" className="cta-friend" onClick={() => onPickMode('Online Room')}>
              PLAY WITH A FRIEND
            </button>
            <button type="button" className="cta-fight" onClick={() => onFight(local2P ? 'Local 2P' : 'Quick Fight')}>
              FIGHT!
            </button>
          </div>
        </div>
      </div>

      {/* Bottom-Left & Bottom-Right Fighter Nameplates */}
      <div className="lobby-nameplates">
        <div className="nameplate p1">
          <button type="button" className="new-look-pill" onClick={() => cycleSkin(0)}>
            NEW LOOK • {p1Skin.toUpperCase()} ▸
          </button>
          <span className="np-tag">1P • YOU</span>
          <h2>{p1.name.toUpperCase()}</h2>
          <p>{p1.team} · HP {p1.hp}</p>
          <small>SUPER • {p1.ultimate}</small>
        </div>

        <div className="nameplate p2">
          <button type="button" className="new-look-pill" onClick={() => cycleSkin(1)}>
            NEW LOOK • {p2Skin.toUpperCase()} ▸
          </button>
          <span className="np-tag cpu">{local2P ? '2P • CHALLENGER' : 'CPU • RIVAL'}</span>
          <h2>{p2.name.toUpperCase()}</h2>
          <p>{p2.team} · HP {p2.hp}</p>
          <small>SUPER • {p2.ultimate}</small>
        </div>
      </div>
    </section>
  )
}
