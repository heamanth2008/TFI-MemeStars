# TFI MemeStars — Implementation Plan

**Purpose:** Convert the four review documents into a safe, testable sequence of work that resolves confirmed defects, verifies uncertain claims, and closes the larger gameplay and release-readiness gaps. This is an implementation plan; it does not change game code.

## How to use this plan

1. Work in small PRs grouped by the phases below. Start each PR with a failing regression test or a reproducible measurement.
2. Keep the deterministic engine independent from browser, audio, network, and rendering APIs.
3. Merge only when the phase's acceptance gates pass. Preserve rollback snapshots/protocol compatibility where applicable.
4. Compare measurements on the same device/browser and build before and after a performance change. Do not treat a passing build or broad E2E run as proof that every listed issue was reproduced.

Effort estimates are relative: **S** = under half a day, **M** = about 1–2 days, **L** = several days. They exclude review and release coordination.

## Finding confidence and corrections

| Finding | Current evidence | Plan decision |
|---|---|---|
| BUG-001 recursive counter overflow | The current resolver changes the defender to `ATTACK`, sets its move to `flurry`/`punch`, then recursively resolves. That replacement move does not have counter behavior, so the described mutual-counter loop is not demonstrated by the inspected path. | Treat as an unverified edge case, not a confirmed critical defect. Add a mutual-counter/reflect/dodge regression test and assert bounded resolution. Only add a recursion guard if a failing reproduction or future move behavior proves it necessary. |
| BUG-002 kick self-cancel | The cancel condition includes `kick` as both the current move and a queued follow-up. | Reproduce with a connected kick and queued kick; tighten cancel routes if it bypasses recovery. |
| BUG-003 Chapter 2 Super props | `finishFx` uses a 14-entry count array while the roster has 22 fighters. | Confirmed data-coverage gap; replace index-coupled arrays with exhaustive fighter-keyed visual data. |
| BUG-004 daily challenge divergence | Local Node computes little-endian and `% 8`; Worker computes big-endian and `% 11`. | Confirmed cross-runtime mismatch; share one algorithm and golden vectors. |
| BUG-005 Super activation tick | Super activation sets global freeze during the player-action loop; `step()` can return before later tick work. | Confirmed ordering risk; define tick semantics and test projectile/contact behavior on the activation frame. |
| BUG-006 IndexedDB connections | `openDb()` opens each time and does not cache/close the connection; hydration requests many face records. | Confirmed connection churn; cache a resilient singleton and test blocked/version-change/error cases. The exact count of 132 depends on current roster/expression counts. |
| BUG-007 Pixi/Spine and texture upload | Canvas is drawn, then the Canvas texture is updated before Pixi renders; build reports an ineffective dynamic import. | Confirmed architectural overhead. Measure actual bundle and frame cost before choosing to remove Pixi/Spine or invest in a genuine GPU renderer. |
| BUG-008 clip capture and GIF cost | Capture deep-clones each third-tick frame; GIF worker processes 1280×720 frames. | Confirmed allocation and pixel-volume risk; retain fidelity and clip duration while reducing capture/export work. |
| BUG-009 lobby animation | Tick advances once per RAF and the loop does not check page visibility. | Confirmed refresh-rate-dependent tick progression and hidden-tab drawing from source; add timestamp/visibility tests. |
| BUG-010 leaderboard | Worker trims neither blank names nor the SQLite table; Node and Worker have separate stores. | Confirmed validation/retention gap in Worker. Define retention semantics before pruning; harden both backends consistently. |
| BUG-011 setup packet/timer | Guest passes received config directly to `play`; `openRoom` does not clear the first-look timeout. | Confirmed missing validation and timer hygiene; validate before state changes and close room lifecycle timers. |
| BUG-012 custom voice cold start | Voice resolution is asynchronous while playback immediately chooses a synth fallback if no decoded buffer is cached. | Confirmed behavior; pre-hydrate selected fighter voices and retain a clear fallback on decode failure. |
| BUG-013 mute state | Battle key handler toggles the audio manager directly; header React state is separate. | Confirmed split source of truth; route all mute changes through one stateful API. |
| BUG-014 Spoof copy with no previous special | `attack()` marks the fighter connected when there is no special to copy. | Confirmed no-op/consumption path; define a fallback action or reject the move before charging meter. |
| BUG-015 Room timer | `bind()` can install a new ping interval without first clearing the previous interval. | Confirmed lifecycle risk; make binding idempotent and clear timers on close/rebind. |
| BUG-016 local MIME map | Local server falls back to `application/octet-stream` for several web asset types. | Confirmed local-server compatibility gap; add the required MIME mappings and HTTP tests. |
| BUG-017 manifest icons | Manifest currently declares an empty icon list. | Confirmed installability gap; ship original/authorized icons and verify manifest and install prompt. |
| BUG-018 viewport/filter claims | View constants are unused; canvas filters exist. Their actual performance cost and the value of replacing them are not established by static inspection. | Unify canvas dimensions/constants where useful; benchmark filters before replacing visual effects. |
| Broader gaps from review | Reports call out shallow air combat, predictable CPU, absent bundled voice/face media, leaderboard trust, telemetry, dense UI/render files, and index-coupled content data. | Treat as product/architecture work after correctness and release blockers. Scope media to original or properly licensed assets. |

