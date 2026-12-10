# Phase 1 Plan: Original Public Identities & Data Migration

## Objective
Make the in-game cast independently authored while preserving deterministic mechanics and existing user data.

## Fighter ID Mapping (Old → New)

| Old FighterId | New FighterId | Working Name |
|---------------|---------------|--------------|
| kill_bill_pandu | ledger_lallu | Ledger Lallu |
| simham_babai | granite_gopal | Granite Gopal |
| pushpa_raju | orchard_outrider | Orchard Outrider |
| deadpan_babu | quiet_quartermaster | Quiet Quartermaster |
| tiger_chari | tiffin_tempest | Tiffin Tempest |
| power_gabbar | meter_maharaja | Meter Maharaja |
| mahishmati_rebel | rivet_rani | Rivet Rani |
| megaboss_indra | monsoon_marshal | Monsoon Marshal |
| mass_khiladi | carnival_comet | Carnival Comet |
| burning_star_sampoo | lantern_lad | Lantern Lad |
| techie_kishore | deadline_dev | Deadline Dev |
| boondi_sunil | pocket_pavan | Pocket Pavan |
| boss_director_spoof | retake_raja | Retake Raja |
| boss_box_office_titan | ticket_titan | Ticket Titan |
| farmhouse_boss | dryland_dada | Dryland Dada |
| global_techie | cloud_clerk | Cloud Clerk |
| dhammu_chief | drumbeat_dara | Drumbeat Dara |
| button_master | switchboard_shashi | Switchboard Shashi |
| vision_senior | prism_planner | Prism Planner |
| peace_apostle | garden_mediator | Garden Mediator |
| paalammina_star | bridge_builder_bala | Bridge Builder Bala |
| blade_bhakth | chrome_courier | Chrome Courier |

## Tasks

### Task 1.1: Create Compatibility Mapping Module
**File:** `frontend/src/engine/FighterIdMap.ts`
- Export `OLD_TO_NEW: Record<string, string>` mapping
- Export `NEW_TO_OLD: Record<string, string>` reverse mapping
- Export `LEGACY_IDS: readonly string[]` for validation
- Export `migrateId(oldId: string): string` function
- Export `isLegacyId(id: string): boolean` function

### Task 1.2: Update Types.ts
**File:** `frontend/src/engine/Types.ts`
- Replace `health` object keys with new FighterIds
- Update `FighterId` type to use new IDs
- Keep `FaceExpression`, `Slot`, `Facing`, `Mode`, `Box`, `MoveId`, `MoveDefinition`, `InputHistory`, `FighterStateSnapshot`, `ProjectileEntity`, `FloorTrapEntity`, `GameEvent`, `MatchSnapshot` unchanged

### Task 1.3: Update Cast.json
**File:** `frontend/src/engine/Cast.json`
- Replace all 22 character entries with new names, bios, descriptions, quotes, taunts, move names, ultimate names, visual descriptions
- Use original working names and art briefs from the implementation plan
- Preserve mechanical structure (stats, specials array length, normals array, etc.)
- All text must be original writing - no film quotes, meme catchphrases, or real-person references

### Task 1.4: Update RosterData.ts
**File:** `frontend/src/engine/RosterData.ts`
- Update `ids` array to use new FighterIds (derived from health keys)
- Update `voiceSpecs` keys to new FighterIds
- Update all voiceKey strings to use new fighterId prefix (e.g., `ledger_lallu_sp1_gajala`)
- Update `FIGHTER_META` keys to new FighterIds
- Update `FIGHTER_PATTERNS` keys to new FighterIds
- Update `SUPER_COUNTS` keys to new FighterIds
- Update `PUNCH_STARTUPS` keys to new FighterIds
- Update `deputyTauntVoice` if needed
- Update roster construction to use new IDs

### Task 1.5: Update CharacterBehaviors.ts
**File:** `frontend/src/engine/CharacterBehaviors.ts`
- Update `FIGHTER_PATTERNS` keys to new FighterIds
- Update `FIGHTER_META` keys to new FighterIds

### Task 1.6: Update FighterVisuals.ts
**File:** `frontend/src/render/FighterVisuals.ts`
- Update `FIGHTER_VISUALS` keys to new FighterIds
- Update glyph/rigGlyph to match new character concepts

### Task 1.7: Update FighterRig.ts
**File:** `frontend/src/render/FighterRig.ts`
- Update fighter index references (i===0, i===1, etc.) to use new ID mapping
- Update visual properties tied to specific fighter indices (deputy, armor, glasses, beard, dhoti, tie, gamcha, etc.)
- These are currently index-based (i===5 for power_gabbar deputy, i===2 for pushpa_raju dhoti, etc.)
- Need to map new IDs to correct visual properties

### Task 1.8: Update AudioManager.ts
**File:** `frontend/src/audio/AudioManager.ts`
- `staticVoiceAssetUrl` will automatically work with new FighterIds if files are renamed
- `hydrateFighterVoices` uses AssetStore.listVoiceKeys() which stores keys as `${fighterId}:${voiceKey}`
- Need to ensure migration of custom voice keys in IndexedDB

### Task 1.9: Update MemeFaceManager.ts
**File:** `frontend/src/render/MemeFaceManager.ts`
- `staticFaceAssetUrl` will automatically work with new FighterIds if files are renamed
- `hydrateAll` uses `ids` from RosterData.ts which will be updated
- Need to ensure migration of custom face keys in IndexedDB

### Task 1.10: Create IndexedDB Migration Script
**File:** `scripts/migrate-indexeddb.ts`
- Read all face keys from IndexedDB
- Read all voice keys from IndexedDB
- For each key with old fighterId prefix, create new key with new fighterId prefix (copy blob, metadata)
- Do NOT delete old keys until migration verified
- Idempotent: only copy if new key doesn't exist
- Preserve user custom uploads

### Task 1.11: Update Tests
**Files:** `frontend/src/engine/__tests__/Roster.test.ts`, `Simulation.test.ts`, `audit-regressions.test.ts`
- Update all fighter ID references in tests
- Update expected voiceKey values in tests
- Ensure tests still validate mechanical behavior correctly

### Task 1.12: Network Protocol Validation
**Files:** `frontend/src/net/Room.ts`, `RollbackManager.ts`
- Check if fighter IDs are transmitted directly in network messages
- If so, add validation at boundary for old/new client mismatch
- Consider protocol version bump

## Acceptance Criteria
- [ ] TypeScript exhaustiveness passes (no missing cases in switch statements on FighterId)
- [ ] All 22 fighters still load with intended mechanics (health, speed, patterns, meta)
- [ ] Old saved setups resolve via compatibility map
- [ ] User custom assets (faces/voices) remain available after migration
- [ ] Valid multiplayer setup still works (network protocol compatible)
- [ ] No public strings or move copy retain unapproved source references
- [ ] All tests pass: typecheck, vitest, build, playwright

## Commands to Run
```bash
npm run typecheck
npm test
npm run build
npm run e2e
```

## Dependencies
- Phase 0 completed (asset inventory and ledger created)