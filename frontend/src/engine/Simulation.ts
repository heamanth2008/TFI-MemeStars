import {
  FP,
  HITSTOP,
  THROW_TECH_WINDOW_FRAMES,
  PARRY_WINDOW_FRAMES,
  TAUNT_TOTAL_FRAMES,
  TAUNT_LOCK_FRAMES,
  TAUNT_HYPE_GAIN,
  INTERVAL_TWIST_DURATION_FRAMES,
  INTERVAL_TWIST_HYPE_GAIN,
  damage,
} from './Constants'
import { Input, record, back } from './InputBuffer'
import { fighter, enter, meter, moves } from './FighterState'
import { body, world, overlaps, separate, limit } from './Hitbox'
import { nextRandom } from './SeededRng'
import {
  health,
  type Slot,
  type MatchSnapshot,
  type FighterId,
  type FighterStateSnapshot,
  type MoveDefinition,
  type GameEvent,
  type ProjectileEntity,
  type Box,
} from './Types'

import {profile,roster,deputyTauntVoice} from './RosterData'
const slots = [0, 1] as const
const other = (slot: Slot): Slot => (slot === 0 ? 1 : 0)
const stunned = (f: FighterStateSnapshot) =>
  ['HITSTUN', 'LAUNCHED', 'WALL_BOUNCE', 'KNOCKDOWN', 'DIZZY_STUN'].includes(
    f.mode,
  )
interface Contact {
  owner: Slot
  target: Slot
  move: MoveDefinition
  counter: boolean
  thrown?: boolean
}

