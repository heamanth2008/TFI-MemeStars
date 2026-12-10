import {useEffect,useRef,useState} from 'react'
import {Home,Icon} from './Home'
import {Portrait} from './Portrait'
import {Battle,type Mode,type Setup} from './Battle'
import {MemeStudioModal} from './MemeStudioModal'
import {ids,roster} from '../engine/RosterData'
import {difficulties} from '../engine/CpuAi'
import {nextRandom} from '../engine/SeededRng'
import type {FighterId} from '../engine/Types'
import {faces} from '../render/FighterRig'
import {stages} from '../render/StageRenderer'
import {sound} from '../audio/AudioManager'
import {Room} from '../net/Room'
import {readPref,writePref} from '../storage/AssetStore'

type Screen='Arcade'|'Cast'|'Battle'|'Gallery'|'Rooms'|'Scores'|'First Look'|'RigDebug'
const initial:Setup={mode:'Quick Fight',ids:[ids[0],ids[1]],stage:8,level:1,simple:true,palettes:[0,0],timer:60,seed:1}
function sanitizeSetup(raw:unknown,fallback:Setup):Setup|null{
  if(!raw||typeof raw!=='object')return null
  const c=raw as Record<string,unknown>
  if(!Array.isArray(c.ids)||c.ids.length!==2||!ids.includes(c.ids[0] as FighterId)||!ids.includes(c.ids[1] as FighterId))return null
  const stage=typeof c.stage==='number'&&Number.isInteger(c.stage)&&c.stage>=0&&c.stage<stages.length?c.stage:fallback.stage
  const timer=c.timer===60||c.timer===99||c.timer==='Infinite'?c.timer:fallback.timer
  const p0=Array.isArray(c.palettes)&&typeof c.palettes[0]==='number'?Math.max(0,Math.min(3,c.palettes[0]|0)):0
  const p1=Array.isArray(c.palettes)&&typeof c.palettes[1]==='number'?Math.max(0,Math.min(3,c.palettes[1]|0)):0
  const seed=typeof c.seed==='number'&&Number.isFinite(c.seed)?(c.seed>>>0):fallback.seed
  return {...fallback,mode:'Online Room',ids:[c.ids[0] as FighterId,c.ids[1] as FighterId],stage,timer,palettes:[p0,p1],seed}
}

function firstLookTagline(a:FighterId,b:FighterId){
  const lines:Record<string,string>={
   'ledger_lallu:granite_gopal':'Frustration meets Faction Fury — Zero Refunds!',
   'orchard_outrider:quiet_quartermaster':'Tilted Shoulder vs Zero Blink — Mass Interval Clash!',
   'lantern_lad:deadline_dev':'Defying Newton vs Deadline Panic!',
   'tiffin_tempest:meter_maharaja':'Mantra Tantrum vs Cheppanu Brother Swag!',
   'dryland_dada:drumbeat_dara':'Erravelli Chill vs Assembly Hurricane — Poll Clash!',
   'switchboard_shashi:prism_planner':'Direct Transfer Button vs Vision 2099 Overdrive!',
  }
  return lines[[a,b].join(':')]||lines[[b,a].join(':')]||`${roster[a].name} vs ${roster[b].name} — First Day First Show!`
}

