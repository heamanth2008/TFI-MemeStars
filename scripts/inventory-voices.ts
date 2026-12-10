#!/usr/bin/env node
/**
 * Voice Asset Inventory Script
 * Extracts all voice keys from RosterData.ts voiceSpecs
 * Scans frontend/public/assets/audio/voices/ for matching files
 * Generates a completeness report
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'

const ASSETS_DIR = join(process.cwd(), 'frontend', 'public', 'assets', 'audio', 'voices');
const OUTPUT_FILE = join(process.cwd(), 'docs', 'VOICE_ASSET_MANIFEST.json');

interface VoiceManifestEntry {
  fighterId: string;
  moveKey: string;
  voiceKey: string;
  expectedPath: string;
  status: 'found' | 'missing' | 'procedural_fallback';
  foundExtension?: 'ogg' | 'mp3';
  fileSize?: number;
}

interface Manifest {
  generatedAt: string;
  totalExpected: number;
  totalFound: number;
  totalMissing: number;
  voices: VoiceManifestEntry[];
}

async function main() {
  const server = await createServer({ root: 'frontend', configFile: false, server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true } })
  try {
    const { ids, roster, deputyTauntVoice } = await server.ssrLoadModule('/src/engine/RosterData.ts')

    console.log('🔍 Starting voice asset inventory...');
    console.log(`📁 Scanning: ${ASSETS_DIR}`);

    // Flatten all voice keys
    const allVoiceKeys: Array<{ fighterId: string; moveKey: string; voiceKey: string }> = [];
    for (const fighterId of ids) {
      const fighter = roster[fighterId]
      for (const move of Object.values(fighter.moves) as Array<{id:string; voiceKey:string; isSpecialOrSuper:boolean}>) {
        if (move.isSpecialOrSuper) allVoiceKeys.push({ fighterId, moveKey: move.id, voiceKey: move.voiceKey })
      }
      allVoiceKeys.push({ fighterId, moveKey: 'taunt', voiceKey: fighter.tauntVoice.voiceKey })
      if (fighterId === 'meter_maharaja') allVoiceKeys.push({ fighterId, moveKey: 'deputyTaunt', voiceKey: deputyTauntVoice.voiceKey })
    }

    const manifest: Manifest = {
      generatedAt: new Date().toISOString(),
      totalExpected: allVoiceKeys.length,
      totalFound: 0,
      totalMissing: 0,
      voices: []
    };

    if (!existsSync(ASSETS_DIR)) {
      console.log('⚠️  Assets directory does not exist. All entries will be marked as missing.');
    }

    for (const { fighterId, moveKey, voiceKey } of allVoiceKeys) {
      const fighterDir = join(ASSETS_DIR, fighterId);
      const fighterDirExists = existsSync(fighterDir);
      const expectedPath = `/public/assets/audio/voices/${fighterId}/${voiceKey}`;

      let status: VoiceManifestEntry['status'] = 'missing';
      let foundExtension: 'ogg' | 'mp3' | undefined;
      let fileSize: number | undefined;

      if (fighterDirExists) {
        const oggPath = join(fighterDir, `${voiceKey}.ogg`);
        const mp3Path = join(fighterDir, `${voiceKey}.mp3`);

        if (existsSync(oggPath)) {
          status = 'found';
          foundExtension = 'ogg';
          fileSize = readFileSync(oggPath).length;
        } else if (existsSync(mp3Path)) {
          status = 'found';
          foundExtension = 'mp3';
          fileSize = readFileSync(mp3Path).length;
        }
      }

      if (status === 'missing') {
        status = 'procedural_fallback';
      }

      if (status === 'found') {
        manifest.totalFound++;
      } else {
        manifest.totalMissing++;
      }

      manifest.voices.push({
        fighterId,
        moveKey,
        voiceKey,
        expectedPath,
        status,
        foundExtension,
        fileSize
      });
    }

    // Write manifest
    writeFileSync(OUTPUT_FILE, JSON.stringify(manifest, null, 2));

    console.log('\n📊 Inventory Complete:');
    console.log(`   Total Expected: ${manifest.totalExpected}`);
    console.log(`   Total Found:    ${manifest.totalFound}`);
    console.log(`   Total Missing:  ${manifest.totalMissing}`);
    console.log(`\n📄 Manifest written to: ${OUTPUT_FILE}`);

    if (process.argv.includes('--strict') && manifest.totalMissing) process.exitCode = 1
  } finally {
    await server.close()
  }
}

main().catch(error => { console.error(error); process.exitCode = 1 })