export class Simulation {
  state: MatchSnapshot
  events: GameEvent[] = []
  constructor(
    ids: [FighterId, FighterId] = ['kill_bill_pandu', 'simham_babai'],
    timer: MatchSnapshot['timer'] = 60,
    seed = 1,
    styles: [number, number] = [0, 0],
  ) {
    this.state = {
      fighters: [
        styles[0] ? { ...fighter(ids[0], 0), altStyle: styles[0] } : fighter(ids[0], 0),
        styles[1] ? { ...fighter(ids[1], 1), altStyle: styles[1] } : fighter(ids[1], 1),
      ],
      tick: 0,
      rng: seed >>> 0,
      freeze: 0,
      round: 1,
      wins: [0, 0],
      timer,
      time: timer === 'Infinite' ? -1 : timer * 60,
      climax: false,
      phase: 'fight',
      roundWait: 0,
      projectiles: [],
      traps: [],
      nextId: 1,
    }
  }
  cloneSnapshot(): MatchSnapshot {
    return JSON.parse(JSON.stringify(this.state))
  }
  restoreSnapshot(s: MatchSnapshot) {
    this.state = JSON.parse(JSON.stringify(s))
    this.events = []
  }
  private emit(
    type: GameEvent['type'],
    actor: Slot,
    cue: string,
    move?: MoveDefinition,
  ) {
    this.events.push({
      tick: this.state.tick,
      type,
      actor,
      cue,
      seed: nextRandom(this.state),
      ...(move ? { move: move.id } : {}),
    })
  }
  step(p1 = 0, p2 = 0): readonly GameEvent[] {
    const s = this.state
    this.events = []
    if (s.phase === 'matchOver') return this.events
    s.tick++
    if (s.phase === 'roundOver') {
      if (--s.roundWait === 0) this.nextRound()
      return this.events
    }
    const masks = [p1, p2]
    const keys = s.fighters.map((f, i) => record(f.history, masks[i], f.facing))
    if (s.freeze > 0) {
      s.freeze--
      return this.events
    }
    const contacts: Contact[] = []
    let pendingSuperFreeze = 0
    for (const i of slots) {
      const f = s.fighters[i]
      if (f.twist > 0) f.twist--
      if (
        f.hp > 0 &&
        f.hp * 4 < health[f.id] &&
        !f.twistUsed &&
        !stunned(f) &&
        f.grabBy === null
      ) {
        f.twistUsed = true
        f.twist = INTERVAL_TWIST_DURATION_FRAMES
        meter(f, INTERVAL_TWIST_HYPE_GAIN)
        this.emit('twist', i, 'INTERVAL BANG!')
      }
      if (this.act(i, masks[i], keys[i], contacts)) {
        pendingSuperFreeze = HITSTOP.super
      }
    }
    for (const i of slots) this.physics(i)
    separate(...s.fighters)
    for (const i of slots) this.attack(i, contacts)
    for(const banana of s.projectiles.filter(e=>roster[e.source??s.fighters[e.owner].id].moves[e.move].behavior==='banana')){
     for(let j=s.projectiles.length-1;j>=0;j--){const p=s.projectiles[j];if(p.owner!==banana.owner && Math.abs(p.x-banana.x)<42*FP && Math.abs(p.y-banana.y)<48*FP)s.projectiles.splice(j,1)}
    }
    this.entities(s.projectiles, contacts, false)
    this.entities(s.traps, contacts, true)
    for (const hit of contacts) this.resolve(hit)
    for (const i of slots) {
      const f = s.fighters[i]
      if (!f.move && f.grabBy === null)
        f.facing = f.x <= s.fighters[other(i)].x ? 1 : -1
    }
    if (s.time > 0) s.time--
    if (s.time === 0 || s.fighters.some((f) => f.hp === 0)) this.endRound()
    if (pendingSuperFreeze > 0) s.freeze = Math.max(s.freeze, pendingSuperFreeze)
    return this.events
  }
  private act(
    i: Slot,
    mask: number,
    keys: ReturnType<typeof record>,
    contacts: Contact[],
  ): boolean {
    const f = this.state.fighters[i]
    f.age++
    if(f.rage>0)f.rage--
    f.guardAge = mask & back(f.facing) ? f.guardAge + 1 : 0
    if (f.grabBy !== null) {
      if (f.history.queued === 'grab') {
        const attacker = this.state.fighters[f.grabBy]
        enter(attacker, 'IDLE')
        enter(f, 'IDLE')
        attacker.x = limit(attacker.x - attacker.facing * 32 * FP)
        f.x = limit(f.x - f.facing * 32 * FP)
        this.emit('throwTech', i, 'Arey Aapu Ra!')
        f.history.queued = null
        f.grabBy = null
      } else if (--f.grabTime <= 0) {
        contacts.push({
          owner: f.grabBy,
          target: i,
          move: profile(this.state.fighters[f.grabBy],'grab'),
          counter: false,
          thrown: true,
        })
        f.grabBy = null
      }
      return false
    }
    if (f.mode === 'SUPER_FREEZE') {
      f.mode = 'SUPER_ACTIVE'
      f.age = 0
    }
    if (f.move) {
      const m = profile(f,f.move)
      const allowedCancels =
        f.move === 'punch'
          ? ['kick', 'forwardKick', 'ex', 'super']
          : f.move === 'kick'
            ? ['forwardKick', 'ex', 'super']
            : []
      const cancel =
        f.connected &&
        f.age >= m.startup + m.active &&
        !!f.history.queued &&
        allowedCancels.includes(f.history.queued)
      if (f.id === 'kill_bill_pandu' && f.move === 'sweep' && f.age >= m.startup + m.active) {
        enter(f, 'KNOCKDOWN', Math.max(0, m.recovery - 1))
        return false
      }
      if (f.age < m.startup + m.active + m.recovery && !cancel) return false
      enter(f, 'IDLE')
    }
    if (f.mode === 'TAUNT') {
      if (f.age >= TAUNT_TOTAL_FRAMES) {
        meter(f, TAUNT_HYPE_GAIN)
        const deputy = f.id === 'power_gabbar' && f.altStyle === 3
        this.emit('taunt', i, deputy ? deputyTauntVoice.subtitleText : (roster[f.id].taunt.match(/"([^"]+)"/)?.[1]??roster[f.id].taunt))
      } else if (f.age < TAUNT_LOCK_FRAMES || (!f.history.queued && !mask))
        return false
      enter(f, 'IDLE')
    }
    if (f.lock > 0) {
      f.lock--
      return false
    }
    if (f.mode === 'LAUNCHED' || f.mode === 'WALL_BOUNCE') return false
    f.combo = 0
    const rawQueued = f.history.queued
    const queued =
      f.y > 0
        ? rawQueued === 'punch' || rawQueued === 'forwardPunch' || rawQueued === 'downPunch'
          ? 'jumpPunch'
          : rawQueued === 'kick' || rawQueued === 'forwardKick' || rawQueued === 'downKick'
            ? 'jumpKick'
            : null
        : rawQueued
    if (queued && f.hype >= moves[queued].meterCost) {
      f.copied=null
      const foe=this.state.fighters[other(i)]
      if(f.id==='boss_director_spoof' && (queued==='forwardKick'||queued==='ex') && foe.lastSpecial)f.copied={id:foe.id,key:foe.lastSpecial}
      if(['forwardKick','downPunch','downKick'].includes(queued))f.lastSpecial=queued
      const m = profile(f,queued)
      f.armorSpent=false
      if(queued==='punch'||queued==='kick'){f.chain=this.state.tick-f.chainTick<40?f.chain+1:1;f.chainTick=this.state.tick}
      f.history.queued = null
      enter(
        f,
        queued === 'super'
          ? 'SUPER_FREEZE'
          : queued === 'ex'
            ? 'EX_SPECIAL'
            : 'ATTACK',
      )
      f.move = queued
      f.connected = false
      meter(f, -moves[queued].meterCost)
      const triggeredSuper = queued === 'super'
      this.emit(triggeredSuper ? 'super' : 'start', i, m.voiceCue, m)
      if (m.isSpecialOrSuper) {
        this.events.push({
          tick: this.state.tick,
          type: 'PLAY_MOVE_VOICE',
          actor: i,
          cue: m.subtitleText || m.voiceCue,
          seed: nextRandom(this.state),
          move: queued,
          fighterSlot: i,
          fighterId: f.id,
          moveId: queued,
          voiceKey: m.voiceKey,
          subtitleText: m.subtitleText || m.voiceCue,
          priority: queued === 'super' ? 1 : 2,
          durationFrames: Math.max(54, m.startup + m.active + m.recovery + 24),
        })
      }
      return triggeredSuper
    }
    if (keys.pressed & Input.Taunt && !f.y) {
      enter(f, 'TAUNT')
      const deputy = f.id === 'power_gabbar' && f.altStyle === 3
      const tv = deputy ? deputyTauntVoice : roster[f.id].tauntVoice
      this.events.push({
        tick: this.state.tick,
        type: 'PLAY_MOVE_VOICE',
        actor: i,
        cue: tv.subtitleText,
        seed: nextRandom(this.state),
        fighterSlot: i,
        fighterId: f.id,
        moveId: 'taunt',
        voiceKey: tv.voiceKey,
        subtitleText: tv.subtitleText,
        priority: 2,
        durationFrames: 75,
      })
      return false
    }
    if (!f.y && (keys.doubleTap || keys.pressed & Input.Dash)) {
      enter(f, mask & back(f.facing) ? 'BACKDASH' : 'DASH', 7)
      return false
    }
    if (!f.y && keys.pressed & Input.Up) {
      f.vy = 20 * FP
      enter(f, 'JUMP')
    }
    const direction =
      Number(Boolean(mask & Input.Right)) - Number(Boolean(mask & Input.Left))
    if (!f.y && !f.vy) {
      if (f.guardAge) f.mode = mask & Input.Down ? 'BLOCK_LOW' : 'BLOCK_HIGH'
      else f.mode = mask & Input.Down ? 'CROUCH' : direction ? 'WALK' : 'IDLE'
    }
    if (!(mask & Input.Down))
      f.x = limit(f.x + direction * (f.guardAge ? 3 : roster[f.id].speed) * FP * (f.rage?1.2:1) | 0)
    return false
  }
  private physics(i: Slot) {
    const f = this.state.fighters[i]
    if (f.mode === 'DASH' || f.mode === 'BACKDASH')
      f.x = limit(f.x + (f.mode === 'DASH' ? 1 : -1) * f.facing * 15 * FP)
    if(f.move){const m=profile(f,f.move)
     if(f.id==='kill_bill_pandu' && f.move==='sweep' && f.age>=m.startup && f.age<m.startup+m.active)f.x=limit(f.x+f.facing*8*FP)
     if(f.id==='tiger_chari' && f.rage && m.behavior==='uppercut' && f.age<m.startup+2)f.x=limit(f.x+f.facing*18*FP)
     if(['charge','slide','spin','multi'].includes(m.behavior||'') && f.age<=m.startup+m.active)f.x=limit(f.x+f.facing*(m.id==='ex'?22:13)*FP)
    }
    if (f.y || f.vy) {
      if(f.id==='burning_star_sampoo'&&f.move==='kick'&&f.age<30)return
      f.y = Math.max(0, f.y + f.vy)
      f.vy -= (f.id==='burning_star_sampoo'?11:FP) + f.juggle * 4
      if (!f.y) {
        f.vy = 0
        f.juggle = 0
        if (f.move === 'jumpPunch' || f.move === 'jumpKick') enter(f, 'IDLE', 4)
        else if (f.mode === 'LAUNCHED' || f.mode === 'WALL_BOUNCE') enter(f, 'KNOCKDOWN', 16)
      }
    }
  }
  private hurts(f: FighterStateSnapshot): Box[] {
    const m = f.move && profile(f,f.move)
    if (m && f.age < m.invulnFrames) return []
    const dodgeDuck = f.id === 'boondi_sunil' && !!m && m.behavior === 'dodge'
    return (m ? m.hurtboxes : [body]).map((b) =>
      world(
        f,
        f.mode === 'CROUCH' || f.mode === 'BLOCK_LOW' ? { ...b, h: 90 } : (f.id==='pushpa_raju'&&f.move==='forwardPunch')||dodgeDuck?{...b,h:48}:b,
      ),
    )
  }
  private attack(i: Slot, contacts: Contact[]) {
    const s = this.state,
      f = s.fighters[i],
      t = s.fighters[other(i)]
    if (!f.move) return
    const rawMove = profile(f, f.move)
    if (f.age < rawMove.startup || f.age >= rawMove.startup + rawMove.active) return
    const m = rawMove.behavior === 'copy' && !t.lastSpecial ? roster[f.id].moves.downPunch : rawMove
    if (f.connected && (m.delivery !== 'strike' || (m.count ?? 1) <= 1 || (f.age - m.startup) % 3 !== 0)) return
    if(['stance','heal','teleport','reflect','counter','dodge','teleCounter','shield'].includes(m.behavior||'')){
      if(f.age===m.startup){
       if(m.behavior==='stance'){f.rage=f.rage?0:480;if(f.rage)meter(f,8)}
       if(m.behavior==='heal' && !f.healed){f.hp=Math.min(health[f.id],f.hp+40);f.healed=true}
       if(m.behavior==='teleport')f.x=limit(t.x+t.facing*-90*FP)
      }
      return
    }
    if (m.delivery === 'projectile' || m.delivery === 'trap') {
      const e = {
        id: s.nextId++,
        owner: i,
        x: f.x + f.facing * 64 * FP,
        y: f.y + (m.delivery === 'trap' ? 0 : 55) * FP,
        vx: m.delivery === 'trap' ? 0 : f.facing * 16 * FP,
        ttl: m.delivery === 'trap' ? 240 : 120,
        move: m.id,
      }
      if (m.delivery === 'trap') s.traps.push({ ...e, selfHit: false })
      else for(let n=0;n<(m.count??1);n++)s.projectiles.push({...e,id:s.nextId++,source:f.copied?.id??f.id,move:f.copied?.key??m.id,x:e.x-n*45*FP*f.facing,vx:e.vx+(m.behavior==='ricochet'?f.facing*9*FP:0),vy:m.behavior==='catapult'||m.behavior==='arcTrap'?9*FP+n*16:m.behavior==='ricochet'&&(f.history.frames[(f.history.cursor+9)%10]&Input.Up)?6*FP:0})
      f.connected = true
      return
    }
    if (m.delivery === 'throw' && (t.y || t.grabBy !== null)) return
    if (
      m.hitboxes.some((b) =>
        this.hurts(t).some((h) => overlaps(world(f, b), h)),
      )
    ) {
      contacts.push({
        owner: i,
        target: other(i),
        move: m,
        counter: this.counter(t),
      })
      f.connected = true
    }
  }
  private counter(f: FighterStateSnapshot) {
    return !!f.move && f.age < profile(f,f.move).startup
  }
  private entities(
    list: ProjectileEntity[],
    contacts: Contact[],
    trap: boolean,
  ) {
    for (let j = list.length - 1; j >= 0; j--) {
      const e = list[j]
      const m=roster[e.source??this.state.fighters[e.owner].id].moves[e.move]
      e.x += e.vx
      e.y+=e.vy??0
      if(!trap && m.behavior==='projectile' && (e.source??this.state.fighters[e.owner].id)==='kill_bill_pandu'){
       e.vy=(e.vy??0)-3;if(e.y<=0 && (e.bounced??0)<1){e.vy=8*FP;e.y=0;e.bounced=1}
      }
      if(!trap&&(m.behavior==='catapult'||m.behavior==='arcTrap')){e.vy=(e.vy??0)-5;if(e.y<=0){e.ttl=0;e.y=0}}
      if(!trap && ['boomerang','banana'].includes(m.behavior||'') && !e.returned && (e.ttl<=95||limit(e.x)!==e.x)){e.vx*=-1;e.returned=true;e.x=limit(e.x);e.lastHit=undefined}
      if(m.behavior==='ricochet' && limit(e.x)!==e.x && (e.bounced??0)<(e.move==='ex'?2:1)){e.x=limit(e.x);e.vx*=-1;e.bounced=(e.bounced??0)+1}
      e.ttl--
      let spent = false
      for (const i of slots) {
        if (i === e.owner && !('selfHit' in e && e.selfHit)) continue
        const t = this.state.fighters[i]
        const box = {
          x: e.x - 22 * FP,
          y: e.y,
          w: 44 * FP,
          h: (trap ? 18 : 44) * FP,
        }
        if (e.lastHit!==i && this.hurts(t).some((h) => overlaps(h, box))) {
          const tm = t.move && profile(t,t.move)
          if(!trap && !m.isLow && tm && t.age>=tm.startup && t.age<tm.startup+tm.active && tm.behavior==='dodge'){continue}
          if(tm && t.age>=tm.startup && t.age<tm.startup+tm.active && tm.behavior==='reflect'){e.source??=this.state.fighters[e.owner].id;e.vx*=-1;e.owner=i;e.lastHit=undefined;break}
          if(tm && t.age>=tm.startup && t.age<tm.startup+tm.active && tm.behavior==='shield'){spent=true;break}
          contacts.push({
            owner: e.owner,
            target: i,
            move: roster[e.source??this.state.fighters[e.owner].id].moves[e.move],
            counter: this.counter(t),
          })
          e.lastHit=i;spent = !['boomerang','banana'].includes(m.behavior||'') || trap
          break
        }
      }
      if (spent || e.ttl <= 0 || limit(e.x) !== e.x || (e.returned && Math.abs(e.x-this.state.fighters[e.owner].x)<20*FP)){
       if(!trap && ['banana','cloud','arcTrap'].includes(m.behavior||''))this.state.traps.push({...e,id:this.state.nextId++,x:limit(e.x),y:0,vx:0,vy:0,returned:false,lastHit:undefined,ttl:240,selfHit:m.behavior==='banana'})
       list.splice(j,1)
      }
    }
  }
  private resolve({ owner, target, move: m, counter, thrown }: Contact, isCounterReply = false) {
    const s = this.state,
      a = s.fighters[owner],
      b = s.fighters[target]
    if (m.delivery === 'throw' && !thrown) {
      if (b.history.queued === 'grab' || b.move === 'grab') {
        a.x = limit(a.x - a.facing * 30 * FP)
        b.x = limit(b.x - b.facing * 30 * FP)
        enter(a, 'IDLE')
        enter(b, 'IDLE')
        b.history.queued = null
        this.emit('throwTech', target, 'Arey Aapu Ra!')
        return
      }
      b.grabBy = owner
      b.grabTime = THROW_TECH_WINDOW_FRAMES
      enter(b, 'HITSTUN')
      this.emit('grab', owner, m.voiceCue, m)
      return
    }
    if(b.move && !thrown && !isCounterReply){
     const reply=profile(b,b.move)
     if(b.age>=reply.startup && b.age<reply.startup+reply.active && ['counter','reflect','teleCounter','dodge'].includes(reply.behavior||'')){
      const dodgeInvalid = reply.behavior==='dodge' && (m.isLow || m.delivery!=='strike' || Math.abs(a.x-b.x)>160*FP)
      if(!dodgeInvalid){
       if(reply.behavior==='teleCounter')b.x=limit(a.x-a.facing*58*FP)
       enter(b,'ATTACK');b.move=reply.behavior==='counter'?'flurry':'punch';b.age=roster[b.id].moves[b.move].startup;b.connected=true
       const counterMove={...roster[b.id].moves[b.move],damage:reply.behavior==='counter'?23:65,launchVelocity:reply.behavior==='dodge'&&b.id==='boondi_sunil'?17:roster[b.id].moves[b.move].launchVelocity,comicWord:reply.behavior==='counter'?'NANNU KOTTARU ENTI?!':reply.voiceCue}
       this.resolve({owner:target,target:owner,move:counterMove,counter:true}, true);return
      }
     }
    }
    const guarding =
      (b.mode === 'BLOCK_HIGH' || b.mode === 'BLOCK_LOW') &&
      (!m.isLow || b.mode === 'BLOCK_LOW') &&
      (!m.isOverhead || b.mode === 'BLOCK_HIGH')
    if (guarding && !thrown) {
      if (b.guardAge > 0 && b.guardAge <= PARRY_WINDOW_FRAMES) {
        enter(b, 'PARRY', 1)
        enter(a, 'HITSTUN', 5)
        meter(b, 12)
        this.emit('parry', target, 'THAGGEDHE LE!')
        return
      }
      b.hp = Math.max(0, b.hp - m.chipDamage)
      b.lock = m.blockstun
      meter(b, 3)
      this.emit('block', target, 'CLINK!')
      return
    }
    const titanPhase2 = s.round >= 2 && a.id === 'boss_box_office_titan'
    b.hp = Math.max(0, b.hp - damage(m.damage, b.combo, a.twist > 0 || titanPhase2))
    b.combo++
    meter(a, m.meterGain)
    meter(b, 5)
    if(m.behavior==='steal'){const stolen=Math.min(8,b.hype);meter(b,-stolen);meter(a,stolen)}
    s.freeze = Math.max(
      s.freeze,
      counter ? HITSTOP.counter : m.id === 'super' ? HITSTOP.heavy : m.hitstop,
    )
    const pushed = b.x + a.facing * m.pushback * FP
    b.x = limit(pushed)
    if (!(b.move && profile(b,b.move).hasArmor && !b.armorSpent)) {
      if(m.behavior==='sweep'){enter(b,'KNOCKDOWN',16)}
      else if (m.launchVelocity || b.y) {
        b.juggle++
        b.vy = Math.max(0, (m.launchVelocity || 8) - 2 * b.juggle) * FP
        if (!b.vy && !b.y) enter(b, 'KNOCKDOWN', 16)
        else enter(b, b.x !== pushed ? 'WALL_BOUNCE' : 'LAUNCHED')
      } else
        enter(
          b,
          b.combo >= 6 ? 'DIZZY_STUN' : 'HITSTUN',
          b.combo >= 6 ? 35 : m.hitstun,
        )
    }
    if(b.move && profile(b,b.move).hasArmor)b.armorSpent=true
    this.emit('hit', owner, counter ? 'MIND BLOCK!' : m.comicWord, m)
  }
  private endRound() {
    const s = this.state,
      [a, b] = s.fighters
    const diff = a.hp * health[b.id] - b.hp * health[a.id]
    for (const f of s.fighters) if (!f.hp) enter(f, 'KO')
    if (diff !== 0) s.wins[diff > 0 ? 0 : 1]++
    s.climax = diff === 0 && !a.hp && !b.hp && s.wins.every((n) => n === 1)
    s.phase = s.wins.includes(2) ? 'matchOver' : 'roundOver'
    s.roundWait = 90
    s.freeze = 0
    this.emit(
      'round',
      diff < 0 ? 1 : 0,
      s.climax ? 'CLIMAX SUPER OVER' : diff === 0 ? 'DRAW' : 'PACKUP!',
    )
  }
  private nextRound() {
    const s = this.state
    s.round++
    s.phase = 'fight'
    s.traps = []
    s.projectiles = []
    s.time = s.climax ? 900 : s.timer === 'Infinite' ? -1 : s.timer * 60
    for (const i of slots) {
      const prev = s.fighters[i],
        f = fighter(prev.id, i)
      f.twistUsed = prev.twistUsed
      if (prev.altStyle !== undefined) f.altStyle = prev.altStyle
      if (s.round >= 2 && f.id === 'boss_box_office_titan') {
        f.hype = Math.max(f.hype, 25)
      }
      if (s.climax) {
        f.hp = Math.floor(health[f.id] / 4)
        f.hype = 100
      }
      s.fighters[i] = f
    }
  }
}
