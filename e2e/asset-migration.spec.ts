import { test, expect } from '@playwright/test'

test('legacy uploads survive two game launches and existing replacements win', async ({ page }) => {
  await page.route('**/migration-fixture', route => route.fulfill({ contentType: 'text/html', body: '<html></html>' }))
  await page.goto('/migration-fixture')
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const req = indexedDB.open('tfi-memestars-assets', 1)
    req.onupgradeneeded = () => {
      const faces = req.result.createObjectStore('faces')
      const voices = req.result.createObjectStore('voices')
      for (const [store, key, content] of [
        [faces, 'kill_bill_pandu:neutral', 'old face'],
        [faces, 'ledger_lallu:neutral', 'newer face'],
        [faces, 'kill_bill_pandu:attack', 'custom attack'],
        [voices, 'power_gabbar:gabbar_taunt_deputy', 'custom voice'],
      ] as const) {
        store.put({ key, blob: new Blob([content]), fileName: content, updatedAt: 123 }, key)
      }
    }
    req.onsuccess = () => { req.result.close(); resolve() }
    req.onerror = () => reject(req.error)
  }))
  for (let launch = 0; launch < 2; launch++) {
    await page.goto('/')
    await expect(page.locator('.lobby-stage-canvas')).toBeVisible()
    const contents = await page.evaluate(() => new Promise<string[]>((resolve, reject) => {
      const open = indexedDB.open('tfi-memestars-assets')
      open.onsuccess = () => {
        const db = open.result
        const tx = db.transaction(['faces', 'voices'])
        const requests = [
          ['faces', 'ledger_lallu:neutral'], ['faces', 'ledger_lallu:attack'],
          ['voices', 'meter_maharaja:maharaja_taunt_deputy'], ['voices', 'power_gabbar:gabbar_taunt_deputy'],
        ].map(([store, key]) => tx.objectStore(store).get(key))
        tx.oncomplete = () => {
          db.close()
          Promise.all(requests.map(req => req.result?.blob.text())).then(resolve, reject)
        }
        tx.onerror = () => reject(tx.error)
      }
      open.onerror = () => reject(open.error)
    }))
    expect(contents).toEqual(['newer face', 'custom attack', 'custom voice', 'custom voice'])
  }
})
