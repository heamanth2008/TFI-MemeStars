import {drawFighter,type Ink} from './FighterRig'
import {FIGHTER_VISUALS,type Prop} from './FighterVisuals'
import {roster} from '../engine/RosterData'
import type {FighterId,GameEvent,MatchSnapshot} from '../engine/Types'
const propPaths:Record<Prop,[string,string][]> = {
 chair:[['M-23 -30 H16 V0 H-23Z','#bf8753'],['M-23 -25 L14 -5 M14 -26 -22 -4','none'],['M-26 4 H23 V9 H-26Z','#c9955d'],['M-20 9 L13 44 M17 9 -18 44 M-20 -33 V5 M17 -32 V6','none']],
 car:[['M-49 16 L-49 -7 -34 -29 21 -29 35 -10 51 -6 51 16Z','#c2473f'],['M-31 -23 H-7 V-9 H-39Z M0 -23 H17 L27 -9 H0Z','#98c5be'],['M-43 16 A11 11 0 1 0 -21 16 A11 11 0 1 0 -43 16 A11 11 0 1 0 -43 16','#312c33']],
 log:[['M-39 -12 L31 -14 Q49 0 33 16 L-40 13 Q-50 0 -39 -12Z','#b5653f'],['M25 -14 Q45 -12 45 2 Q42 20 29 16 Q17 7 25 -14Z','#edaf69'],['M-39 -6 L16 -8 M-35 5 L18 6','none']],
 rifle:[['M-49 8 L-16 -8 32 -10 58 -11 58 -6 24 -3 9 2 1 19 -10 15 -6 3 -39 22Z','#4d4a48'],['M0 -18 H22 V-13 H0Z','#728180']],
 mace:[['M-3 38 L-3 -20 3 -20 4 38Z','#b87f43'],['M-18 -22 Q-24 -39 -6 -45 L0 -53 6 -46 Q25 -40 19 -23 L7 -16 -8 -16Z','#f4c553']],
 mic:[['M-5 32 L-8 -7 7 -9 5 32Z','#795e57'],['M-12 -12 Q-21 -32 -3 -37 Q15 -39 16 -22 Q16 -10 4 -6Z','#cfc6ae']],
 pillar:[['M-24 -49 H24 V-38 H19 V40 H26 V50 H-26 V40 H-19 V-38 H-24Z','#cbab7d'],['M-11 -31 V32 M0 -31 V32 M11 -31 V32','none']],
 veena:[['M-40 16 Q-53 -8 -31 -17 Q-16 -24 -7 -7 L28 -30 36 -26 0 4 Q12 22 -4 29 Q-24 38 -40 16Z','#c98040'],['M-25 12 L32 -27','none']],
 auto:[['M-44 17 L-41 -19 -30 -31 20 -31 28 -4 41 5 45 18Z','#bd9139'],['M-33 -22 H-9 V-2 H-35Z M-3 -22 H16 L22 -3 H-3Z','#73a59b'],['M-44 8 H27 L40 16 H-42Z','#4b856b'],['M-36 18 A9 9 0 1 0 -18 18 A9 9 0 1 0 -36 18 A9 9 0 1 0 -36 18','#302933']],
 banana:[['M-38 -15 Q5 28 28 -21 L35 -26 Q32 21 7 27 Q-19 34 -38 -9Z','#fada58']],
 printer:[['M-25 -19 H21 V0 H-25Z','#fbebcb'],['M-35 -5 H31 L38 8 32 24 H-34 L-38 9Z','#657487'],['M-23 9 H22 L16 31 H-29Z','#eee2c5']],
 pot:[['M-41 -11 Q-37 34 -4 37 Q30 42 41 -11Z','#bb7951'],['M-43 -14 Q-5 -28 43 -14 Q35 0 -1 0 Q-40 0 -43 -14Z','#e7af4d']],
 slate:[['M-34 -15 H34 V26 H-34Z','#403940'],['M-36 -21 L30 -39 33 -29 -33 -11Z','#eee0c4'],['M-23 -27 L-16 -20 M-4 -32 L4 -26 M16 -37 L24 -31 M-25 0 H24 M-25 12 H8','none']],
 reel:[['M-37 0 A37 37 0 1 0 37 0 A37 37 0 1 0 -37 0Z','#d5a34a'],['M-20 -9 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M7 -9 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M-6 15 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0','#514653']],
 axe:[['M-3 36 L-5 -33 3 -39 5 35Z','#b27b48'],['M0 -34 Q17 -31 23 -46 L28 -24 Q20 -11 0 -18Z','#b4bcb3']],
 bag:[['M-13 -13 V-21 Q0 -29 12 -20 V-13','none'],['M-30 -15 H30 L32 15 26 23 H-28 L-33 14Z','#b94b42'],['M-16 -14 V22 M16 -14 V22','none']],
 note:[['M-35 -15 H35 V15 H-35Z','#d4a85a'],['M-27 -9 H27 V9 H-27Z','#e2bd78']],
 ladle:[['M-2 33 L-2 -20 H2 L3 33Z','#bc985b'],['M-15 -29 Q-15 -47 0 -49 Q15 -46 15 -28 Q11 -17 0 -15 Q-13 -17 -15 -29Z','#d9bd75']],
 bull:[['M-47 6 L-44 -16 -31 -23 -17 -17 6 -20 14 -30 25 -26 38 -29 46 -43 44 -24 36 -16 42 -11 32 -5 20 -9 17 9 9 29 3 29 4 7 -22 6 -27 28 -34 29 -34 6 -44 16Z','#d8ac57']],
 chappal:[['M-20 -5 Q-9 -12 10 -10 Q25 -10 26 -1 Q26 7 7 9 Q-18 15 -23 8 Q-27 1 -20 -5Z','#a5714e'],['M-8 3 L8 -7 16 2','none']]
}
const paths=new Map<string,Path2D>()
export function prop(c:Ink,kind:Prop,x:number,y:number,size:number,angle=0){c.save();c.translate(x,y);c.scale(size,size);c.rotate(angle);c.lineJoin='round';c.lineCap='round';c.lineWidth=3;c.strokeStyle='#392b32';for(const [d,color] of propPaths[kind]){let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}if(color!=='none'){c.fillStyle=color;c.fill(p)}c.stroke(p)}c.restore()}
export function specialProp(c:Ink,id:FighterId,x:number,y:number,size:number,a:number){prop(c,FIGHTER_VISUALS[id].specialProp,x,y,size,a)}
export function sceneryGags(c:Ink,s:MatchSnapshot,stage:number,events:GameEvent[],tick:number){
  const hit=events.findLast(e=>e.type==='hit'),superEvent=events.findLast(e=>e.type==='super'),age=tick-(hit?.tick??-1000)
  if(stage===0){for(const [i,f] of s.fighters.entries()){c.save();c.globalAlpha=.78;c.translate(i?1120:178,478);c.scale(i?-1.1:1.1,1.1);drawFighter(c,{id:f.id,tick:0,action:'TAUNT',face:'SMUG_SARCASTIC'});c.restore()}
  const wave=age<20||!!superEvent?Math.sin(tick*.4)*5:0;for(let j=0;j<40;j++){c.fillStyle=j%2?'#e4a743':'#bd6048';c.beginPath();c.arc(j*34,303+Math.abs(Math.sin(j*.28))*27+wave,6,0,7);c.fill()}}
  if(stage===1&&s.phase!=='fight'){c.fillStyle='#ffd78e55';c.beginPath();c.moveTo(500,0);c.lineTo(930,518);c.lineTo(480,518);c.fill();c.fillStyle='#fff1c2';c.font='italic bold 49px Georgia';c.fillText('CUT!',700,210)}
  if(stage===3||stage===4){for(let i=0;i<22;i++){const x=(i*91+tick*(stage===3?3:1))%1320,y=490-(i*37+tick*.6)%136;c.fillStyle=stage===3?'#e3a17077':'#ffb35fbb';c.fillRect(x,y,stage===3?12:3,3)}}
  if(stage===5){prop(c,'pot',1020,434,.62);for(let i=0;i<4;i++){c.strokeStyle='#f4dfc281';c.beginPath();c.moveTo(1010+i*5,417);c.quadraticCurveTo(1002+Math.sin(tick*.08+i)*8,397,1012+i*4,380);c.stroke()}}
  if(stage===6)prop(c,'bull',675,310,2.6)
  if(stage===7 && hit?.cue==='MIND BLOCK!'&&age<4){c.fillStyle='#fff9ddaa';c.fillRect(0,0,1280,720)}
  if(s.round>=2 && s.fighters.some(f=>f.id==='ticket_titan')){for(let j=0;j<18;j++){c.fillStyle='#ff8c3366';c.beginPath();c.moveTo(j*83,503);c.quadraticCurveTo(j*83+6,455,j*83+28,445-25*Math.sin(tick*.12+j));c.lineTo(j*83+48,503);c.fill()}if(hit&&age<48&&hit.move!=='punch')for(let j=0;j<9;j++)prop(c,'note',190+j*112,130+age*5+Math.sin(j)*46,.52,age*.04+j)}
}
export function finishFx(c:Ink,s:MatchSnapshot,events:GameEvent[],x:(n:number)=>number,t:number){
  const activation=events.findLast(e=>e.type==='super'),live=s.fighters.findIndex(f=>f.move==='super'),slot=live>=0?live:activation?.actor
  if(slot===undefined)return
  const f=s.fighters[slot],r=roster[f.id],age=t-(activation?.tick??t-55),target=x(s.fighters[1-slot].x)
  if(age<22){c.save();c.fillStyle='#22172385';c.fillRect(0,0,1280,720);c.translate(slot?990:270,352);c.rotate(-.075)
  c.fillStyle=r.color;c.fillRect(-196,-103,392,191);c.strokeStyle='#f7dc98';c.lineWidth=5;c.strokeRect(-190,-98,380,180)
  c.save();c.beginPath();c.rect(-190,-97,380,180);c.clip();c.translate(-112,182);c.scale(1.75,1.75);drawFighter(c,{id:f.id,face:'DETERMINED_RAGE',action:'TAUNT',tick:t});c.restore();c.fillStyle='#fff1cc';c.textAlign='center';c.font='bold italic 23px Georgia';c.fillText(r.name,52,26,220);c.restore()}
  if(live>=0&&f.mode==='SUPER_ACTIVE'){
  const p=Math.min(1,f.age/(r.moves.super.startup+r.moves.super.active)),att=x(f.x),id=r.index,vis=FIGHTER_VISUALS[f.id]
  const count=vis.finaleCount
  for(let j=0;j<count;j++){const progress=(p+j/count)%1,px=att+(target-att)*progress+Math.sin(j)*32,py=330-100*Math.sin(progress*Math.PI)+65*progress
  prop(c,vis.finaleProp,px,py,1.1+.6*p,(id===3?-.15:p*3+j*.4))}
  if(id===3||id===9){c.strokeStyle=id===3?'#ffdb69':'#fb67c9';c.lineWidth=8;c.beginPath();c.moveTo(att,414);c.lineTo(target,336);c.stroke()}
  if(id===7||id===1){for(let j=0;j<3;j++){c.strokeStyle='#ffda76aa';c.lineWidth=6;c.beginPath();c.ellipse(target,557,35+(t*4+j*50)%170,12+j*5,0,0,7);c.stroke()}}
  if(id===10||id===9){c.fillStyle='#fff1ce';c.textAlign='center';c.font='bold 18px monospace';c.fillText(id===10?'SENT TO HR!':'BUDGET EXCEEDED',target,279)}
  }}
