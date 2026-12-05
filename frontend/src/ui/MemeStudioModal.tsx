import {useEffect,useMemo,useState} from 'react'
import {ids,roster} from '../engine/RosterData'
import type {FaceExpression,FighterId} from '../engine/Types'
import {MEME_EXPRESSIONS,memeFaces} from '../render/MemeFaceManager'
import {memeExpressionToFace} from '../render/FighterRig'
import {sound} from '../audio/AudioManager'
import {Portrait} from './Portrait'

interface VoiceSlot {
 label:string
 moveId:'forwardKick'|'downPunch'|'downKick'|'ex'|'taunt'|'super'
 voiceKey:string
 subtitleText:string
 priority:1|2
 durationFrames:number
 faceExpression:FaceExpression
}

function voiceSlotsFor(id:FighterId):VoiceSlot[]{
 const r=roster[id]
 return [
  {label:'Special 1 (→+K)',moveId:'forwardKick',voiceKey:r.moves.forwardKick.voiceKey,subtitleText:r.moves.forwardKick.subtitleText,priority:2,durationFrames:65,faceExpression:r.moves.forwardKick.faceExpression},
  {label:'Special 2 (↓+J)',moveId:'downPunch',voiceKey:r.moves.downPunch.voiceKey,subtitleText:r.moves.downPunch.subtitleText,priority:2,durationFrames:65,faceExpression:r.moves.downPunch.faceExpression},
  {label:'Special 3 (↓+K)',moveId:'downKick',voiceKey:r.moves.downKick.voiceKey,subtitleText:r.moves.downKick.subtitleText,priority:2,durationFrames:65,faceExpression:r.moves.downKick.faceExpression},
  {label:'EX Special (→+J+K)',moveId:'ex',voiceKey:r.moves.ex.voiceKey,subtitleText:r.moves.ex.subtitleText,priority:2,durationFrames:72,faceExpression:r.moves.ex.faceExpression},
  {label:'Meme Taunt (T)',moveId:'taunt',voiceKey:r.tauntVoice.voiceKey,subtitleText:r.tauntVoice.subtitleText,priority:2,durationFrames:r.tauntVoice.durationFrames,faceExpression:r.tauntVoice.faceExpression},
  {label:'CinemaScope Super (L)',moveId:'super',voiceKey:r.moves.super.voiceKey,subtitleText:r.moves.super.subtitleText,priority:1,durationFrames:90,faceExpression:r.moves.super.faceExpression},
 ]
}

