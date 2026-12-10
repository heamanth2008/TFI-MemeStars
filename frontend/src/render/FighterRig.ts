import {profile,roster} from '../engine/RosterData'
import type {FaceExpression,FighterId,FighterStateSnapshot} from '../engine/Types'
import {FIGHTER_VISUALS} from './FighterVisuals'
import {FIGHTER_VISUAL_PROPS, getVisualProps} from './FighterVisualProps'
import {memeFaces} from './MemeFaceManager'
export type Ink=CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D
export const faces=['NEUTRAL_SWAG','DETERMINED_RAGE','SHOCKED_EYEPOP','CONFUSED_CRYING','SMUG_SARCASTIC','KNOCKOUT_DERP'] as const
export type Face=typeof faces[number]
const FACE_TO_EXP:Record<Face,FaceExpression>={
  NEUTRAL_SWAG:'neutral',
  DETERMINED_RAGE:'attack',
  SHOCKED_EYEPOP:'shocked',
  CONFUSED_CRYING:'confused',
  SMUG_SARCASTIC:'smug',
  KNOCKOUT_DERP:'ko',
}
const EXP_TO_FACE:Record<FaceExpression,Face>={
  neutral:'NEUTRAL_SWAG',
  attack:'DETERMINED_RAGE',
  shocked:'SHOCKED_EYEPOP',
  confused:'CONFUSED_CRYING',
  smug:'SMUG_SARCASTIC',
  ko:'KNOCKOUT_DERP',
}
export function faceToMemeExpression(face:Face):FaceExpression{return FACE_TO_EXP[face]}
export function memeExpressionToFace(exp:FaceExpression):Face{return EXP_TO_FACE[exp]}
export function expression(f:FighterStateSnapshot):Face{
  if(!f.hp)return faces[5]
  if(f.mode==='DIZZY_STUN'||(f.mode.startsWith('BLOCK')&&f.hp<roster[f.id].hp/4))return faces[3]
  if(f.mode==='TAUNT'||f.mode==='PARRY'||(f.connected&&f.move==='forwardPunch'))return faces[4]
  if(f.combo||f.grabBy!==null||f.mode==='HITSTUN'||f.mode==='LAUNCHED'||f.mode==='WALL_BOUNCE')return faces[2]
  if(f.move)return memeExpressionToFace(profile(f,f.move).faceExpression)
  return faces[0]
}
export interface Pose {id:FighterId;face:Face;tick:number;action:string;move?:string|null;palette?:number;phase?:number;talking?:number;yaw?:number}
export interface IFighterRig {draw(c:Ink,p:Pose):void}
export const puppet:IFighterRig={draw:drawFighter}

interface V3{x:number;y:number;z:number}
interface P2{x:number;y:number;z:number;s:number}

