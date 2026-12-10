# OpenCode Implementation Plan: Original MemeStars Characters and Audio

## Objective

Use this plan in OpenCode to move TFI MemeStars toward a fully original, shippable cast and audio set. Preserve the current gameplay roles while replacing recognizable real-person or film-derived appearance, names, quotes, costumes, props, and voice imitation with original fictional expression. Track permissions for every third-party asset. This file is an execution plan; it does not authorize downloading or copying Instagram, movie, celebrity, political, or meme assets.

The current game has 22 fighter IDs in `frontend/src/engine/Types.ts`, roster content in `frontend/src/engine/Cast.json` and `RosterData.ts`, six facial expressions in `MemeFaceManager.ts`, and static audio lookup in `AudioManager.ts`. Current static paths are:

- Faces: `frontend/public/assets/meme-faces/{fighterId}/{expression}.webp` or `.png`.
- Voices: `frontend/public/assets/audio/voices/{fighterId}/{voiceKey}.ogg` or `.mp3`.
- Custom face and voice uploads are stored in IndexedDB through `AssetStore.ts`.

## Non-negotiable asset boundaries

1. Do not scrape Instagram, bypass access controls, or download/rip Reels, movie clips, meme videos, or voice samples.
2. Do not reproduce an identifiable person’s exact facial structure, likeness, signature expression, voice, or recognizable combination of appearance and persona. Do not copy a film/game character’s distinctive costume, silhouette, quote, weapon, or staging.
3. Do not prompt for a living artist’s, studio’s, film’s, comic’s, or meme creator’s exact style. Define and document a new house style.
4. An Instagram “original audio” label, public post, or user-uploaded file is not sufficient proof that the uploader controls every recording, composition, performer, or embedded sample. Use Instagram for manual discovery only; obtain written permission from all relevant rights holders before any use.
5. Use commissioned performances and newly written lines for character voices. No celebrity/politician imitation or voice cloning. Use a licensed SFX pack or CC0/CC BY sounds for generic effects after checking the exact file’s terms.
6. Never delete existing media or user uploads during this work. Inventory unclear files, keep them out of new asset references, and preserve a recoverable backup until a human decides their disposition.
7. Do not describe an asset as cleared, royalty-free, or safe unless its exact license/release supports the intended game, monetization, promotional, and distribution uses.

