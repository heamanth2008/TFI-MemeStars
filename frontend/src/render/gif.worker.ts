import {GIFEncoder} from 'gifenc'
import {drawScene,type SceneFrame} from './Scene'
self.onmessage=(event:MessageEvent<SceneFrame[]>)=>{
 try{const canvas=new OffscreenCanvas(1280,720),ctx=canvas.getContext('2d',{willReadFrequently:true})!
 const enc=GIFEncoder(),palette=Array.from({length:256},(_,i)=>[Math.round((i>>5)*255/7),Math.round(((i>>2)&7)*255/7),(i&3)*85])
 const indices=new Uint8Array(1280*720)
 for(const f of event.data){drawScene(ctx,f);const rgba=ctx.getImageData(0,0,1280,720).data
 for(let i=0;i<indices.length;i++){let j=i*4;indices[i]=(rgba[j]&224)|((rgba[j+1]>>3)&28)|(rgba[j+2]>>6)}
 enc.writeFrame(indices,1280,720,{palette,delay:50})}
 enc.finish();const bytes=enc.bytes().slice();self.postMessage(bytes.buffer,{transfer:[bytes.buffer]})
 }catch(error){self.postMessage({error:String(error)})}
}
