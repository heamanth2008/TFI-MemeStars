import {FP,STAGE_WIDTH} from '../engine/Constants'
import type {MatchSnapshot} from '../engine/Types'
export class CameraController{
 private center=1200;private zoom=1
 sample(s:MatchSnapshot){const [a,b]=s.fighters,gap=Math.abs(a.x-b.x)/FP
 const target=Math.max(.82,1-Math.max(0,gap-200)/2800)
 this.zoom+=(target-this.zoom)*.16
 const focus=s.fighters.find(f=>f.mode==='SUPER_FREEZE')
 const span=Math.max(850/this.zoom,gap+240),mid=focus?focus.x/FP:(a.x+b.x)/(2*FP)
 this.center+=(Math.max(span/2,Math.min(STAGE_WIDTH-span/2,mid))-this.center)*.18
 return {center:this.center,span}}
}
