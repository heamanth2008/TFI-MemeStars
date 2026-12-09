# 01 — Brutal & Honest Engineering & Design Review: *TFI MemeStars: Cinema Showdown*

**Audit Scope:** Full static inspection of all 57 repository files + live `tsc`, Vitest (`78/78` passing), Vite production build, and Playwright E2E (`4/4` passing) verification.  
**Overall Verdict:** **5.8 / 10** — Impressive deterministic core simulation and genuinely funny TFI/Netas meme identity, held back by **render/asset pipeline illusions ("fake 3D" + 750 KB+ dead Pixi/Spine weight)**, **unpooled per-frame allocations**, **hardcoded magic-number arrays that break Chapter 2**, and **production/networking gaps**.

---

## Pillar Scorecard

| Pillar | Score | Brutal Summary |
| :--- | :---: | :--- |
| 1. Core Gameplay & "Game Feel" (Juice) | **6.5 / 10** | Solid 60 Hz deterministic frame engine, parry, throw-tech, and comic popups, but **mashable `kick → kick` infinite**, shallow neutral/air game, and cold-start synth buzz instead of real preloaded voice audio. |
| 2. Software Architecture & Maintainability | **5.0 / 10** | `Simulation.ts` is clean and pure TS, **but** `FighterRig.ts`, `VfxManager.ts`, `StageRenderer.ts`, and `Battle.tsx` are dense, minified-style monoliths full of parallel magic-index arrays (`[0..13]` vs `22` fighters). |
| 3. Performance & Memory Management | **4.5 / 10** | Fixed-timestep sim is good; **everything around it leaks or churns**: `ClipRecorder` `structuredClone()`s the world 20×/sec, `Arena.ts` re-uploads a 1280×720 Canvas2D texture to WebGL every frame, `AssetStore` opens 132 unclosed IDB handles at boot, and `LobbyStageCanvas` runs uncapped `rAF` without `deltaTime`. |
| 4. Edge-Case Resilience & State Integrity | **5.5 / 10** | Good rollback determinism and `blur` key-clearing, **but** recursive `resolve()` can stack-overflow on simultaneous counters, `Room` setup packets are unvalidated, and `localStorage`/`IndexedDB` errors are silently swallowed. |
| 5. Production Readiness | **5.5 / 10** | Deploys cleanly to Cloudflare Workers, **but** daily challenge hash differs between Node and Worker, `LeaderboardStore` SQLite table grows unbounded, zero actual `.webp`/`.ogg` meme assets ship in `/public/assets/`, and 750 KB+ of unused Pixi/Spine JS ships to every mobile user. |

---

## 1. Core Gameplay & "Game Feel" (Juice) — `6.5 / 10`

### What Actually Works
- **Deterministic 60 FPS Combat Foundation:** `Simulation.ts` uses fixed-point math (`FP = 16`), 10-frame circular `InputHistory` (`InputBuffer.ts`), 4-frame Perfect Parry (`PARRY_WINDOW_FRAMES = 4`), 7-frame Throw Tech (`THROW_TECH_WINDOW_FRAMES = 7`), hitstop freezes, juggle decay, and Interval Twist comeback buffs (`< 25%` HP).
- **Strong Meme Personality:** Comic words (`PHAT!`, `KOTTA!`, `MIND BLOCK!`, `THAGGEDHE LE!`), CinemaScope `2.39:1` Super bars, flying *chappals* on sweep, and speech bubbles give the game unmistakable Telugu cinema & political satire flavor.

### Where It Falls Flat (No Sugarcoating)
1. **Broken Cancel Route (`kick → kick` Infinite):** In `Simulation.ts:185`, `['punch', 'kick'].includes(f.move)` can cancel into `['kick', 'forwardKick', 'ex', 'super']`. Allowing `kick` to cancel into `kick` lets any player mash `K` for repeated stagger/damage without real combo routing.
2. **Shallow Air & Neutral Game:** There are **zero air normals or air specials** — `act()` gates jumps (`!f.y`) for specials/dashes/taunts, and `moves` has no air-attack table (`j.Punch`, `j.Kick`). Once airborne, you are a passive falling hitbox until landing.
3. **Weak Audio Feedback on Cold Start:** Because `public/assets/audio/voices/` has no bundled `.ogg`/`.mp3` files, every single Special, Taunt, and Super defaults to a harsh Web Audio `triangle`/`sawtooth` beep (`AudioManager.ts:316-328`) unless the user manually uploads clips in Meme Studio or enables browser `speechSynthesis`. Worse, even *with* uploaded clips, `playMoveVoice()` fires `resolveVoiceBuffer()` asynchronously and plays the **synth beep** on the first press!
4. **Chapter 2 Super Finale VFX Are Literally Missing:** `VfxManager.ts:52` indexes a 14-element array `[1,3,5,...,4][id]` for Super prop counts. For all 8 Chapter 2 fighters (`index` 14–21), `count` is `undefined`, so their Supers play **zero** finale props!
5. **CPU AI Is Predictable Pattern Hashing:** `CpuAi.ts` uses a single deterministic hash of `Math.floor(s.tick / (11 - level * 2))` and reacts to `t.age < startup + 2` with frame-1 input-reading blocks/parries rather than spacing, footsies, or anti-air conditioning.

