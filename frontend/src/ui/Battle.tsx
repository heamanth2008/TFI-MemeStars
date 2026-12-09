import {useEffect,useRef,useState} from 'react'
import {Simulation} from '../engine/Simulation'
import {cpu} from '../engine/CpuAi'
import {health,type FighterId,type GameEvent,type Slot} from '../engine/Types'
import {roster,profile} from '../engine/RosterData'
import {FIXED_DT_MS} from '../engine/Constants'
import {Input,back} from '../engine/InputBuffer'
import {sound} from '../audio/AudioManager'
import {bindings,inputs} from '../input/Controls'
import {CameraController} from '../render/CameraController'
import {arena} from '../render/Arena'
import {stages} from '../render/StageRenderer'
import type {SceneFrame} from '../render/Scene'
import {ClipRecorder} from '../render/ClipRecorder'
import {RollbackManager} from '../net/RollbackManager'
import type {Room} from '../net/Room'
import {TouchHud} from './TouchHud'
import {Ticker} from './Ticker'
import {Portrait} from './Portrait'
export type Mode='Quick Fight'|'Local 2P'|'Training Dojo'|'Arcade Story'|'Online Room'|'Daily Challenge'
export interface Setup{mode:Mode;ids:[FighterId,FighterId];stage:number;level:number;simple:boolean;palettes:[number,number];timer:60|99|'Infinite';seed:number;playerName?:string}
const NON_STRIKE_BEHAVIORS=new Set(['stance','heal','teleport','dodge','counter','reflect','teleCounter','shield','copy'])
function fighterTrials(id:FighterId){
 const m=roster[id].moves
 const s1=m.forwardKick.behavior==='copy'?'downPunch':'forwardKick'
 const s2NonHit=NON_STRIKE_BEHAVIORS.has(m.downPunch.behavior||'')
 const exMove=m.ex.behavior==='copy'?'downKick':'ex'
 return [
  ['punch','kick'],
  ['forwardPunch',s1],
  s2NonHit?['downPunch','punch','kick']:['downPunch','kick'],
  [exMove,'punch'],
  ['kick','super'],
 ] as const
}
function vsTagline(a:FighterId,b:FighterId){
 const pairs:[string,string,string][]=[
  ['kill_bill_pandu','simham_babai','Frustration meets Faction Fury — Zero Refunds!'],
  ['pushpa_raju','deadpan_babu','Tilted Shoulder vs Zero Blink — Mass Interval Clash!'],
  ['burning_star_sampoo','techie_kishore','Defying Newton vs Deadline Panic!'],
  ['tiger_chari','power_gabbar','Mantra Tantrum vs Cheppanu Brother Swag!'],
 ]
 const hit=pairs.find(([x,y])=>(x===a&&y===b)||(x===b&&y===a))
 return hit?hit[2]:`${roster[a].name} vs ${roster[b].name} — First Day First Show!`
}
export function Battle({config:q,room,home,swap,again,next,ladder}:{config:Setup;room?:Room;home:()=>void;swap:()=>void;again:()=>void;next:(won:boolean)=>void;ladder:number}){
 const [game]=useState(()=>new Simulation(q.ids,q.mode==='Training Dojo'?'Infinite':q.timer,q.seed,q.palettes));const sim=useRef(game),host=useRef<HTMLDivElement>(null),rec=useRef(new ClipRecorder()),ticker=useRef(new Ticker())
 const netFrames=useRef(0)
 const train=q.mode==='Training Dojo',spec=(room?.seat??0)>=2
 const [intro,setIntro]=useState(true),[paused,setPause]=useState(false),[boxes,setBoxes]=useState(false),[dummy,setDummy]=useState('Stand'),[recording,setRecord]=useState(false),[trial,setTrial]=useState(0),[done,setDone]=useState<number[]>([]),[gif,setGif]=useState(''),[emoji,setEmoji]=useState(''),[network,setNetwork]=useState(''),[watchStage,setWatchStage]=useState(q.stage),[anchor,setAnchor]=useState<{tag:string;text:string}|null>(null),[,update]=useState(0)
 const trailHp=useRef<[number,number]>([health[q.ids[0]],health[q.ids[1]]])
 const live=useRef({paused,boxes,dummy,recording,trial}),touch=useRef(0),tape=useRef<number[]>([]),seq=useRef(0),stats=useRef({hits:0,maxCombo:0}),ended=useRef(false),anchorTimer=useRef(0)
 live.current={paused,boxes,dummy,recording,trial}
 const trials=fighterTrials(q.ids[0])
 const showAnchor=(tag:string,text:string)=>{clearTimeout(anchorTimer.current);setAnchor({tag,text});anchorTimer.current=window.setTimeout(()=>setAnchor(null),2200)}
 useEffect(()=>{
 let peerReady=false,lastHello=-1000
 let stopped=false,raf=0,last=0,acc=0,ui=0,history:GameEvent[]=[],renderer:Awaited<ReturnType<typeof arena>>|undefined
 const s=sim.current,keys=new Set<string>(),pressed=new Set<string>(),roll=room&&!spec?new RollbackManager(s,room.seat as Slot):undefined
 let stage=q.stage,palettes:number[]=q.palettes
 const camera=new CameraController();let cameraView=camera.sample(s.state);let endAge=0,priorTick=-1
 const frame=():SceneFrame=>{
  const speeches=sound.getActiveSpeeches()
  return {
   state:s.state,
   stage,
   events:history,
   palettes,
   boxes:live.current.boxes,
   camera:cameraView,
   endAge,
   subtitle:sound.subtitleUntil>performance.now()?sound.subtitle:undefined,
   talking:[sound.talkingPhase(0),sound.talkingPhase(1)],
   speech:[speeches[0]?.text,speeches[1]?.text],
  }
 }
 const blur=()=>{keys.clear();pressed.clear();touch.current=0}
 const key=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.matches('input,select'))return
 if(e.type==='keydown'&&!e.repeat&&e.code==='Escape'&&!room)setPause(v=>!v)
 if(e.type==='keydown'&&!e.repeat&&e.code==='KeyM')sound.setMuted(!sound.muted)
 if(!bindings[e.code])return;e.preventDefault();if(e.type==='keyup')keys.delete(e.code);else {keys.add(e.code);if(!e.repeat)pressed.add(e.code)}}
 if(room){room.onWatch=data=>{if(spec){s.restoreSnapshot(data.snap);stage=data.stage;setWatchStage(data.stage);palettes=data.palettes;history=data.events;cameraView=camera.sample(s.state);ticker.current.update(s.state,history.filter(e=>e.tick>s.state.tick-6))}};room.onEmoji=value=>{setEmoji(value);setTimeout(()=>{if(!stopped)setEmoji('')},1200)}
 room.onStatus=value=>{setNetwork(value);if(value.includes('disconnected'))setPause(true)}
 room.onPacket=m=>{if(m.type==='ready'){peerReady=true;room.send({type:'readyAck'})}if(m.type==='readyAck')peerReady=true;if(m.type==='input')roll?.receive(m.tick,m.mask)
 if(m.type==='check'&&roll&&roll.confirmed>=m.tick){const sum=roll.digest(m.tick);if(sum!==null&&sum!==m.sum)room.send({type:'repair'})}
 if(m.type==='repair'&&room.seat===0){const snap=s.cloneSnapshot();roll?.reset(snap);room.send({type:'sync',snap})}
 if(m.type==='sync'&&room.seat===1)roll?.reset(m.snap)
 if(m.type==='rematch')again()}}
 const loop=(now:number)=>{
 if(stopped)return;if(roll&&!peerReady&&now-lastHello>200){room?.send({type:'ready'});lastHello=now}acc+=Math.min(100,now-(last||now));last=now
 while(acc>=FIXED_DT_MS){acc-=FIXED_DT_MS;if(s.state.phase!=='fight')endAge++;else endAge=0;if(live.current.paused||spec||(roll&&!peerReady)||s.state.phase==='matchOver')continue
 const masks=inputs(pressed.size?new Set([...keys,...pressed]):keys,q.simple,q.mode==='Local 2P',touch.current,s.state.fighters[room?.seat===1?1:0].facing)
 pressed.clear()
 if(train){const d=live.current.dummy;if(live.current.recording)tape.current.push(masks[1]);else masks[1]=d==='CPU'?cpu(s.state,1,q.level):d==='Crouch'?Input.Down:d==='Auto-Block'?back(s.state.fighters[1].facing):d==='Playback'&&tape.current.length?tape.current[s.state.tick%tape.current.length]:0
 for(const f of s.state.fighters){if(f.hp<300)f.hp=health[f.id];f.hype=100}}
 else if(!room&&q.mode!=='Local 2P')masks[1]=cpu(s.state,1,q.level)
 const events=roll&&room?roll.advance(masks[0],(tick,mask)=>room.send({type:'input',tick,mask})):s.step(masks[0],masks[1])
 if(roll)netFrames.current=roll.rollback
 cameraView=camera.sample(s.state)
 history=[...history.filter(e=>s.state.tick-e.tick<80),...events];ticker.current.update(s.state,events);sound.update(s.state,events)
 if(events.some(e=>e.type==='hit')){const combo=Math.max(...s.state.fighters.map(f=>f.combo));if(combo===5){sound.cue('Super Hit Combo!',0,0);showAnchor('TFI ANCHOR','Super Hit Combo!')}else if(combo===10){sound.cue('INDUSTRY HIT! Records Baddhalu!',0,0);showAnchor('TFI ANCHOR','INDUSTRY HIT! Records Baddhalu!')}if(stage===5&&combo===5)sound.cue('Peep-Peep!',0,2)}
 if(events.some(e=>e.type==='twist'))showAnchor('INTERVAL BANG!','INTERVAL BANG RA IDI! Twist Expect Chesara?!')
 for(const e of events){if(e.actor===0&&e.type==='hit'){stats.current.hits++;stats.current.maxCombo=Math.max(stats.current.maxCombo,s.state.fighters[1].combo)}
 if(train&&e.actor===0&&(e.type==='hit'||(e.type==='start'&&e.move&&NON_STRIKE_BEHAVIORS.has(profile(s.state.fighters[0],e.move).behavior||'')))){const moves=trials[live.current.trial];if(e.move===moves[seq.current])seq.current++;else seq.current=e.move===moves[0]?1:0;if(seq.current===moves.length){seq.current=0;setDone(old=>[...new Set([...old,live.current.trial])])}}}
 if(room?.seat===0&&(s.state.tick%6===0||s.state.wins.includes(2)))room.signal({type:'watchFrame',data:{snap:s.cloneSnapshot(),stage,palettes,events:history}})
 if(roll&&room?.seat===0&&roll.confirmed%60===0){const sum=roll.digest(roll.confirmed);if(sum!==null)room.send({type:'check',tick:roll.confirmed,sum})}
 rec.current.capture(frame())
 const mySlot:Slot=room?.seat===1?1:0
 if(s.state.wins.includes(2)&&!ended.current){ended.current=true;if(!spec&&s.state.wins[mySlot]===2){const row={displayName:(q.playerName?.trim()||roster[q.ids[mySlot]].name),fighterId:q.ids[mySlot],score:stats.current.hits*100+stats.current.maxCombo*250+s.state.fighters[mySlot].hp};void fetch('/api/leaderboard',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(row)}).catch(()=>setNetwork('Score could not be submitted'))}}
 }
 if(priorTick!==s.state.tick||endAge<75&&s.state.phase!=='fight'||live.current.paused){
  for(const i of [0,1] as const){const curHp=s.state.fighters[i].hp;trailHp.current[i]=trailHp.current[i]>curHp?Math.max(curHp,trailHp.current[i]-Math.max(1,(trailHp.current[i]-curHp)*.08)):curHp}
  renderer?.paint(frame());priorTick=s.state.tick
 }if(now-ui>45){ui=now;update(v=>v+1)}raf=requestAnimationFrame(loop)}
 void Promise.all([sound.hydrateFighterVoices(q.ids[0]),sound.hydrateFighterVoices(q.ids[1])])
 void arena(host.current!,frame()).then(r=>{if(stopped){r.dispose();return}renderer=r;setIntro(false);sound.cue('Lights Camera Kottukondi',0,0);showAnchor('SHOWTIME!','Lights... Camera... KOTTUKONDI!');raf=requestAnimationFrame(loop)}).catch(err=>{if(!stopped)setNetwork(String(err))})
 window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',blur)
 return ()=>{stopped=true;clearTimeout(anchorTimer.current);cancelAnimationFrame(raf);renderer?.dispose();window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',blur);if(room){room.onPacket=undefined;room.onWatch=undefined;room.onEmoji=undefined}}
 },[])
 const s=sim.current.state,finished=s.phase==='matchOver',won=s.wins[room?.seat===1?1:0]===2
 const verdict=won?s.wins.includes(0)?'INDUSTRY HIT':stats.current.maxCombo>=3?'BLOCKBUSTER':'AVERAGE':'UTTER FLOP'
 const remaining=(i:number)=>{const f=s.fighters[i];if(!f.move)return f.lock;const m=profile(f,f.move);return Math.max(0,m.startup+m.active+m.recovery-f.age)}
 async function exportClip(){setGif('Encoding…');try{await rec.current.save();setGif('GIF saved')}catch(e){setGif(String(e))}}
 return <section className="battle"><div className="section-head battle-top"><div><small>{q.mode}{q.mode==='Arcade Story'?' · Bout '+(ladder+1)+'/8':''}</small><h2>{stages[spec?watchStage:q.stage]?.[1]??stages[0][1]}</h2></div><div className="actions">{!room&&<button onClick={()=>setPause(!paused)}>{paused?'Resume':'Pause'}</button>}<button onClick={home}>Exit match</button></div></div>
 <div className="screen"><div className="canvas-host" ref={host}/><div className="healthbar">{s.fighters.map((f,i)=>{const maxHp=health[f.id],pct=Math.max(0,100*f.hp/maxHp),trailPct=Math.max(pct,100*trailHp.current[i]/maxHp);return <div className={'meter side'+i} key={i}><div className="meter-badge"><Portrait id={f.id} closeup palette={q.palettes[i]} face={f.hp===0?'KNOCKOUT_DERP':f.combo?'SHOCKED_EYEPOP':'NEUTRAL_SWAG'}/></div><div className="meter-info"><b>{roster[f.id].name}</b><div className={'strip '+(f.hp/maxHp<.25?'danger':'')}><span className="trail" style={{width:trailPct+'%'}}/><i style={{width:pct+'%'}}/></div><small>{f.hp} HP　{'★'.repeat(s.wins[i])}</small></div></div>})}</div><div className="clap"><small>ROUND {s.round}</small>{s.time<0?'∞':Math.ceil(s.time/60)}</div>
 <div className="demand">{s.fighters.map((f,i)=><div key={i} className={f.hype===100?'ready':''}><small>{f.hype===100?'HOUSEFULL 100% READY!':'SUPER / HYPE'} · {f.hype}%</small><progress max="100" value={f.hype}/></div>)}</div>
 {anchor&&<div className="anchor-banner"><small>{anchor.tag}</small><strong>{anchor.text}</strong></div>}
 {Math.max(...s.fighters.map(f=>f.combo))>1&&<strong className="combo">{Math.max(...s.fighters.map(f=>f.combo))} HIT COMBO</strong>}
 {intro&&<div className="veil"><h2>{roster[q.ids[0]].name} vs {roster[q.ids[1]].name}</h2><small>{vsTagline(q.ids[0],q.ids[1])}</small></div>}
 {paused&&!finished&&<div className="veil"><h2>{network||'Intermission'}</h2>{!room&&<button onClick={()=>setPause(false)}>Resume match</button>}</div>}
 {finished&&<div className="veil verdict"><small>TFI MEMESTARS · BOX OFFICE REPORT</small><h2>{verdict}</h2><p>{s.wins.join(' – ')} rounds　·　{stats.current.hits} hits　·　Best combo {stats.current.maxCombo}</p><div className="actions">{!spec&&<button onClick={()=>{room?.send({type:'rematch'});again()}}>Rematch</button>}{!room&&<button onClick={swap}>Swap fighter</button>}{q.mode==='Arcade Story'&&<button onClick={()=>next(won)}>{won?'Continue run':'Retry rival'}</button>}<button disabled={gif==='Encoding…'} onClick={exportClip}>Save Funny Moment (GIF)</button></div>{gif}</div>}
 {sound.subtitleUntil>performance.now()&&<span className="subtitle">{sound.subtitle}</span>}
 {!spec&&!paused&&!finished&&<TouchHud onChange={m=>touch.current=m} facing={s.fighters[room?.seat===1?1:0].facing} simple={q.simple}/>}
 {emoji&&<span className="emoji">{emoji}</span>}
 </div><div className="ticker"><b>TFI BREAKING</b><span>{ticker.current.headline}</span></div>
 {room&&<p>{network} · {room.ping} ms · {netFrames.current} rollback frames　{['🔥','🎬','👏','😂'].map(e=><button key={e} onClick={()=>room.signal({type:'emoji',emoji:e})}>{e}</button>)}</p>}
 {train&&<div className="training"><button aria-pressed={boxes} onClick={()=>setBoxes(!boxes)}>Hitboxes {boxes?'on':'off'}</button><label>Dummy <select value={dummy} onChange={e=>setDummy(e.target.value)}>{['Stand','Crouch','Auto-Block','CPU','Playback'].map(d=><option key={d}>{d}</option>)}</select></label><button onClick={()=>{if(!recording)tape.current=[];else setDummy('Playback');setRecord(!recording)}}>{recording?'Finish recording':'Record P2'}</button><b>Frame advantage {remaining(1)-remaining(0)}f</b><label>Combo trial <select value={trial} onChange={e=>{seq.current=0;setTrial(+e.target.value)}}>{trials.map((v,i)=><option key={i} value={i}>{done.includes(i)?'✓ ':''}{v.map(k=>roster[q.ids[0]].moves[k as keyof typeof roster.kill_bill_pandu.moves].title).join(' → ')}</option>)}</select></label><button onClick={exportClip}>{gif||'Export practice GIF'}</button></div>}

 <details><summary>Controls & move list</summary><p>WASD move · J punch · K kick · I grab · Shift dash · T taunt · L super · Hold back to guard. P2 uses arrows and numpad 1, 2, 3, 5, 0.</p><p>{['→ + K','↓ + J','↓ + K'].map((v,i)=>v+'　'+roster[q.ids[0]].specials[i]).join('　 /　 ')}</p></details>
 </section>
}
