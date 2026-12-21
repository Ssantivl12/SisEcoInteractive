import {typeShader} from './lettering.js'
import * as T from 'three'

// El cuerpo se mide entre el vestíbulo y la cubierta. Las alturas de los
// retranqueos son fracciones de ese tramo para mantener comparables los flujos.
const octagon=[[-.66,-1],[.66,-1],[1,-.66],[1,.66],[.66,1],[-.66,1],[-1,.66],[-1,-.66]]
const circle=n=>Array.from({length:n},(_,i)=>[Math.cos(i*2*Math.PI/n),Math.sin(i*2*Math.PI/n)])
const round=circle(20),hex=circle(6),square=[[-1,-1],[1,-1],[1,1],[-1,1]]
const colors=[[1,.58,.71],[1,.17,.44],[1,.64,.22],[1,.8,.63],[.92,.43,.69]]
export function towers(parent,letters){
 const time={value:0}
 const material=new T.ShaderMaterial({
  uniforms:{time,letters:{value:letters}},side:T.DoubleSide,
  vertexShader:`
    attribute vec4 data;
    attribute float column;
    varying vec3 surface;
    attribute vec3 tint;
    attribute vec3 pulse;
    varying vec3 wave;
    varying vec4 info;
    varying vec3 glass;
    varying vec2 grid;
    void main(){
      surface=vec3(-column,position.y,-position.z);
      if(data.x==1.) surface.x=position.x;
      grid=uv;glass=tint;info=data;wave=pulse;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec2 grid;
    varying vec3 glass;
    varying vec4 info;
    uniform float time;
    ${typeShader}
    varying vec3 surface;
    varying vec3 wave;
    void main(){
      float type=info.x;
      vec2 face = type==1. ? surface.xz : surface.xy;
      vec2 cells = face * vec2(10.5, 7.) + vec2(4., 3.) * floor(info.w / 36.);
      vec2 mark = glyph(cells);
      float distanceToPulse = abs(wave.x - wave.y);
      float pulse = wave.z * (1. - smoothstep(.01, .18, distanceToPulse));
      float row = noiseAt(vec2(floor(cells.y), floor(info.w / 36.)));
      float lamp = noiseAt(floor(cells));
      float flicker = sin(time * (.44 + lamp) + 37. * lamp + 4. * row);
      float lit = smoothstep(.62, .81, lamp + .18 * flicker);
      float relief = .5 + .5 * cos(6.283185 * grid.x);
      float shine = pow(max(0.,sin(surface.x * 3.2 + surface.y * .71)), 6.);
      float side = min(grid.x, info.z - grid.x);
      float edge = 1. - smoothstep(0., .75, side);
      float light = info.y * (.69 + .49 * row + .14 * relief) + .19 * edge;
      float floorBand = 1. - smoothstep(.02, .16, abs(fract(grid.y / 4.) - .5));
      light += floorBand * .24;
      if (type > .5) light = type < 1.5 ? .82 : type < 2.5 ? 1.25 : 1.75;
      vec3 color = mix(glass, vec3(1.,.95,.82), .33 * shine + .24 * lit);
      color *= light + .29 * lit;
      color += pulse * vec3(1.,.93,.72) + wave.z * glass * .32;
      gl_FragColor=vec4(vec3(.012,.005,.014) + color * (1.16 * mark.r + .55 * mark.g),1.);
    }
  `
 })
 let mesh
 function build(parts){
   if(mesh){parent.remove(mesh);mesh.geometry.dispose()}
   const positions=[],columns=[],tints=[],uv=[],data=[],indices=[]
   const spans=[]
   parts.forEach(({x,z,w,d,kind,floors,b,cap},j)=>{
     const color=colors[kind||[0,3,4,0][j%4]]
     let first=positions.length/3
     const endSection=node=>{spans.push({node,b,from:first,to:positions.length/3});first=positions.length/3}
     function rim(shape,y,r=1,turn=0,dx=0,dz=0,rz=r){
       const cs=Math.cos(turn),sn=Math.sin(turn)
       return shape.map(([a,t])=>[x+w*(dx+.5*r*(a*cs-t*sn)),y,z+d*(dz+.5*rz*(a*sn+t*cs))])
     }
     function join(bottom,top,style=0,cols=1){
       let offset=0
       for(let k=0;k<bottom.length;k++){
         const next=(k+1)%bottom.length
         const a=bottom[k],b=bottom[next],c=top[next],e=top[k]
         const at=positions.length/3,dx=b[0]-a[0],dz=b[2]-a[2]
         const length=Math.hypot(dx,dz)
         const light=.8+(-.34*dx+.21*dz)/Math.max(.001,length)
         const count=Math.max(1,Math.round(length*cols*1.48))
         for(const p of [a,b,c,e]){
           positions.push(...p);tints.push(...color);data.push(style,light,count,j*36+k)
           columns.push(offset+(p===a||p===e?0:length))
           uv.push(p===a||p===e?0:count,p[1]*floors)
         }
         offset+=length
         indices.push(at,at+2,at+1,at,at+3,at+2)
       }
     }
     function lid(shape,y,r,turn,dx,dz,rz=r){
       const a=rim(shape,y,r,turn,dx,dz,rz)
       join(a,rim(shape,y,0,turn,dx,dz,0),1)
     }
     function section(shape,y1,y2,r1,r2,angle,dx,dz,rz1,rz2,cols=9){
       join(rim(shape,y1,r1,angle,dx,dz,rz1),rim(shape,y2,r2,angle,dx,dz,rz2),0,cols)
       lid(shape,y2,r2,angle,dx,dz,rz2)
     }
     function band(shape,y,r,angle,dx,dz,rz=r,metal=3,depth=.013){
       join(rim(shape,y-depth,r,angle,dx,dz,rz),rim(shape,y,r,angle,dx,dz,rz),metal)
     }
     let head=octagon,headSize=.67,rotation=0
     if(kind===1){
       // Prisma carmesí. Ocho nervios siguen una torsión de sesenta grados.
       const arc=u=>Math.PI*u/3, radius=u=>.9-.14*Math.sin(u*Math.PI)
       for(let i=0;i<16;i++){
         const a=i/16,b=(i+1)/16
         join(rim(octagon,a,radius(a),arc(a)),rim(octagon,b,radius(b),arc(b)),0,10)
         if(i%4===3)band(octagon,b,radius(b)+.028,arc(b),0,0)
       }
       rotation=arc(1);headSize=.9;lid(octagon,1,.9,rotation)
     }else if(kind===2){
       // Torre ámbar con cuatro terrazas y un remate octogonal.
       const tiers=[0,.29,.61,.85,1]
       for(let i=0;i<4;i++){
         const r=1-i*.146,y=tiers[i+1]
         section(octagon,tiers[i],y,r,r,0,0,0,r,r,12)
         band(octagon,y,r+.028,0,0,0)
         band(octagon,y-.027,r+.02,0,0,0,r+.02,2,.008)
       }
       headSize=.56
     }else if(j%4===0){
       head=round;headSize=.91
       section(round,0,1,.98,.91,0,0,0,.98,.91,8)
       for(let f=1;f<=6;f++)band(round,f/6,1.015-.07*f/6,0,0,0,1.015-.07*f/6,f%3?2:3,.016)
     }else if(j%4===1){
       // Dos alas de distinta altura, unidas por un puente elevado.
       for(const dir of [-1,1]){
         const y=dir===1?1:.76
         section(octagon,0,y,.43,.42,0,dir*.265,0,.96,.84)
         band(octagon,y,.44,0,dir*.265,0,.87)
       }
       section(square,.55,.66,.51,.51,0,0,0,.54,.54)
       band(square,.66,.51,0,0,0,.56)
       headSize=.43
     }else if(j%4===2){
       head=hex;headSize=.8;rotation=.22
       section(hex,0,.33,1,.95,rotation,0,0,.99,.95)
       section(hex,.33,1,.78,.8,rotation,0,0,.78,.8)
       band(hex,.33,.975,rotation,0,0)
       band(hex,.99,.83,rotation,0,0)
     }else{
       section(octagon,0,.62,1,.95,0,0,0,1,.94)
       band(octagon,.62,.97,0,0,0)
       section(octagon,.62,1,.78,.56,0,0,0,.78,.61)
       band(octagon,1,.6,0,0,0,.65)
       headSize=.59
     }
     endSection(b)
     const split=!kind&&j%4===1,dx=split?.265:0
     const roof=(y,r)=>rim(head,y,r,rotation,dx,0,split?r*1.96:r)
     join(roof(0,headSize),roof(.065,headSize+.035),2)
     join(roof(.065,headSize+.035),roof(.087,headSize+.035),3)
     join(roof(.087,headSize+.035),roof(.09,headSize*.68),1)
     join(roof(.09,headSize*.68),roof(.15,headSize*.68),2)
     lid(head,.15,headSize*.68,rotation,dx,0,split?headSize*1.33:headSize*.68)
     // Baliza en el punto de origen de cada aporte.
     const pad=split?.22:.36
     join(rim(octagon,.15,pad,0,dx),rim(octagon,.2,pad,0,dx),3)
     lid(octagon,.2,pad,0,dx)
     join(rim(octagon,.203,pad*.84,0,dx),rim(octagon,.203,pad*.56,0,dx),2)
     if(kind||j%3===0){
       const mastX=kind===2?-.17:-.225
       const tip=kind?.47:.61
       join(rim(square,.135,.055,0,mastX,-.1),rim(square,tip,.017,0,mastX,-.1),2)
       join(rim(square,tip,.035,0,mastX,-.1),rim(square,tip+.04,.035,0,mastX,-.1),3)
     }
     endSection(cap)
   })
   const geom=new T.BufferGeometry()
   const pos=new T.Float32BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage)
   const pulse=new T.BufferAttribute(new Float32Array(positions.length),3).setUsage(T.DynamicDrawUsage)
   geom.setAttribute('pulse',pulse)
   geom.setAttribute('position',pos);geom.setIndex(indices)
   for(const [name,values,size] of [['column',columns,1],['data',data,4],['tint',tints,3],['uv',uv,2]])geom.setAttribute(name,new T.Float32BufferAttribute(values,size))
   mesh=new T.Mesh(geom,material);mesh.castShadow=true;mesh.frustumCulled=false
   parent.add(mesh)
   return ()=>{
     for(const {node,b,from,to} of spans){
       const {sweep=0,light=0}=b.userData
       for(let k=3*from+1;k<3*to;k+=3){
         pos.array[k]=positions[k]*node.scale.y+node.position.y
         pulse.array[k-1]=node===b?positions[k]:1
         pulse.array[k]=sweep
         pulse.array[k+1]=light
       }
     }
     pulse.needsUpdate=pos.needsUpdate=true
   }
 }
 return {build,tick(t){time.value=t}}
}
