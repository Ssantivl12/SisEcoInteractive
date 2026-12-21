import {typeset} from './lettering.js'
import * as T from 'three'

// Una trayectoria cerrada por carril, con curvas de radio constante.
function route(x,back,front,r){
 const w=2*(x-r),h=front-back-2*r,q=Math.PI*r/2,total=2*(w+h+2*q)
 const path=new Float32Array(2048*3)
 let a=-x+r,b=back,yaw=0,offset=0
 for(const [length,bend] of [[w,0],[q,1],[h,0],[q,1],[w,0],[q,1],[h,0],[q,1]]){
   function at(s,i){
     const theta=yaw+(bend?s/r:0)
     const u=a+(bend?r*(Math.sin(theta)-Math.sin(yaw)):s*Math.cos(yaw))
     const v=b+(bend?r*(Math.cos(yaw)-Math.cos(theta)):s*Math.sin(yaw))
     if(i<0){a=u;b=v;yaw=theta}
     else{path[i*3]=u;path[i*3+1]=v;path[i*3+2]=theta}
   }
   for(let i=Math.ceil(offset*2048/total);i<Math.ceil((offset+length)*2048/total);i++)at(i*total/2048-offset,i)
   at(length,-1);offset+=length
 }
 return {total,point(s,out){
   const t=((s/total%1+1)%1)*2048,j=Math.floor(t),u=t-j,i=j*3,k=((j+1)%2048)*3
   out.x=path[i]+(path[k]-path[i])*u;out.z=path[i+1]+(path[k+1]-path[i+1])*u
   out.yaw=path[i+2]
 }}
}
export function pulse(root,letters){
 const lanes=[route(6.38,-4.03,-.16,.48),route(6.02,-3.65,-.63,.33),route(6.15,-.35,2.45,.38)]
 const paths=[route(5.85,-3.39,-.87,.32),route(5.85,.06,2.31,.3),route(6.42,-4.26,2.55,.27)]
 const o=new T.Object3D(),p={},box=new T.BoxGeometry(),mat=typeset(new T.MeshBasicMaterial(),letters)
 function batch(geo,material,count){
   const obj=new T.InstancedMesh(geo,material,count)
   obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.frustumCulled=false;root.add(obj)
   return obj
 }
 let street=false
 const N=37,M=32,people=batch(box,typeset(new T.MeshLambertMaterial(),letters),M*14)
 const trails=batch(box,mat,N*8),beads=batch(new T.IcosahedronGeometry(1,0),mat,N)
 const radius={value:1}
 const halos=batch(new T.PlaneGeometry(),new T.ShaderMaterial({
   uniforms:{radius},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`uniform float radius;varying vec2 v;varying vec3 tint;
   void main(){v=uv-.5;tint=instanceColor;vec4 mv=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   mv.xy+=position.xy*length(modelMatrix[0].xyz)*.76*radius;gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying vec2 v;varying vec3 tint;void main(){float a=max(0.,1.-2.*length(v));gl_FragColor=vec4(tint,a*a*1.46);}`
 }),N)
 const neon=[0xfbac75,0xf1879c,0xffda98,0xfc608d]
 const shirts=[0x57e3dc,0xff9575,0xc1a1ff,0xfcc863,0xffcce1,0x7c97ff]
 const skin=[0xd09273,0xffc197,0x995d46,0xc1825c]
 const color=new T.Color()
 for(let i=0;i<N;i++){
   color.set(neon[i%4]);halos.setColorAt(i,color);beads.setColorAt(i,color.clone().lerp(new T.Color(0xffffff),.68))
   for(let k=0;k<8;k++)trails.setColorAt(i*8+k,color.clone().multiplyScalar((1-k/9)**1.5))
 }
 for(let i=0;i<M;i++){
   const tint=shirts[i%6],face=skin[i%4],pants=i%3?0x222045:0x475386
   const paints=[face,i%3?0x211733:0x794652,tint,pants]
   for(let k=0;k<2;k++)paints.push(pants,pants,0xeee4ff,tint,face)
   paints.forEach((c,j)=>people.setColorAt(i*14+j,color.set(c)))
 }
 function draw(mesh,i,x,y,z,sx,sy,sz,yaw=0,tilt=0){
   o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(0,-yaw,tilt,'YXZ');o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
 }
 let previous=-1
 const animate=t=>{
   if(t===previous)return
   const updatePeople=previous<0||Math.floor(previous*30)!==Math.floor(t*30)
   previous=t
   for(let i=0;i<N;i++){
     const road=lanes[i%3],dir=i%3===1?-1:1
     const s=i*.61803399*road.total+dir*t*(.73+.077*(i%6))
     road.point(s,p)
     const r=(.062+.012*Math.sin(4*t+i))*radius.value
     draw(beads,i,p.x,street?.029:.078,p.z,r,r,r)
     draw(halos,i,p.x,street?.029:.078,p.z,1,1,1)
     for(let k=0;k<8;k++){
       road.point(s-dir*(k+.5)*.115,p)
       draw(trails,i*8+k,p.x,street?.026:.067,p.z,.123,(.026-k*.002)*radius.value,(.05-k*.004)*radius.value,p.yaw)
     }
   }
   for(const obj of [trails,beads,halos])obj.instanceMatrix.needsUpdate=true
   if(!updatePeople)return
   let n=0
   for(let i=0;i<M;i++){
     const road=paths[i%3],dir=i%2?1:-1,speed=.113+(i%5)*.011
     road.point(i*.381966*road.total+t*dir*speed,p)
     const angle=p.yaw+(dir<0?Math.PI:0),cs=Math.cos(angle),sn=Math.sin(angle)
     const phase=t*speed*43+i*4.7,hip=.09+.0025*Math.cos(phase*2)
     const piece=(x,y,z,w,h,d,a=0)=>draw(people,n++,p.x+x*cs-z*sn,y,p.z+x*sn+z*cs,w,h,d,angle,a)
     piece(.002,hip+.073,0,.021,.025,.023)
     piece(0,hip+.084,0,.024,.012,.026)
     piece(0,hip+.034,0,.031,.055,.042,-.04)
     piece(0,hip+.004,0,.03,.019,.038)
     for(const side of [-1,1]){
       const stride=side*Math.sin(phase)*.43,knee=stride-.13-.45*Math.max(0,side*Math.cos(phase))
       const kx=.042*Math.sin(stride),ky=hip-.042*Math.cos(stride)
       piece(kx/2,(ky+hip)/2,side*.011,.018,.046,.016,stride)
       piece(kx+.021*Math.sin(knee),ky-.021*Math.cos(knee),side*.011,.014,.043,.014,knee)
       piece(kx+.042*Math.sin(knee)+.005,Math.max(.006,ky-.042*Math.cos(knee)),side*.011,.026,.012,.017)
       piece(-.018*Math.sin(stride),hip+.038,side*.026,.015,.037,.014,-stride)
       piece(-.036*Math.sin(stride)+.015*Math.sin(.4-stride),hip+.009,side*.026,.012,.033,.012,.4-stride)
     }
   }
   people.instanceMatrix.needsUpdate=true
 }
 animate.street=on=>{street=on;radius.value=on?.3:1;previous=-1}
 return animate
}