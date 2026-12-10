import {expect,test} from 'vitest'
import {ids,profile,roster} from '../RosterData'
import {Simulation} from '../Simulation'
import {Input} from '../InputBuffer'
import {FP} from '../Constants'
import {RollbackManager,checksum} from '../../net/RollbackManager'
test.each(ids)('%s has a playable frame profile for each command',id=>{
  const r=roster[id];expect(r.specials).toHaveLength(3);expect(r.ultimate.length).toBeGreaterThan(3)
  for(const move of Object.values(r.moves)){expect(move.startup).toBeGreaterThan(0);expect(move.active).toBeGreaterThan(0);expect(move.recovery).toBeGreaterThan(0);expect(move.hitboxes.every(b=>b.w>0&&b.h>0)).toBe(true);expect(move.title).toBeTruthy()}
  expect(r.moves.ex.meterCost).toBe(50);expect(r.moves.super.meterCost).toBe(100)
})
test('BAM! and KOTTA! Telugu comic popups exist in roster move definitions',()=>{
  const words=new Set(ids.flatMap(id=>Object.values(roster[id].moves).map(m=>m.comicWord)))
  expect(words.has('BAM!')).toBe(true);expect(words.has('KOTTA!')).toBe(true)
})
test('Lallu quick down+kick spawns Stew Spill trap without cancelling into sweep',()=>{
  const s=new Simulation(['ledger_lallu','granite_gopal'],'Infinite',1)
  s.step(Input.Down|Input.Kick)
  for(let i=0;i<11;i++)s.step(0)
  expect(s.state.traps).toHaveLength(1)
  expect(s.state.fighters[0].mode).toBe('ATTACK')
})
test('Quartermaster dodge evades projectiles, counters close strikes, and coin ricochets off stage wall',()=>{
  const s=new Simulation(['quiet_quartermaster','granite_gopal'],'Infinite',1)
  s.state.fighters[0].x=300*FP;s.state.fighters[1].x=370*FP
  s.step(Input.Down|Input.Punch)
  for(let i=0;i<7;i++)s.step(0)
  s.step(0,Input.Punch)
  for(let i=0;i<5;i++)s.step(0)
  expect(s.state.fighters[1].hp).toBeLessThan(1200)
  const proj=new Simulation(['quiet_quartermaster','pocket_pavan'],'Infinite',2)
  proj.state.fighters[0].x=120*FP;proj.state.fighters[1].x=1800*FP
  proj.step(0,Input.SpecialSimple)
  for(let i=0;i<30;i++)proj.step(0)
  proj.step(Input.Down|Input.Punch)
  for(let i=0;i<12;i++)proj.step(0)
  expect(proj.state.fighters[0].hp).toBe(980)
  const rico=new Simulation(['quiet_quartermaster','granite_gopal'],'Infinite',3)
  rico.state.fighters[0].x=2250*FP;rico.state.fighters[0].facing=1;rico.state.fighters[1].x=1900*FP
  rico.step(Input.Right|Input.Kick)
  for(let i=0;i<18;i++)rico.step(0)
  expect(rico.state.projectiles.some(p=>(p.bounced??0)>=1)).toBe(true)
})
test('Tempest stance grants hype and Titan Phase 2 activates in round 2+',()=>{
  const chari=new Simulation(['tiffin_tempest','granite_gopal'],'Infinite',1)
  chari.step(Input.Down|Input.Punch)
  for(let i=0;i<16;i++)chari.step(0)
  expect(chari.state.fighters[0].rage).toBeGreaterThan(400)
  expect(chari.state.fighters[0].hype).toBe(8)
  const titan=new Simulation(['ticket_titan','ledger_lallu'],'Infinite',1)
  titan.state.fighters[0].x=titan.state.fighters[1].x-65*FP
  titan.state.round=2
  titan.step(Input.Punch)
  for(let i=0;i<7;i++)titan.step(0)
  expect(titan.state.fighters[1].hp).toBe(950-Math.floor(40*115/100))
})
test('Raja copies the last used projectile with its original delivery and fan count',()=>{
  const s=new Simulation(['retake_raja','pocket_pavan']);s.step(0,Input.SpecialSimple);s.step(Input.SpecialSimple)
  expect(profile(s.state.fighters[0],'forwardKick').behavior).toBe('pellets')
  for(let i=0;i<10;i++)s.step();expect(s.state.projectiles.filter(p=>p.owner===0).length).toBeGreaterThan(1)
})
test('spare heart is interruptible and heals only once per round',()=>{
  const s=new Simulation(['lantern_lad','granite_gopal']);const f=s.state.fighters[0];f.hp=700
  const heal=()=>{s.step(Input.Down|Input.Punch);for(let n=0;n<60;n++)s.step()}
  heal();expect(f.hp).toBe(740);heal();expect(f.hp).toBe(740)
})
test('rollback converges across 1000 ticks with 120ms jitter and retransmitted packet loss',()=>{
  const sims=[new Simulation(undefined,'Infinite',7),new Simulation(undefined,'Infinite',7)]
  const peers=[new RollbackManager(sims[0],0,2),new RollbackManager(sims[1],1,2)]
  const queue:{due:number;to:number;tick:number;mask:number}[]=[];let corrections=0,loss=0
  for(let clock=0;clock<5000;clock++){
   for(const msg of queue.filter(v=>v.due===clock)){peers[msg.to].receive(msg.tick,msg.mask);corrections+=peers[msg.to].rollback>0?1:0}
   for(const [i,p] of peers.entries()){if(p.sim.state.tick>=1000)continue;const mask=(clock%23===0?Input.SpecialSimple:clock%17<5?i?Input.Left:Input.Right:0)
    p.advance(mask,(tick,mask)=>{const lost=tick%29===0;if(lost)loss++;queue.push({due:clock+1+(tick*7+i)%8+(lost?6:0),to:1-i,tick,mask})})}
   if(peers.every(p=>p.sim.state.tick===1000&&p.confirmed>=1000))break
  }
  expect(peers.map(p=>p.sim.state.tick)).toEqual([1000,1000]);expect(corrections).toBeGreaterThan(0);expect(loss).toBeGreaterThan(0)
  expect(checksum(sims[0].state)).toBe(checksum(sims[1].state));expect(sims[0].state).toEqual(sims[1].state)
})
const validExpressions=new Set(['neutral','attack','shocked','confused','smug','ko'])
test.each(ids)('%s defines voiceKey, subtitleText, and faceExpression for all Specials, EX, Taunt, and Super',id=>{
  const r=roster[id]
  for(const k of ['forwardKick','downPunch','downKick','ex','super'] as const){
   const m=r.moves[k]
   expect(m.isSpecialOrSuper).toBe(true)
   expect(m.voiceKey.length).toBeGreaterThan(3)
   expect(m.subtitleText.length).toBeGreaterThan(3)
   expect(validExpressions.has(m.faceExpression)).toBe(true)
  }
  expect(r.tauntVoice.voiceKey.length).toBeGreaterThan(3)
  expect(r.tauntVoice.subtitleText.length).toBeGreaterThan(3)
  expect(validExpressions.has(r.tauntVoice.faceExpression)).toBe(true)
})
test('Simulation emits PLAY_MOVE_VOICE on startup Frame 1 of Special 1/2/3, EX, Taunt, and Super',()=>{
  const cases:[number,string][]=[
   [Input.Right|Input.Kick,'forwardKick'],
   [Input.Down|Input.Punch,'downPunch'],
   [Input.Down|Input.Kick,'downKick'],
   [Input.Right|Input.Punch|Input.Kick,'ex'],
   [Input.Taunt,'taunt'],
   [Input.Super,'super'],
  ]
  for(const [mask,expectedMove] of cases){
   const sim=new Simulation(['ledger_lallu','granite_gopal'],'Infinite',9)
   sim.state.fighters[0].hype=100
   const events=sim.step(mask)
   const voiceEvent=events.find(e=>e.type==='PLAY_MOVE_VOICE')
   expect(voiceEvent).toBeDefined()
   expect(voiceEvent).toMatchObject({
    type:'PLAY_MOVE_VOICE',
    fighterSlot:0,
    fighterId:'ledger_lallu',
    moveId:expectedMove,
    priority:expectedMove==='super'?1:2,
   })
   expect((voiceEvent?.voiceKey||'').length).toBeGreaterThan(3)
   expect((voiceEvent?.subtitleText||'').length).toBeGreaterThan(3)
   expect((voiceEvent?.durationFrames||0)).toBeGreaterThan(30)
  }
})
test('All 8 Chapter 2 netas emit PLAY_MOVE_VOICE on Frame 1 and Deputy Power uses alt taunt',()=>{
  const ch2=ids.slice(14)
  expect(ch2).toHaveLength(8)
  for(const id of ch2){
   const sim=new Simulation([id,'granite_gopal'],'Infinite',1)
   sim.state.fighters[0].hype=100
   const evSp1=sim.step(Input.Right|Input.Kick).find(e=>e.type==='PLAY_MOVE_VOICE')
   expect(evSp1?.fighterId).toBe(id)
   expect(evSp1?.voiceKey).toBe(roster[id].moves.forwardKick.voiceKey)
   const simT=new Simulation([id,'granite_gopal'],'Infinite',1)
   const evTaunt=simT.step(Input.Taunt).find(e=>e.type==='PLAY_MOVE_VOICE')
   expect(evTaunt?.voiceKey).toBe(roster[id].tauntVoice.voiceKey)
  }
  const dep=new Simulation(['meter_maharaja','granite_gopal'],'Infinite',1,[3,0])
  const evDep=dep.step(Input.Taunt).find(e=>e.type==='PLAY_MOVE_VOICE')
  expect(evDep?.voiceKey).toBe('maharaja_taunt_deputy')
  expect(evDep?.subtitleText).toContain('Capital')
})