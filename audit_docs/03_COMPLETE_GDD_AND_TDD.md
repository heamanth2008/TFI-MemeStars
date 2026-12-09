# 03 — Complete Game Design & Technical Design Document (*TFI MemeStars*)

---

## PART A: GAME DESIGN DOCUMENT (GDD)

### 1. High-Concept Summary
- **Title:** *TFI MemeStars: Cinema Showdown*
- **Genre:** 2.5D/3D-Styled Arcade Fighting Game (Web PWA + Rollback Multiplayer)
- **Core Loop:** Select a fighter from **Chapter 1 (12 TFI Cinema Stars + 2 Bosses)** or **Chapter 2 (8 Telangana & AP Netas)** → Pick an arena (11 stages) & mode (`Quick Fight`, `Local 2P`, `Training Dojo`, `Arcade Story`, `Online Room`, `Daily Challenge`) → Battle in Best-of-3 rounds using normals, directional specials, 4f Perfect Parries, Interval Twist comebacks, and 100% Hype CinemaScope Supers → Export 10s highlight GIFs or post scores to the global Box Office Leaderboard.

### 2. Roster & Factions (22 Fighters)
- **Chapter 1 — TFI Cinema Stars (12):** `kill_bill_pandu` (950 HP), `simham_babai` (1200 HP), `pushpa_raju` (1000 HP), `deadpan_babu` (980 HP), `tiger_chari` (1020 HP), `power_gabbar` (1000 HP, includes `Deputy Power` alt skin), `mahishmati_rebel` (1150 HP), `megaboss_indra` (1040 HP), `mass_khiladi` (960 HP), `burning_star_sampoo` (999 HP), `techie_kishore` (940 HP), `boondi_sunil` (970 HP).
- **Bosses (2):** `boss_director_spoof` (1100 HP, copies opponent's last special), `boss_box_office_titan` (1400 HP, Round 2+ permanent 1.15× Phase 2 buff + 25 starting Hype).
- **Chapter 2 — Telangana & AP Netas (8):** `farmhouse_boss` (1060 HP), `global_techie` (990 HP), `dhammu_chief` (1020 HP), `button_master` (1050 HP), `vision_senior` (1010 HP), `peace_apostle` (970 HP), `paalammina_star` (1000 HP), `blade_bhakth` (980 HP).

### 3. Combat Mechanics & Rules
- **Match Format:** First to 2 round wins (`60s`, `99s`, or `Infinite`). Simultaneous double-KO at `1–1` triggers a **15-second (`900` ticks) Climax Super Over** with 25% HP and 100% Hype.
- **Defense & Parry:** Hold `Back` (`BLOCK_HIGH`) or `Down-Back` (`BLOCK_LOW`). Blocking within `guardAge <= 4` frames triggers a **Perfect Parry** (`+12` Hype, `5f` attacker stun, `+4f` advantage).
- **Throws & Teching:** `I` or `J+K` (`grab`, `4f` startup). Defender has `7f` (`THROW_TECH_WINDOW_FRAMES`) to press `Grab` for a **Throw Tech**.
- **Interval Twist Comeback:** Once per match, when HP drops below `25%` (`f.hp * 4 < health[f.id]`) while not stunned/grabbed, grants `+25` Hype and `1.15×` damage for `600` frames (`10s`).
- **Combo Scaling:** `[100%, 90%, 80%, 70%, 60%, 50%, 40%, 30%]` floor at 7+ hits. At `6+` hits without launch, triggers `DIZZY_STUN` (`35f`).
- **Taunt (`T`):** `45f` total (`30f` lock), grants `+15` Hype on completion and plays fighter's `tauntVoice`.

### 4. Controls
| Action | P1 Keyboard | P2 Local Keyboard | Gamepad |
| :--- | :--- | :--- | :--- |
| Move / Jump / Crouch | `W` `A` `S` `D` | `Arrow Keys` | D-Pad / Left Stick |
| Punch / Kick | `J` / `K` | `Numpad 1` (`U`) / `Numpad 2` (`I`) | `X` (`2`) / `Y` (`3`) |
| Grab | `I` or `J+K` | `Numpad 3` (`O`) | `RB` (`5`) |
| Specials | `→+K`, `↓+J`, `↓+K`, `U` (Simple) | Directional + Punch/Kick | Directional + Face |
| EX Special (50 Hype) | `→+J+K` | `→ + Numpad 1+2` | `B` (`1`) |
| Super (100 Hype) | `L` or `Space` | `Numpad 0` (`P`) | `A` (`0`) / `RT` (`7`) |
| Dash / Taunt | `Left Shift` / `T` | `Right Shift` / `Numpad 5` (`[`) | `LB` (`4`) / `Select` (`8`) |

### 5. UI/UX Screen Flow
`Arcade` (Live-Stage Lobby) → `First Look` (850ms VS Splash) → `Battle` (Match / Training / Spectator) → Post-Match Verdict (`INDUSTRY HIT` / `BLOCKBUSTER` / `AVERAGE` / `UTTER FLOP`) + GIF Export + Leaderboard Submit. Modals accessible from Lobby: `MemeStudioModal`, `Settings`, `How To Play`, `TFI News`, `Styles & Extra Modes`. Secondary views: `Cast`, `Gallery` (Soundboard), `RigDebug` (`?debug=rig`), `Rooms`, `Scores`.

---

## PART B: TECHNICAL DESIGN DOCUMENT (TDD)

### 1. Annotated Directory & File Map
```text
TFI memestars/
├── package.json                  # npm workspaces root (frontend, backend), Playwright & Vitest scripts
├── wrangler.jsonc                # Cloudflare Workers + Assets + GameRoom & LeaderboardStore DO bindings
├── playwright.config.ts          # Edge/Chromium E2E config targeting 127.0.0.1:4181
├── backend/src/
│   ├── worker.ts                 # Cloudflare Worker entrypoint, GameRoom DO, LeaderboardStore SQLite DO
│   ├── signaling-server.ts       # Local Node HTTP + ws signaling server (port 4180)
│   ├── leaderboard-api.ts        # Local JSON-file leaderboard & /api/daily handler
│   └── protocol.ts               # Shared RoomSeat & LeaderboardEntry interfaces
├── frontend/src/
│   ├── main.tsx                  # Legacy storage migration, MemeFaceManager hydration, React mount
│   ├── engine/                   # 100% pure deterministic TypeScript combat core
│   │   ├── Constants.ts          # Fixed-point scale (FP=16), hitstop, parry/throw windows, combo scaling
│   │   ├── Types.ts              # FighterId (22), Mode (20), MoveDefinition, MatchSnapshot, GameEvent
│   │   ├── Cast.json             # 22 fighter bios, stats, move titles, quotes
│   │   ├── CharacterBehaviors.ts # BehaviorId (30), FIGHTER_PATTERNS, FIGHTER_META
│   │   ├── FighterState.ts       # Initial fighter snapshot factory & universal base move table
│   │   ├── InputBuffer.ts        # 11-bit Input bitmask, 10-frame circular buffer, command parser
│   │   ├── Hitbox.ts             # AABB overlap, facing-mirrored world boxes, pushbox separation
│   │   ├── RosterData.ts         # Combines Cast.json + FighterState + Behaviors + voiceSpecs
│   │   ├── Simulation.ts         # Deterministic step(), act(), physics(), attack(), entities(), resolve()
│   │   ├── CpuAi.ts              # Deterministic hash-driven CPU input generator (levels 0..3)
│   │   └── SeededRng.ts          # Mulberry32-style deterministic PRNG
│   ├── input/Controls.ts         # Keyboard & Gamepad polling to 11-bit Input masks
│   ├── net/
│   │   ├── RollbackManager.ts    # 1..2f input delay, 100-tick snapshot ring, state rollback & FNV-1a checksum
│   │   └── Room.ts               # WebSocket signaling + WebRTC DataChannel peer & spectator relay
│   ├── audio/AudioManager.ts     # 4-bus Web Audio synth + IndexedDB/static voice resolver + BGM sequencer
│   ├── storage/AssetStore.ts     # IndexedDB ('tfi-memestars-assets') + localStorage legacy migration
│   ├── render/
│   │   ├── Arena.ts              # 2D Canvas -> Pixi WebGL Texture + ProjectionFilter wrapper
│   │   ├── CameraController.ts   # Dynamic zoom/pan camera tracking fighter midpoint & Super focus
│   │   ├── StageRenderer.ts      # 11 procedural 2D stages + perspective floor + ambient dust
│   │   ├── FighterRig.ts         # Pseudo-3D yaw-rotated capsule/sphere rig + MemeFace sticker mount
│   │   ├── MemeFaceManager.ts    # Custom IDB / static / procedural 6-expression comic-sticker cache
│   │   ├── Scene.ts              # Master drawScene() composer (stage, fighters, props, VFX, speech bubbles)
│   │   ├── VfxManager.ts         # SVG-path prop renderer, scenery gags, Super cut-ins, impact sparks
│   │   ├── ProjectionFilter.ts   # Pixi GLSL 4-tap highlight bloom filter
│   │   ├── ClipRecorder.ts       # 200-frame SceneFrame ring buffer -> Web Worker GIF export
│   │   └── gif.worker.ts         # OffscreenCanvas + gifenc RGB332 encoder worker
│   └── ui/
│       ├── Game.tsx              # Top-level screen router, Online Room handshake, modals
│       ├── Home.tsx              # Live-stage glassmorphism Lobby & Chapter 1/2 fighter dock
│       ├── LobbyStageCanvas.tsx  # 2D Canvas live lobby stage + idle/taunt fighter loop
│       ├── Battle.tsx            # rAF fixed-timestep match loop, HUD, Training Dojo, GIF & leaderboard
│       ├── MemeStudioModal.tsx   # Drag-and-drop face/voice uploader & manifest exporter
│       ├── Portrait.tsx          # Reusable Canvas2D fighter portrait/poster renderer
│       ├── TouchHud.tsx          # Pointer-captured virtual stick + buttons + layout adjuster
│       └── Ticker.ts             # Dynamic TFI Breaking News headline generator
└── e2e/arcade.spec.ts            # 4 Playwright tests (1280x720, 844x390, WebRTC room, Ch2 + Studio)
```

### 2. System Architecture & State Machine (Mermaid)

```mermaid
flowchart LR
  Input[Controls.ts / TouchHud] -->|11-bit Input mask| Battle[Battle.tsx Fixed 60Hz Loop]
  Room[Room.ts WebRTC + WS] <-->|Remote inputs & checksums| Rollback[RollbackManager.ts]
  Rollback <-->|step / cloneSnapshot / restoreSnapshot| Sim[Simulation.ts Pure TS]
  Battle -->|step p1, p2| Sim
  Sim -->|GameEvent[]| Audio[AudioManager.ts]
  Sim -->|GameEvent[]| Ticker[Ticker.ts]
  Sim -->|MatchSnapshot| Camera[CameraController.ts]
  Sim -->|MatchSnapshot| Arena[Arena.ts -> Scene.ts]
  MemeFaces[MemeFaceManager.ts] -->|Comic-Sticker Canvas| Rig[FighterRig.ts]
  AssetStore[AssetStore.ts IDB] <--> MemeFaces
  AssetStore <--> Audio
  Arena -->|Frame| Clip[ClipRecorder.ts -> gif.worker.ts]
```

```mermaid
stateDiagram-v2
  [*] --> IDLE
  IDLE --> WALK: Left/Right
  IDLE --> CROUCH: Down
  IDLE --> JUMP: Up (vy=20*FP)
  IDLE --> DASH: DoubleTap / Shift
  IDLE --> TAUNT: Taunt (45f)
  IDLE --> BLOCK_HIGH: Back + Incoming
  IDLE --> BLOCK_LOW: Down+Back + Incoming
  BLOCK_HIGH --> PARRY: guardAge <= 4
  IDLE --> ATTACK: Punch/Kick/Special
  IDLE --> EX_SPECIAL: EX (50 Hype)
  IDLE --> SUPER_FREEZE: Super (100 Hype, 22f freeze)
  SUPER_FREEZE --> SUPER_ACTIVE
  ATTACK --> HITSTUN: Hit
  HITSTUN --> LAUNCHED: launchVelocity > 0
  HITSTUN --> DIZZY_STUN: combo >= 6
  LAUNCHED --> KNOCKDOWN: y == 0 (16f)
  HITSTUN --> KO: hp == 0
```

### 3. Core Game Loop, Coordinate Math & Physics
- **Timestep:** `Battle.tsx` accumulates `Math.min(100, now - last)` and steps `Simulation` in fixed `FIXED_DT_MS = 1000 / 60` (`16.667ms`) increments.
- **Fixed-Point Coordinates:** `FP = 16` (`1 px = 16` units). Stage width is `2400 px` (`38,400` fixed units), clamped to `[28 * FP, (2400 - 28) * FP]`. Gravity subtracts `FP + juggle * 4` per tick (`11 + juggle * 4` for `burning_star_sampoo`).
- **Camera Projection:** `Scene.ts` maps stage X to `1280×720` via `640 + (v / FP - center) * zoom` where `zoom = 1280 / span` (`span >= 850 / cameraZoom`, `cameraZoom >= 0.82`).

### 4. Data Schemas & Build/Run Instructions
- **IndexedDB (`tfi-memestars-assets`, v1):** Stores `faces` and `voices` keyed by `${fighterId}:${expression|voiceKey}` with `{ key, blob, mime, fileName, updatedAt }`.
- **localStorage Prefs:** Migrated from `fight-*` to `memestars-*` (`memestars-creator`, `memestars-name`, `memestars-bosses`, `memestars-hud`, `memestars-speech`).
- **Leaderboard Entry:** `{ displayName: string (<=32), fighterId: string (<=40), score: int (0..100000) }`.
- **Commands:** `npm install` → `npm run dev` (Vite) | `npm run build && npm start` (Node server on `:4180`) | `npm run typecheck` | `npm test` | `npm run e2e` | `npm run deploy` (Cloudflare Workers).
