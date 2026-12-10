#!/usr/bin/env node
/**
 * Custom User Asset Inventory Script
 * This script generates a browser-compatible HTML page that can be loaded
 * to inspect IndexedDB custom assets without modifying them.
 * Run with: npx playwright test --ui or open the generated HTML in a browser
 */

import { writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const OUTPUT_HTML = join(process.cwd(), 'docs', 'CUSTOM_ASSET_INVENTORY.html');

const HTML_CONTENT = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>TFI MemeStars - Custom Asset Inventory</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 1200px; margin: 2rem auto; padding: 0 1rem; }
    h1 { color: #1e293b; }
    .section { margin-bottom: 2rem; }
    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    th, td { padding: 0.5rem; text-align: left; border-bottom: 1px solid #e2e8f0; }
    th { background: #f1f5f9; font-weight: 600; }
    .status-found { color: #16a34a; }
    .status-empty { color: #dc2626; }
    .count { font-family: monospace; background: #f1f5f9; padding: 0.25rem 0.5rem; border-radius: 4px; }
    button { padding: 0.5rem 1rem; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer; margin-right: 0.5rem; }
    button:hover { background: #2563eb; }
    button:disabled { background: #94a3b8; cursor: not-allowed; }
    .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; }
    pre { background: #1e293b; color: #e2e8f0; padding: 1rem; border-radius: 8px; overflow-x: auto; }
  </style>
</head>
<body>
  <h1>🎭 TFI MemeStars - Custom Asset Inventory</h1>
  
  <div class="warning">
    <strong>⚠️ Read-Only Tool:</strong> This page only reads IndexedDB. It does NOT modify, delete, or upload any assets.
    Open this page in a browser where you've played TFI MemeStars to see your custom uploads.
  </div>

  <div class="section">
    <button id="scanBtn" onclick="scanAssets()">🔍 Scan IndexedDB</button>
    <button id="exportBtn" onclick="exportJSON()" disabled>📥 Export JSON</button>
    <span id="status" style="margin-left: 1rem;"></span>
  </div>

  <div class="section">
    <h2>Custom Faces</h2>
    <div id="facesCount" class="count">Scanning...</div>
    <table id="facesTable">
      <thead>
        <tr><th>Fighter ID</th><th>Expression</th><th>File Name</th><th>MIME Type</th><th>Size (bytes)</th><th>Updated</th></tr>
      </thead>
      <tbody></tbody>
    </table>
  </div>

  <div class="section">
    <h2>Custom Voices</h2>
    <div id="voicesCount" class="count">Scanning...</div>
    <table id="voicesTable">
      <thead>
        <tr><th>Fighter ID</th><th>Voice Key</th><th>File Name</th><th>MIME Type</th><th>Size (bytes)</th><th>Updated</th></tr>
      </thead>
      <tbody></tbody>
    </table>
  </div>

  <script>
    const DB_NAME = 'tfi-memestars-assets';
    const FACE_STORE = 'faces';
    const VOICE_STORE = 'voices';

    let facesData = [];
    let voicesData = [];

    async function openDB() {
      return new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(DB_NAME);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(FACE_STORE)) db.createObjectStore(FACE_STORE);
          if (!db.objectStoreNames.contains(VOICE_STORE)) db.createObjectStore(VOICE_STORE);
        };
      });
    }

    async function getAllRecords(db: IDBDatabase, storeName: string) {
      return new Promise<any[]>((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }

    function formatDate(ts: number) {
      return new Date(ts).toLocaleString();
    }

    function formatBytes(bytes: number) {
      return bytes.toLocaleString();
    }

    function renderTable(tableId: string, data: any[], columns: string[]) {
      const tbody = document.querySelector(`#${tableId} tbody`)!;
      tbody.innerHTML = '';
      for (const row of data) {
        const tr = document.createElement('tr');
        for (const col of columns) {
          const td = document.createElement('td');
          td.textContent = row[col] ?? '-';
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }
    }

    async function scanAssets() {
      const statusEl = document.getElementById('status')!;
      const scanBtn = document.getElementById('scanBtn')!;
      const exportBtn = document.getElementById('exportBtn')!;

      scanBtn.disabled = true;
      statusEl.textContent = 'Scanning...';

      try {
        const db = await openDB();
        
        const faces = await getAllRecords(db, FACE_STORE);
        const voices = await getAllRecords(db, VOICE_STORE);

        facesData = faces.map(f => ({
          fighterId: f.key.split(':')[0],
          expression: f.key.split(':')[1],
          fileName: f.fileName,
          mime: f.mime,
          size: formatBytes(f.blob.size),
          updated: formatDate(f.updatedAt)
        }));

        voicesData = voices.map(v => ({
          fighterId: v.key.split(':')[0],
          voiceKey: v.key.split(':')[1],
          fileName: v.fileName,
          mime: v.mime,
          size: formatBytes(v.blob.size),
          updated: formatDate(v.updatedAt)
        }));

        document.getElementById('facesCount')!.textContent = \`\${facesData.length} custom face(s) found\`;
        document.getElementById('voicesCount')!.textContent = \`\${voicesData.length} custom voice(s) found\`;

        renderTable('facesTable', facesData, ['fighterId', 'expression', 'fileName', 'mime', 'size', 'updated']);
        renderTable('voicesTable', voicesData, ['fighterId', 'voiceKey', 'fileName', 'mime', 'size', 'updated']);

        statusEl.textContent = \`Done! \${facesData.length} faces, \${voicesData.length} voices\`;
        exportBtn.disabled = false;
      } catch (err) {
        statusEl.textContent = 'Error: ' + (err as Error).message;
        console.error(err);
      } finally {
        scanBtn.disabled = false;
      }
    }

    function exportJSON() {
      const data = {
        generatedAt: new Date().toISOString(),
        faces: facesData,
        voices: voicesData
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'custom-asset-inventory.json';
      a.click();
      URL.revokeObjectURL(url);
    }
  </script>
</body>
</html>`;

function main() {
  console.log('📝 Generating custom asset inventory HTML...');
  writeFileSync(OUTPUT_HTML, HTML_CONTENT);
  console.log(`✅ Generated: ${OUTPUT_HTML}`);
  console.log('📖 Open this file in a browser where you\'ve played TFI MemeStars to scan your custom uploads.');
}

main();