import type {Ink} from './FighterRig'
export const stages=[
 ['rtc_x_roads','RTC X Roads','Single-screen theater','#38BDF8','#BAE6FD','#1E3A5F'],
 ['ramoji_set_99','Ramoji Film City','Set #99','#60A5FA','#E0F2FE','#312E81'],
 ['venky_express','Venky Express','Train compartment','#2DD4BF','#CCFBF1','#134E4A'],
 ['rayalaseema_crossroads','Rayalaseema','Sumo crossroads','#38BDF8','#FEF08A','#334155'],
 ['seshachalam_forest','Seshachalam','Red forest','#14B8A6','#A7F3D0','#1E3A3A'],
 ['charminar_street','Charminar','Night biryani street','#4F46E5','#38BDF8','#1E1B4B'],
 ['mahishmati_durbar','Mahishmati','Royal durbar','#0284C7','#BAE6FD','#1E3A5F'],
 ['audio_launch_stage','Audio Launch','Pre-release stage','#3B82F6','#C084FC','#1E1B4B'],
 ['telangana_secretariat','Telangana Secretariat','Tank Bund Sunset','#2563EB','#38BDF8','#1E293B'],
 ['ap_assembly_clash','AP Assembly','Assembly Clash Hall','#38BDF8','#E0F2FE','#1E3A5F'],
 ['amaravati_cyber','Amaravati Cyber','Cyber Boulevard','#0EA5E9','#BAE6FD','#1E293B']
] as const