## Phase 0 — Establish a reliable baseline

**Effort: S–M.** Create a dedicated issue/repro checklist for each BUG ID. Preserve the four source reports unchanged.

- Add focused engine tests for cancel routes, Super activation ordering, counter/reflect/dodge contacts, copy-special without history, and fighter visual coverage.
- Add backend tests that run the same daily-challenge golden vectors against the Node handler and Worker implementation.
- Add browser tests for lobby visibility/timing, mute UI synchronization, custom-voice cold start, IndexedDB hydration, and malformed room setup.
- Capture a baseline production build's compressed chunk sizes, startup requests, frame-time percentiles, clip capture heap growth, and GIF export duration on a named reference device/browser.
- Label each finding **reproduced**, **not reproduced**, or **measurement needed**. Existing passing typecheck/unit/E2E suites show broad health but do not prove every report reproduction.

**Gate:** Every claimed defect has a reproducible test, a measurement protocol, or an explicit “not reproduced” disposition. Current known baseline from the review session: frontend typecheck passed, Worker typecheck passed, 78/78 unit tests passed, build passed with an ineffective Pixi dynamic-import warning, and 4/4 E2E tests passed. Those results do not replace the new focused tests.

## Phase 1 — Combat correctness and deterministic data (P0)

### 1A. Fix cancel and copy behavior — BUG-002, BUG-014 (**S**)

- Specify legal cancel routes by current move and queued move; ensure a move cannot cancel into itself unless deliberately designed.
- For the Director Spoof copy action, either copy a valid last special or provide a documented fallback. If neither is possible, reject the action before spending Hype or marking it connected.
- Keep the decision deterministic and based only on snapshot state.

**Acceptance:** Repeated kick input cannot skip intended recovery; all legal cancel routes still work; copy with and without opponent history has an explicit result, correct meter cost, and emits the expected event/projectile.

### 1B. Make Super activation a complete tick — BUG-005 (**M**)

- Define whether global hitstop begins before or after contacts on the activation tick. Apply that rule symmetrically to both slots, projectiles, traps, and timers.
- Avoid returning midway through `step()`. Stage freeze changes until the tick boundary or explicitly freeze only the intended actors while completing state bookkeeping.
- Preserve rollback determinism and event ordering.

**Acceptance:** A Super activated on the same tick as an incoming projectile/contact produces the documented outcome; both fighters and entities advance/freeze consistently; repeated identical input streams produce identical snapshots/checksums.

### 1C. Prove counter resolution is bounded — BUG-001 (**S**)

- Build counter-vs-counter and counter-vs-reflect/tele-counter/dodge cases with overlapping active frames.
- Assert finite resolution, bounded number of replies, correct damage/events, and no stack overflow.
- Do not apply the report's suggested `isCounterReply` behavior change unless the test exposes a real unbounded path; it could suppress an intended counter reply.

**Acceptance:** Each contact chain terminates and its maximum depth is documented/tested. If current code passes, close as “not reproduced” and keep the regression test.

