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
   for(const [u,color] of [[0,'#030204'],[.41,'#060507'],[.5,'#190b11'],[.56,'#080407'],[1,'#030204']])g.addColorStop(u,color)
   c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const dome=new T.Mesh(new T.SphereGeometry(82,48,40),basic(sky,{side:T.BackSide,fog:false}));vista.add(dome)
 const points=[],lines=[]
 for(let i=0;i<780;i++){
   const a=rand()*Math.PI*2,h=rand()*1.55
   points.push(65*Math.cos(a)*Math.cos(h),65*Math.sin(h),65*Math.sin(a)*Math.cos(h))
 }
 // Las ventanas lejanas son filas tipográficas de menor contraste.
 const windows=painted(384,512,(c,w,h)=>{
   c.fillStyle='#110c11'
   c.fillRect(0,0,w,h)
   c.font='bold 16px monospace'
   for(let y=144;y<h;y+=17){
     for(let x=4;x<w;x+=77){
       c.fillStyle=rand()>.83?'#cc8894':rand()>.55?'#694357':'#392232'
       c.fillText(rand()>.5?'capital':'interés',x,y)
     }
   }
   c.strokeStyle='#613442';c.lineWidth=4
   c.strokeRect(2,130,w-4,h-132)
   c.fillStyle='#1a1016';c.fillRect(0,0,w,128)
   c.strokeStyle='#4a2634';c.strokeRect(4,4,w-8,120)
   c.strokeStyle='#301c26';c.strokeRect(18,12,w-36,104)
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
 vista.add(new T.Points(geometry(points),new T.PointsMaterial({color:0xffd2be,size:1.5,sizeAttenuation:false,fog:false})))
 vista.add(new T.LineSegments(geometry(lines),new T.LineBasicMaterial({color:0xc48679,opacity:.27,transparent:true,depthWrite:false,fog:false})))
 const grid=painted(1024,1024,(c,w,h)=>{
   c.fillStyle='#070608';c.fillRect(0,0,w,h)
   // Aceras con chaflanes. Las vías principales se distinguen por su ancho.
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
     const x=i*256,y=j*256
     c.save();c.translate(x+128,y+128)
     c.beginPath()
     for(const [u,v] of [[-86,-103],[86,-103],[103,-86],[103,86],[86,103],[-86,103],[-103,86],[-103,-86]])c.lineTo(u,v)
     c.closePath();c.fillStyle='#0e090d';c.fill()
     c.strokeStyle='#2a1720';c.lineWidth=2;c.stroke()
     c.clip()
     c.strokeStyle='#160e12';c.lineWidth=1
     for(let k=-96;k<=96;k+=24){
       c.beginPath();c.moveTo(k,-112);c.lineTo(k,112);c.moveTo(-112,k);c.lineTo(112,k);c.stroke()
     }
     c.restore()
   }
   for(let k=0;k<2;k++){
     for(let i=0;i<=4;i++){
       const x=256*i,major=i%2===0
       c.fillStyle=major?'#10090f':'#080708';c.fillRect(x-18,0,36,h)
       c.shadowBlur=major?10:4;c.shadowColor='#9c3148'
       c.fillStyle=major?'#542335':'#2c111e'
       for(const a of [-17,17])c.fillRect(x+a,0,major?2:1,h)
       c.shadowBlur=0
       c.fillStyle=major?'#57333a':'#341d26'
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
  c.fillStyle='#e95671';c.filter='blur(28px)';c.fillRect(115,86,538,376)
  c.globalAlpha=.84;c.filter='blur(8px)';c.fillRect(123,103,523,339)
 })
 const shadow=new T.Mesh(new T.PlaneGeometry(20,14.3),basic(shade,{transparent:true,opacity:.39,depthWrite:false,blending:T.AdditiveBlending}))
 shadow.position.set(0,-.91,0);shadow.rotation.x=-Math.PI/2;world.add(shadow)
 return {world,vista,shadow,animate:traffic(vista)}
}