const stageBitmaps=new Map<string,ImageBitmap>()
const stageRequested=new Set<string>()
function getStageBitmap(id:string):ImageBitmap|undefined{
 const hit=stageBitmaps.get(id)
 if(hit)return hit
 if(stageRequested.has(id))return undefined
 if(typeof fetch!=='function'||typeof createImageBitmap!=='function'||typeof location==='undefined'||location.protocol==='about:')return undefined
 stageRequested.add(id)
 const ext=id==='ap_assembly_clash'?'png':'jpg'
 void fetch(`/assets/stages/${id}.${ext}`).then(r=>r.ok?r.blob():null).then(b=>b?createImageBitmap(b):null).then(bmp=>{if(bmp)stageBitmaps.set(id,bmp)}).catch(()=>{})
 return undefined
}
function drawPhotoCover(c:Ink,bmp:ImageBitmap,x:number,y:number,w:number,h:number,panX:number){
 const scale=Math.max((w+80)/bmp.width,h/bmp.height)
 const dw=bmp.width*scale,dh=bmp.height*scale
 const dx=x+(w-dw)/2+Math.max(-40,Math.min(40,panX))
 const dy=y+(h-dh)/2
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 c.drawImage(bmp,dx,dy,dw,dh)
 const tint=c.createLinearGradient(0,y,0,y+h)
 tint.addColorStop(0,'rgba(14,165,233,0.12)')
 tint.addColorStop(0.7,'rgba(15,23,42,0.16)')
 tint.addColorStop(1,'rgba(15,23,42,0.42)')
 c.fillStyle=tint;c.fillRect(x,y,w,h)
 c.restore()
}
function poly(c:Ink,p:number[],color:string){c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function rect(c:Ink,x:number,y:number,w:number,h:number,color:string){c.fillStyle=color;c.fillRect(x,y,w,h)}
function circle(c:Ink,x:number,y:number,r:number,color:string){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function building(c:Ink,x:number,y:number,w:number,h:number,color:string){
 rect(c,x,y,w,h,color);rect(c,x-5,y-5,w+10,6,color);for(let i=8;i<w-8;i+=18)for(let j=10;j<h-5;j+=22)rect(c,x+i,y+j,8,13,'#e0f2fe88')
}
function palace(c:Ink,x:number,y:number,color:string){
 for(let i=-2;i<=2;i++){const h=i%2===0?82:53;building(c,x+i*37,y-h,25,h,color);poly(c,[x+i*37-3,y-h,x+i*37+12,y-h-24,x+i*37+28,y-h],color)}
 rect(c,x-65,y-40,140,40,color)
}
function car(c:Ink,x:number,y:number,color:string){
 poly(c,[x-54,y,x-53,y-22,x-39,y-40,x+23,y-40,x+37,y-22,x+57,y-17,x+56,y],color);rect(c,x-29,y-35,24,13,'#bae6fd');rect(c,x-1,y-35,23,13,'#7dd3fc');for(const a of [-33,34])circle(c,x+a,y,10,'#1e293b');rect(c,x+46,y-17,10,5,'#fef08a')
}
function flag(c:Ink,x:number,y:number,t:number,color:string){
 rect(c,x,y-72,4,72,'#f8fafc')
 const wave=Math.sin(t*.12+x*.02)*6
 poly(c,[x+4,y-70,x+46,y-63+wave,x+44,y-41+wave,x+4,y-45],color)
}
function crowdSigns(c:Ink,t:number,yBase:number){
 const signs=['JAI TFI!','THAGGEDHE LE!','VOTE FOR MEMES!','HOUSEFULL!']
 for(let i=0;i<16;i++){
  const sx=45+i*82,bob=Math.abs(Math.sin(t*.09+i*1.1))*7
  circle(c,sx,yBase-16-bob,10,'#0f172a')
  rect(c,sx-12,yBase-6-bob,24,22,'#1e293b')
  if(i%4===1||i%4===3){
   const label=signs[i%signs.length]
   const px=sx-38,py=yBase-46-bob
   rect(c,sx-1,py+18,2,16,'#e0f2fe')
   rect(c,px,py,76,20,'#f8fafc')
   c.strokeStyle='#0f172a';c.lineWidth=2;c.strokeRect(px,py,76,20)
   c.fillStyle='#0f172a';c.font='bold 8px sans-serif';c.textAlign='center';c.fillText(label,sx,py+13,72)
  }
 }
}
export function background(c:Ink,stage:number,t:number,cam:number,impact:number,alarm:boolean,twist:boolean,highJump=false,combo=0,ko=false){
 const [id,name,subtitle,sky,haze,shadow]=stages[stage]??stages[8]
 const g=c.createLinearGradient(0,0,0,530)
 g.addColorStop(0,sky)
 g.addColorStop(.58,haze)
 g.addColorStop(1,stage===8?'#E0F2FE':stage===9?'#FEF9C3':stage===10?'#E0F2FE':haze)
 c.fillStyle=g;c.fillRect(0,0,1280,720)

 const photo=getStageBitmap(id)
 if(photo){
  drawPhotoCover(c,photo,0,0,1280,503,-cam*.08)
  if(stage===8){flag(c,140,470,t,'#ec4899');flag(c,660,470,t,'#0ea5e9');flag(c,1120,470,t,'#10b981');crowdSigns(c,t,488)}
 }else{
 // Bright cool-sunlight aura & crisp solar disc
 circle(c,stage===8?640-cam*.04:1000-cam*.04,stage===8?175:165,stage===8?118:90,'#ffffff66')
 circle(c,stage===8?640-cam*.04:1000-cam*.04,stage===8?175:165,stage===8?70:54,'#fef08acc')

 c.save();c.translate(-cam*.08,0)
 for(let i=-3;i<22;i++)poly(c,[i*90-120,425,i*90+25,225+Math.sin(i*6.2+stage)*60,i*90+195,425],haze)
 for(let i=-2;i<23;i++)building(c,i*81,305+Math.cos(i*2)*31,70,145,shadow+'99')
 c.restore()

 c.save();c.translate(-cam*.15,stage===2?Math.sin(t*.18)*2:0);if(stage===1)c.rotate(Math.sin(t*.8)*impact*.0006)
 if(stage===0||stage===1||stage===5){
  for(let i=-1;i<8;i++){const x=i*236;building(c,x,270+i%2*15,208,225,shadow);palace(c,x+95,277,shadow);rect(c,x+12,325,184,54,'#38bdf8');rect(c,x+15,328,178,48,'#0f172a');c.fillStyle='#fef08a';c.textAlign='center';c.font='bold 22px Georgia';c.fillText(stage===0?'SRI CINEMA':stage===1?'SET  99':'IRANI CHAI',x+104,359)}
  if(stage===1){c.save();c.translate(540,highJump?113:53);c.rotate(.18);rect(c,0,0,270,5,'#334155');rect(c,255,-8,36,16,'#0f172a');c.restore()}
  if(stage===5){for(let i=0;i<40;i++)circle(c,i*40,209+32*Math.sin(i*.25),4,'#67e8f9');car(c,290,489,combo>=5?'#fef08a':'#38bdf8')}
 }else if(stage===2){
  for(let i=-1;i<7;i++){const x=i*295;rect(c,x,175,275,205,'#334155');rect(c,x+10,186,255,177,'#bae6fd');for(let j=0;j<4;j++)poly(c,[x+8,360,x+10+((j*75+t*1.5)%220),221,x+265,360],'#34d399');rect(c,x+131,183,7,182,'#475569');rect(c,x-3,388,282,65,'#1e3a5f');rect(c,x+25,156,100,17,'#ef4444');rect(c,x+138,152+impact,85,21,'#38bdf8')}
 }else if(stage===3){for(let i=0;i<4;i++)car(c,175+i*280,444-Math.abs(Math.sin(t*.5))*impact*2,i%2?'#f8fafc':'#38bdf8')}
 else if(stage===4){for(let i=-1;i<30;i++){let x=i*71;rect(c,x,160,16,325,shadow);poly(c,[x-70,273,x+6,89+i%4*22,x+82,273],shadow);for(let j=0;j<3;j++)rect(c,x-20,451+j*9,105,8,'#0f766e')}if(alarm)rect(c,0,0,1500,500,t%40<20?'#f43f5e3d':'#38bdf844')}
 else if(stage===6){for(let i=-1;i<10;i++){let x=i*179;building(c,x,146,44,350,shadow);rect(c,x-12,130,68,25,'#38bdf8');poly(c,[x+48,404,x+57,twist?300:358,x+68,404],'#fef08a')}palace(c,650,393,'#e2e8f0');c.font='120px serif';c.fillText('♉',643,313)}
 else if(stage===7){rect(c,280,118,730,263,'#0f172a');rect(c,291,129,708,240,'#1e3a8a');for(let j=0;j<24;j++)rect(c,291+j*30,229+Math.sin(t*.08+j)*33,16,88,'#38bdf8');for(let j=0;j<8;j++)poly(c,[j*180,95,j*180+130,411,j*180+220,411],'#67e8f936')}
 else if(stage===8){
  // Telangana Secretariat & Tank Bund Bright Cool Horizon
  rect(c,0,395,1280,96,'#0ea5e988')
  for(let w=0;w<18;w++)rect(c,40+w*70+Math.sin(t*.04+w)*8,415+(w%3)*18,46,4,'#e0f2feaa')
  // Buddha statue silhouette on Tank Bund island
  rect(c,920,388,74,20,'#1e293b');poly(c,[938,388,957,282,976,388],'#1e293b');circle(c,957,274,14,'#1e293b')
  // Bright Ivory Secretariat Palace with golden-cyan dome
  rect(c,180,255,440,185,'#f8fafc');rect(c,170,245,460,16,'#38bdf8')
  for(let p=0;p<9;p++)rect(c,200+p*48,268,18,162,'#cbd5e1')
  poly(c,[340,245,400,152,460,245],'#facc15');circle(c,400,148,14,'#fef9c3')
  rect(c,386,122,28,26,'#38bdf8')
  // Waving vibrant flags
  flag(c,140,470,t,'#ec4899');flag(c,660,470,t,'#0ea5e9');flag(c,1120,470,t,'#10b981')
  crowdSigns(c,t,488)
 }
 else if(stage===9){
  // AP Assembly Clash Hall (Bright Cool Marble & Gold)
  rect(c,0,120,1280,370,'#1e3a5f')
  rect(c,70,155,1140,320,'#e2e8f0')
  for(let p=0;p<8;p++)rect(c,110+p*148,160,26,315,'#94a3b8')
  rect(c,510,285,260,190,'#1e293b');rect(c,495,274,290,18,'#38bdf8')
  circle(c,640,235,34,'#facc15');rect(c,610,260,60,10,'#0284c7')
  if(ko||impact>4){const ring=Math.sin(t*.9)*8;circle(c,640+ring,235,16,'#fef9c3')}
  if(impact>2||combo>=2){for(let b=0;b<16;b++){rect(c,(b*97+t*4)%1260,(b*59+t*3)%440,22,13,'#f8fafc')}}
 }
 else{
  // Amaravati Cyber Boulevard (Crisp Bright Ice-Blue Skyline)
  for(let i=0;i<10;i++){
   const bx=30+i*128,bh=190+(i%3)*70
   rect(c,bx,480-bh,96,bh,'#0284c7')
   rect(c,bx+6,486-bh,84,bh-12,'#bae6fd88')
   poly(c,[bx,480-bh,bx+48,430-bh,bx+96,480-bh],'#e0f2fe')
  }
  const active=combo>=3||impact>2
  for(const bx of [190,820]){
   rect(c,bx,195,270,96,'#0f172a');c.strokeStyle=active?'#22d3ee':'#38bdf8';c.lineWidth=4;c.strokeRect(bx,195,270,96)
   c.fillStyle=active?'#fef08a':'#67e8f9';c.font='bold 20px monospace';c.textAlign='center'
   c.fillText(combo>=3?`HYPER VISION ${combo}X!`:'VISION 2099 BLVD',bx+135,250,250)
  }
  flag(c,95,485,t,'#facc15');flag(c,1165,485,t,'#38bdf8')
 }
 c.restore()
 }

 // Bright Cool 3D Perspective Arena Floor
 rect(c,0,489,1280,14,'#38bdf8')
 const floor=c.createLinearGradient(0,503,0,720)
 floor.addColorStop(0,'#475569')
 floor.addColorStop(.5,'#334155')
 floor.addColorStop(1,'#0f172a')
 c.fillStyle=floor;c.fillRect(0,503,1280,217)
 for(let i=-8;i<19;i++)poly(c,[640+i*84-cam*.2,503,638+i*161-cam*.4,720,646+i*161-cam*.4,720],'#7dd3fc38')
 for(const y of [526,569,642])rect(c,0,y,1280,2,'#bae6fd44')
 poly(c,[520,508,760,508,820,545,460,545],'#38bdf833')

 // Ambient floating cool-luminous dust / spark particles
 for(let d=0;d<16;d++){
  const dx=(d*89+t*(0.7+(d%3)*0.3))%1280
  const dy=90+((d*67+Math.sin(t*0.03+d)*45)%390)
  circle(c,dx,dy,d%2?2.4:1.5,'#e0f2fe99')
 }
 if(stage===0 && impact)for(let j=0;j<36;j++)rect(c,(j*79+t*3)%1280,(j*67+t*4)%520,7,3,j%2?'#38bdf8':'#fef08a')
 return name+' · '+subtitle
}