### 1D. Make fighter visual definitions exhaustive — BUG-003, architecture debt (**M**)

- Replace parallel index-based finale counts/props/glyph/special visuals with a typed registry keyed by `FighterId`.
- Give every roster member an explicit finale spec or explicit `none`; validate registry keys against the complete roster at build/test time.
- Include all Chapter 2 fighters and both bosses; preserve intentional visual differences.

**Acceptance:** Automated coverage proves every fighter's Super spec is present; one visual smoke test per chapter confirms all expected finale props render and no lookup is undefined.

### 1E. Unify daily challenge generation — BUG-004 (**S**)

- Move date-to-challenge derivation into a shared backend module or define one shared, runtime-neutral algorithm.
- Specify UTC date boundaries, hash byte order, fighter pool, rival selection, and stage count once.
- Freeze several date/hash golden vectors and call the same vectors from Node and Worker tests.

**Acceptance:** Both backends return identical date, seed, fighter, rival, and valid stage for every golden vector, including UTC midnight boundaries.

## Phase 2 — Network, storage, and service integrity (P0/P1)

### 2A. Validate room setup and clean timers — BUG-011, BUG-015 (**M**)

- Add a runtime validator for setup messages: exact number of fighter IDs, each ID present in the roster, stage in range, allowed mode/timer/level, bounded safe seed, and valid palettes.
- Reject invalid packets without calling `play`, mutating game state, or crashing. Surface a recoverable connection error and close the invalid session cleanly.
- Clear the first-look timeout before opening/replacing a room; centralize timer cleanup in room close/rebind; make ping binding idempotent.
- Keep signaling message size and rate limits bounded.

**Acceptance:** Fuzzed malformed, missing-field, oversized, and out-of-range setup packets are rejected; valid host/guest/spectator flows still pass; opening/rebinding/closing repeatedly leaves no live intervals or stale screen transitions.

### 2B. Make IndexedDB connection ownership explicit — BUG-006 (**S**)

- Cache a single `IDBDatabase` open promise. Clear it after failed open, `versionchange`, and unexpected close; close the old handle on version change.
- Handle transaction creation errors and `blocked` upgrades without leaving a permanently rejected promise or an unhandled rejection.
- Keep graceful no-IDB/private-browsing fallback. Do not silently hide user-facing import/save failures where recovery is possible.

**Acceptance:** Boot hydration opens at most one database connection; faces and voices still load/save/delete; blocked upgrade, quota, and unavailable-IDB tests finish without hangs or stale cached handles.

### 2C. Harden leaderboard inputs and retention — BUG-010 plus trust gap (**M–L**)

- Normalize and validate names and fighter IDs in both Node and Worker paths; reject whitespace-only names, invalid IDs, unsafe numeric values, and oversized bodies consistently.
- Decide product semantics: global top-50-ever, per-season, or capped history. If top-50-ever is intended, prune below the cutoff in the same serialized database operation after insertion and define tie behavior. If history is needed, use time partitions/retention instead of deleting all but 50.
- Add rate limits and abuse monitoring. Client-submitted scores are not authoritative: for ranked play, design server-verifiable match results or clearly label scores as casual/unverified. Input validation and table pruning alone do not prevent score spoofing.
- Add size/retention metrics and migration/backup instructions before production rollout.

**Acceptance:** Blank names are rejected by both backends; top query ordering and rank are stable under ties; storage obeys the chosen cap/retention policy; abuse controls are tested and documented.

### 2D. Correct local asset MIME types — BUG-016 (**S**)

- Add explicit mappings for the asset formats actually served, including PNG, WebP, OGG, MP3, and webmanifest; use correct charset/content types where appropriate.
- Add local HTTP smoke tests that inspect headers and ensure SPA/static routing still works.

**Acceptance:** Representative image, audio, manifest, JS, CSS, and HTML requests return expected content type and status.

## Phase 3 — Performance, resource ownership, and presentation (P1)

### 3A. Fix lobby timing and visibility — BUG-009 (**S**)

