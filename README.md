# TFI MemeStars: Cinema Showdown

[![Play Live](https://img.shields.io/badge/PLAY%20LIVE-TFI%20MemeStars-ff6b00?style=for-the-badge)](https://tfi-memestars.tulip-quality.workers.dev)

> **Play Now in Browser:** https://tfi-memestars.tulip-quality.workers.dev

A 60 FPS 2.5D/3D arcade fighting game inspired by Telugu cinema memes, iconic TFI stars, and Telangana/AP political parody characters — powered by a deterministic TypeScript combat engine, volumetric articulated character rendering, Meme Face Studio, and Cloudflare Workers + Durable Objects multiplayer.

---

## Live Game Link

- **Play Online:** https://tfi-memestars.tulip-quality.workers.dev
- **Repository:** https://github.com/heamanth2008/TFI-MemeStars

---

## Features

- **22 Playable Fighters:**
  - **Chapter 1 — TFI Cinema Stars (12):** Kill Bill Pandu, Simham Babai, Pushpa "Thaggedhe Le" Raju, Deadpan Babu, Tiger Chari, Power Gabbar, Mahishmati Rebel, Megaboss Indra, Mass Khiladi, Burning Star Sampoo, Techie Kishore, Boondi Sunil
  - **Chapter 2 — Telangana & AP Netas (8):** Farmhouse Boss, Global IT Sir, Dhammu Chief, Button Master, Vision 2099, World Peace Paul, Paalammina Star, 7 O'Clock Producer
  - **Bosses (2):** Director Spoof, Box Office Titan
- **11 Dynamic Arenas:** RTC X Roads, Ramoji Film City (Set #99), Venky Express, Rayalaseema, Seshachalam, Charminar, Mahishmati, Audio Launch, Telangana Secretariat, AP Assembly, and Amaravati Cyber.
- **Volumetric 3D Articulated Fighters:** Cel-shaded 3D-style limbs, cloth/kurta physics, golden-hour/cool rim lighting, smear arcs, hitstop, comic Telugu impact popups, and dynamic camera projection.
- **Meme Face & Voice Studio (`IndexedDB`):** Hot-swappable 6-expression comic-sticker meme faces (`neutral`, `attack`, `shocked`, `confused`, `smug`, `ko`), voice-synced jaw/head bounce, comic speech bubbles, and custom uploaded face/audio packs stored locally via `IndexedDB` (`tfi-memestars-assets`).
- **Deterministic Engine + Rollback Netcode:** Pure TypeScript 60 FPS combat simulation (`frontend/src/engine/`) with WebSocket room matchmaking and WebRTC/rollback multiplayer support.
- **10s Clip Exporter & Training Dojo:** Export fight highlights with watermark branding, practice combos in Training mode, and compete on daily/global leaderboards.

---

## Controls

### Player 1 (Keyboard)
| Action | Key |
| :--- | :--- |
| Move / Jump / Crouch | `W` `A` `S` `D` |
| Punch (Light) | `J` |
| Kick | `K` |
| Grab / Throw | `I` (or `J + K`) |
| Special Moves | `→ + K`, `↓ + J`, `↓ + K` |
| EX Special | `→ + J + K` (or `U` in Simple Mode) |
| CinemaScope Super | `L` or `Space` |
| Dash | `Left Shift` |
| Taunt | `T` |

### Player 2 (Local 2P Keyboard)
| Action | Key |
| :--- | :--- |
| Move / Jump / Crouch | `Arrow Keys` |
| Punch | `Numpad 1` / `U` |
| Kick | `Numpad 2` / `I` |
| Grab | `Numpad 3` / `O` |
| Super | `Numpad 0` / `P` |
| Dash | `Right Shift` |
| Taunt | `Numpad 5` / `[` |

Gamepad controllers (up to 2 players) and mobile touch HUD controls are also supported.

---

## Tech Stack & Project Structure

- **Frontend (`frontend/`):** React 19, TypeScript, Tailwind CSS v4, PixiJS v8, Spine Pixi v8, Howler.js, `gifenc`, Vite
- **Combat Engine (`frontend/src/engine/`):** Pure TypeScript deterministic `Simulation.ts`, `RosterData.ts`, `FighterState.ts`, `Hitbox.ts`, `InputBuffer.ts`, `CpuAi.ts`
- **Renderer & Audio (`frontend/src/render/`, `frontend/src/audio/`):** `Arena.ts`, `Scene.ts`, `FighterRig.ts`, `MemeFaceManager.ts`, `StageRenderer.ts`, `ProjectionFilter.ts`, `ClipRecorder.ts`, `AudioManager.ts`
- **Backend (`backend/`):** Cloudflare Worker (`worker.ts`), `GameRoom` WebSocket Hibernation Durable Object, `LeaderboardStore` SQLite Durable Object, and local Node signaling server (`signaling-server.ts`)
- **Tests (`e2e/`, `frontend/src/**/__tests__/`):** Vitest unit/simulation tests + Playwright end-to-end browser tests

---

## Local Development

### Prerequisites
- Node.js 20+
- npm

### Install & Run

```bash
npm install
npm run dev
```

To build both workspaces and run the local Node server:

```bash
npm run build
npm start
```

### Verification Commands

```bash
npm run typecheck
npm test
npm run e2e
```

### Deploy to Cloudflare Workers

```bash
npm run deploy
```
