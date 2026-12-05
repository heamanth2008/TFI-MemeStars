import {Input as I,forward} from '../engine/InputBuffer'
import type {Facing} from '../engine/Types'
export const bindings:Record<string,[number,I]>={KeyA:[0,I.Left],KeyD:[0,I.Right],KeyW:[0,I.Up],KeyS:[0,I.Down],KeyJ:[0,I.Punch],KeyK:[0,I.Kick],KeyI:[0,I.Grab],KeyT:[0,I.Taunt],KeyL:[0,I.Super],Space:[0,I.Super],ShiftLeft:[0,I.Dash],ArrowLeft:[1,I.Left],ArrowRight:[1,I.Right],ArrowUp:[1,I.Up],ArrowDown:[1,I.Down],Numpad1:[1,I.Punch],Numpad2:[1,I.Kick],Numpad3:[1,I.Grab],Numpad0:[1,I.Super],Numpad5:[1,I.Taunt],ShiftRight:[1,I.Dash],KeyU:[1,I.Punch],KeyO:[1,I.Grab],KeyP:[1,I.Super],BracketLeft:[1,I.Taunt]}
export function inputs(keys:Set<string>,simple:boolean,local:boolean,touch:number,facing:Facing){
 const out=[0,0];for(const key of keys){if(key==='KeyU'&&simple&&!local){out[0]|=I.SpecialSimple;continue}const b=bindings[key];if(b)out[b[0]]|=b[1];if(local&&key==='KeyI')out[1]|=I.Kick}
 const pads=Array.from(navigator.getGamepads?.()??[]).filter(Boolean)
 for(const [i,p] of pads.slice(0,2).entries()){if(!p)continue
 const pressed=(n:number)=>p.buttons[n]?.pressed
 for(const [n,bit] of [[12,I.Up],[13,I.Down],[14,I.Left],[15,I.Right],[2,I.Punch],[3,I.Kick],[5,I.Grab],[4,I.Dash],[0,I.Super],[7,I.Super],[8,I.Taunt],[11,I.Taunt]])if(pressed(n))out[i]|=bit
 if(pressed(1))out[i]|=forward(([facing,-facing] as Facing[])[i]??facing)|I.Kick|I.Punch
 if(p.axes[0]<-.35)out[i]|=I.Left;if(p.axes[0]>.35)out[i]|=I.Right;if(p.axes[1]<-.45)out[i]|=I.Up;if(p.axes[1]>.45)out[i]|=I.Down}
 out[0]|=touch;return out
}
