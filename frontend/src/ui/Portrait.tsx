import {useEffect,useRef,useState} from 'react'
import {drawFighter,faces,type Face} from '../render/FighterRig'
import {memeFaces} from '../render/MemeFaceManager'
import {roster} from '../engine/RosterData'
import type {FighterId} from '../engine/Types'
export function Portrait({id,poster=false,palette=0,face=faces[0],pose='IDLE',hero=false,closeup=false,smear=false,hitFlash=false,talking=0,tick=25}:{id:FighterId;poster?:boolean;palette?:number;face?:Face;pose?:string;hero?:boolean;closeup?:boolean;smear?:boolean;hitFlash?:boolean;talking?:number;tick?:number}){
  const ref=useRef<HTMLCanvasElement>(null)
  const [rev,setRev]=useState(0)
  useEffect(()=>memeFaces.subscribe(()=>setRev(v=>v+1)),[])
  useEffect(()=>{const canvas=ref.current!,c=canvas.getContext('2d')!,w=canvas.width,h=canvas.height,r=roster[id]
  c.clearRect(0,0,w,h)
  if(poster||hero||closeup){const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,hero?'#fdd07a':r.color);g.addColorStop(1,hero?'#ce7b3c':'#35232d');c.fillStyle=g;c.fillRect(0,0,w,h)
  c.save();c.translate(w*.54,h*.52);for(let n=0;n<32;n++){c.rotate(Math.PI/16);c.beginPath();c.moveTo(0,0);c.lineTo(w*2,0);c.lineTo(w*2,w*.11);c.fillStyle=n%2?'#fff0a738':'#6b31361a';c.fill()}c.restore()
  if(!closeup){c.fillStyle='#46323835';for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){c.beginPath();c.arc(x+(y%16?4:0),y,Math.max(.3,2.3*(1-y/h)),0,7);c.fill()}}
  }
  if(hero){c.save();c.translate(w*.29,h*1.15);c.scale(-3.6,3.6);drawFighter(c,{id:'granite_gopal',action:'TAUNT',face:faces[1],tick:35});c.restore();c.save();c.translate(w*.88,h*1.18);c.scale(-3.4,3.4);drawFighter(c,{id:'orchard_outrider',action:'ATTACK',face:faces[1],tick:18,phase:.7});c.restore()}
  c.save();c.translate(w*(hero?.56:closeup?.5:.47),h*(hero?1.34:closeup?1.98:1.28));const scale=h/(hero?129:closeup?76:131);c.scale(scale,scale);if(smear){c.save();c.globalAlpha=.24;c.translate(-18,1);drawFighter(c,{id,palette,face,tick,action:pose,phase:.7,talking});c.restore()}if(hitFlash)c.filter='brightness(2)';drawFighter(c,{id,palette,face,tick,action:pose,phase:.7,talking});c.restore()
  },[id,poster,palette,face,pose,hero,closeup,smear,hitFlash,talking,tick,rev]);return <canvas ref={ref} width={hero?900:closeup?140:270} height={hero?510:closeup?140:252} aria-label={roster[id].name+' illustrated portrait'}/>
}