import {createServer} from 'node:http'
import {randomInt} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {resolve,extname,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {WebSocketServer,WebSocket} from 'ws'
import {api} from './leaderboard-api.js'
const root=fileURLToPath(new URL('../../frontend/dist/',import.meta.url))
const mime:Record<string,string>={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ogg':'audio/ogg','.mp3':'audio/mpeg','.webmanifest':'application/manifest+json'}
const server=createServer(async(req,res)=>{try{if(await api(req,res))return
 const pathname=decodeURIComponent(new URL(req.url??'/','http://localhost').pathname)
 const file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname))
 if(!file.startsWith(resolve(root)+sep)){res.writeHead(403).end();return}
 const bytes=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream'});res.end(bytes)
 }catch{res.writeHead(404).end()}})
const wss=new WebSocketServer({server,path:'/rooms',maxPayload:131072})
interface Member{ws:WebSocket;seat:number;lastEmoji:number}
const rooms=new Map<string,Member[]>()
function send(ws:WebSocket,message:unknown){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(message))}
wss.on('connection',ws=>{let room='',member:Member|undefined
 ws.on('error',()=>ws.close());ws.on('message',raw=>{try{const m=JSON.parse(raw.toString())
 if(!member){if(!['create','join','watch'].includes(m.type))return
 if(m.type==='create'){const keys=['PUSHPA','SIMHAM','BOONDI','INDRA1','CHARY1'];room=keys.find(k=>!rooms.has(k))??'';while(!room||rooms.has(room))room='TF'+randomInt(36**4).toString(36).padStart(4,'0').toUpperCase();rooms.set(room,[])}
 else room=String(m.code).toUpperCase()
 const peers=rooms.get(room);if(!peers){send(ws,{type:'error',message:'Room not found'});return}
 const seat=m.type==='watch'?([2,3,4,5].find(n=>!peers.some(p=>p.seat===n))??-1):([0,1].find(n=>!peers.some(p=>p.seat===n))??-1)
 if(seat<0){send(ws,{type:'error',message:'Room is full'});return}
 member={ws,seat,lastEmoji:0};peers.push(member);send(ws,{type:'joined',room,seat});for(const p of peers)if(p!==member)send(p.ws,{type:'peer',seat});return
 }
 const peers=rooms.get(room)??[]
 if(m.type==='signal'&&member.seat<2){const dest=peers.find(p=>p.seat===1-member!.seat);if(dest)send(dest.ws,{type:'signal',data:m.data})}
 if(m.type==='watchFrame'&&member.seat===0)for(const p of peers.filter(p=>p.seat>=2))send(p.ws,{type:'watchFrame',data:m.data})
 if(m.type==='emoji' && ['🔥','🎬','👏','😂'].includes(m.emoji)&&Date.now()-member.lastEmoji>=1000){member.lastEmoji=Date.now();for(const p of peers)send(p.ws,{type:'emoji',emoji:m.emoji})}
 }catch{send(ws,{type:'error',message:'Invalid room message'})}})
 ws.on('close',()=>{const peers=rooms.get(room);if(!peers||!member)return;const left=peers.filter(p=>p!==member);if(!left.length)rooms.delete(room);else rooms.set(room,left);for(const p of left)send(p.ws,{type:'left',seat:member.seat})})})
server.listen(Number(process.env.PORT??4180),process.env.HOST??'127.0.0.1')
