import {Input as I,forward,back} from './InputBuffer'
import {FP} from './Constants'
import {profile} from './RosterData'
import type {MatchSnapshot,Slot} from './Types'
export const difficulties=['Junior Artist','Hero','Megastar','Final Boss'] as const
export function cpu(s:MatchSnapshot,slot:Slot,level:number){
 const f=s.fighters[slot],t=s.fighters[1-slot],range=Math.abs(t.x-f.x)/FP
 const toward=forward(f.facing),away=back(f.facing),beat=Math.floor(s.tick/(11-level*2))
 const choice=((Math.imul(beat+17,2654435761)>>>12)^s.round)%19
 if(t.move && range<155 && choice%5<=level && t.age<profile(t,t.move).startup+2)return away|(profile(t,t.move).isLow?I.Down:0)
 if(t.y>45*FP && range<165)return I.Down|I.Punch
 if(range>140){if(range>300 && choice%4===0)return I.SpecialSimple;return toward|(choice===1?I.Dash:0)}
 if(s.tick%(11-level*2)!==0)return choice%6===0?away:0
 if(level>=2 && (t.lock||t.move)){if(f.hype===100)return I.Super;if(f.hype>=50)return toward|I.Punch|I.Kick}
 return [I.Punch,I.Kick,I.Grab,toward|I.Punch,I.SpecialSimple,I.Down|I.Kick,I.Down|I.Punch,level===0?I.Taunt:I.Kick][choice%8]
}
