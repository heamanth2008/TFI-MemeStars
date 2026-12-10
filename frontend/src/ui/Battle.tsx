import {useEffect,useRef,useState} from 'react'
import {Simulation} from '../engine/Simulation'
import {cpu} from '../engine/CpuAi'
import {health,type FighterId,type GameEvent,type Slot,type MoveId} from '../engine/Types'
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
import {Ticker} from './Ticker'
import {BattleHud} from './BattleHud'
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
// Map stage index to boss fighter ID for Arcade Story mode
const STAGE_BOSS: Record<number, FighterId> = {
  0: 'retake_raja',
  1: 'ticket_titan',
  2: 'dryland_dada',
  3: 'cloud_clerk',
  4: 'drumbeat_dara',
  5: 'switchboard_shashi',
  6: 'prism_planner',
  7: 'garden_mediator',
  8: 'bridge_builder_bala',
  9: 'chrome_courier',
}
function vsTagline(a:FighterId,b:FighterId){
  const pairs:[string,string,string][]=[
   ['ledger_lallu','granite_gopal','Frustration meets Faction Fury — Zero Refunds!'],
   ['orchard_outrider','quiet_quartermaster','Tilted Shoulder vs Zero Blink — Mass Interval Clash!'],
   ['lantern_lad','deadline_dev','Defying Newton vs Deadline Panic!'],
   ['tiffin_tempest','meter_maharaja','Mantra Tantrum vs Cheppanu Brother Swag!'],
  ]
  const hit=pairs.find(([x,y])=>(x===a&&y===b)||(x===b&&y===a))
  return hit?hit[2]:`${roster[a].name} vs ${roster[b].name} — First Day First Show!`
}
export function Battle({config:initialConfig,room,home,swap:swapProp,again:againProp,next:nextProp,ladder}:{config:Setup;room?:Room;home:()=>void;swap:()=>void;again:()=>void;next:(won:boolean)=>void;ladder:number}){
  const [config,setConfig]=useState<Setup>(initialConfig)
  const [game]=useState(()=>new Simulation(config.ids,config.mode==='Training Dojo'?'Infinite':config.timer,config.seed,config.palettes))
  const sim=useRef(game),host=useRef<HTMLDivElement>(null),rec=useRef(new ClipRecorder()),ticker=useRef(new Ticker())
  const netFrames=useRef(0)
  const train=config.mode==='Training Dojo',spec=(room?.seat??0)>=2
  const [intro,setIntro]=useState(true),[paused,setPause]=useState(false),[boxes,setBoxes]=useState(false),[dummy,setDummy]=useState('Stand'),[recording,setRecord]=useState(false),[trial,setTrial]=useState(0),[done,setDone]=useState<number[]>([]),[gif,setGif]=useState(''),[emoji,setEmoji]=useState(''),[network,setNetwork]=useState(''),[watchStage,setWatchStage]=useState(config.stage),[anchor,setAnchor]=useState<{tag:string;text:string}|null>(null),[,update]=useState(0)
  const trailHp=useRef<[number,number]>([health[config.ids[0]],health[config.ids[1]]])
  const live=useRef({paused,boxes,dummy,recording,trial}),touch=useRef(0),tape=useRef<number[]>([]),seq=useRef(0),stats=useRef({hits:0,maxCombo:0}),ended=useRef(false),anchorTimer=useRef(0)
  live.current={paused,boxes,dummy,recording,trial}
  const trials=fighterTrials(config.ids[0])
  const showAnchor=(tag:string,text:string)=>{clearTimeout(anchorTimer.current);setAnchor({tag,text});anchorTimer.current=window.setTimeout(()=>setAnchor(null),2200)}
  const swap=()=>{const [a,b]=config.ids;setConfig(c=>({...c,ids:[b,a]}));setPause(false);setIntro(true);setTimeout(()=>setIntro(false),1800);swapProp()}
  const again=()=>{setPause(false);setIntro(true);setTimeout(()=>setIntro(false),1800);againProp()}
  const next=(won:boolean)=>{if(won&&ladder<stages.length-1){setConfig(c=>({...c,stage:ladder+1,ids:[c.ids[0],STAGE_BOSS[ladder+1]]}));setPause(false);setIntro(true);setTimeout(()=>setIntro(false),1800)}else home();nextProp(won)}
 useEffect(()=>{
 let peerReady=false,lastHello=-1000
 let stopped=false,raf=0,last=0,acc=0,ui=0,history:GameEvent[]=[],renderer:Awaited<ReturnType<typeof arena>>|undefined
 const s=sim.current,keys=new Set<string>(),pressed=new Set<string>(),roll=room&&!spec?new RollbackManager(s,room.seat as Slot):undefined
 let stage=config.stage,palettes:number[]=config.palettes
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
 const masks=inputs(pressed.size?new Set([...keys,...pressed]):keys,config.simple,config.mode==='Local 2P',touch.current,s.state.fighters[room?.seat===1?1:0].facing)
 pressed.clear()
 if(train){const d=live.current.dummy;if(live.current.recording)tape.current.push(masks[1]);else masks[1]=d==='CPU'?cpu(s.state,1,config.level):d==='Crouch'?Input.Down:d==='Auto-Block'?back(s.state.fighters[1].facing):d==='Playback'&&tape.current.length?tape.current[s.state.tick%tape.current.length]:0
 for(const f of s.state.fighters){if(f.hp<300)f.hp=health[f.id];f.hype=100}}
 else if(!room&&config.mode!=='Local 2P')masks[1]=cpu(s.state,1,config.level)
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
 if(s.state.wins.includes(2)&&!ended.current){ended.current=true;if(!spec&&s.state.wins[mySlot]===2){const row={displayName:(config.playerName?.trim()||roster[config.ids[mySlot]].name),fighterId:config.ids[mySlot],score:stats.current.hits*100+stats.current.maxCombo*250+s.state.fighters[mySlot].hp};void fetch('/api/leaderboard',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(row)}).catch(()=>setNetwork('Score could not be submitted'))}}
 }
 if(priorTick!==s.state.tick||endAge<75&&s.state.phase!=='fight'||live.current.paused){
  for(const i of [0,1] as const){const curHp=s.state.fighters[i].hp;trailHp.current[i]=trailHp.current[i]>curHp?Math.max(curHp,trailHp.current[i]-Math.max(1,(trailHp.current[i]-curHp)*.08)):curHp}
  renderer?.paint(frame());priorTick=s.state.tick
 }if(now-ui>45){ui=now;update(v=>v+1)}raf=requestAnimationFrame(loop)}
 void Promise.all([sound.hydrateFighterVoices(config.ids[0]),sound.hydrateFighterVoices(config.ids[1])])
 let bgTimer=0
 void arena(host.current!,frame()).then(r=>{if(stopped){r.dispose();return}renderer=r;setIntro(false);sound.cue('Lights Camera Kottukondi',0,0);showAnchor('SHOWTIME!','Lights... Camera... KOTTUKONDI!');raf=requestAnimationFrame(loop);if(roll)bgTimer=window.setInterval(()=>{if(document.hidden&&!stopped)loop(performance.now())},33)}).catch(err=>{if(!stopped)setNetwork(String(err))})
 window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',blur)
 return ()=>{stopped=true;clearInterval(bgTimer);clearTimeout(anchorTimer.current);cancelAnimationFrame(raf);renderer?.dispose();window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',blur);if(room){room.onPacket=undefined;room.onWatch=undefined;room.onEmoji=undefined}}
 },[])
  const s=sim.current.state
  const remaining=(slot:number)=>s.fighters[slot]?.hp??0
  const isMatchOver=s.phase==='matchOver'
  const won=isMatchOver && s.wins[0]>s.wins[1]
  const verdict=isMatchOver?(won?'VICTORY':'DEFEAT'):''
  const exportClip=async()=>{try{setGif('Encoding…');await rec.current.save();setGif('')}catch{setGif('Failed')}}
  return (
    <BattleHud
      config={config}
      state={s}
      ladder={ladder}
      watchStage={watchStage}
      spec={spec}
      train={train}
      room={room}
      hostRef={host}
      trailHp={trailHp.current}
      anchor={anchor}
      intro={intro}
      paused={paused}
      setPause={setPause}
      network={network}
      isMatchOver={isMatchOver}
      won={won}
      verdict={verdict}
      stats={stats.current}
      gif={gif}
      emoji={emoji}
      headline={ticker.current.headline}
      netFrames={netFrames.current}
      boxes={boxes}
      setBoxes={setBoxes}
      dummy={dummy}
      setDummy={setDummy}
      recording={recording}
      onToggleRecord={() => {
        if (!recording) tape.current = []
        else setDummy('Playback')
        setRecord(!recording)
      }}
      trial={trial}
      trials={trials}
      done={done}
      onSelectTrial={(idx) => {
        seq.current = 0
        setTrial(idx)
      }}
      remaining={remaining}
      touchRef={touch}
      home={home}
      swap={swap}
      again={again}
      next={next}
      exportClip={exportClip}
      vsTagline={vsTagline}
    />
  )
}