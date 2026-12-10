# TFI MemeStars: Original Cast & Audio Migration — Roadmap

## Project Vision
Replace all recognizable real-person/film-derived character identities, appearances, quotes, and voice imitations with original fictional expression while preserving deterministic gameplay mechanics and user data.

## Milestone: Original Cast & Audio Release

### Phase 0 — Inventory, Baseline & Asset Rights Ledger
**Status:** READY
**Objective:** Establish what exists; prevent accidental deletion/untracked reuse.
**Files:** `Types.ts`, `Cast.json`, `RosterData.ts`, `CharacterBehaviors.ts`, `FighterState.ts`, `FighterRig.ts`, `VfxManager.ts`, `Scene.ts`, `MemeFaceManager.ts`, `AudioManager.ts`, `AssetStore.ts`, `MemeStudioModal.tsx`, `Game.tsx`, `Battle.tsx`, tests, E2E, `frontend/public/assets/`
**Deliverables:**
- `docs/ASSET_RIGHTS_LEDGER.csv` with columns: asset ID, type, current path, source/creator, source URL, license/release path, permitted platforms, game embedding, monetization, modifications, territory, term, attribution, checksum, reviewer, status (`original`|`cleared`|`needs-review`|`blocked`)
- Asset completeness manifest/check script for 22 fighters × 6 face expressions + voice keys
- Inventory of missing/present files without altering user IndexedDB data
- Mark unverified assets `needs-review`

### Phase 1 — Original Public Identities & Data Migration
**Status:** PENDING
**Objective:** Make in-game cast independently authored while preserving deterministic mechanics & existing user data.
**Files:** `Types.ts`, `Cast.json`, `RosterData.ts`, `CharacterBehaviors.ts`, `FighterState.ts`, `VfxManager.ts`, `FighterRig.ts`, `Scene.ts`, UI labels, tests, network setup validation
**Tasks:**
1. Old-ID → new-ID mapping for all 22 roster slots (compatibility map for legacy saves, custom assets, studio manifests, network packets)
2. Change public display names, bios, descriptions, quotes, taunts, move subtitles, Super titles, iconography to new writing
3. Preserve mechanical role & numeric balance initially
4. Replace index-coupled visual/name/audio data with records keyed by new FighterId; validation test
5. Migrate IndexedDB face/voice entries idempotently (copy old→new only when new absent; preserve old until verified)
6. Check network protocol compatibility; validate IDs at boundary

### Phase 2 — Original Facial Artwork & Visual Integration
**Status:** PENDING
**Objective:** Build original face art for 6-expression sticker pipeline.
**Files:** `frontend/public/assets/meme-faces/`, `MemeFaceManager.ts`, `FighterRig.ts`, `Portrait.tsx`, visual tests
**Tasks:**
1. House-style sheet (outline weight, shading, palette, eye treatment, highlight language, expression readability, export specs)
2. Approved front & 3/4 concept sheets for 22 fictional designs
3. Author 6 expressions per fighter from approved sheets; consistent facial anatomy
4. Export transparent WebP to `meme-faces/{newFighterId}/{expression}.webp` (PNG only if needed)
5. Preserve procedural face fallback; add visual checks for missing/broken/contrast
6. Preserve custom-face IDs via Phase 1 migration map

### Phase 3 — Original Writing & Voice Production
**Status:** PENDING
**Objective:** Replace copied dialogue & voice imitation with new recorded performances.
**Files:** `RosterData.ts`, `Cast.json`, `AudioManager.ts`, `frontend/public/assets/audio/voices/`, studio UI, audio tests, `docs/ASSET_RIGHTS_LEDGER.csv`
**Tasks:**
1. Write new lines for intro, taunt, normals/specials, Super, hit reactions, KO; preserve gameplay intent
2. Commission fluent writer for Telugu/code-switching lines; exact-phrase search vs source material
3. Hire consenting voice performers; sign releases covering master recording, performer rights, game embedding, edits, distribution, trailers, streams, territory, term, credits, processing; exclude voice cloning
4. Record 48kHz/24-bit masters; export OGG/Opus + MP3 fallback; cue-to-file manifest with SHA-256
5. Generic impacts/ambiences: commissioned or per-file license allowing commercial games; verify exact Freesound file/uploader terms
6. Sonniss GameAudioGDC: retain exact accepted license; no raw sound redistribution
7. Path: `frontend/public/assets/audio/voices/{newFighterId}/{voiceKey}.ogg`; update subtitles/cues; preserve custom voice uploads via migration map

### Phase 4 — Runtime Integration & Asset UX
**Status:** PENDING
**Objective:** Make cleared assets reliable at runtime; show source/fallback status clearly.
**Files:** `AudioManager.ts`, `MemeFaceManager.ts`, `AssetStore.ts`, `MemeStudioModal.tsx`, `Game.tsx`, `Battle.tsx`, `frontend/public/`, audio/render tests
**Tasks:**
- Update static lookups for renamed IDs; validate expected static paths at build/test time
- Pre-hydrate selected fighter voice buffers after user interaction; deliberate fallback on missing/failed decode
- First move playback uses decoded custom/static buffer if available; report load failures without crash/spam
- Mute as single source of truth; preserve existing runtime mute behavior
- Custom upload/reset doesn't destroy original source asset or other fighter's record
- OGG/MP3 fallback behavior; test mobile browser decoding & cold cache
- No remote runtime audio fetches from Instagram/YouTube/unofficial mirrors

### Phase 5 — Content Validation & Release Gate
**Status:** PENDING
**Objective:** Block incomplete/rights-unknown content from release.
**Automated Checks:**
- Roster = exactly 22 keyed fighters
- 22×6 face matrix; each static path exists or is explicitly `procedural`
- All voice keys in roster have matching bundled file or explicit fallback status
- Every bundled media file has ledger row, checksum, rights status, required attribution
- Search for prior real names, film titles, signature quotes, brands/logos, old asset folders; report matches for human review
- Validate image dimensions/transparency/decoding; audio duration/sample rate/peak
**Manual Checks:**
- Blind likeness review (no names/dialogue visible)
- Native-language review of localized lines
- Headphone & phone-speaker mix pass; clarity under music/hitstop
- Final license/release review for app/game distribution & promotional materials
**Release Gate:** Every shipped asset `original` or `cleared`; `needs-review`/`blocked` not referenced by production builds; required attribution shipped; roll back to procedural/synth fallback if issues appear.