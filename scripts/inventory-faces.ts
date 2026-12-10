#!/usr/bin/env node
/**
 * Face Asset Inventory Script
 * Scans frontend/public/assets/meme-faces/ for all fighter/expression combinations
 * Cross-references with MEME_EXPRESSIONS and ids from the codebase
 * Generates a completeness report
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'

const ASSETS_DIR = join(process.cwd(), 'frontend', 'public', 'assets', 'meme-faces');
const OUTPUT_FILE = join(process.cwd(), 'docs', 'ASSET_MANIFEST.json');

interface FaceManifestEntry {
  fighterId: string;
  expression: string;
  expectedPath: string;
  status: 'found' | 'missing' | 'procedural_fallback';
  foundExtension?: 'webp' | 'png';
  fileSize?: number;
}

interface Manifest {
  generatedAt: string;
  totalExpected: number;
  totalFound: number;
  totalMissing: number;
  faces: FaceManifestEntry[];
}

async function main() {
  const server = await createServer({ root: 'frontend', configFile: false, server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true } })
  try {
    const { ids: FIGHTER_IDS } = await server.ssrLoadModule('/src/engine/RosterData.ts')
    const { MEME_EXPRESSIONS } = await server.ssrLoadModule('/src/render/MemeFaceManager.ts')

    console.log('🔍 Starting face asset inventory...');
    console.log(`📁 Scanning: ${ASSETS_DIR}`);

    const manifest: Manifest = {
      generatedAt: new Date().toISOString(),
      totalExpected: FIGHTER_IDS.length * MEME_EXPRESSIONS.length,
      totalFound: 0,
      totalMissing: 0,
      faces: []
    };

    if (!existsSync(ASSETS_DIR)) {
      console.log('⚠️  Assets directory does not exist. All entries will be marked as missing.');
    }

    for (const fighterId of FIGHTER_IDS) {
      const fighterDir = join(ASSETS_DIR, fighterId);
      const fighterDirExists = existsSync(fighterDir);

      for (const expression of MEME_EXPRESSIONS) {
        const expectedPath = `/public/assets/meme-faces/${fighterId}/${expression}`;
        let status: FaceManifestEntry['status'] = 'missing';
        let foundExtension: 'webp' | 'png' | undefined;
        let fileSize: number | undefined;

        if (fighterDirExists) {
          // Check for .webp first, then .png
          const webpPath = join(fighterDir, `${expression}.webp`);
          const pngPath = join(fighterDir, `${expression}.png`);

          if (existsSync(webpPath)) {
            status = 'found';
            foundExtension = 'webp';
            fileSize = readFileSync(webpPath).length;
          } else if (existsSync(pngPath)) {
            status = 'found';
            foundExtension = 'png';
            fileSize = readFileSync(pngPath).length;
          }
        }

        if (status === 'missing') {
          // Check if procedural fallback is expected (we'll mark all missing as procedural_fallback for now)
          status = 'procedural_fallback';
        }

        if (status === 'found') {
          manifest.totalFound++;
        } else {
          manifest.totalMissing++;
        }

        manifest.faces.push({
          fighterId,
          expression,
          expectedPath,
          status,
          foundExtension,
          fileSize
        });
      }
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
