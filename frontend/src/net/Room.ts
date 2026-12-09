import type {GameEvent,MatchSnapshot} from '../engine/Types'
export class Room{
 socket:WebSocket;pc?:RTCPeerConnection;channel?:RTCDataChannel;seat=-1;code='';ping=0
 onStatus?:(text:string)=>void;onReady?:()=>void;onPacket?:(m:any)=>void;onWatch?:(s:{snap:MatchSnapshot;stage:number;palettes:number[];events:GameEvent[]})=>void;onEmoji?:(s:string)=>void
 private pending:RTCIceCandidateInit[]=[];private timer=0
 constructor(type:'create'|'join'|'watch',code:string){
 const roomCode=(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)||(type==='create'?'TF'+Math.floor(Math.random()*36**4).toString(36).padStart(4,'0').toUpperCase():'')
 const url=new URL('/rooms',location.href);url.protocol=location.protocol==='https:'?'wss:':'ws:';if(roomCode)url.searchParams.set('code',roomCode);this.socket=new WebSocket(url)
 this.socket.onopen=()=>this.signal({type,code:roomCode});this.socket.onerror=()=>this.onStatus?.('Room server unavailable')
 this.socket.onmessage=e=>{void this.handle(JSON.parse(e.data)).catch(()=>this.onStatus?.('Peer connection interrupted'))}
 this.socket.onclose=()=>this.onStatus?.('Room closed')}
 signal(m:unknown){if(this.socket.readyState===WebSocket.OPEN)this.socket.send(JSON.stringify(m))}
 send(m:unknown){if(this.channel?.readyState==='open')this.channel.send(JSON.stringify(m))}
 private peer(){if(this.pc)return this.pc
 const pc=this.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
 pc.onicecandidate=e=>{if(e.candidate)this.signal({type:'signal',data:{candidate:e.candidate.toJSON()}})}
 pc.ondatachannel=e=>this.bind(e.channel);return pc}
 private bind(ch:RTCDataChannel){clearInterval(this.timer);this.channel=ch;ch.onopen=()=>{this.onStatus?.('Connected');this.onReady?.();this.timer=window.setInterval(()=>this.send({type:'ping',now:performance.now()}),2000)}
 ch.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='ping')this.send({type:'pong',now:m.now});else if(m.type==='pong')this.ping=Math.round(performance.now()-m.now);else this.onPacket?.(m)}
 ch.onclose=()=>{clearInterval(this.timer);this.onStatus?.('Opponent disconnected')}}
 private async handle(m:any){if(m.type==='joined'){this.code=m.room;this.seat=m.seat;this.onStatus?.(this.seat>=2?'Spectating':'Waiting for opponent');return}
 if(m.type==='peer'&&m.seat===1&&this.seat===0){const pc=this.peer();this.bind(pc.createDataChannel('inputs',{ordered:true}));await pc.setLocalDescription(await pc.createOffer());this.signal({type:'signal',data:{sdp:pc.localDescription}})}
 if(m.type==='signal'){const pc=this.peer();if(m.data.sdp){await pc.setRemoteDescription(m.data.sdp);for(const c of this.pending.splice(0))await pc.addIceCandidate(c)
 if(m.data.sdp.type==='offer'){await pc.setLocalDescription(await pc.createAnswer());this.signal({type:'signal',data:{sdp:pc.localDescription}})}}
 if(m.data.candidate){if(pc.remoteDescription)await pc.addIceCandidate(m.data.candidate);else this.pending.push(m.data.candidate)}}
 if(m.type==='watchFrame')this.onWatch?.(m.data)
 if(m.type==='emoji')this.onEmoji?.(m.emoji)
 if(m.type==='error')this.onStatus?.(m.message)
 if(m.type==='left'&&m.seat<2){this.pc?.close();this.pc=undefined;this.onStatus?.('Opponent disconnected')}}
 close(){clearInterval(this.timer);this.channel?.close();this.pc?.close();this.socket.close()}
}