---

## 2. Software Architecture & Maintainability — `5.0 / 10`

### What Actually Works
- **Pure Engine Boundary:** `frontend/src/engine/` has zero DOM, Pixi, or Audio imports, making `Simulation`, `RosterData`, and `RollbackManager` testable in 100ms under Vitest.

### Architectural Debt & Spaghetti
1. **Minified-Style Single-Line Spaghetti:** Files like `Battle.tsx`, `Game.tsx`, `Controls.ts`, `Scene.ts`, `StageRenderer.ts`, `VfxManager.ts`, and `FighterRig.ts` pack multiple statements onto single lines with 1-letter variable names (`c`, `f`, `t`, `m`, `p`, `s`, `q`, `r`). This is a maintenance hazard—any diff is unreadable and error-prone.
2. **Parallel Index-Coupled Magic Arrays (Shotgun Surgery):** Adding a single fighter requires updating **at least 7 separate index-coupled structures**:
   - `Types.ts` (`health` map)
   - `Cast.json` (array order MUST match `Object.keys(health)`!)
   - `CharacterBehaviors.ts` (`FIGHTER_PATTERNS`, `FIGHTER_META`)
   - `RosterData.ts` (`voiceSpecs`, plus hardcoded `[13,4,5,...,6][i]` and `[4,5,4,...,4][i]` index arrays on lines 192 & 196!)
   - `FighterRig.ts` (`props[i]`, hardcoded index checks `[6,13].includes(i)`, `i===14`, `[0,2,4,6,13].includes(i)`)
   - `VfxManager.ts` (`finale[id]`, `special[id]`, and the broken 14-element `count[id]` array)
   - `Scene.ts` (`GLYPHS[index]`)
   One misaligned index silently gives the wrong weapon, wrong voice, or `undefined` crash.
3. **The Pixi/Spine Illusion in `Arena.ts`:** `Arena.ts` imports `pixi.js` and `@esotericsoftware/spine-pixi-v8` and probes `/src/assets/spine/manifest.json` (which does not exist). In practice, 100% of rendering happens on a 2D Canvas (`drawScene`), then gets uploaded as a Pixi `Texture` every frame (`texture.source.update()`) just to run `ProjectionFilter`. Meanwhile Vite bundles ~750 KB of Pixi/Spine dead code and emits `[INEFFECTIVE_DYNAMIC_IMPORT]` on every build.
4. **God Component (`Battle.tsx` & `Game.tsx`):** `Battle.tsx` mixes the `requestAnimationFrame` loop, fixed-timestep accumulator, input polling, training-mode combo trials, WebRTC rollback orchestration, GIF clip capture, leaderboard HTTP POST, ticker updates, and full JSX HUD in one 140-line dense file.

---

## 3. Performance & Memory Management — `4.5 / 10`