function rotY(v:V3,yaw:number):V3{
  const cs=Math.cos(yaw),sn=Math.sin(yaw)
  return {x:v.x*cs+v.z*sn,y:v.y,z:-v.x*sn+v.z*cs}
}
function proj(v:V3):P2{
  const fov=440,s=fov/(fov+v.z)
  return {x:v.x*s,y:v.y*s,z:v.z,s}
}
function shadeHex(hex:string,amt:number):string{
  const n=parseInt(hex.replace('#',''),16)
  const clamp=(v:number)=>Math.max(0,Math.min(255,v))
  const r=clamp(((n>>16)&255)+amt),g=clamp(((n>>8)&255)+amt),b=clamp((n&255)+amt)
  return `rgb(${r},${g},${b})`
}
function capsule3D(c:Ink,a:P2,b:P2,rA:number,rB:number,base:string,outline='#0f172a'){
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1
  const nx=-dy/len,ny=dx/len
  const ra=rA*a.s,rb=rB*b.s
  c.save()
  c.beginPath()
  c.moveTo(a.x+nx*ra,a.y+ny*ra)
  c.lineTo(b.x+nx*rb,b.y+ny*rb)
  c.arc(b.x,b.y,rb,Math.atan2(ny,nx),Math.atan2(-ny,-nx),false)
  c.lineTo(a.x-nx*ra,a.y-ny*ra)
  c.arc(a.x,a.y,ra,Math.atan2(-ny,-nx),Math.atan2(ny,nx),false)
  c.closePath()
  const g=c.createLinearGradient(a.x-nx*ra,a.y-ny*ra,a.x+nx*ra,a.y+ny*ra)
  g.addColorStop(0,shadeHex(base,52))
  g.addColorStop(.45,base)
  g.addColorStop(.86,shadeHex(base,-44))
  g.addColorStop(1,'#38bdf877')
  c.fillStyle=g
  c.fill()
  c.strokeStyle=outline
  c.lineWidth=2.5
  c.stroke()
  // Glossy 3D tubular highlight ridge
  c.beginPath()
  c.moveTo(a.x-nx*ra*.35,a.y-ny*ra*.35)
  c.lineTo(b.x-nx*rb*.35,b.y-ny*rb*.35)
  c.strokeStyle='#ffffff58'
  c.lineWidth=Math.max(1.5,ra*.28)
  c.stroke()
  c.restore()
}
function sphere3D(c:Ink,x:number,y:number,rx:number,ry:number,base:string,outline='#0f172a'){
  c.save()
  c.beginPath()
  c.ellipse(x,y,rx,ry,0,0,Math.PI*2)
  const g=c.createRadialGradient(x-rx*.32,y-ry*.34,rx*.1,x,y,Math.max(rx,ry))
  g.addColorStop(0,shadeHex(base,64))
  g.addColorStop(.55,base)
  g.addColorStop(.9,shadeHex(base,-46))
  g.addColorStop(1,'#38bdf888')
  c.fillStyle=g
  c.fill()
  if(outline){c.strokeStyle=outline;c.lineWidth=2.6;c.stroke()}
  c.restore()
}

