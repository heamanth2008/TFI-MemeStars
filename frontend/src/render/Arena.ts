import {projectionFilter} from './ProjectionFilter'
import {Application,Sprite,Texture} from 'pixi.js'
import {drawScene,type SceneFrame} from './Scene'
import {loadSpineRig} from './FighterRig'
import type {Spine} from '@esotericsoftware/spine-pixi-v8'
export async function arena(host:HTMLElement,initial:SceneFrame){
 const source=document.createElement('canvas');source.width=1280;source.height=720
 const ctx=source.getContext('2d')!;drawScene(ctx,initial)
 const probe=document.createElement('canvas').getContext('webgl2')
 const info=probe?.getExtension('WEBGL_debug_renderer_info')
 const software=!probe||(info&&/swiftshader|llvmpipe|software|basic render/i.test(probe.getParameter(info.UNMASKED_RENDERER_WEBGL)))
 probe?.getExtension('WEBGL_lose_context')?.loseContext()
 if(software && new URLSearchParams(location.search).get('renderer')!=='webgl'){host.replaceChildren(source);return {paint:(f:SceneFrame)=>drawScene(ctx,f),dispose:()=>source.remove()}}
 const app=new Application()
 try{await app.init({width:1280,height:720,preference:'webgl',autoStart:false,antialias:true,background:'#1e3a5f',hello:false})}
 catch{host.replaceChildren(source);return {paint:(f:SceneFrame)=>drawScene(ctx,f),dispose:()=>source.remove()}}
 const texture=Texture.from(source);app.stage.addChild(new Sprite(texture));const projection=projectionFilter();app.stage.filters=[projection];app.canvas.dataset.renderer='pixi-webgl'
 const rigs:(Spine|null)[]=[null,null]
 const manifest=import.meta.glob<{default:Record<string,{json:string;atlas:string}>}>('/src/assets/spine/manifest.json',{eager:true})
 const assets=Object.values(manifest)[0]?.default
 if(assets)for(const [i,f] of initial.state.fighters.entries()){const entry=assets[f.id];if(entry){rigs[i]=await loadSpineRig(entry.json,entry.atlas);app.stage.addChild(rigs[i]!) }}
 host.replaceChildren(app.canvas);app.render()
 return {paint:(frame:SceneFrame)=>{drawScene(ctx,{...frame,skipRigs:rigs.map(Boolean)});texture.source.update()
 for(const [i,rig] of rigs.entries()){if(!rig)continue;const f=frame.state.fighters[i];rig.position.set(640+(f.x-frame.state.fighters[1-i].x)/32,568-f.y/16);rig.scale.set(f.facing,1);const name=f.mode.toLowerCase();if(rig.skeleton.data.findAnimation(name)&&rig.state.getCurrent(0)?.animation?.name!==name)rig.state.setAnimation(0,name,true);rig.update(1/60)}
 app.render()},dispose:()=>{app.stage.filters=[];projection.destroy();app.destroy(true,{children:true});texture.destroy(true)}}
}
