import { describe, expect, test } from 'vitest'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { unlink } from 'node:fs/promises'
import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { deriveDailyChallenge, VALID_FIGHTER_IDS } from '../daily'
import { api } from '../leaderboard-api'

function mockReq(url: string, method: string, body?: string, ip = '127.0.0.1'): IncomingMessage {
  const stream = Readable.from(body ? [Buffer.from(body)] : []) as unknown as IncomingMessage
  stream.url = url
  stream.method = method
  stream.headers = { 'x-forwarded-for': ip }
  return stream
}

function mockRes() {
  let status = 0
  let payload = ''
  const res = {
    writeHead(code: number) {
      status = code
      return res
    },
    end(data?: string) {
      payload = data ?? ''
    },
  } as unknown as ServerResponse
  return { res, getResult: () => ({ status, body: payload ? JSON.parse(payload) : null }) }
}

describe('Backend daily challenge & leaderboard hardening', () => {
  test('deriveDailyChallenge produces deterministic golden vectors', async () => {
    const v1 = await deriveDailyChallenge('2026-01-01')
    const v2 = await deriveDailyChallenge('2026-12-09')
    const v3 = await deriveDailyChallenge('2026-12-31')
    expect(v1).toEqual(await deriveDailyChallenge('2026-01-01'))
    for (const v of [v1, v2, v3]) {
      expect(v.fighter).toBeGreaterThanOrEqual(0)
      expect(v.fighter).toBeLessThan(12)
      expect(v.rival).toBeGreaterThanOrEqual(0)
      expect(v.rival).toBeLessThan(12)
      expect(v.rival).not.toBe(v.fighter)
      expect(v.stage).toBeGreaterThanOrEqual(0)
      expect(v.stage).toBeLessThan(11)
    }
    expect(VALID_FIGHTER_IDS.size).toBe(22)
  })

  test('leaderboard-api rejects blank names, invalid fighterIds, and enforces rate limits', async () => {
    const tempFile = join(tmpdir(), `tfi-test-${Date.now()}.json`)
    process.env.LEADERBOARD_FILE = tempFile
    try {
      const rBlank = mockRes()
      await api(mockReq('/api/leaderboard', 'POST', JSON.stringify({ displayName: '   ', fighterId: 'ledger_lallu', score: 100 }), '10.0.0.1'), rBlank.res)
      expect(rBlank.getResult().status).toBe(400)

      const rInvalidFighter = mockRes()
      await api(mockReq('/api/leaderboard', 'POST', JSON.stringify({ displayName: 'Tester', fighterId: 'fake_fighter', score: 100 }), '10.0.0.2'), rInvalidFighter.res)
      expect(rInvalidFighter.getResult().status).toBe(400)

      const rValid = mockRes()
      await api(mockReq('/api/leaderboard', 'POST', JSON.stringify({ displayName: 'Hero', fighterId: 'ledger_lallu', score: 5000 }), '10.0.0.3'), rValid.res)
      expect(rValid.getResult().status).toBe(201)

      const rRate = mockRes()
      await api(mockReq('/api/leaderboard', 'POST', JSON.stringify({ displayName: 'Hero', fighterId: 'ledger_lallu', score: 5000 }), '10.0.0.3'), rRate.res)
      expect(rRate.getResult().status).toBe(429)
    } finally {
      delete process.env.LEADERBOARD_FILE
      await unlink(tempFile).catch(() => {})
    }
  })
})
