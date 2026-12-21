import * as T from 'three'
import {blocks,pitch,cityRadius} from './blocks.js'
import {traffic} from './traffic.js'
import {painted,basic} from './art.js'

// One atlas per surface. Glows are baked into the maps and shared by both eyes.
export function surroundings(){
 const world=new T.Group(),vista=new T.Group()
 world.add(vista)
 let seed=8001
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const sky=painted(8,1024,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   for(const [u,color] of [[0,'#010415'],[.31,'#030828'],[.433,'#07113d'],[.48,'#06387e'],[.5,'#0f8dce'],[.53,'#0e387b'],[.8,'#040819'],[1,'#020415']])g.addColorStop(u,color)
   c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const dome=new T.Mesh(new T.SphereGeometry(82,48,40),basic(sky,{side:T.BackSide,fog:false}));vista.add(dome)
 const points=[],lines=[]
 for(let i=0;i<780;i++){
   const a=rand()*Math.PI*2,h=rand()*1.55
   points.push(65*Math.cos(a)*Math.cos(h),65*Math.sin(h),65*Math.sin(a)*Math.cos(h))
 }
 // Viajes cortos de luz por encima de la periferia y antenas de datos.
 for(let i=0;i<70;i++){
   const x=rand()*80-40,z=rand()*80-40,y=10+rand()*17
   if(Math.hypot(x,z)<21)continue
   const end=x+rand()*8-4
   lines.push(x,y,z,end,y,z,end,y,z,end,y,z+1.4)
   points.push(x,y,z,end,y,z+1.4)
 }
 const windows=painted(256,680,(c,w,h)=>{
   c.save();c.translate(0,170);h=510
   c.fillStyle='#061434';c.fillRect(0,0,w,h)
   c.fillStyle='#0a2653'
   for(let i=0;i<32;i++)c.fillRect(i*8,0,1,h)
   for(let j=0;j<48;j++){
     const y=15+j*10
     c.fillStyle=j%6?'#123668':'#1a5284';c.fillRect(0,y,w,1.5)
     for(let i=0;i<19;i++){
       const r=rand()
       c.fillStyle=r>.962?'#92ffff':r>.76?'#228be0':'#0b2750'
       c.fillRect(i*13+7,y+3,r>.92?9:5,3)
     }
   }
   for(const x of [1,15,w-15,w-1]){
     c.shadowBlur=10;c.shadowColor='#0aaaff';c.fillStyle='#5ceaff'
     c.fillRect(x,0,x===1?4:2,h)
   }
   for(const y of [0,6,31,478,505])c.fillRect(0,y,w,3)
   c.shadowBlur=0
   for(let j=0;j<4;j++)c.fillRect(rand()*238,rand()*410,1.5,rand()*87)
   c.restore()
   c.fillStyle='#0b2149';c.fillRect(0,0,w,170)
   c.lineWidth=4;c.strokeStyle='#3493ca';c.strokeRect(4,4,248,162)
   c.lineWidth=2;c.strokeStyle='#123765';c.strokeRect(14,14,228,142)
   c.fillStyle='#112b54';c.fillRect(29,36,92,94)
   c.fillStyle='#235185';c.fillRect(132,43,62,36)
   for(let j=0;j<7;j++)c.fillRect(39,44+j*12,72,4)
 })
 const {buildings,beacons}=blocks()
 for(const [x,y,z] of beacons){
   lines.push(x,y,z,x,y+.96,z)
   points.push(x,y+.96,z)
 }
 // La cubierta y la fachada ocupan zonas distintas de un mismo atlas.
 const shape=new T.BoxGeometry(),uv=shape.attributes.uv,normal=shape.attributes.normal
 for(let i=0;i<uv.count;i++){
   const roof=Math.abs(normal.getY(i))>.5
   uv.setY(i,roof?.75+uv.getY(i)*.25:uv.getY(i)*.75)
 }
 // Desde la zona de vuelo nunca se ve la cara inferior de los edificios.
 const indices=shape.index.array
 shape.setIndex(Array.from(indices).filter(i=>normal.getY(i)>-.5))
 shape.clearGroups()
 const block=new T.InstancedMesh(shape,basic(windows),buildings.length)
 const o=new T.Object3D(),ink=new T.Color()
 buildings.forEach(([x,y,z,w,h,d,tint],i)=>{
   // Variar la orientación de las cubiertas sin cambiar la huella del edificio.
   const turn=Math.abs(Math.floor(13*x+21*z+17*h))%4
   o.position.set(x,y,z);o.rotation.y=turn*Math.PI/2
   o.scale.set(turn%2?d:w,h,turn%2?w:d);o.updateMatrix()
   block.setMatrixAt(i,o.matrix);block.setColorAt(i,ink.setHex(tint))
 })
 vista.add(block)
 const geometry=array=>new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(array,3))
 vista.add(new T.Points(geometry(points),new T.PointsMaterial({color:0x74ecff,size:1.5,sizeAttenuation:false,fog:false})))
 vista.add(new T.LineSegments(geometry(lines),new T.LineBasicMaterial({color:0x25aeff,opacity:.27,transparent:true,depthWrite:false,fog:false})))
 const grid=painted(1024,1024,(c,w,h)=>{
   c.fillStyle='#020920';c.fillRect(0,0,w,h)
   // Aceras con chaflanes. Las vías principales se distinguen por su ancho.
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
     const x=i*256,y=j*256
     c.save();c.translate(x+128,y+128)
     c.beginPath()
     for(const [u,v] of [[-86,-103],[86,-103],[103,-86],[103,86],[86,103],[-86,103],[-103,86],[-103,-86]])c.lineTo(u,v)
     c.closePath();c.fillStyle='#071636';c.fill()
     c.strokeStyle='#1b508b';c.lineWidth=2;c.stroke()
     c.clip()
     c.strokeStyle='#0e2751';c.lineWidth=1
     for(let k=-96;k<=96;k+=24){
       c.beginPath();c.moveTo(k,-112);c.lineTo(k,112);c.moveTo(-112,k);c.lineTo(112,k);c.stroke()
     }
     c.restore()
   }
   for(let k=0;k<2;k++){
     for(let i=0;i<=4;i++){
       const x=256*i,major=i%2===0
       c.fillStyle=major?'#091d49':'#06112b';c.fillRect(x-18,0,36,h)
       c.shadowBlur=major?10:4;c.shadowColor='#1776ff'
       c.fillStyle=major?'#288ad5':'#153969'
       for(const a of [-17,17])c.fillRect(x+a,0,major?2:1,h)
       c.shadowBlur=0
       c.fillStyle=major?'#4767cc':'#204173'
       for(let j=0;j<4;j++){
         for(let m=38;m<224;m+=18)c.fillRect(x-1,j*256+m,2,9)
         for(const t of [26,228])for(let a=-12;a<=12;a+=4)c.fillRect(x+a,256*j+t,2,6)
       }
     }
     c.translate(w,0);c.rotate(Math.PI/2)
   }
 })
 grid.wrapS=grid.wrapT=T.RepeatWrapping;grid.repeat.setScalar(2*cityRadius/(4*pitch));grid.offset.set(.5,.5);grid.anisotropy=4
 const ground=new T.Mesh(new T.CircleGeometry(cityRadius,80),basic(grid));ground.rotation.x=-Math.PI/2;ground.position.y=-.84;vista.add(ground)
 const shade=painted(768,550,c=>{
  c.fillStyle='#235bfd';c.filter='blur(28px)';c.fillRect(115,86,538,376)
  c.globalAlpha=.84;c.filter='blur(8px)';c.fillRect(123,103,523,339)
 })
 const shadow=new T.Mesh(new T.PlaneGeometry(20,14.3),basic(shade,{transparent:true,opacity:.39,depthWrite:false,blending:T.AdditiveBlending}))
 shadow.position.set(0,-.91,0);shadow.rotation.x=-Math.PI/2;world.add(shadow)
 return {world,vista,shadow,animate:traffic(vista)}
}