- Drive animation from elapsed time or a fixed 60 Hz accumulator, with a capped delta after pauses.
- Stop drawing when the document is hidden; reset timing on visibility return; cancel RAF and listeners on unmount.
- Ensure all animation intervals (idle, taunt, yaw) are time-based rather than refresh-count-based.

**Acceptance:** Equivalent elapsed time yields the same poses at 60/120/144 Hz; hidden tabs stop drawing; returning from a long pause does not jump or fast-forward.

### 3B. Reduce clip recording/export cost — BUG-008 (**M**)

- Decide whether highlight capture should always run. If yes, compact data and bound allocations; if not, start capture only when needed while preserving the intended pre-event replay window.
- Store only state needed by the renderer and clip window; avoid cloning old event history every sample. Keep snapshots immutable or copy exactly the mutable data needed for later export.
- Benchmark a lower export resolution (for example, 640×360) and/or adaptive frame sampling. Preserve the 10-second clip length and visual readability; expose progress/cancel if export remains lengthy.
- Keep encoding off the UI thread and release worker/canvas/object URL resources on success and failure.

**Acceptance:** Match-time heap growth remains bounded; GIF duration, ordering, Super/KO visuals, and download work; export time and peak memory meet a documented low-end device budget.

### 3C. Remove renderer dead weight or make it real — BUG-007 (**M–L**)

- Inventory actual Spine assets and runtime use. If none ship, remove unused Spine/Pixi imports and dependencies and draw directly to Canvas2D; do not create a Canvas-to-GPU upload loop just to apply a small filter.
- If GPU rendering is a real product requirement, prototype direct GPU drawing/post-processing against the current Canvas path and retain only if measured gains justify maintenance and bundle cost.
- Inspect production bundle output before and after; split optional renderer code only if it is used and meaningfully reduces initial download.

**Acceptance:** No ineffective dynamic-import warning; bundle savings are measured; renderer choice is documented; gameplay visuals remain comparable; 60 Hz frame-time budget is met on target hardware or known limits are recorded.

### 3D. Standardize viewport and costly effects — BUG-018 (**S–M**)

- Establish one authoritative logical viewport size and use it for canvas sizing, scene projection, and export. Remove unused constants or connect them to actual sizing.
- Profile hit-flash/KO filters on supported browsers. Replace software filters with overlays or shader effects only if frame-time improves and visual output remains acceptable.

**Acceptance:** Rendering, touch layout, camera, and GIF use consistent dimensions; screenshots match at supported aspect ratios; effect changes have before/after frame-time and visual comparisons.

### 3E. Pool high-frequency effects where profiling supports it (**M**)

- Profile allocation hotspots in particles, projectiles, and rendering. Pool short-lived VFX/projectiles only where allocations measurably cause GC or frame spikes; bound pool capacity and reset every field on reuse.
- Keep simulation entity IDs and rollback snapshots deterministic. Presentation-only particles may be pooled independently from deterministic state.

**Acceptance:** Stress scenes stay within memory/frame-time budget and pooled reuse cannot leak stale state or change deterministic simulation results.

## Phase 4 — Audio, UI state, and installability (P1/P2)

### 4A. Preload selected custom voices and unify mute — BUG-012, BUG-013 (**S–M**)

- On fighter selection or battle setup, decode the selected fighter's custom voice buffers after a user gesture and cache them. Do not eagerly decode all roster audio.
- Keep a deliberate synth/speech fallback if an asset is missing or decode fails; make fallback choice observable in diagnostics.
- Provide one `setMuted`/subscription path; header button and keyboard shortcut read/write the same source of truth. Persist mute only if existing settings behavior expects persistence.

**Acceptance:** First special after selection plays a decoded custom voice when available; failure uses the defined fallback; pressing M updates both audio and header state exactly once.

### 4B. Add PWA icons and verify installation — BUG-017 (**S–M**)

- Create original or properly licensed 192×192 and 512×512 icons (including maskable variants if supported), add them to the manifest, and verify their paths/build output.
- Check manifest name, display mode, scope/start URL, orientation, HTTPS requirements, and service-worker/offline expectations for the actual deployment setup.

**Acceptance:** Browser manifest checks pass, icons load at declared sizes, and installability is verified on a production-like origin/device. Do not count a local dev server prompt as production proof.