1. **`ClipRecorder` Per-Frame Heap Bomb (`ClipRecorder.ts:5`):** Every 3rd game tick (20 times/second), `ClipRecorder.capture(frame())` calls `structuredClone(frame)` and stores 200 deep-cloned `SceneFrame` objects (including up to 80 `GameEvent`s + full `MatchSnapshot` with `InputHistory` arrays) in a ring buffer—**even when the player never touches GIF export**.
2. **CPU GIF Quantizer Freeze (`gif.worker.ts:7-8`):** Encoding 200 frames at `1280×720` runs `drawScene` + `getImageData(0, 0, 1280, 720)` + a 921,600-pixel RGB332 quantization loop per frame (~184 million iterations), which stalls worker memory and takes seconds on mobile CPUs.
3. **Per-Frame 1280×720 Texture Upload (`Arena.ts:23`):** On WebGL hardware, `texture.source.update()` re-uploads a 3.68 MB RGBA canvas to the GPU **60 times per second** (`~221 MB/s` bus bandwidth) instead of rendering vectors/sprites natively in WebGL.
4. **Software Canvas2D `c.filter` Calls (`Scene.ts:66,77`):** Applying `c.filter = 'brightness(2)'` and `'grayscale(1) invert(1) contrast(2)'` mid-frame forces full offscreen surface readbacks in browsers and degrades frame pacing during hitflash/KO.
5. **132 Unclosed `IndexedDB` Connections at Startup (`AssetStore.ts:57-73`):** `memeFaces.hydrateAll()` loops over `22 × 6 = 132` slots and each `loadFace` calls `openDb()` without caching the `IDBDatabase` instance or calling `db.close()`.
6. **Uncapped `LobbyStageCanvas` Loop (`LobbyStageCanvas.tsx:27-78`):** Uses `tick++` per `requestAnimationFrame` with **no `deltaTime` or 60 Hz cap**, causing 2×–2.4× animation speed on 120Hz/144Hz displays, and continues full-canvas redraws even behind open modals or inactive tabs.
7. **Per-Frame `JSON.stringify` Checksum & Snapshot Cloning (`RollbackManager.ts:3,15`):** Every tick clones the entire `MatchSnapshot` via `JSON.parse(JSON.stringify(this.state))` and computes an FNV-1a checksum by stringifying the entire snapshot again. Under a 6-frame rollback, that is 12 full JSON round-trips in a single 16.6ms frame.

---

## 4. Edge-Case Resilience & State Integrity — `5.5 / 10`

1. **Recursive Counter Stack Overflow (`Simulation.ts:445`):** `resolve()` recursively calls `this.resolve(...)` when a defender is in `'counter' | 'reflect' | 'teleCounter' | 'dodge'`. Simultaneous counter/dodge windows can recurse infinitely.
2. **Super Freeze Drops Physics/Attack on Activation Frame (`Simulation.ts:128,229`):** `act()` sets `this.state.freeze = HITSTOP.super` inside the `slots` loop; line 128 then aborts `physics()`, `separate()`, `attack()`, and `resolve()` for the entire frame—even if the other player had an active hitbox or projectile about to resolve on that exact frame.
3. **Unvalidated Peer `setup` Packet (`Game.tsx:137`):** Guest (`seat === 1`) blindly passes `m.cfg` from the WebRTC data channel straight into `play(m.cfg)`. A malformed or malicious `ids`/`stage`/`timer` crashes `Simulation` or `StageRenderer`.
4. **Daily Challenge & Leaderboard Split-Brain (`worker.ts` vs `leaderboard-api.ts`):**
   - `worker.ts:152` uses **big-endian** `DataView.getUint32(0, false)` and `day % 11` for stage.
   - `leaderboard-api.ts:77` uses **little-endian** `readUInt32LE()` and `day % 8` for stage.
   - `LeaderboardStore.submit()` never trims rows beyond top 50 in SQLite, and accepts whitespace-only `displayName` (`"   "` -> `""`).
5. **Mute State Desync (`Battle.tsx:80`):** Pressing `M` in battle mutates `sound.muted = !sound.muted` directly without updating `Game.tsx`'s `muted` React state.
6. **ObjectURL Leaks on Reset (`MemeFaceManager.ts`):** `URL.createObjectURL(stored.blob)` is created for custom faces; if `resolveFace()` runs multiple times or the tab stays open across uploads, previous URLs are only revoked on `setCustomFace`/`resetFace`, not if `hydrateAll` or `loadImage` fails midway.

---

## 5. Production Readiness — `5.5 / 10`

Why this build would fail commercial certification, retention, and scaling today:
1. **Zero Bundled Meme Assets:** `/public/assets/meme-faces/` and `/public/assets/audio/voices/` ship empty—every player sees procedural vector faces and synth beeps out of the box unless they manually upload files in Meme Studio.
2. **PWA Certification Failure (`manifest.webmanifest:10`):** `"icons": []` is empty; Chrome/Android will **reject** PWA installability criteria (`beforeinstallprompt` will never fire in production).
3. **No Server-Authoritative Ranked / Anti-Cheat:** `POST /api/leaderboard` accepts any client-submitted `score` (`0..100000`) with zero session/match proof or rate limiting.
4. **750 KB+ Wasted Bundle Weight:** Shipping `pixi.js` + `@esotericsoftware/spine-pixi-v8` for a 2D canvas renderer hurts mobile FCP/TTI.
5. **No Sound/Asset Preloading or Error Telemetry:** Audio decode errors, IndexedDB quota errors, and WebRTC ICE failures are silently swallowed with `catch {}` and no user-facing recovery or diagnostic logging.