export function Game(){
  const params=new URLSearchParams(location.search)
  const [screen,setScreen]=useState<Screen>(params.has('room')?'Rooms':params.get('debug')==='rig'?'RigDebug':params.has('debug')?'Gallery':'Arcade')
  const [q,setQ]=useState<Setup>(initial)
  const [slot,setSlot]=useState<0|1>(0)
  const [local2P,setLocal2P]=useState(false)
  const [serial,restart]=useState(0)
  const [muted,mute]=useState(false)
  const [creator,setCreator]=useState(sound.creatorSafe)
  const [speechFallback,setSpeechFallback]=useState(sound.speechFallback)
  const [face,setFace]=useState(0)
  const [pose,setPose]=useState('IDLE')
  const [rigPalette,setRigPalette]=useState(0)
  const [playerName,setPlayerName]=useState(()=>readPref('fight-name','memestars-name')||'')
  const [line,setLine]=useState('')
  const [code,setCode]=useState(params.get('room')||'')
  const [status,setStatus]=useState('')
  const [share,setShare]=useState('')
  const [scores,setScores]=useState<any[]>([])
  const [scoreError,setScoreError]=useState('')
  const [unlock,setUnlock]=useState(()=>readPref('fight-bosses','memestars-bosses')==='1')
  const [ladder,setLadder]=useState(0)
  const [studioOpen,setStudioOpen]=useState(false)
  const [settingsOpen,setSettingsOpen]=useState(false)
  const [helpOpen,setHelpOpen]=useState(false)
  const [newsOpen,setNewsOpen]=useState(false)
  const [stylesOpen,setStylesOpen]=useState(false)
  const [installTip,setInstallTip]=useState('')
  const [hoveredId,setHoveredId]=useState<FighterId|null>(null)
  const installPrompt=useRef<any>(null)
  const order=useRef<FighterId[]>([]),room=useRef<Room|undefined>(undefined),firstLook=useRef(0)
  const selected=roster[q.ids[slot]],activeRoom=room.current

  useEffect(()=>{
    const onInstall=(e:Event)=>{e.preventDefault();installPrompt.current=e}
    const unsubSound=sound.subscribe(()=>mute(sound.muted))
    window.addEventListener('beforeinstallprompt',onInstall)
    return ()=>{unsubSound();window.removeEventListener('beforeinstallprompt',onInstall);room.current?.close();clearTimeout(firstLook.current)}
  },[])

  function leave(to:Screen){clearTimeout(firstLook.current);if(room.current){room.current.onStatus=undefined;room.current.close();room.current=undefined}setScreen(to);setShare('');setStatus('');setLine('')}
  function play(cfg:Setup){setQ({...cfg,playerName});setScreen('First Look');clearTimeout(firstLook.current);firstLook.current=window.setTimeout(()=>{setScreen('Battle');restart(v=>v+1)},850)}
  function startFromLobby(mode:Mode){
    void sound.start()
    const seed=Math.floor(Math.random()*0xffffffff)
    let cfg:Setup={...q,mode,seed}
    if(mode==='Arcade Story'){
     const pool=ids.slice(0,12).filter(id=>id!==q.ids[0])
     const rng={rng:seed}
     for(let n=pool.length-1;n>0;n--){const j=nextRandom(rng)%(n+1);[pool[n],pool[j]]=[pool[j],pool[n]]}
     order.current=[...pool.slice(0,6),ids[12],ids[13]]
     setLadder(0)
     cfg={...cfg,ids:[q.ids[0],order.current[0]]}
    }
    play(cfg)
  }
  function pick(mode:Mode){
    void sound.start();setSlot(0)
    const cfg:Setup={...q,mode,seed:Math.floor(Math.random()*0xffffffff)}
    setQ(cfg)
    if(mode==='Online Room'){leave('Rooms');return}
    if(mode==='Daily Challenge'){
     void fetch('/api/daily').then(r=>r.json()).then(d=>play({...cfg,ids:[ids[d.fighter],ids[d.rival]],stage:d.stage,seed:d.seed})).catch(()=>{setStatus('Daily challenge server unavailable');setScreen('Scores')})
     return
    }
    setScreen('Cast')
  }
  function launch(){
    let cfg={...q}
    if(q.mode==='Arcade Story'){
     const pool=ids.slice(0,12).filter(id=>id!==q.ids[0])
     const seed={rng:q.seed}
     for(let n=pool.length-1;n>0;n--){const j=nextRandom(seed)%(n+1);[pool[n],pool[j]]=[pool[j],pool[n]]}
     order.current=[...pool.slice(0,6),ids[12],ids[13]];setLadder(0);cfg={...cfg,ids:[q.ids[0],order.current[0]]}
    }
    play(cfg)
  }
  function advance(won:boolean){
    if(!won){restart(v=>v+1);return}
    if(ladder===7){writePref('fight-bosses','memestars-bosses','1');setUnlock(true);setLine('100 Days Club · Premiere palettes unlocked');setScreen('Gallery');return}
    const n=ladder+1;setLadder(n);play({...q,ids:[q.ids[0],order.current[n]],stage:n%stages.length,level:n>=6?3:q.level})
  }
  function changeFighter(id:FighterId,targetSlot:0|1=slot){
    const nextIds:[FighterId,FighterId]=[...q.ids]
    nextIds[targetSlot]=id
    const nextPal:[number,number]=[...q.palettes]
    if(nextPal[targetSlot]>=roster[id].skins.length)nextPal[targetSlot]=0
    setQ({...q,ids:nextIds,palettes:nextPal});setLine(roster[id].taunt)
    void sound.hydrateFighterVoices(id)
  }
  function cycleSkin(targetSlot:0|1){
    const id=q.ids[targetSlot]
    const count=roster[id].skins.length
    const nextPal:[number,number]=[...q.palettes]
    nextPal[targetSlot]=(nextPal[targetSlot]+1)%count
    setQ({...q,palettes:nextPal})
  }
  async function handleInstall(){
    if(installPrompt.current){try{await installPrompt.current.prompt();installPrompt.current=null;return}catch{}}
    setInstallTip('Use your browser menu → "Install TFI MemeStars" or "Add to Home Screen" to play full-screen offline!')
  }
  function openRoom(type:'create'|'join'|'watch'){
    clearTimeout(firstLook.current)
    room.current?.close();void sound.start();setStatus('Connecting…');setShare('')
    const r=room.current=new Room(type,code)
    r.onStatus=s=>{setStatus(s);if(r.code){setCode(r.code);setShare(location.origin+'/?room='+r.code)};if(s==='Spectating'){setQ({...initial,mode:'Online Room'});setScreen('Battle');restart(n=>n+1)}}
    r.onReady=()=>{if(r.seat===1)r.send({type:'cast',id:q.ids[0],palette:q.palettes[0]})}
    r.onPacket=m=>{
     if(m.type==='cast'&&r.seat===0){const cfg:Setup={...q,mode:'Online Room',ids:[q.ids[0],ids.includes(m.id)?m.id:ids[1]],palettes:[q.palettes[0],Math.max(0,Math.min(3,m.palette|0))],seed:Date.now()>>>0};r.send({type:'setup',cfg});play(cfg)}
     if(m.type==='setup'&&r.seat===1){const safe=sanitizeSetup(m.cfg,q);if(safe)play(safe);else{setStatus('Invalid room setup received');r.close()}}
    }
  }
  function openScores(){leave('Scores');setScoreError('');fetch('/api/leaderboard').then(r=>r.json()).then(setScores).catch(()=>setScoreError('Leaderboard unavailable'))}
  const isLobby=screen==='Arcade'

  return <>
  {!isLobby&&<header className="site-head"><button className="brand" onClick={()=>leave('Arcade')}><span className="brand-icon"><Icon name="ticket"/></span><strong>TFI <em>MEMESTARS</em></strong></button><nav>{(['Arcade','Cast','Gallery'] as const).map(n=><button className={(screen===n?'active':'')} key={n} onClick={()=>{if(n==='Cast'){setQ({...q,mode:'Quick Fight'});setSlot(0)}leave(n)}}>{n==='Arcade'?'Lobby':n==='Gallery'?'Soundboard':n}</button>)}<button className={screen==='Scores'?'active':''} onClick={openScores}>Leaderboard</button></nav><div className="head-tools"><button className="mute" onClick={()=>setStudioOpen(true)}>Meme Studio</button><button className="mute" onClick={()=>setSettingsOpen(true)}>Settings</button><button className="mute" aria-label={muted?'Unmute sound':'Mute sound'} onClick={()=>{sound.setMuted(!muted);void sound.start()}}><Icon name="sound"/><span>{muted?'Off':'On'}</span></button></div></header>}

  <main className={isLobby?'lobby-main':''}>
  {screen==='Arcade'&&<Home
   config={q}
   slot={slot}
   setSlot={setSlot}
   setFighter={changeFighter}
   cycleSkin={cycleSkin}
   setStage={idx=>setQ({...q,stage:idx})}
   setLevel={lvl=>setQ({...q,level:lvl})}
   local2P={local2P}
   setLocal2P={setLocal2P}
   onFight={startFromLobby}
   onPickMode={pick}
   onOpenStudio={()=>setStudioOpen(true)}
   onOpenSettings={()=>setSettingsOpen(true)}
   onOpenHelp={()=>setHelpOpen(true)}
   onOpenNews={()=>setNewsOpen(true)}
   onOpenStyles={()=>setStylesOpen(true)}
   onInstallApp={()=>void handleInstall()}
   muted={muted}
   onToggleMute={()=>{sound.setMuted(!muted);void sound.start()}}
  />}

  {screen==='Cast'&&<><div className="section-head"><div><small>{q.mode.toUpperCase()}</small><h1>Cast selection</h1></div><button className="primary" onClick={()=>{void sound.start();launch()}}>Start fight　▶</button></div><div className="casting"><div className="cast-grid">{ids.map(id=><button className={'cast-card '+(q.ids[slot]===id?'chosen':'')} key={id} onMouseEnter={()=>{setHoveredId(id);setLine(roster[id].taunt);void sound.start().then(()=>sound.cue(roster[id].taunt)).catch(()=>{})}} onMouseLeave={()=>setHoveredId(null)} onClick={()=>changeFighter(id)}><Portrait id={id} poster face={hoveredId===id||q.ids[slot]===id?'DETERMINED_RAGE':'NEUTRAL_SWAG'}/><strong>{roster[id].name}</strong><small>{roster[id].hp} HP · {roster[id].chapter===2?'CH2 NETA':roster[id].chapter==='boss'?'BOSS':'CH1 STAR'}</small></button>)}</div><aside><small>FIGHT CARD</small><h2>{selected.name}</h2><p>{selected.style}</p><div className="actions">{[0,1].map(i=><button aria-pressed={i===slot} key={i} onClick={()=>setSlot(i as 0|1)}>{i?'Opponent':'Your fighter'}</button>)}</div><label>Player name<input maxLength={24} placeholder={roster[q.ids[0]].name} value={playerName} onChange={e=>{setPlayerName(e.target.value);writePref('fight-name','memestars-name',e.target.value)}}/></label><label>Costume ({selected.skins[q.palettes[slot]]??selected.skins[0]})<select value={q.palettes[slot]} onChange={e=>{const p:[number,number]=[...q.palettes];p[slot]=+e.target.value;setQ({...q,palettes:p})}}>{selected.skins.map((skin,idx)=><option key={skin} value={idx}>{skin}</option>)}</select></label><label>Arena<select value={q.stage} onChange={e=>setQ({...q,stage:+e.target.value})}>{stages.map((s,i)=><option key={s[0]} value={i}>{s[1]} · {s[2]}</option>)}</select></label><label>Difficulty<select value={q.level} onChange={e=>setQ({...q,level:+e.target.value})}>{difficulties.map((d,i)=><option key={d} value={i}>{d}</option>)}</select></label><label>Round timer<select value={q.timer} onChange={e=>{setQ({...q,timer:e.target.value==='Infinite'?'Infinite':Number(e.target.value) as 60|99})}}>{['60','99','Infinite'].map(t=><option key={t} value={t}>{t}</option>)}</select></label><label>Player 2<select value={q.ids[1]} onChange={e=>setQ({...q,ids:[q.ids[0],e.target.value as FighterId]})}>{ids.map(id=><option key={id} value={id}>{roster[id].name}</option>)}</select></label><label>Seed<input type="number" value={q.seed} onChange={e=>setQ({...q,seed:+e.target.value})}/></label><button className="primary" onClick={()=>{void sound.start();launch()}}>Start fight　▶</button></aside></div></>}
  {screen==='First Look'&&<section className="splash"><small>TFI MEMESTARS · FIRST LOOK POSTER</small><div>{q.ids.map((id,i)=><div key={i}><Portrait id={id} poster palette={q.palettes[i]} face="DETERMINED_RAGE"/><h2>{roster[id].name}</h2></div>)}</div><strong>VS</strong><p>{firstLookTagline(q.ids[0],q.ids[1])}</p></section>}
  {screen==='Battle'&&<Battle key={serial} config={q} room={activeRoom} home={()=>leave('Arcade')} swap={()=>leave('Arcade')} again={()=>restart(v=>v+1)} next={advance} ladder={ladder}/>}
  {screen==='Gallery'&&<><div className="section-head"><div><small>MEME SOUNDBOARD</small><h1>Sound &amp; pose studio</h1></div><div className="actions"><button onClick={()=>setStudioOpen(true)}>Meme Studio</button><button onClick={()=>leave('RigDebug')}>All {ids.length} rigs showcase</button></div></div><section className="studio"><Portrait id={selected.id} poster face={faces[face]} pose={pose}/><div><label>Fighter<select value={selected.id} onChange={e=>changeFighter(e.target.value as FighterId)}>{ids.map(id=><option key={id} value={id}>{roster[id].name}</option>)}</select></label><label>Expression<select value={face} onChange={e=>setFace(+e.target.value)}>{faces.map((f,i)=><option key={f} value={i}>{f.replaceAll('_',' ')}</option>)}</select></label><label>Pose<select value={pose} onChange={e=>setPose(e.target.value)}>{['IDLE','ATTACK','TAUNT','JUMP','KO','WALL_BOUNCE','SUPER_ACTIVE'].map(p=><option key={p} value={p}>{p}</option>)}</select></label><div className="actions">{[selected.intro||'Showtime!',selected.taunt,selected.ultimate].map((v,i)=><button key={i} onClick={async()=>{await sound.start();sound.cue(v,0,i===2?0:1);setLine(v)}}>▶ {['Intro','Taunt','Super'][i]}</button>)}</div><label><input type="checkbox" checked={creator} onChange={e=>{setCreator(e.target.checked);sound.setCreator(e.target.checked)}}/> Creator-safe audio</label><p>{line}</p></div></section></>}
  {screen==='RigDebug'&&<><div className="section-head"><div><small>DEV SHOWCASE (?debug=rig)</small><h1>{ids.length}-Fighter Rig &amp; Expression Matrix</h1></div><button onClick={()=>leave('Gallery')}>Single fighter studio</button></div><div className="debug-controls"><label>Expression<select value={face} onChange={e=>setFace(+e.target.value)}>{faces.map((f,i)=><option key={f} value={i}>{f.replaceAll('_',' ')}</option>)}</select></label><label>Action pose<select value={pose} onChange={e=>setPose(e.target.value)}>{['IDLE','ATTACK','TAUNT','JUMP','KO','WALL_BOUNCE','SUPER_ACTIVE'].map(p=><option key={p} value={p}>{p}</option>)}</select></label><label>Palette<select value={rigPalette} onChange={e=>setRigPalette(+e.target.value)}><option value="0">Standard</option><option value="1">Midnight</option><option value="2">Premiere Gold</option><option value="3">Deputy Power (Gabbar)</option></select></label></div><div className="rig-grid">{ids.map(id=><div className="rig-card" key={id}><Portrait id={id} poster face={faces[face]} pose={pose} palette={rigPalette}/><strong>{roster[id].name}</strong><small>{roster[id].hp} HP</small></div>)}</div></>}
  {screen==='Rooms'&&<section className="utility"><small>ONLINE MULTIPLAYER</small><h1>Friend room</h1><p>Two fighters and up to four spectators.</p><label>Room fighter<select disabled={!!share} value={q.ids[0]} onChange={e=>setQ({...q,ids:[e.target.value as FighterId,q.ids[1]]})}>{ids.map(id=><option key={id} value={id}>{roster[id].name}</option>)}</select></label><label>Host arena<select disabled={!!share} value={q.stage} onChange={e=>setQ({...q,stage:+e.target.value})}>{stages.map((s,i)=><option value={i} key={s[0]}>{s[1]}</option>)}</select></label><button className="primary" onClick={()=>openRoom('create')}>Create room</button><label>Room code<input maxLength={6} value={code} onChange={e=>setCode(e.target.value.toUpperCase())}/></label><div className="actions"><button disabled={code.length!==6} onClick={()=>openRoom('join')}>Join room</button><button disabled={code.length!==6} onClick={()=>openRoom('watch')}>Spectate</button></div><p role="status">{status}</p>{share&&<label>Invite link<input readOnly value={share} onFocus={e=>e.target.select()}/></label>}</section>}
  {screen==='Scores'&&<section className="utility"><small>ARCADE BOX OFFICE (UNVERIFIED)</small><h1>Leaderboard</h1>{scoreError||status?<p>{scoreError||status}</p>:scores.length?<ol>{scores.map((v,i)=><li key={i}>{v.displayName}　<strong>{v.score}</strong></li>)}</ol>:<p>Win a match to post the first score.</p>}</section>}
  </main>

  {helpOpen&&<div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="How to play"><div className="studio-modal settings-modal"><div className="studio-head"><div><small>TFI MEMESTARS</small><h2>How To Play</h2></div><button className="primary" onClick={()=>setHelpOpen(false)}>Got it</button></div><p><strong>Move / Jump / Guard:</strong> WASD (hold Back to block high, Down-Back to block low; tap Back at impact for 4f Perfect Parry!)</p><p><strong>Attacks:</strong> J (Punch) · K (Kick) · I or J+K (Grab) · Shift (Dash) · T (Meme Taunt +15% Hype)</p><p><strong>Specials &amp; Supers:</strong> →+K (SP1) · ↓+J (SP2) · ↓+K (SP3) · U (One-Button Special) · →+J+K (50% EX) · L / Space (100% CinemaScope Super)</p></div></div>}

  {newsOpen&&<div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="TFI News"><div className="studio-modal settings-modal"><div className="studio-head"><div><small>BREAKING UPDATES</small><h2>TFI MemeStars News</h2></div><button className="primary" onClick={()=>setNewsOpen(false)}>Close</button></div><p><strong>NEW CHAPTER 2 LIVE:</strong> 8 original Chapter 2 contenders unlocked and ready (`Dryland Dada`, `Cloud Clerk`, `Drumbeat Dara`, `Switchboard Shashi`, `Prism Planner`, `Garden Mediator`, `Bridge Builder Bala`, `Chrome Courier`) + `Deputy Power` alt look for Meter Maharaja!</p><p><strong>3 NEW BRIGHT ARENAS:</strong> Telangana Secretariat Sunset, AP Assembly Clash Hall, and Amaravati Cyber Boulevard.</p><div className="actions"><button onClick={()=>{setNewsOpen(false);pick('Daily Challenge')}}>Play Daily Challenge</button><button onClick={()=>{setNewsOpen(false);openScores()}}>Box Office Leaderboard</button></div></div></div>}

  {stylesOpen&&<div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Control Styles & Modes"><div className="studio-modal settings-modal"><div className="studio-head"><div><small>GAMEPLAY &amp; MODES</small><h2>Styles &amp; Extra Modes</h2></div><button className="primary" onClick={()=>setStylesOpen(false)}>Done</button></div><label><input type="checkbox" checked={q.simple} onChange={e=>setQ({...q,simple:e.target.checked})}/> One-Button Special Mode (U key / Touch SPECIAL)</label><label><input type="checkbox" checked={local2P} onChange={e=>setLocal2P(e.target.checked)}/> Local 2P Couch Clash Mode</label><div className="actions"><button onClick={()=>{setStylesOpen(false);startFromLobby('Arcade Story')}}>Arcade Story (8-Bout Run)</button><button onClick={()=>{setStylesOpen(false);leave('Gallery')}}>Soundboard &amp; Pose Studio</button><button onClick={()=>{setStylesOpen(false);leave('Cast')}}>Classic Full Cast Sheet</button></div></div></div>}

  {installTip&&<div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Install App"><div className="studio-modal settings-modal"><div className="studio-head"><div><small>PWA APP</small><h2>Install TFI MemeStars</h2></div><button className="primary" onClick={()=>setInstallTip('')}>Close</button></div><p>{installTip}</p></div></div>}

  {settingsOpen&&<div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Settings"><div className="studio-modal settings-modal"><div className="studio-head"><div><small>TFI MEMESTARS</small><h2>Game Settings</h2></div><button className="primary" onClick={()=>setSettingsOpen(false)}>Done</button></div><label>Player handle<input maxLength={24} placeholder={roster[q.ids[0]].name} value={playerName} onChange={e=>{setPlayerName(e.target.value);writePref('fight-name','memestars-name',e.target.value)}}/></label><label><input type="checkbox" checked={creator} onChange={e=>{setCreator(e.target.checked);sound.setCreator(e.target.checked)}}/> Creator-safe audio (mute external voice packs)</label><label><input type="checkbox" checked={speechFallback} onChange={e=>{setSpeechFallback(e.target.checked);sound.setSpeechFallback(e.target.checked)}}/> Web Speech API voice fallback</label><label><input type="checkbox" checked={q.simple} onChange={e=>setQ({...q,simple:e.target.checked})}/> One-button special moves</label><div className="actions"><button onClick={()=>{setSettingsOpen(false);setStudioOpen(true)}}>Open Meme Studio</button><button onClick={()=>{setSettingsOpen(false);openScores()}}>Leaderboard</button></div></div></div>}

  {studioOpen&&<MemeStudioModal initialFighter={selected.id} onClose={()=>setStudioOpen(false)}/>}

  {!isLobby&&<footer className="site-foot"><strong>TFI MEMESTARS</strong><span>Cinema Showdown　✦　Arcade Edition</span></footer>}
  </>
}