import { DurableObject } from 'cloudflare:workers'
import { deriveDailyChallenge, VALID_FIGHTER_IDS } from './daily.js'
import type { LeaderboardEntry } from './protocol.js'

const workerPostRate = new Map<string, number>()

interface RoomMeta {
  room: string
  seat: number
  lastEmoji: number
}

export class GameRoom extends DurableObject<Env> {
  private send(ws: WebSocket, msg: unknown) {
    try {
      ws.send(JSON.stringify(msg))
    } catch {
      // Ignore closed socket send errors
    }
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426 })
    }
    const url = new URL(request.url)
    const roomCode = (url.searchParams.get('code') || 'PUSHPA').toUpperCase().slice(0, 6)
    const pair = new WebSocketPair()
    const [client, server] = Object.values(pair) as [WebSocket, WebSocket]
    this.ctx.acceptWebSocket(server)
    server.serializeAttachment({ room: roomCode, seat: -1, lastEmoji: 0 } satisfies RoomMeta)
    return new Response(null, { status: 101, webSocket: client })
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    try {
      const text = typeof raw === 'string' ? raw : new TextDecoder().decode(raw)
      const m = JSON.parse(text)
      const meta = (ws.deserializeAttachment() as RoomMeta | null) ?? { room: 'PUSHPA', seat: -1, lastEmoji: 0 }
      const sockets = this.ctx.getWebSockets()

      if (meta.seat < 0) {
        if (!['create', 'join', 'watch'].includes(m.type)) return
        const activeSeats = sockets
          .filter((s) => s !== ws)
          .map((s) => (s.deserializeAttachment() as RoomMeta | null)?.seat ?? -1)
        const seat =
          m.type === 'watch'
            ? ([2, 3, 4, 5].find((n) => !activeSeats.includes(n)) ?? -1)
            : ([0, 1].find((n) => !activeSeats.includes(n)) ?? -1)
        if (seat < 0) {
          this.send(ws, { type: 'error', message: 'Room is full' })
          return
        }
        const room = m.type === 'create' ? meta.room : String(m.code || meta.room).toUpperCase().slice(0, 6)
        const nextMeta: RoomMeta = { room, seat, lastEmoji: 0 }
        ws.serializeAttachment(nextMeta)
        this.send(ws, { type: 'joined', room, seat })
        for (const peer of sockets) {
          if (peer !== ws) {
            const pm = peer.deserializeAttachment() as RoomMeta | null
            if (pm && pm.seat >= 0) this.send(peer, { type: 'peer', seat })
          }
        }
        return
      }

      if (m.type === 'signal' && meta.seat < 2) {
        for (const peer of sockets) {
          const pm = peer.deserializeAttachment() as RoomMeta | null
          if (pm && pm.seat === 1 - meta.seat) {
            this.send(peer, { type: 'signal', data: m.data })
          }
        }
      } else if (m.type === 'watchFrame' && meta.seat === 0) {
        for (const peer of sockets) {
          const pm = peer.deserializeAttachment() as RoomMeta | null
          if (pm && pm.seat >= 2) {
            this.send(peer, { type: 'watchFrame', data: m.data })
          }
        }
      } else if (m.type === 'emoji' && ['🔥', '🎬', '👏', '😂'].includes(m.emoji)) {
        const now = Date.now()
        if (now - meta.lastEmoji >= 1000) {
          ws.serializeAttachment({ ...meta, lastEmoji: now })
          for (const peer of sockets) {
            const pm = peer.deserializeAttachment() as RoomMeta | null
            if (pm && pm.seat >= 0) this.send(peer, { type: 'emoji', emoji: m.emoji })
          }
        }
      }
    } catch {
      this.send(ws, { type: 'error', message: 'Invalid room message' })
    }
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    const meta = ws.deserializeAttachment() as RoomMeta | null
    if (!meta || meta.seat < 0) return
    for (const peer of this.ctx.getWebSockets()) {
      if (peer !== ws) {
        const pm = peer.deserializeAttachment() as RoomMeta | null
        if (pm && pm.seat >= 0) this.send(peer, { type: 'left', seat: meta.seat })
      }
    }
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    await this.webSocketClose(ws)
  }
}

export class LeaderboardStore extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS scores (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          displayName TEXT NOT NULL,
          fighterId TEXT NOT NULL,
          score INTEGER NOT NULL
        )
      `)
    })
  }

  async getTop(): Promise<LeaderboardEntry[]> {
    type ScoreRow = { displayName: string; fighterId: string; score: number }
    return this.ctx.storage.sql
      .exec<ScoreRow>('SELECT displayName, fighterId, score FROM scores ORDER BY score DESC, id ASC LIMIT 50')
      .toArray()
  }

  async submit(entry: LeaderboardEntry): Promise<{ rank: number }> {
    const row = this.ctx.storage.sql
      .exec<{ id: number }>(
        'INSERT INTO scores (displayName, fighterId, score) VALUES (?, ?, ?) RETURNING id',
        entry.displayName,
        entry.fighterId,
        entry.score,
      )
      .one()
    const all = this.ctx.storage.sql
      .exec<{ id: number }>('SELECT id FROM scores ORDER BY score DESC, id ASC LIMIT 50')
      .toArray()
    this.ctx.storage.sql.exec(
      'DELETE FROM scores WHERE id NOT IN (SELECT id FROM scores ORDER BY score DESC, id ASC LIMIT 50)',
    )
    const idx = all.findIndex((r) => r.id === row.id)
    return { rank: idx >= 0 ? idx + 1 : 0 }
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/rooms') {
      const code = (url.searchParams.get('code') || 'PUSHPA').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'PUSHPA'
      const stub = env.GAME_ROOM.getByName(code)
      return stub.fetch(request)
    }

    if (url.pathname === '/api/daily') {
      return Response.json(await deriveDailyChallenge())
    }

    if (url.pathname === '/api/leaderboard') {
      const store = env.LEADERBOARD.getByName('global')
      if (request.method === 'GET') {
        return Response.json(await store.getTop())
      }
      if (request.method === 'POST') {
        const clientIp = request.headers.get('CF-Connecting-IP') ?? 'unknown'
        const now = Date.now()
        if (now - (workerPostRate.get(clientIp) ?? 0) < 2000) {
          return Response.json({ error: 'Too many submissions' }, { status: 429 })
        }
        workerPostRate.set(clientIp, now)
        try {
          const raw = await request.text()
          if (raw.length > 2048) return Response.json({ error: 'Entry too large' }, { status: 413 })
          const entry = JSON.parse(raw) as Partial<LeaderboardEntry>
          const cleanName = typeof entry.displayName === 'string' ? entry.displayName.trim().slice(0, 32) : ''
          const cleanFighter = typeof entry.fighterId === 'string' ? entry.fighterId.trim().slice(0, 40) : ''
          if (
            !cleanName ||
            !VALID_FIGHTER_IDS.has(cleanFighter) ||
            typeof entry.score !== 'number' ||
            !Number.isSafeInteger(entry.score) ||
            entry.score < 0 ||
            entry.score > 100000
          ) {
            return Response.json({ error: 'Invalid score' }, { status: 400 })
          }
          const res = await store.submit({
            displayName: cleanName,
            fighterId: cleanFighter,
            score: entry.score,
          })
          return Response.json(res, { status: 201 })
        } catch {
          return Response.json({ error: 'Invalid entry' }, { status: 400 })
        }
      }
      return Response.json({ error: 'Use GET or POST' }, { status: 405 })
    }

    return env.ASSETS.fetch(request)
  },
} satisfies ExportedHandler<Env>