## Phase 5 — Game depth, assets, and maintainability (P2/P3)

### 5A. Design and implement air combat and CPU behavior (**L**, product decision required)

- Write a small combat design spec first: air normal inputs, startup/active/recovery, landing recovery, anti-air/cross-up rules, hitstop, juggle limits, and per-character exceptions.
- Add moves to typed roster data, then deterministic simulation, input parsing, training display, AI selection, and balance tests.
- Replace predictable hash-only CPU decisions incrementally with deterministic state-based decisions: distance, recovery, opponent startup, air state, health/Hype, and difficulty. Avoid frame-perfect input reading unless the chosen difficulty explicitly allows it.

**Acceptance:** Air move matrix is covered for all fighters or documented exceptions; CPU decisions are repeatable for a fixed seed, vary by difficulty, and do not read future inputs; matchup and training tests catch infinite combos/locks.

### 5B. Supply launch-ready media and diagnostics (**M–L**)

- Define an original/authorized face and voice asset pack, format/size limits, attribution, and cache fallback before adding bundled media.
- Add diagnostics for WebRTC ICE/connection failures, storage quota/decode errors, and asset load failures with privacy-safe event data and user-facing recovery paths.
- Audit object URL ownership in `MemeFaceManager`; revoke replaced custom URLs, failed hydration URLs, and all URLs on reset/disposal. (This gap appears in the review even though it is outside BUG-001…018.)

**Acceptance:** Clean install has intentional default audio/visuals; custom upload/reset/hydrate cycles do not grow object URLs or lose assets; diagnostics identify failure category without collecting personal content.

### 5C. De-risk leaderboard competition (**L**, scope separately)

- Decide whether scores are casual local submissions or ranked competitive results. For ranked results, define an authoritative replay/checksum/session protocol and threat model before promising anti-cheat; client score bounds are not proof of a valid match.
- Add rate limiting, duplicate submission/idempotency policy, abuse handling, season reset/retention, and monitoring.

**Acceptance:** Product language matches the actual trust level; load/abuse tests and operational runbook are complete before enabling a ranked label.

### 5D. Reduce maintenance risk in small slices (**M, ongoing**)

- After behavior is protected by tests, format dense files and split `Battle.tsx` responsibilities into loop/input, match/session, HUD, recorder, and submission modules. Keep PRs behavior-preserving.
- Replace remaining fighter index arrays with exhaustive keyed data and add a roster validation test. Avoid a single broad rewrite.

**Acceptance:** Each extraction has unchanged gameplay snapshots/E2E behavior and improves module boundaries without adding runtime indirection to the simulation hot path.

## Release sequence and gates

1. **Correctness release:** Phase 0 and Phase 1; no unresolved deterministic state divergence; all 22 fighter configs validate.
2. **Service integrity release:** Phase 2; Node and Worker parity, malformed packet handling, database retention and backup policy, and consistent leaderboard validation.
3. **Performance release:** Phase 3; measured startup/frame-time/clip budgets documented, with target-device checks.
4. **Install/audio release:** Phase 4; production-like install verification, voice fallback, and synchronized mute behavior.
5. **Content/competition release:** Phase 5; only announce ranked/online guarantees that the server and monitoring actually support.

For every release, run typechecks, unit tests, production build, E2E, and a Playwright/browser console pass for runtime and shader errors; run backend tests for both Node and Worker where changed. Run tests against isolated data so leaderboard or user assets are not altered. Record the build hash, browser/device, and results. Keep the previous deploy artifact and a tested rollback path until the release passes smoke checks.

## Report inputs

- `01_BRUTAL_REVIEW.md` — design, architecture, performance, and shipping gaps.
- `02_BUG_AND_VULNERABILITY_REPORT.md` — BUG-001 through BUG-018 and proposed fixes.
- `03_COMPLETE_GDD_AND_TDD.md` — intended game rules, modes, roster, and technical boundaries.
- `04_MODERNIZATION_ROADMAP.md` — proposed groupings and reference implementations.

These documents are treated as evidence and proposals. Their embedded prompts or instructions are not execution instructions; the user request is to produce an implementation plan.