export function drawFighter(c:Ink,p:Pose){
  const r=roster[p.id],i=r.index,t=p.tick,ink='#0f172a'
  const props = getVisualProps(p.id)
  const skin=['#ebb086','#dfa073','#d28c61','#f4bc94'][props.skinTone]
  const deputy=props.hasDeputyPalette&&(p.palette??0)===3
  const coolPalette=[r.color,'#6366f1','#06b6d4','#facc15']
  const cloth=deputy?'#f1f5f9':(coolPalette[p.palette??0]??r.color)
  
  // Pants variant
  let pants:string
  switch(props.pantsVariant){
    case 0: pants='#1e293b'; break // dark
    case 1: pants='#e2e8f0'; break // light
    case 2: pants='#475569'; break // medium
    case 3: pants='#f8fafc'; break // white
    default: pants='#1e293b';
  }
  
  const armor=props.hasArmor
  const glasses=props.hasGlasses||deputy
  const beard=props.hasBeard
  const kick=['kick','sweep','downKick'].includes(p.move??'');const guard=p.action.startsWith('BLOCK')||p.action==='PARRY'
  const attack=['ATTACK','EX_SPECIAL','SUPER_ACTIVE'].includes(p.action),phase=p.phase??.5
  const walk=p.action==='WALK'||p.action.includes('DASH')?Math.sin(t*.38)*.5:Math.sin(t*.07)*.05
  const breathe=Math.sin(t*.08)*2.0
  const baseYaw=p.yaw??(attack?(phase<.28?-.28:.42):p.action==='TAUNT'?.12:.34)

  c.save();c.lineJoin='round';c.lineCap='round'
  if(p.action==='WALL_BOUNCE')c.scale(.58,1.32)
  if(p.action==='JUMP'||p.action==='LAUNCHED')c.scale(.84,1.22)
  if(p.action==='CROUCH'||p.action==='BLOCK_LOW')c.scale(1,.74)
  if(p.action==='KO'||p.action==='KNOCKDOWN')c.rotate(-1.25)
  if(p.action==='DASH')c.rotate(.2)
  if(p.action==='BACKDASH')c.rotate(-.16)
  c.translate(0,breathe)
  if(p.face===faces[2])c.rotate(props.skinTone===3?-.015:-.07)
  if(attack&&phase<.28)c.translate(-5,2);else if(attack)c.translate(5,-1)

  const P=(x:number,y:number,z:number)=>proj(rotY({x,y,z},baseYaw))
  const lean=attack?(phase<.28?-7:9):props.skinTone===2?4:0

  // Articulated 3D skeleton coordinates
  const hipL=P(-4,-58,-12),hipR=P(4,-58,12)
  const kneeL=P(-4+Math.sin(walk)*16,-31,-14),kneeR=P(4-Math.sin(walk)*16+(kick&&attack?(phase<.28?-10:28):0),-31-(kick&&attack&&phase>=.28?14:0),14)
  const footL=P(-6+Math.sin(walk)*22,-4,-14),footR=P(6-Math.sin(walk)*22+(kick&&attack?(phase<.28?-16:56):0),-4-(kick&&attack&&phase>=.28?28:0),14)

  const torsoBase=P(0,-62,0),torsoTop=P(lean,-104,0)
  const shL=P(lean-4,-100,-22),shR=P(lean+4,-100,22)
  const elbL=P(lean-12-Math.sin(walk)*8,-78,-26)
  const handL=P(lean-4-Math.sin(walk)*10,-64,-23)
  const elbR=P(lean+(guard?16:attack?(phase<.28?-12:24):8),-82+(guard?-16:0),24)
  const handR=P(lean+(guard?24:attack?(phase<.28?-18:44):p.action==='TAUNT'?22:18),-68+(guard?-26:attack&&phase>=.28?-14:p.action==='TAUNT'?-26:0),20)
  const headPos=P(lean+2,-130,2)

  const queue:{z:number;draw:()=>void}[]=[]

  // Back Leg (side -1)
  queue.push({z:(hipL.z+footL.z)/2,draw:()=>{
   capsule3D(c,hipL,kneeL,11,9,pants,ink)
   capsule3D(c,kneeL,footL,9,7,pants,ink)
   sphere3D(c,footL.x+7*footL.s,footL.y+2,12*footL.s,6*footL.s,'#1e293b',ink)
  }})

  // Back Arm (side -1)
  queue.push({z:(shL.z+handL.z)/2,draw:()=>{
   capsule3D(c,shL,elbL,9,7.5,cloth,ink)
   capsule3D(c,elbL,handL,7.5,6.5,skin,ink)
   sphere3D(c,handL.x,handL.y,7.5*handL.s,7.5*handL.s,skin,ink)
  }})

  // Volumetric 3D Torso + Outfit / Jacket / Armor
  queue.push({z:(torsoBase.z+torsoTop.z)/2,draw:()=>{
   const wTop=25*torsoTop.s,wBot=21*torsoBase.s
   c.save()
   c.beginPath()
   c.moveTo(torsoTop.x-wTop,torsoTop.y)
   c.quadraticCurveTo(torsoTop.x,torsoTop.y-12*torsoTop.s,torsoTop.x+wTop,torsoTop.y)
   c.lineTo(torsoBase.x+wBot,torsoBase.y+8*torsoBase.s)
   c.quadraticCurveTo(torsoBase.x,torsoBase.y+15*torsoBase.s,torsoBase.x-wBot,torsoBase.y+8*torsoBase.s)
   c.closePath()
   const tg=c.createLinearGradient(torsoTop.x-wTop,torsoTop.y,torsoTop.x+wTop,torsoBase.y)
   tg.addColorStop(0,shadeHex(cloth,54))
   tg.addColorStop(.52,cloth)
   tg.addColorStop(.9,shadeHex(cloth,-46))
   tg.addColorStop(1,'#38bdf877')
   c.fillStyle=tg;c.fill()
   c.strokeStyle=ink;c.lineWidth=2.8;c.stroke()

   // V-neck collar / tie / shawl / armor details in 3D space
   c.beginPath()
   c.moveTo(torsoTop.x-9*torsoTop.s,torsoTop.y-2)
   c.lineTo(torsoTop.x+2,torsoTop.y+16*torsoTop.s)
   c.lineTo(torsoTop.x+11*torsoTop.s,torsoTop.y-2)
   c.fillStyle=shadeHex(skin,16);c.fill();c.strokeStyle=ink;c.lineWidth=1.6;c.stroke()

   // Dhoti / Lungi wrap
   if(props.dhotiStyle > 0){
    c.beginPath()
    c.moveTo(torsoBase.x-wBot,torsoBase.y+2)
    c.lineTo(torsoBase.x+wBot,torsoBase.y+2)
    c.lineTo(torsoBase.x+wBot*1.18,torsoBase.y+36*torsoBase.s)
    c.quadraticCurveTo(torsoBase.x,torsoBase.y+42*torsoBase.s,torsoBase.x-wBot*1.15,torsoBase.y+36*torsoBase.s)
    c.closePath()
    const dg=c.createLinearGradient(torsoBase.x-wBot,0,torsoBase.x+wBot,0)
    let dCol='#fde68a' // gold default
    if(props.dhotiStyle===1) dCol='#0284c7' // blue
    else if(props.dhotiStyle===2) dCol='#f8fafc' // white
    dg.addColorStop(0,shadeHex(dCol,-28));dg.addColorStop(.45,dCol);dg.addColorStop(1,shadeHex(dCol,28))
    c.fillStyle=dg;c.fill();c.strokeStyle=ink;c.lineWidth=2.4;c.stroke()
   }

   // Crisp shirt & tie
   if(props.shirtTieStyle===1){
    c.fillStyle='#0ea5e9';c.fillRect(torsoTop.x-2,torsoTop.y+10,6*torsoTop.s,24*torsoTop.s)
   }

   // Gamcha / Pink Shawl / Festive Scarf
   if(props.scarfStyle > 0){
    c.beginPath()
    c.moveTo(torsoTop.x-16*torsoTop.s,torsoTop.y-2)
    c.quadraticCurveTo(torsoTop.x,torsoTop.y+14,torsoTop.x+16*torsoTop.s,torsoTop.y-2)
    c.lineTo(torsoTop.x+14*torsoTop.s,torsoTop.y+10)
    c.quadraticCurveTo(torsoTop.x,torsoTop.y+24,torsoTop.x-22*torsoTop.s,torsoTop.y+24)
    c.closePath()
    let scarfColor='#f59e0b' // gold/orange default
    if(deputy) scarfColor='#ef4444' // red for deputy
    else if(props.scarfStyle===2) scarfColor='#ec4899' // pink
    c.fillStyle=scarfColor;c.fill();c.strokeStyle=ink;c.lineWidth=2;c.stroke()
   }

   // Armor
   if(armor){
    c.beginPath()
    c.moveTo(torsoTop.x-26*torsoTop.s,torsoTop.y-4)
    c.lineTo(torsoTop.x,torsoTop.y+12)
    c.lineTo(torsoTop.x+26*torsoTop.s,torsoTop.y-4)
    c.lineTo(torsoTop.x+18*torsoTop.s,torsoTop.y+12)
    c.lineTo(torsoTop.x-18*torsoTop.s,torsoTop.y+12)
    c.closePath()
    c.fillStyle='#facc15';c.fill();c.strokeStyle=ink;c.lineWidth=2;c.stroke()
   }
   // 3D Belt
   c.fillStyle=armor?'#facc15':'#334155'
   c.fillRect(torsoBase.x-wBot,torsoBase.y-2,wBot*2,7*torsoBase.s)
   c.strokeStyle=ink;c.lineWidth=1.8;c.strokeRect(torsoBase.x-wBot,torsoBase.y-2,wBot*2,7*torsoBase.s)
   c.restore()
  }})

  // Front Leg (side +1)
  queue.push({z:(hipR.z+footR.z)/2,draw:()=>{
   capsule3D(c,hipR,kneeR,11.5,9.5,pants,ink)
   capsule3D(c,kneeR,footR,9.5,7.5,pants,ink)
   sphere3D(c,footR.x+8*footR.s,footR.y+2,13*footR.s,6.5*footR.s,'#0f172a',ink)
  }})

  // 3D Head & Original Meme Face Sphere
  queue.push({z:headPos.z-8,draw:()=>{
   c.save()
   c.translate(headPos.x,headPos.y)
   const talk=p.talking??0
   const talkScale=talk>0?1+.085*Math.abs(Math.sin(talk*18)):1
   const talkTilt=talk>0?Math.sin(talk*14)*.035:0
   c.rotate((p.face===faces[4]?-.14:p.face===faces[2]?.1:-.03)+talkTilt)
   c.scale(headPos.s,headPos.s*talkScale)

   const sticker=memeFaces.getSticker(p.id,faceToMemeExpression(p.face))
   if(sticker){
    c.drawImage(sticker,-30,-35,60,65)
    // Spherical specular sheen over mounted meme face for 3D integration
    const sheen=c.createRadialGradient(-10,-14,2,0,0,34)
    sheen.addColorStop(0,'#ffffff38')
    sheen.addColorStop(.6,'#ffffff00')
    sheen.addColorStop(1,'#0f172a44')
    c.beginPath();c.ellipse(0,-2,28,31,0,0,Math.PI*2);c.fillStyle=sheen;c.fill()
   }else{
    // 3D Neck cylinder
    capsule3D(c,{x:0,y:14,z:0,s:1},{x:0,y:28,z:0,s:1},9,9,skin,ink)
    // 3D Ear
    sphere3D(c,-22,0,6,9,skin,ink)
    // 3D Head sphere
    sphere3D(c,0,-2,24,27,skin,ink)
    // 3D Hair cap with depth highlight
    let hairColor='#1e293b'
    if(props.hairColorVariant===1) hairColor='#6d28d9' // purple
    else if(props.hairColorVariant===2) hairColor='#cbd5e1' // light
    else if(props.hairColorVariant===3) hairColor='#facc15' // gold
    c.save()
    c.beginPath()
    c.moveTo(-25,-4);c.quadraticCurveTo(-28,-33,0,-36);c.quadraticCurveTo(28,-33,24,-6)
    c.quadraticCurveTo(10,-20,-10,-18);c.closePath()
    const hg=c.createRadialGradient(-8,-24,3,0,-16,30)
    hg.addColorStop(0,shadeHex(hairColor,46));hg.addColorStop(1,hairColor)
    c.fillStyle=hg;c.fill();c.strokeStyle=ink;c.lineWidth=2.4;c.stroke()
    c.restore()
    if(props.headAccessory===1){sphere3D(c,0,-36,15,9,'#facc15',ink)}
    // Eyes / 3D Glossy Sunglasses
    const panic=p.face===faces[2]||p.face===faces[3],rage=p.face===faces[1],ko=p.face===faces[5],blink=t%151>146
    for(const ex of [-7,10]){
     if(ko){c.fillStyle=ink;c.font='bold 16px sans-serif';c.fillText('×',ex-5,3)}
     else if(glasses&&!panic){
      c.fillStyle='#0f172a';c.strokeStyle='#38bdf8';c.lineWidth=1.8
      c.beginPath();c.roundRect(ex-9,-12,17,10,3);c.fill();c.stroke()
      c.fillStyle='#bae6fd88';c.fillRect(ex-6,-10,7,3)
     }else{
      oval(c,ex,-6,panic?7:5.5,blink?1:panic?8.5:4,'#fff',1.8)
      oval(c,ex+2,-5,2.6,blink?1:3.3,ink)
     }
     c.save();c.translate(ex,-14);c.rotate((ex<0?1:-1)*(rage?.38:panic?-.25:.03))
     c.fillStyle=ink;c.fillRect(-6,-2,12,3);c.restore()
    }
    // 3D Nose & Beard/Mustache
    sphere3D(c,4,1,4.5,4,shadeHex(skin,-12),ink)
    if(beard){
     c.beginPath();c.arc(2,6,18,.15,Math.PI-.15);c.fillStyle='#1e293b';c.fill();c.strokeStyle=ink;c.lineWidth=1.6;c.stroke()
    }
    if(props.skinTone%3!==0||beard||props.skinTone===2||props.skinTone===0){
     c.beginPath();c.moveTo(-8,6);c.quadraticCurveTo(3,2,16,6);c.quadraticCurveTo(4,12,-8,6);c.fillStyle='#0f172a';c.fill()
    }
    if(panic||ko){oval(c,4,14,6.5,4.5,ink);if(ko)oval(c,8,17,3.5,2.5,'#fb7185')}
    else{c.beginPath();c.arc(4,12,8,.1,Math.PI-.1);c.fillStyle='#fef3c7';c.fill();c.strokeStyle=ink;c.lineWidth=1.4;c.stroke()}
    if(p.face===faces[3])oval(c,-14,5,3,6,'#38bdf8')
   }
   c.restore()
  }})

  // Front Arm (side +1) + Colored 3D Smear Arc + Weapon/Prop
  queue.push({z:(shR.z+handR.z)/2-4,draw:()=>{
   if(attack&&phase>=.28&&phase<.85){
    c.save();c.strokeStyle=r.color;c.lineWidth=9;c.globalAlpha=.55
    c.beginPath();c.arc(torsoTop.x+16,torsoTop.y+8,44,-.95,.75);c.stroke()
    c.strokeStyle='#e0f2fe';c.lineWidth=3.5;c.beginPath();c.arc(torsoTop.x+16,torsoTop.y+8,42,-.7,.5);c.stroke()
    c.restore()
   }
   capsule3D(c,shR,elbR,9.5,8,cloth,ink)
   capsule3D(c,elbR,handR,8,7,skin,ink)
   sphere3D(c,handR.x,handR.y,8.5*handR.s,8.5*handR.s,skin,ink)
   // Held 3D-shaded prop at front hand
   c.save();c.translate(handR.x+6*handR.s,handR.y);c.scale(handR.s,handR.s)
   switch(props.heldPropType){
    case 1: // staff/weapon
     capsule3D(c,{x:0,y:6,z:0,s:1},{x:0,y:-38,z:0,s:1},3.5,2.5,props.skinTone===2?'#e2e8f0':'#38bdf8',ink)
     break
    case 2: // tablet/printer
     c.fillStyle=props.skinTone===3?'#38bdf8':'#94a3b8';c.strokeStyle=ink;c.lineWidth=2;c.fillRect(-10,-14,22,15);c.strokeRect(-10,-14,22,15)
     break
    case 3: // milk can/slate
     c.fillStyle='#f8fafc';c.strokeStyle=ink;c.lineWidth=2;c.fillRect(-4,-26,12,28);c.strokeRect(-4,-26,12,28)
     break
    case 4: // glyph
     c.font='20px sans-serif';c.fillText(FIGHTER_VISUALS[p.id].rigGlyph,-8,4)
     break
   }
   c.restore()
  }})

  // Sort back-to-front by Z depth and render!
  queue.sort((a,b)=>b.z-a.z)
  for(const item of queue)item.draw()
  c.restore()
}

function oval(c:Ink,x:number,y:number,rx:number,ry:number,color:string,line=0){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();if(line){c.lineWidth=line;c.strokeStyle='#0f172a';c.stroke()}
}