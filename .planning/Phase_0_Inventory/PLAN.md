# Phase 0 Plan: Inventory, Baseline & Asset Rights Ledger

## Objective
Establish complete inventory of all current assets and create a rights ledger to track clearance status. Prevent accidental deletion or untracked reuse of existing media.

## Scope
- All 22 fighters × 6 face expressions = 132 face slots
- All voice keys defined in RosterData.ts voiceSpecs
- Custom user uploads in IndexedDB (preserve, do not alter)
- Static asset references in codebase

## Tasks

### Task 0.1: Create Asset Rights Ledger Schema
**File:** `docs/ASSET_RIGHTS_LEDGER.csv`
**Columns:**
- asset_id (e.g., `face:kill_bill_pandu:neutral`, `voice:kill_bill_pandu:pandu_sp1_gajala`)
- type (`face` | `voice` | `sfx`)
- current_path (e.g., `/public/assets/meme-faces/kill_bill_pandu/neutral.webp`)
- source_creator (if known)
- source_url (if known)
- license_release_path (file path to license document)
- permitted_platforms (web, mobile, desktop)
- game_embedding (yes/no)
- monetization (yes/no)
- modifications_allowed (yes/no)
- territory (global/specific)
- term (perpetual/limited)
- attribution (required text)
- checksum (SHA-256)
- reviewer (name)
- status (`original` | `cleared` | `needs-review` | `blocked`)

### Task 0.2: Inventory Face Assets
**Script:** `scripts/inventory-faces.ts`
- Scan `frontend/public/assets/meme-faces/` for all fighter/expression combinations
- Cross-reference with `MEME_EXPRESSIONS` in MemeFaceManager.ts and `ids` in RosterData.ts
- Report missing/present files
- Generate ledger rows with status `needs-review` for all found files

### Task 0.3: Inventory Voice Assets
**Script:** `scripts/inventory-voices.ts`
- Extract all voice keys from RosterData.ts voiceSpecs
- Scan `frontend/public/assets/audio/voices/` for matching files
- Cross-reference with staticVoiceAssetUrl in AudioManager.ts
- Generate ledger rows with status `needs-review` for all found files

### Task 0.4: Inventory Custom User Assets (IndexedDB)
**Script:** `scripts/inventory-custom.ts`
- Use AssetStore.listFaceKeys() and AssetStore.listVoiceKeys()
- Report counts per fighter without reading blob content
- Note: Do NOT modify or delete any user data

### Task 0.5: Create Asset Completeness Manifest
**File:** `docs/ASSET_MANIFEST.json`
- 22 fighters × 6 expressions matrix
- All voice keys from roster with expected file paths
- Mark each as `found` | `missing` | `procedural_fallback`

### Task 0.6: Validate No Deletion of Existing Media
- Verify no delete operations in any Phase 0 scripts
- Confirm user IndexedDB data untouched
- Document backup strategy for unclear assets

## Acceptance Criteria
- [ ] `docs/ASSET_RIGHTS_LEDGER.csv` exists with all 132 face slots + all voice keys as rows
- [ ] `docs/ASSET_MANIFEST.json` shows completeness matrix
- [ ] Missing rights evidence visible (all entries `needs-review` initially)
- [ ] No media files deleted or copied during inventory
- [ ] Custom user assets preserved in IndexedDB
- [ ] Scripts are read-only (no write operations to asset files)

## Commands to Run
```bash
npm run typecheck
npm test
npm run build
```

## Dependencies
- None (first phase)