export function MemeStudioModal({initialFighter='kill_bill_pandu',onClose}:{initialFighter?:FighterId;onClose:()=>void}){
 const [fighterId,setFighterId]=useState<FighterId>(initialFighter)
 const [tab,setTab]=useState<'faces'|'voices'>('faces')
 const [previewExp,setPreviewExp]=useState<FaceExpression>('neutral')
 const [tick,setTick]=useState(0)
 const [talking,setTalking]=useState(0)
 const [rev,setRev]=useState(0)
 const [showManifest,setShowManifest]=useState(false)
 const [status,setStatus]=useState('')
 const [voiceSources,setVoiceSources]=useState<Record<string,string>>({})

 useEffect(()=>{
  const unsub1=memeFaces.subscribe(()=>setRev(v=>v+1))
  const unsub2=sound.subscribe(()=>setRev(v=>v+1))
  return ()=>{unsub1();unsub2()}
 },[])

 useEffect(()=>{
  let raf=0
  const step=()=>{
   setTick(v=>(v+1)%6000)
   setTalking(sound.talkingPhase(0))
   raf=requestAnimationFrame(step)
  }
  raf=requestAnimationFrame(step)
  return ()=>cancelAnimationFrame(raf)
 },[])

 const slots=useMemo(()=>voiceSlotsFor(fighterId),[fighterId])

 useEffect(()=>{
  let cancelled=false
  void Promise.all(slots.map(async s=>[s.voiceKey,await sound.getVoiceSource(fighterId,s.voiceKey)] as const)).then(entries=>{
   if(!cancelled)setVoiceSources(Object.fromEntries(entries))
  })
  return ()=>{cancelled=true}
 },[fighterId,slots,rev])

 const manifestJson=useMemo(()=>{
  const r=roster[fighterId]
  return JSON.stringify({
   fighterId,
   name:r.name,
   memeFaces:Object.fromEntries(MEME_EXPRESSIONS.map(exp=>[exp,`/public/assets/meme-faces/${fighterId}/${exp}.webp`])),
   memeVoices:Object.fromEntries(slots.map(s=>[s.voiceKey,`/public/assets/audio/voices/${fighterId}/${s.voiceKey}.ogg`])),
  },null,2)
 },[fighterId,slots])

 async function uploadFace(exp:FaceExpression,file:File){
  if(!file.type.startsWith('image/')){setStatus('Please drop a PNG or WebP image.');return}
  await memeFaces.setCustomFace(fighterId,exp,file,file.name)
  setPreviewExp(exp)
  setStatus(`Saved ${exp} meme face for ${roster[fighterId].name}.`)
 }

 async function uploadVoice(voiceKey:string,file:File){
  if(!file.type.startsWith('audio/')&&!/\.(mp3|ogg|wav)$/i.test(file.name)){setStatus('Please drop an MP3, OGG, or WAV audio clip.');return}
  await sound.saveCustomVoice(fighterId,voiceKey,file,file.name)
  setStatus(`Saved ${voiceKey} audio clip.`)
 }

 async function testPlay(slot:VoiceSlot){
  await sound.start()
  setPreviewExp(slot.faceExpression)
  sound.playMoveVoice({
   fighterSlot:0,
   fighterId,
   moveId:slot.moveId,
   voiceKey:slot.voiceKey,
   subtitleText:slot.subtitleText,
   priority:slot.priority,
   durationFrames:slot.durationFrames,
  })
  setStatus(`Playing "${slot.subtitleText}"`)
 }

 function downloadManifest(){
  const blob=new Blob([manifestJson],{type:'application/json'})
  const url=URL.createObjectURL(blob)
  const a=document.createElement('a')
  a.href=url
  a.download=`${fighterId}-asset-manifest.json`
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),15000)
 }

 return <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Meme Studio">
  <div className="studio-modal">
   <div className="studio-head">
    <div><small>CREATOR ASSET MANAGER</small><h2>Meme Face & Voice Studio</h2></div>
    <div className="actions">
     <button onClick={()=>setShowManifest(v=>!v)}>{showManifest?'Hide Manifest':'Export Asset Folder Manifest'}</button>
     <button className="primary" onClick={onClose}>Close</button>
    </div>
   </div>

   <div className="studio-toolbar">
    <label>Fighter
     <select aria-label="Studio fighter" value={fighterId} onChange={e=>setFighterId(e.target.value as FighterId)}>
      {ids.map(id=><option key={id} value={id}>{roster[id].name}</option>)}
     </select>
    </label>
    <div className="studio-tabs" role="tablist">
     <button role="tab" aria-selected={tab==='faces'} className={tab==='faces'?'chosen':''} onClick={()=>setTab('faces')}>Tab A · Original Meme Faces</button>
     <button role="tab" aria-selected={tab==='voices'} className={tab==='voices'?'chosen':''} onClick={()=>setTab('voices')}>Tab B · Special Move Meme Voices</button>
    </div>
   </div>

   <div className="studio-body">
    <div className="studio-preview">
     <Portrait id={fighterId} poster face={memeExpressionToFace(previewExp)} pose={previewExp==='ko'?'KO':previewExp==='attack'?'ATTACK':previewExp==='smug'?'TAUNT':'IDLE'} tick={tick} talking={talking}/>
     <small>LIVE RIG PREVIEW · {previewExp.toUpperCase()}</small>
     {talking>0&&<p className="speech-chip">💬 {sound.activeSpeech[0]?.text}</p>}
     {status&&<p className="studio-status" role="status">{status}</p>}
    </div>

    {tab==='faces'?<div className="face-grid">
     {MEME_EXPRESSIONS.map(exp=>{
      const info=memeFaces.getInfo(fighterId,exp)
      return <div key={exp} className={'face-slot'+(previewExp===exp?' active':'')}
       onClick={()=>setPreviewExp(exp)}
       onDragOver={e=>e.preventDefault()}
       onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files?.[0];if(f)void uploadFace(exp,f)}}>
       <div className="face-slot-head"><strong>{exp}</strong><small>{info.source}</small></div>
       {info.previewUrl?<img src={info.previewUrl} alt={`${fighterId} ${exp}`}/>:<div className="drop-zone">Drop PNG/WebP</div>}
       <div className="actions">
        <label className="file-btn">Upload<input type="file" accept="image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f)void uploadFace(exp,f);e.target.value=''}}/></label>
        <button type="button" onClick={async()=>{await memeFaces.resetFace(fighterId,exp);setStatus(`Reset ${exp} to fallback.`)}}>Reset Slot</button>
       </div>
      </div>
     })}
    </div>:<div className="voice-list">
     {slots.map(slot=><div key={slot.voiceKey} className="voice-row"
      onDragOver={e=>e.preventDefault()}
      onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files?.[0];if(f)void uploadVoice(slot.voiceKey,f)}}>
      <div>
       <strong>{slot.label} · <code>{slot.voiceKey}</code></strong>
       <p>“{slot.subtitleText}”</p>
       <small>Source: {voiceSources[slot.voiceKey]??'synth'} · Drop MP3/OGG/WAV here</small>
      </div>
      <div className="actions">
       <button type="button" onClick={()=>void testPlay(slot)}>▶ Test Play</button>
       <label className="file-btn">Upload<input type="file" accept="audio/mpeg,audio/ogg,audio/wav,.mp3,.ogg,.wav" onChange={e=>{const f=e.target.files?.[0];if(f)void uploadVoice(slot.voiceKey,f);e.target.value=''}}/></label>
       <button type="button" onClick={async()=>{await sound.resetCustomVoice(fighterId,slot.voiceKey);setStatus(`Reset ${slot.voiceKey}.`)}}>Reset</button>
      </div>
     </div>)}
    </div>}
   </div>

   {showManifest&&<div className="manifest-box">
    <div className="actions"><strong>Permanent Bundle Paths (<code>/public/assets/...</code>)</strong><button type="button" onClick={downloadManifest}>Download JSON</button></div>
    <pre>{manifestJson}</pre>
   </div>}
  </div>
 </div>
}
