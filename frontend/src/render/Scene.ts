import {drawFighter,expression,type Ink} from './FighterRig'
import {FIGHTER_VISUALS} from './FighterVisuals'
import {finishFx,impactFx,sceneryGags,specialProp} from './VfxManager'
import {background} from './StageRenderer'
import {FP} from '../engine/Constants'
import {body,world} from '../engine/Hitbox'
import {profile,roster} from '../engine/RosterData'
import type {MatchSnapshot,GameEvent} from '../engine/Types'
export interface SceneFrame {
  state:MatchSnapshot
  stage:number
  events:GameEvent[]
  palettes:number[]
  boxes:boolean
  camera?:{span:number;center:number}
  skipRigs?:boolean[]
  endAge?:number
  subtitle?:string
  talking?:[number,number]
  speech?:[string|undefined,string|undefined]
}
function drawSpeechBubble(c:Ink,anchorX:number,anchorY:number,text:string){
  c.save()
  c.font='bold 14px Georgia'
  const maxWidth=290
  const words=text.split(' ')
  const lines:string[]=[]
  let current=''
  for(const word of words){
   const probe=current?`${current} ${word}`:word
   if(c.measureText(probe).width>maxWidth-24&&current){lines.push(current);current=word}
   else current=probe
  }
  if(current)lines.push(current)
  const widest=Math.min(maxWidth-24,Math.max(...lines.map(l=>c.measureText(l).width),70))
  const bw=widest+26
  const bh=lines.length*18+16
  const bx=Math.min(1260-bw,Math.max(20,anchorX-bw/2))
  const by=Math.min(500-bh,Math.max(76,anchorY-bh))
  c.fillStyle='#fff6dc'
  c.strokeStyle='#111111'
  c.lineWidth=3
  c.beginPath()
  c.roundRect(bx,by,bw,bh,10)
  c.fill()
  c.stroke()
  const tailX=Math.min(bx+bw-16,Math.max(bx+16,anchorX))
  c.beginPath()
  c.moveTo(tailX-8,by+bh-1)
  c.lineTo(tailX,by+bh+13)
  c.lineTo(tailX+10,by+bh-1)
  c.closePath()
  c.fill()
  c.stroke()
  c.fillStyle='#1f1622'
  c.textAlign='center'
  c.textBaseline='middle'
  lines.forEach((line,idx)=>c.fillText(line,bx+bw/2,by+17+idx*18,maxWidth-20))
  c.restore()
}
export function drawScene(c:Ink,frame:SceneFrame){
  const {state:s,stage,events,palettes,boxes}=frame,t=s.tick
  const [a,b]=s.fighters,span=frame.camera?.span??Math.max(850,Math.abs(a.x-b.x)/FP+300),zoom=1280/span,center=frame.camera?.center??Math.max(span/2,Math.min(2400-span/2,(a.x+b.x)/(2*FP))),x=(v:number)=>640+(v/FP-center)*zoom
  const impact=events.findLast(e=>e.type==='hit'),age=t-(impact?.tick??-100),shake=age<12?(1-age/12)*((impact?.move==='punch'?2:impact?.move==='kick'?6:12)):0
  const ko=events.findLast(e=>e.type==='round'),endAge=ko?(frame.endAge??t-ko.tick):1000
  c.save();c.translate(Math.sin(t*1.8)*shake,Math.cos(t)*shake*.5)
  background(c,stage,t,center-1200,shake,s.time>0&&s.time<900,s.fighters.some(f=>f.twist>0),s.fighters.some(f=>f.y>70*FP),Math.max(a.combo,b.combo),s.phase!=='fight')
  sceneryGags(c,s,stage,events,t)
  if(stage===7){c.save();c.globalAlpha=.55;c.translate(620,368);c.scale(1.4,1.4);drawFighter(c,{id:a.id,face:expression(a),tick:t,action:a.mode,palette:palettes[0],talking:frame.talking?.[0]});c.restore()}
  for(const [i,f] of s.fighters.entries()){
  const px=x(f.x),py=568-f.y/FP*zoom,m=f.move&&profile(f,f.move)
  c.fillStyle='#1a111766';c.beginPath();c.ellipse(px,572,46*zoom,10*zoom,0,0,7);c.fill()
  c.save();c.translate(px,py);if(f.mode==='KO')c.rotate(-f.facing*Math.min(.55,endAge*.25*.028));c.scale(f.facing*zoom,zoom)
  const pose={id:f.id,tick:t,face:expression(f),action:f.mode,move:f.move,palette:palettes[i],phase:m?f.age/(m.startup+m.active):0,talking:frame.talking?.[i]}
  if(f.twist||f.rage||(s.round>=2&&f.id==='ticket_titan')){for(let j=0;j<7;j++){c.fillStyle='#ffd65985';c.beginPath();c.ellipse((j-3)*11,-((t*3+j*21)%112),5,16,0,0,7);c.fill()}}
  if(m && f.age>=m.startup && f.age<m.startup+m.active){c.save();c.globalAlpha=.24;c.translate(-18,1);drawFighter(c,pose);c.restore()}
  c.save();if(!frame.skipRigs?.[i])drawFighter(c,pose);if(age<4 && impact?.actor!==i){c.globalCompositeOperation='lighter';c.globalAlpha=.38;drawFighter(c,pose)}c.restore()
  if(f.mode==='DIZZY_STUN'){c.font='bold 12px monospace';c.fillStyle='#ffe68c';c.fillText('404 BRAIN NOT FOUND',-59,-187);for(let j=0;j<3;j++)c.fillText(['🍘','🌶','★'][j],Math.sin(t*.1+j*2)*28,-168+Math.cos(t*.1+j*2)*6)}
  c.restore()
  if(boxes){const hit=m && f.age>=m.startup && f.age<m.startup+m.active?m.hitboxes:[];for(const [j,box] of [body,...hit].entries()){const h=world(f,box);c.fillStyle=j?'#ff515455':'#74f8ae44';c.strokeStyle=j?'#ff6052':'#87ffc0';c.fillRect(x(h.x),568-(h.y+h.h)/FP*zoom,h.w/FP*zoom,h.h/FP*zoom);c.strokeRect(x(h.x),568-(h.y+h.h)/FP*zoom,h.w/FP*zoom,h.h/FP*zoom)}}
  }
  for(const e of [...s.traps,...s.projectiles]){c.save();c.translate(x(e.x),555-e.y/FP*zoom);c.rotate(e.vx?t*.15:0);c.font='36px sans-serif';c.textAlign='center';const glyph=FIGHTER_VISUALS[e.source??s.fighters[e.owner].id].glyph;c.fillStyle='#ffce58';if(e.vx)specialProp(c,e.source??s.fighters[e.owner].id,0,0,.63,0);else c.fillText(glyph,0,0);c.restore()}
  impactFx(c,s,events,x,t);finishFx(c,s,events,x,t)
  const ev=events.findLast(e=>e.type!=='start'&&e.type!=='PLAY_MOVE_VOICE'&&t-e.tick<34)
  if(ev){const i=ev.actor,xx=x(s.fighters[1-i].x),yy=320; c.save();c.translate(Math.min(1080,Math.max(200,xx)),yy);c.rotate(-.10)
  const spring=Math.min(1.22,.72+(t-ev.tick)*.12);c.scale(spring,spring)
  if(ev.type==='hit'){c.fillStyle='#ffe09a';c.beginPath();for(let j=0;j<22;j++){let r=j%2?28:66+(j%3)*10,ang=j*Math.PI/11;c.lineTo(Math.cos(ang)*r,Math.sin(ang)*r)}c.closePath();c.fill()}
  c.textAlign='center';c.font='italic 900 38px Arial';c.lineWidth=6;c.strokeStyle='#33232d';c.strokeText(ev.cue,0,0,430);c.fillStyle='#fff2bb';c.fillText(ev.cue,0,0,430);c.restore()}
  const activeSuper=s.fighters.find(f=>f.move==='super');const cut=events.findLast(e=>e.type==='super'&&(t-e.tick<55||activeSuper))??(activeSuper?{tick:t-25,cue:roster[activeSuper.id].ultimate}:undefined)
  if(cut){const bar=Math.min(92,(t-cut.tick+1)*9);c.fillStyle='#181420';c.fillRect(0,0,1280,bar);c.fillRect(0,720-bar,1280,bar);c.fillStyle='#ffdb86';c.font='italic bold 26px Georgia';c.textAlign='center';c.fillText(cut.cue,640,700,1160)}
  if(ko && endAge<4){c.save();c.globalCompositeOperation='difference';c.fillStyle='#e2e8f0';c.fillRect(0,0,1280,720);c.restore();c.fillStyle='#1d1a2466';for(let y=0;y<720;y+=10)for(let xx=0;xx<1280;xx+=10)c.fillRect(xx+(y%20?5:0),y,2,2)}
  if(s.phase!=='fight'){c.textAlign='center';c.font='italic 900 72px Georgia';c.strokeStyle='#432839';c.lineWidth=8;c.strokeText('BLOCKBUSTER K.O.!',640,259);c.fillStyle='#ffe09a';c.fillText('BLOCKBUSTER K.O.!',640,259)}
  // Comic Speech Bubbles anchored cleanly above each speaking fighter
  for(const [i,f] of s.fighters.entries()){
   const line=frame.speech?.[i]
   if(line)drawSpeechBubble(c,x(f.x),568-f.y/FP*zoom-178*zoom,line)
  }
  c.restore()
  if(frame.subtitle){c.save();c.font='bold 16px Georgia';c.textAlign='center';c.textBaseline='middle';const w=Math.min(760,c.measureText(frame.subtitle).width)+28,h=30,sx=640-w/2,sy=cut?604:624;c.fillStyle='#281e29d4';c.fillRect(sx,sy,w,h);c.strokeStyle='#ffd18e55';c.lineWidth=1.5;c.strokeRect(sx,sy,w,h);c.fillStyle='#fff0cc';c.fillText(frame.subtitle,640,sy+h/2,760);c.restore()}
  c.fillStyle='#ffefd4';c.textAlign='right';c.font='bold 13px monospace';c.fillText('TFI MEMESTARS',1258,704)
}