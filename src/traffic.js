import {typeShader} from './lettering.js'
import * as T from 'three'
import {pitch} from './blocks.js'

// La cuadrícula exterior tiene avenidas cada 3,75 unidades. Cada carril usa
// una sola banda con varias luces en circulación, sin objetos por vehículo.
export function traffic(vista,letters){
 const pos=[],uv=[],idx=[],params=[]
 let seed=0
 function lane(x,z,u,v,y,direction,span=4.8,width=.23){
   const length=Math.hypot(u-x,v-z),i=pos.length/3
   const nx=(z-v)*width/length,nz=(u-x)*width/length
   const speed=direction*(1.32+.26*Math.sin(seed*8.47))
   for(const [a,b,l] of [[x,z,0],[u,v,length]])for(const side of [-1,1]){
     pos.push(a+nx*side,y,b+nz*side);uv.push(l,side)
     params.push(speed,span,seed*1.706,length)
   }
   idx.push(i,i+1,i+2,i+1,i+3,i+2);seed++
 }
 for(let j=-9;j<=9;j++)for(const dir of [-1,1]){
   const axis=j*pitch+.127*dir,space=4.25+Math.sin(j*3+dir)*.78
   if(Math.abs(j)>2){
     lane(-40,axis,40,axis,-.797,dir,space)
     lane(axis,-40,axis,40,-.797,dir,space)
   }else{
     for(const sign of [-1,1]){
       lane(7.15*sign,axis,40*sign,axis,-.79,sign*dir,space)
       lane(axis,4.65*sign,axis,40*sign,-.79,sign*dir,space)
     }
   }
 }
 // Dos carriles junto al agua, al nivel del muelle.
 lane(-7,4.04,7,4.04,.068,1,3.65,.24)
 lane(-7,4.33,7,4.33,.068,-1,4.61,.24)
 const geom=new T.BufferGeometry()
 for(const [name,array,size] of [['position',pos,3],['uv',uv,2],['params',params,4]])geom.setAttribute(name,new T.Float32BufferAttribute(array,size))
 geom.setIndex(idx)
 const time={value:0}
 const mat=new T.ShaderMaterial({
   uniforms:{time,letters:{value:letters}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   vertexShader:`
     attribute vec4 params;varying vec4 spec;varying vec2 coord;
     void main(){
       coord=uv;spec=params;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     ${typeShader}
     varying vec4 spec;varying vec2 coord;uniform float time;
     void main(){
       float x=coord.x;
       float a=mod((time*spec.x-x)*sign(spec.x)+spec.z+.33,spec.y)-.33;
       float pass=smoothstep(0.,.31,min(x,spec.w-x));
       float y=abs(coord.y);
       float spot=max(0.,1.-length(vec2(a*3.6,y)));
       float tail=smoothstep(-.04,.04,a)*(1.-smoothstep(0.,1.6,a));
       float alpha=spot*spot*2.3+tail*(1.-smoothstep(.02,.35,y))+.3*tail*(1.-y);
       vec3 c=spec.x<0.?vec3(.84,.22,.4):vec3(1.,.7,.39);
       c=mix(c,vec3(1.),smoothstep(.56,.86,spot));
       gl_FragColor=vec4(c,min(1.,alpha)*pass*ink(coord * vec2(8.,1.5))*1.5);
     }`
 })
 mat.forceSinglePass=true
 const streaks=new T.Mesh(geom,mat)
 streaks.renderOrder=2;vista.add(streaks)
 return t=>time.value=t
}