import {Filter,defaultFilterVert} from 'pixi.js'
// A short highlight kernel keeps black ink sharp and blooms the poster highlights.
export function projectionFilter(){
 return Filter.from({gl:{vertex:defaultFilterVert,fragment:`
 in vec2 vTextureCoord;
 out vec4 finalColor;
 uniform sampler2D uTexture;
 uniform highp vec4 uInputSize;
 uniform highp vec4 uInputClamp;
 vec3 glow(vec2 offset){
   vec3 sampleColor=texture(uTexture,clamp(vTextureCoord+offset*uInputSize.zw,uInputClamp.xy,uInputClamp.zw)).rgb;
   return max(sampleColor-vec3(.74),vec3(0.0));
 }
 void main(){
   vec4 base=texture(uTexture,vTextureCoord);
   vec3 light=(glow(vec2(-3.,0.))+glow(vec2(3.,0.))+glow(vec2(0.,-3.))+glow(vec2(0.,3.)))*.095;
   finalColor=vec4(min(vec3(base.a),base.rgb+light),base.a);
 }`}})
}