Rights context: [Meta’s IP overview](https://www.meta.com/help/policies/3234337743488413/) covers copyright and trademark at a high level. [WIPO’s rights-clearance guidance](https://www.wipo.int/web-publications/rights-clearance-a-guide-for-independent-filmmakers/en/3-rights-assessed-during-clearance.html) discusses separate audiovisual and personality-rights considerations and jurisdictional variation. This is a production plan, not legal advice; get qualified clearance for any recognizably real-person portrayal.

## New cast direction

Keep the mechanics and balance identity of each roster slot. Replace the shipped public identity with an original name and visual design. Use the following as initial art briefs, not as a request to imitate existing characters. Before changing IDs, inventory every code, save, asset, network, and test reference and write an explicit old-to-new mapping.

| Existing slot | Original working name | Face and visual anchor |
| --- | --- | --- |
| `kill_bill_pandu` | Ledger Lallu | Tall pear face, close-set round eyes, tiny upturned nose, one raised brow, curled forelock; courier satchel. |
| `simham_babai` | Granite Gopal | Wide hexagonal jaw, low-set eyes, broad flat nose, square sideburns, cleft chin; padded work vest and stone-pattern wraps. |
| `pushpa_raju` | Orchard Outrider | Long narrow oval, high cheekbones, one dimple, short uneven curls, ear cuff; orchard utility gear. |
| `deadpan_babu` | Quiet Quartermaster | Soft diamond face, level brows, long narrow nose, closed half-smile, cropped hair with shaved line; slate-blue field jacket. |
| `tiger_chari` | Tiffin Tempest | Round cheeks and pointed chin, wide-set eyes, short nose, two hair tufts, freckles; bright apron and cooking-bell gadget. |
| `power_gabbar` | Meter Maharaja | Broad oval, central brow notch, button nose, split-square moustache, swept wave; geometric shoulder cape. |
| `mahishmati_rebel` | Rivet Rani | Broad forehead to narrow jaw, deep-set eyes, broken-nose bridge, shaved temple with braid bead; original scrap armour. |
| `megaboss_indra` | Monsoon Marshal | Long rectangle, heavy lower lids, wide nostrils, pointed chin tuft, lightning side-part; rainproof coat with cloud stitching. |
| `mass_khiladi` | Carnival Comet | Heart face, arched brows, cheek dimples, short nose, asymmetrical quiff; new ringmaster palette and symbols. |
| `burning_star_sampoo` | Lantern Lad | Round face, close-set eyes, tiny nose, large ears, zig-zag fringe; luminous safety jacket and spark patches. |
| `techie_kishore` | Deadline Dev | Narrow square face, one raised brow, long nose, under-eye lines, high side-part; blank ID lanyard and paper tabs. |
| `boondi_sunil` | Pocket Pavan | Compact oval, full cheeks, wide smile, button nose, curled side-lock; polka-dot scarf and foam disc. |
| `boss_director_spoof` | Retake Raja | Rounded-square mask-like face, mismatched brows, small nose, paper-frame monocle; copies move mechanics only, never another person’s appearance or voice. |
| `boss_box_office_titan` | Ticket Titan | Wide trapezoid, tiny close-set eyes, square nose, scalloped chin, paper-ticket crown and ticket-stub armour. |
| `farmhouse_boss` | Dryland Dada | Long weathered oval, heavy cheeks, slanted brows, broad nose, salt-and-pepper crop; seed-pod gauntlet. |
| `global_techie` | Cloud Clerk | Narrow inverted triangle, wide eyes, straight small nose, high hairline with cloud curl; travel coat with abstract coordinates. |
| `dhammu_chief` | Drumbeat Dara | Square jaw, broad-set eyes, tapered nose, short coils, abstract paint mark; percussion harness. |
| `button_master` | Switchboard Shashi | Egg face, asymmetric arched brows, tiny nose, pointed chin, side-swept fringe; abstract toggle-token belt. |
| `vision_senior` | Prism Planner | Tall oval, deep-set eyes, angular nose, white temple streak, novel thin glasses; modern utility collar. |
| `peace_apostle` | Garden Mediator | Soft round face, low arched brows, wide nose, gentle smile, leafy crown braid; abstract garden embroidery. |
| `paalammina_star` | Bridge Builder Bala | Long oval, close-set eyes, cleft chin, short waves with one curl by ear; work apron with bridge-seam graphics. |
| `blade_bhakth` | Chrome Courier | Narrow shield face, angled brows, short straight nose, zig-zag sideburn, cheek mole; original courier armour and blunt training baton. |

Run a blind recognition review on final character sheets without names, quotes, or source references. If reviewers identify a particular real person or protected character, revise the design. Ensure each pair differs in face outline, eye spacing, nose shape, hairline, and an asymmetrical feature.

## Execution phases

### Phase 0 — Inventory, baseline, and asset ledger

**Purpose:** Establish what exists and prevent accidental deletion or untracked reuse.

**Inspect:** `Types.ts`, `Cast.json`, `RosterData.ts`, `CharacterBehaviors.ts`, `FighterState.ts`, `FighterRig.ts`, `VfxManager.ts`, `Scene.ts`, `MemeFaceManager.ts`, `AudioManager.ts`, `AssetStore.ts`, `MemeStudioModal.tsx`, `Game.tsx`, `Battle.tsx`, related tests, E2E coverage, and `frontend/public/assets/`.

**Changes OpenCode may make:**

- Add `docs/ASSET_RIGHTS_LEDGER.csv` with columns: asset ID, type, current path, source/creator, source URL, license/release path, permitted platforms, game embedding, monetization, modifications, territory, term, attribution, checksum, reviewer, status (`original`, `cleared`, `needs-review`, `blocked`).
- Add an asset completeness manifest/check script for 22 fighters × 6 face expressions and each roster voice key.
- Inventory missing and present files without opening or altering user-uploaded IndexedDB data.
- Mark unverified assets `needs-review`; do not label them cleared from appearance or filename alone.

**Acceptance gate:** The ledger inventories every bundled face/audio asset and required cue. Missing rights evidence is visible. No media has been deleted or copied.

### Phase 1 — Original public identities and data migration

**Purpose:** Make the in-game cast independently authored while preserving deterministic mechanics and existing user data.

**Likely files:** `Types.ts`, `Cast.json`, `RosterData.ts`, `CharacterBehaviors.ts`, `FighterState.ts`, `VfxManager.ts`, `FighterRig.ts`, `Scene.ts`, UI labels, tests, and network setup validation.

**Implementation tasks:**

1. Produce an old-ID → new-ID mapping for all 22 roster slots. Keep a compatibility map for legacy saved setups, custom asset keys, imported studio manifests, and online setup packets.
2. Change public display names, bios, descriptions, quotes, taunts, move subtitles, Super titles, iconography, and other character-specific copy to new writing. Search the entire repo for old names, recognizable catchphrases, and references after editing.
3. Preserve each fighter’s broad mechanical role and numeric balance initially. Do not combine an identity rewrite with combat rebalance.
4. Replace index-coupled visual/name/audio data with exhaustive records keyed by the new `FighterId`; add a validation test that fails if any roster entry lacks visuals, face expressions, and required voice cues.
5. Migrate IndexedDB face/voice entries idempotently: copy old key to new key only when the new key is absent; preserve the old record until migration is verified. Never wipe the database or silently overwrite a user’s custom upload.
6. Check network protocol compatibility. If fighter IDs are transmitted directly, validate IDs at the boundary and handle old/new client mismatch with a clear protocol/version rejection rather than a crash.

**Acceptance gate:** TypeScript exhaustiveness passes; all 22 fighters still load with intended mechanics; old saved setups resolve; user custom assets remain available; valid multiplayer setup still works; no public strings or move copy retain unapproved source references.

### Phase 2 — Original facial artwork and visual integration

**Purpose:** Build original face art that works in the existing six-expression sticker pipeline.

**Likely files:** `frontend/public/assets/meme-faces/`, `MemeFaceManager.ts`, `FighterRig.ts`, `Portrait.tsx`, and relevant visual tests.

**Implementation tasks:**

1. Write a one-page house-style sheet: outline weight, shading, palette, eye treatment, highlight language, target expression readability, and export specifications. The style must not reference a named creator, studio, film, or existing character.
2. Create approved front and 3/4 concept sheets for all 22 fictional designs. Art can be produced by the user, a contracted illustrator, or a specifically licensed asset creator. Do not generate or import real-person likenesses.
3. Author `neutral`, `attack`, `shocked`, `confused`, `smug`, and `ko` from each approved model sheet. Keep facial anatomy consistent across expressions.
4. Export transparent WebP, using PNG only when alpha/quality needs it, to `meme-faces/{newFighterId}/{expression}.webp`.
5. Preserve the procedural face fallback for incomplete or failed loads. Add visual checks for missing files, broken decoding, and minimum contrast at actual sticker size.
6. Preserve prior custom-face IDs via the Phase 1 migration map.

**Acceptance gate:** 132 face slots are present or explicitly designated to use the procedural fallback; no broken/missing files; six expressions remain consistent; blind recognition review does not identify a real person/protected character; user custom faces survive migration.

### Phase 3 — Original writing and voice production

**Purpose:** Replace copied meme/movie dialogue and recognizable voice imitation with new, recorded performances.

**Likely files:** `RosterData.ts`, `Cast.json`, `AudioManager.ts`, `frontend/public/assets/audio/voices/`, studio UI, audio tests, and `docs/ASSET_RIGHTS_LEDGER.csv`.

**Implementation tasks:**

1. Write new lines for intro, taunt, normals/specials, Super, hit reactions, and KO. Preserve gameplay event intent but avoid film quotations, slogans, trending audio transcripts, and public-figure catchphrases.
2. If Telugu or code-switching lines are desired, commission a fluent writer/editor to create natural original phrasing; run an exact-phrase search against the source game and reference material.
3. Hire consenting voice performers and sign releases that clearly cover the master recording, performer rights, game embedding, edits, distribution, trailers, streams, territory, term, credits, and any permitted processing. Explicitly exclude voice cloning unless separately negotiated and approved.
4. Record editable 48 kHz/24-bit masters. Export OGG/Opus and MP3 fallback after mixing. Keep a cue-to-file manifest with SHA-256 checksums.
5. For generic impacts/ambiences, use commissioned recordings or a per-file license that clearly allows commercial games. Freesound is user-uploaded and has varying per-sound terms; verify the exact file and uploader. CC BY needs attribution; NC is unsuitable for a commercial release and ND does not allow adapted versions. [Freesound FAQ](https://freesound.org/help/faq/?fend=ng) [Creative Commons licenses](https://creativecommons.org/cc-licenses/)
6. Sonniss GameAudioGDC identifies its bundle for media/game use and provides a specific license; retain the exact accepted license and do not redistribute raw sounds as a sound pack. [Current GDC bundle](https://gdc.sonniss.com/) [License/archive](https://sonniss.com/gameaudiogdc/)
7. Use `frontend/public/assets/audio/voices/{newFighterId}/{voiceKey}.ogg`. Update subtitles and cues in the same change. Preserve custom voice uploads using the migration map.

**Acceptance gate:** Every playable voice file has a ledger record, performer release or exact license, checksum, and intended-use coverage. No cue relies on an Instagram recording without written rights. Missing cues use the existing synth/speech fallback and are tracked, not silently substituted with a rip.

### Phase 4 — Runtime integration and asset UX

**Purpose:** Make cleared assets reliable at runtime and show source/fallback status clearly.

**Likely files:** `AudioManager.ts`, `MemeFaceManager.ts`, `AssetStore.ts`, `MemeStudioModal.tsx`, `Game.tsx`, `Battle.tsx`, `frontend/public/`, and audio/render tests.

**Implementation tasks:**

- Update static lookups for renamed IDs and validate all expected static paths at build/test time.
- Pre-hydrate selected fighter voice buffers after an allowed user interaction; retain a deliberate fallback on missing/failed decode.
- Ensure first move playback uses the decoded custom/static buffer if available and reports load failures without crashing or spamming console output.
- Keep mute as one source of truth; preserve the existing runtime mute behavior.
- Ensure custom upload/reset does not destroy the original source asset or another fighter’s record.
- Keep OGG/MP3 fallback behavior and test mobile browser decoding and cold cache.
- Do not add remote runtime audio fetches from Instagram, YouTube, or unofficial mirrors.

**Acceptance gate:** Desktop/mobile tests pass for cold start, first special, missing file, bad file, custom upload/reset, mute, and rapid repeated cues. No unauthorized external network requests or audio console errors.

### Phase 5 — Content validation and release gate

**Purpose:** Block incomplete or rights-unknown content from release.

**Automated checks:**

- Validate the roster exactly equals the expected 22 keyed fighters.
- Validate the 22×6 face matrix and each static path exists or is intentionally `procedural`.
- Validate all voice keys in the roster have a matching bundled file or an explicit fallback status.
- Validate every bundled media file has a ledger row, checksum, rights status, and any required attribution.
- Search for prior real names, film titles, signature quotations, brands/logos, and old asset folders; report matches for human review instead of deleting automatically.
- Validate image dimensions/transparency/decoding and audio duration/sample rate/peak with existing project tools where available.

**Manual checks:**

- Blind likeness review with no names or dialogue visible.
- Native-language review of all localized lines.
- Headphone and phone-speaker mix pass; check mix clarity under music and hitstop.
- Final license/release review for app/game distribution and promotional materials.

**Release gate:** Every shipped asset is `original` or `cleared`; `needs-review`/`blocked` assets are not referenced by production builds. Required attribution is shipped. Roll back to procedural faces/synth fallback if a rights or technical issue appears.

## Test and verification commands

Follow the repository instructions and run the project’s available checks after the relevant phases. Current package scripts include:

```powershell
npm run typecheck
npm test
npm run build
npm run e2e
```

For asset changes, also run the new manifest validation and browser console checks. Use isolated test data; do not modify the user’s live IndexedDB, saved settings, or production leaderboard. Do not claim a test or licensing review passed unless it actually ran and produced evidence.

## Run with NVIDIA Nemotron 3 Ultra 550B A55B

Open the repository in OpenCode, select Build, and choose the tool-capable Nemotron 3 Ultra 550B A55B chat model offered by your configured provider. Confirm the active model in the session. Provider identifiers vary. [NVIDIA model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) · [OpenCode agents](https://opencode.ai/docs/agents)

### Paste into OpenCode Build

```text
Implement Phases 0 through 5 of OPENCODE_ASSET_IMPLEMENTATION_PLAN.md in this checkout. Follow applicable repository instructions. Begin by reading git status, the asset loaders, roster, storage and package scripts. Record the starting checks and preserve existing user changes.

Work through each phase in dependency order. For each acceptance criterion, identify a command, fixture, browser flow or human deliverable that can substantiate it. Make a focused change, inspect the diff, run the relevant checks, fix failures and rerun. Continue automatically when a phase passes. If interrupted, reconcile completed work against the actual files and test output before resuming.

Verify migration with isolated legacy fixtures, including an existing destination upload, a second migration run and a failed write. Check the original records survive. Inventory all voice keys from the actual roster, including alternate skins. Inspect the production output for uncleared media, since files in public directories may be copied even when application code never references them.

Run the available typechecks, lint scripts, unit tests, asset validator, production build and Playwright suite. Capture page errors and console/shader errors during fighter selection, battle, first voice playback, and Studio upload/reset. Record failed or skipped checks explicitly. Use isolated storage and leaderboard data.

If artwork, recordings, permission evidence or human review is missing, record the exact affected slots, exercise the supported fallback, and continue independent work. Keep purchases, contacting performers and publishing outside this run. Report the engineering checks and production asset readiness separately. Claim full completion only when every acceptance criterion has supporting evidence. Finish with changed files, actual check results, face and cue coverage, fallbacks and outstanding dependencies.
```

## Source links

- [Original character and audio asset guide for this game](https://chatgpt.com/space/page_7ec7d7989778819184a3543301b030e3)
- [Meta IP overview](https://www.meta.com/help/policies/3234337743488413/)
- [WIPO rights-clearance guide](https://www.wipo.int/web-publications/rights-clearance-a-guide-for-independent-filmmakers/en/3-rights-assessed-during-clearance.html)
- [Creative Commons licenses](https://creativecommons.org/cc-licenses/)
- [Freesound FAQ](https://freesound.org/help/faq/?fend=ng)
- [Sonniss GDC bundle](https://gdc.sonniss.com/)
- [OpenCode agents](https://opencode.ai/docs/agents)
- [OpenCode rules](https://opencode.ai/docs/rules/)
