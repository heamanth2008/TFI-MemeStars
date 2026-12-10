# Project State

## Active Milestone
Original Cast & Audio Migration

## Active Phase
Phase 1 — Original Public Identities & Data Migration

## Phase Status
- Phase 0: ✅ COMPLETED
- Phase 1: READY (not started)
- Phase 2: PENDING
- Phase 3: PENDING
- Phase 4: PENDING
- Phase 5: PENDING

## Phase 0 Completed Work
- Created `docs/ASSET_RIGHTS_LEDGER.csv` with 132 face slots + 133 voice keys = 265 rows, all marked `needs-review`
- Created `docs/ASSET_MANIFEST.json` - face completeness matrix (132 entries, all `procedural_fallback`)
- Created `docs/VOICE_ASSET_MANIFEST.json` - voice completeness matrix (133 entries, all `procedural_fallback`)
- Created `docs/CUSTOM_ASSET_INVENTORY.html` - browser tool to inspect IndexedDB custom assets
- Created inventory scripts in `scripts/`:
  - `inventory-faces.ts` - scans face assets
  - `inventory-voices.ts` - scans voice assets
  - `inventory-custom.js` - generates IndexedDB inspector HTML
- Verified no media files deleted or copied during inventory
- Custom user assets preserved in IndexedDB (read-only inspection tool created)
- All scripts are read-only (no write operations to asset files)
- All tests pass: typecheck, vitest (84 tests), build, playwright (4 tests)

## Current Context
- 22 fighter IDs defined in Types.ts (kill_bill_pandu through blade_bhakth)
- 6 face expressions: neutral, attack, shocked, confused, smug, ko
- Voice cues defined in RosterData.ts voiceSpecs for specials, EX, taunt, super (133 total including deputy taunt)
- Static asset lookups use import.meta.glob for `/public/assets/meme-faces/**/*.{webp,png}` and `/public/assets/audio/voices/**/*.{ogg,mp3}`
- Custom assets stored in IndexedDB via AssetStore.ts
- No assets currently in frontend/public/assets/ (only icons/)
- All existing tests pass

## Next Action
Begin Phase 1: Create old-ID → new-ID mapping for all 22 roster slots and update public identities.