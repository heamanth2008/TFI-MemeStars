import {Simulation} from '../engine/Simulation'
import type {MatchSnapshot,Slot} from '../engine/Types'
export function checksum(s:MatchSnapshot){let hash=2166136261;const str=JSON.stringify(s);for(let i=0;i<str.length;i++)hash=Math.imul(hash^str.charCodeAt(i),16777619);return hash>>>0}
export class RollbackManager{
 private local=new Map<number,number>();private remote=new Map<number,number>();private used=new Map<number,number>();private saved=new Map<number,MatchSnapshot>()
 confirmed=0;rollback=0;private sent=-1
 constructor(readonly sim:Simulation,readonly slot:Slot,readonly delay:1|2=2){this.reset(sim.cloneSnapshot())}
 reset(snapshot:MatchSnapshot){this.sim.restoreSnapshot(snapshot);this.local.clear();this.remote.clear();this.used.clear();this.saved.clear();this.confirmed=snapshot.tick;this.sent=snapshot.tick
 for(let n=1;n<=this.delay;n++){this.remote.set(snapshot.tick+n,0);this.local.set(snapshot.tick+n,0);this.confirmed++}}
 receive(tick:number,mask:number){if(tick<=this.confirmed||tick>this.sim.state.tick+120)return
 this.remote.set(tick,mask);while(this.remote.has(this.confirmed+1))this.confirmed++
 const end=this.sim.state.tick,start=this.saved.get(tick)
 if(start&&this.used.get(tick)!==mask){this.rollback=end-tick+1;this.sim.restoreSnapshot(start);for(let t=tick;t<=end;t++)this.run(t)}}
 private run(tick:number){const remote=this.remote.get(tick)??this.used.get(tick-1)??0,local=this.local.get(tick)??0
 this.saved.set(tick,this.sim.cloneSnapshot());this.used.set(tick,remote)
 return this.slot===0?this.sim.step(local,remote):this.sim.step(remote,local)}
 advance(mask:number,send:(tick:number,mask:number)=>void){
 const tick=this.sim.state.tick+1,target=tick+this.delay
 if(this.sent<target){this.sent=target;this.local.set(target,mask);send(target,mask)}
 if(tick>this.confirmed+5 || this.sim.state.phase==='matchOver')return []
 const result=this.run(tick),expired=tick-100;for(const map of [this.saved,this.remote,this.local,this.used])map.delete(expired)
 return result}
 digest(tick:number){const s=this.saved.get(tick+1)??(this.sim.state.tick===tick?this.sim.state:null);return s?checksum(s):null}
}
