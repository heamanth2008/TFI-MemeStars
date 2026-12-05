import {useRef,useState} from 'react'
import {Input as I,forward} from '../engine/InputBuffer'
import type {Facing} from '../engine/Types'
import {readPref,writePref} from '../storage/AssetStore'
export function TouchHud({onChange,facing,simple}:{onChange:(m:number)=>void;facing:Facing;simple:boolean}){
 const active=useRef(new Map<number,number>()),[edit,setEdit]=useState(false)
 const [prefs,setPrefs]=useState(()=>{try{return JSON.parse(readPref('fight-hud','memestars-hud')||'{"opacity":0.83,"scale":1,"left":0,"top":0}')}catch{return {opacity:.83,scale:1,left:0,top:0}}})
 function change(id:number,b:number){active.current.set(id,b);onChange([...active.current.values()].reduce((a,v)=>a|v,0))}
 function stick(e:React.PointerEvent<HTMLDivElement>){const b=e.currentTarget.getBoundingClientRect(),dx=(e.clientX-b.left)/b.width-.5,dy=(e.clientY-b.top)/b.height-.5;change(e.pointerId,(dx<-.12?I.Left:dx>.12?I.Right:0)|(dy<-.17?I.Up:dy>.17?I.Down:0))}
 return <div className="touchhud"><div className="stick" style={{opacity:prefs.opacity,transform:'scale('+prefs.scale+')'}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);stick(e)}} onPointerMove={e=>{if(e.buttons)stick(e)}} onLostPointerCapture={e=>change(e.pointerId,0)}>✥</div>
 <div className="pad" style={{opacity:prefs.opacity,transform:'translate('+prefs.left+'px,'+prefs.top+'px) scale('+prefs.scale+')'}}>{Object.entries({Punch:I.Punch,Kick:I.Kick,Grab:I.Grab,EX:forward(facing)|I.Punch|I.Kick,Super:I.Super,Meme:I.Taunt,...(simple?{Special:I.SpecialSimple}:{})}).map(([k,v])=><button key={k} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);change(e.pointerId,v!)}} onLostPointerCapture={e=>change(e.pointerId,0)}>{k}</button>)}</div>
 <button className="adjust" onClick={()=>setEdit(!edit)}>Adjust HUD</button>{edit&&<div className="adjuster">{['opacity','scale','left','top'].map(k=><label key={k}>{k}<input type="range" min={k==='opacity'?.3:k==='scale'?.6:-80} max={k==='opacity'?1:k==='scale'?1.4:80} step={k==='opacity'||k==='scale'?.05:1} value={prefs[k]} onChange={e=>{const p={...prefs,[k]:Number(e.target.value)};setPrefs(p);writePref('fight-hud','memestars-hud',JSON.stringify(p))}}/></label>)}</div>}<span className="rotate">Rotate phone to landscape</span></div>
}