interface Spark {
  x: number
  y: number
  angle: number
  len: number
  alpha: number
  color: string
}
const SPARK_POOL: Spark[] = Array.from({ length: 128 }, () => ({
  x: 0,
  y: 0,
  angle: 0,
  len: 0,
  alpha: 0,
  color: '#ffe394',
}))

export function impactFx(c: Ink, s: MatchSnapshot, events: GameEvent[], x: (n: number) => number, t: number) {
  let count = 0
  for (const e of events) {
    const age = t - e.tick
    if (age < 0 || age > 28 || e.type !== 'hit') continue
    const f = s.fighters[1 - e.actor]
    const cx = x(f.x)
    const cy = 420 - f.y / 16
    for (let j = 0; j < 14 && count < SPARK_POOL.length; j++) {
      const a = (j * 6.283) / 14 + (e.seed % 10) * 0.1
      const d = 12 + age * (2 + (j % 4))
      const sp = SPARK_POOL[count++]
      sp.x = cx + Math.cos(a) * d
      sp.y = cy + Math.sin(a) * d
      sp.angle = a
      sp.len = 12 - age * 0.28
      sp.alpha = 1 - age / 29
      sp.color = j % 2 ? '#ffe394' : '#fffcda'
    }
    if (e.move === 'sweep') {
      for (let j = 0; j < 2; j++) prop(c, 'chappal', cx + (j ? 1 : -1) * age * 4, 540 - Math.sin((age / 28) * Math.PI) * 150, 0.8, age * 0.25)
    }
  }
  for (let i = 0; i < count; i++) {
    const sp = SPARK_POOL[i]
    c.save()
    c.translate(sp.x, sp.y)
    c.rotate(sp.angle)
    c.globalAlpha = sp.alpha
    c.fillStyle = sp.color
    c.fillRect(0, 0, sp.len, 3)
    c.restore()
  }
}