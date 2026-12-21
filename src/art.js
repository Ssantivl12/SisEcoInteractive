import {typeset,typeShader} from './lettering.js'
import * as T from 'three'
import {money,markers,period} from './model.js'
import {towers} from './towers.js'
import {pulse} from './pulse.js'

export function painted(w,h,paint){
 const el=document.createElement('canvas');el.width=w;el.height=h
 paint(el.getContext('2d'),w,h)
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
export const basic=(map,extra={})=>new T.MeshBasicMaterial({map,...extra})
const group=parent=>{const g=new T.Group();parent.add(g);return g}
const pi=Math.PI
// La maqueta usa un lote de instancias por forma, incluso para las ventanas.
export function kit(parent,shapes,mat){
 const bins={}
 function put(shape,x,y,z,w,h,d,c,ry=0,rz=0,rx=0){
   const o=new T.Object3D()
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz)
   ;(bins[shape]??=[]).push([o,c])
   return o
 }
 const box=(...args)=>put('box',...args)
 const rod=(x,y,z,r,h,c,rz=0,rx=0)=>put('rod',x,y,z,r,h,r,c,0,rz,rx)
 const ball=(x,y,z,r,h,c)=>put('leaf',x,y,z,r,h,r,c,x*13)
 const build=()=>{
   for(const [key,items] of Object.entries(bins)){
     const mesh=new T.InstancedMesh(shapes[key],mat,items.length)
     items.forEach(([o,c],i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(c))})
     mesh.castShadow=mesh.receiveShadow=true
     parent.add(mesh)
   }
 }
 return {box,rod,ball,put,build}
}

export function instrument(root,letters){
 const shapes={box:new T.BoxGeometry(),rod:new T.CylinderGeometry(1,1,1,7),leaf:new T.IcosahedronGeometry(1,0),pine:new T.ConeGeometry(1,1,7)}
 const mat=typeset(new T.MeshLambertMaterial(),letters),slots=group(root),parts=[]
 const {box,rod,ball,put,build}=kit(root,shapes,mat)
 const white=0xebcdb0,stone=0x8e5c79,steel=0xb9897b,road=0x623748,ink=0x673448,sea=0x4ea7c1
 let seed=7367
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 const sun=new T.DirectionalLight(0xfff3e8,1.82)
 sun.position.set(-7,14,8);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:40})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00025;sun.shadow.normalBias=.019;sun.shadow.radius=2
 root.add(new T.HemisphereLight(0xffefe6,0xe7bac5,1.98),sun,sun.target)
 // Corte del terreno y paseo fluvial.
 box(0,-.56,0,14,.42,9,0x25131d)
 box(0,-.32,-.79,14,.32,7.42,0x643047)
 for(const y of [-.49,-.61])box(0,y,0,14.02,.026,9.02,0xe9ab94)
 box(0,-.1,-.79,14,.12,7.42,stone)
 box(0,-.28,3.71,14,.17,1.58,sea)
 box(0,-.07,2.91,14,.1,.13,white)
 for(let i=0;i<100;i++)box(rnd()*13.7-6.85,-.193,3.04+rnd()*1.4,.045+rnd()*.3,.005,.015+rnd()*.02,i%3?0x31565a:0x9dbba4)
 for(let i=-13;i<14;i++)box(i*.5,-.18,2.94,.047,.26,.07,0x977266)
 // Avenidas, pasos de peatones y carril bici.
 for(const z of [-3.86,-.39]){
   box(0,-.032,z,14,.018,1.03,road)
   for(let i=-13;i<14;i++)box(i*.49,-.019,z,.23,.008,.03,white)
 }
 for(const x of [-6.19,6.19]){
   box(x,-.024,-.8,.91,.02,7.32,road)
   for(let i=-6;i<=4;i++)box(x,-.009,i*.55-.35,.026,.009,.28,white)
   for(let j=0;j<7;j++){
     for(const z of [-3.13,-1.12,.34,2.22])box(x-.36+j*.12,-.004,z,.067,.012,.24,white)
     for(const z of [-3.86,-.39])box(x*.88,-.004,z-.36+j*.12,.28,.012,.063,white)
   }
 }
 box(0,-.023,2.46,11.44,.032,.32,0x502f4d)
 for(let i=-18;i<19;i++)box(i*.3,.0,2.46,.115,.008,.02,white)
 const greens=[0x469882,0x72bd9b,0x3c857b,0xe27990,0x95bc83,0xbf546c]
 const trunk=rod,leaf=put,crown=ball
 const avenueTrees=group(root),smallTrees=kit(avenueTrees,shapes,mat)
 function tree(x,z,k=1,mini=false){
   const {rod,put,ball}=mini?smallTrees:{rod:trunk,put:leaf,ball:crown}
   const tone=greens[Math.floor(rnd()*greens.length)]
   rod(x,.2*k,z,.034*k,.47*k,0x906948)
   if(rnd()<.29){
     put('pine',x,.62*k,z,.205*k,.78*k,.205*k,tone)
   }else{
     ball(x,.54*k,z,.21*k,.21*k,tone)
     ball(x+.075*k,.68*k,z-.04*k,.17*k,.185*k,tone)
     ball(x-.12*k,.64*k,z+.07*k,.16*k,.14*k,tone)
     ball(x+.13*k,.54*k,z+.04*k,.14*k,.13*k,tone)
   }
 }
 function lamp(x,z){
   rod(x,.32,z,.016,.7,ink);box(x,.67,z+.07,.043,.04,.21,steel);box(x,.661,z+.18,.064,.042,.12,white)
 }
 for(let i=0;i<30;i++){
   const x=-5.6+i*.385
   if(i%6===0)lamp(x,2.72)
   if(i%3===1)tree(x,2.75,.68+rnd()*.32)
   if(i%3===2)tree(x,-3.145,.75+rnd()*.68)
   if(i%3===0)tree(x,.26,.55+rnd()*.54,true)
   if(i%4===0)lamp(x,-1.08)
   if(i%6===3){box(x,.065,2.74,.44,.075,.1,0xa16342);box(x,.13,2.79,.44,.12,.025,0xca8b5f)}
 }
 for(const x of [-6.83,6.83]){
   for(let i=0;i<14;i++)tree(x,i*.495-3.98,.62+rnd()*.8)
   for(const z of [-2.1,1.3]){
     box(.795*x,-.005,z,.48,.09,1.79,0x253c30)
     for(let i=-1;i<=1;i++)tree(.796*x,z+i*.55,1.04+rnd()*.64)
   }
 }
 // Corredor de luces del frente fluvial y embarcaderos.
 box(0,-.045,4.185,14,.142,.56,0x533246)
 for(const z of [3.91,4.46])box(0,.033,z,14,.016,.022,0xffb78d)
 for(let i=-17;i<=17;i++)box(i*.4,.035,4.185,.18,.01,.012,0xed8990)
 for(const x of [-4.48,2.64]){
   for(let j=0;j<11;j++)box(x,.001,2.98+j*.091,.56,.072,.081,0x885f57)
   for(const a of [-.245,.245])for(const z of [3.21,3.88])rod(x+a,-.035,z,.041,.31,0x492f30)
 }
 build();smallTrees.build()
 // Trazas de los buses que rodean el área del ejercicio, sin posprocesado por ojo.
 const traces=painted(1536,960,(c,w,h)=>{
   c.scale(w/14,h/9);c.translate(7,4.5)
   c.shadowBlur=9;c.shadowColor='#f14072'
   for(const [offset,width,color] of [[0,.028,'#ec7e8e'],[.055,.009,'#ffd3b0'],[-.05,.008,'#f597a2']]){
     c.lineWidth=width;c.strokeStyle=color
     for(const z of [-4.32,-3.29,-.93,.11,2.65]){
       c.beginPath();c.moveTo(-6.81,z+offset);c.lineTo(6.81,z+offset);c.stroke()
     }
     for(const x of [-6.68,-5.72,5.72,6.68]){
       c.beginPath();c.moveTo(x+offset,-4.41);c.lineTo(x+offset,2.81);c.stroke()
     }
   }
   c.shadowBlur=0
   for(let i=0;i<760;i++){
     c.fillStyle=i%3?'#c86583':'#ffcf94'
     const z=[-4.32,-3.29,-.93,.11,2.65][i%5]
     c.fillRect(rnd()*13.6-6.8,z+(rnd()-.5)*.39,rnd()*.15,.012)
   }
 })
 const tracks=new T.Mesh(new T.PlaneGeometry(14,9),new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{letters:{value:letters},traces:{value:traces}},
   vertexShader:`
     varying vec2 coord;
     void main(){
       coord=uv;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     ${typeShader}
     varying vec2 coord;
     uniform sampler2D traces;
     void main(){
       vec4 track=texture2D(traces,coord);
       gl_FragColor=vec4(track.rgb,track.a*ink(coord*vec2(168.,72.))*2.);
     }`
 }))

 tracks.rotation.x=-Math.PI/2;tracks.position.y=.009;root.add(tracks)
 const people=pulse(root,letters),architecture=towers(root,letters)
 const animate=t=>{people(t);architecture.tick(t)}
 animate.street=people.street
 let walking=false,air=false,updateBatch=()=>{}
 // Agrupar torres por geometría. Solo cambian las filas Y de las matrices.
 function pack(){
   const sources=new Map()
   slots.traverse(mesh=>{
     if(!mesh.isInstancedMesh)return
     const group=sources.get(mesh.geometry)??[]
     group.push(mesh);sources.set(mesh.geometry,group)
   })
   const jobs=[]
   for(const [geo,meshes] of sources){
     const n=meshes.reduce((a,m)=>a+m.count,0)
     const combined=new T.InstancedMesh(geo,mat,n)
     combined.instanceMatrix.setUsage(T.DynamicDrawUsage)
     combined.frustumCulled=false;combined.castShadow=combined.receiveShadow=true
     const data=combined.instanceMatrix.array
     let offset=0
     for(const mesh of meshes){
       const node=mesh.parent,src=mesh.instanceMatrix.array
       data.set(src,offset)
       const col=new T.Color()
       for(let i=0;i<mesh.count;i++){
         mesh.getColorAt(i,col);combined.setColorAt(i+offset/16,col)
         data[offset+i*16+12]+=node.position.x;data[offset+i*16+14]+=node.position.z
       }
  
       jobs.push({node,src,data,offset,combined})
       offset+=src.length;mesh.removeFromParent();mesh.dispose()
     }
     slots.add(combined)
   }
   updateBatch=()=>{
     for(const {node,src,data,offset,combined} of jobs){
       const y=node.position.y,k=node.scale.y
       for(let i=1;i<src.length;i+=16){
         data[offset+i]=src[i]*k;data[offset+i+4]=src[i+4]*k;data[offset+i+8]=src[i+8]*k
         data[offset+i+12]=src[i+12]*k+y
       }
     }
     for(const m of slots.children)if(m.isInstancedMesh)m.instanceMatrix.needsUpdate=true
   }
 }
 const pins=[]
 for(const j of [3,10]){
   const map=painted(512,256,()=>{})
   map.generateMipmaps=false;map.minFilter=T.LinearFilter
   const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,depthTest:false}))
   sprite.userData.index=j;sprite.renderOrder=5;sprite.scale.set(2.22,1.11,1);root.add(sprite);pins.push({sprite,j})
 }
 // Un único rótulo sigue la torre que se está convirtiendo.
 const badgeMap=painted(768,336,()=>{})
 badgeMap.generateMipmaps=false;badgeMap.minFilter=T.LinearFilter
 const badge=new T.Sprite(new T.SpriteMaterial({map:badgeMap,depthWrite:false,depthTest:false}))
 badge.renderOrder=6;badge.visible=false;root.add(badge)
 const activePin={sprite:badge,j:0}
 let reading=null,vr=false
 function paintReading(){
   const {name,origin,target,from,to,index}=reading
   badge.userData.index=activePin.j=index
   const c=badgeMap.image.getContext('2d')
   const edge=parts[index].kind===1?'#ff93b7':parts[index].kind===2?'#ffca84':'#ffcfbf'
   c.clearRect(0,0,768,336)
   c.fillStyle=edge;c.beginPath();c.roundRect(5,5,758,280,49);c.fill()
   c.beginPath();c.moveTo(333,280);c.lineTo(384,335);c.lineTo(435,280);c.fill()
   c.fillStyle='#180e15';c.beginPath();c.roundRect(14,14,740,262,41);c.fill()
   c.textAlign='center';c.fillStyle=edge
   if(vr){
     c.font='bold 57px monospace';c.fillText(origin.replace(' · Original','')+'   →   '+target,384,98,690)
     c.fillStyle='#fff';c.font='bold 88px monospace';c.fillText(money(from)+'  →  '+money(to),384,210,697)
   }else{
     c.font='bold 68px monospace';c.fillText(name.toUpperCase(),384,104,680)
     c.fillStyle='#fff';c.font='bold 110px monospace';c.fillText(money(values[index]),384,230,693)
   }
   badgeMap.needsUpdate=true
 }
 const lampRing=new T.Mesh(new T.RingGeometry(.23,.29,32),new T.MeshBasicMaterial({color:0xffdb61,side:T.DoubleSide}))
 lampRing.rotation.x=-pi/2;root.add(lampRing)
 let lastHeight=0,needsUpdate=true,smallDisplay=false
 let reshape=()=>{}
 let currentId=-1,values,maximum,highlight=-1,peak=-1,lastEx=0
 function rebuild(s){
   slots.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
   parts.length=0;slots.clear()
   const n=s.rows.length,front=Math.floor(n/2)
   const indices=markers(s)
   pins.forEach((pin,k)=>{pin.j=pin.sprite.userData.index=indices[k]})
   for(let j=0;j<n;j++){
     // En las demás series los extremos ocupan las esquinas delanteras.
     // Así una primera cuota alta nunca tapa la etiqueta del último pago.
     const first=s.id?(j<front-1||j===n-1):j<front
     const m=first?front:n-front
     const col=s.id?(first?(j===n-1?front-1:j):j-front+1):(first?front-1-j:j-front)
     const space=10.25/m,x=(col-(m-1)/2)*space,z=first?1.16:-2.09
     const kind=indices.indexOf(j)+1
     const w=Math.min(space*.79,kind?1.47:1.28),d=kind?1.48:1.27
     const base=group(slots),b=group(slots),cap=group(slots)
     for(const el of [base,b,cap])el.position.set(x,0,z)
     const ground=kit(base,shapes,mat)
     const tone=kind===1?0xff4084:kind===2?0xffb247:[0xe899ae,0xd69681,0xef638a,0xad687e][j%4]
     ground.box(0,.035,0,w+.16,.137,d+.17,0x714555)
     ground.box(0,.122,0,w+.13,.055,d+.15,white)
     ground.box(0,.235,0,w*.95,.186,d*.95,ink)
     ground.box(0,.26,d*.515,w*.47,.04,.199,tone)
     for(let a=-2;a<=2;a++)ground.box(a*w*.23,.235,d*.48,.038,.183,.045,tone)
     ground.build()
     const floors=Math.min(24,Math.max(7,Math.round(5+s.rows[j].flow/Math.max(...s.rows.map(r=>r.flow),1)*15)))
     const tube=new T.Mesh(shapes.box,mat);tube.visible=false;slots.add(tube)
     tube.scale.set(w+.1,1,d+.11);tube.position.set(x,0,z)
     tube.userData.index=j;parts.push({x,z,w,d,b,cap,tube,base,floors,kind,portX:x+(!kind&&j%4===1?.265*w:0)})
   }
   pack()
   reshape=architecture.build(parts)
 }
 let snapshot
 function set(s,amounts){
   snapshot=s
   if(parts.length!==s.rows.length||s.id!==currentId)rebuild(s)
   maximum=Math.max(...s.rows.map(r=>Math.max(r.flow,r.value)),1);currentId=s.id
   peak=!s.id&&s.rate>0?s.peak.t-1:-1
   present(amounts,true)
 }
 function present(amounts,labels){
   values=amounts;needsUpdate=true
   if(!labels)return
   if(reading){paintReading();return}
   const s=snapshot
   for(const [index,{sprite,j}] of pins.entries()){
     const map=sprite.material.map,c=map.image.getContext('2d'),tone=index===0?'#ff93b7':'#ffce88'
     c.clearRect(0,0,512,256)
     c.fillStyle=tone;c.beginPath();c.roundRect(4,2,504,212,36);c.fill()
     c.beginPath();c.moveTo(207,207);c.lineTo(256,256);c.lineTo(305,207);c.fill()
     c.fillStyle=index===0?'#260d19':'#27150e';c.beginPath();c.roundRect(11,9,490,198,29);c.fill()
     c.textAlign='center';c.fillStyle=tone;c.font='bold 59px monospace';c.fillText(period(s.c,j+1).toUpperCase(),256,83,456)
     c.font='bold 78px monospace';c.fillStyle='white';c.fillText(money(values[j]),256,173,449)
     map.needsUpdate=true
   }
 }
 function move(ex){
   if(!needsUpdate&&ex===lastEx)return lastHeight
   needsUpdate=false;lastEx=ex
   let top=0
   parts.forEach(({b,cap,tube,x,z,w,d},j)=>{
     const h=Math.max(.035,values[j]/maximum*5.18)
     b.position.y=.325+ex*.51;b.scale.y=h
     cap.position.y=.325+h+ex*1.22
     tube.scale.y=cap.position.y+.22;tube.position.y=tube.scale.y/2
     top=Math.max(top,cap.position.y+.35)
   })
   for(const {sprite,j} of pins){
     sprite.visible=!reading&&(!walking||air)&&ex<.1
     sprite.material.depthTest=air
     if(sprite.visible){
       const {x,z,cap}=parts[j],width=smallDisplay&&air?3.21:2.22
       sprite.userData.width=width
       sprite.scale.set(width,width/2,1)
       sprite.position.set(x,cap.position.y+.56+width/4,z)
     }
   }
   badge.visible=!!reading
   if(reading){
     const {portX,z,cap}=parts[reading.index],width=vr?4.9:smallDisplay?3.26:2.32
     badge.userData.width=width
     badge.scale.set(width,width*336/768,1)
     badge.position.set(portX,cap.position.y+.56+badge.scale.y/2,z)
   }
   const focus=parts[reading?.index??(highlight>=0?highlight:peak)]
   lampRing.visible=!!focus
   if(focus)lampRing.position.set(focus.portX,focus.cap.position.y+.24,focus.z)
   reshape()
   updateBatch()
   return lastHeight=top
 }
 return {set,present,move,parts,animate,sun,pins:[...pins,activePin],mat,shapes,
   get reading(){return reading},
   set reading(item){reading=item;needsUpdate=true},
   set vr(value){vr=value;if(reading)paintReading();needsUpdate=true},
   compact(value){if(value!==smallDisplay){smallDisplay=value;needsUpdate=true;move(lastEx)}},street(active,flight=false){needsUpdate=true;walking=active;air=flight;animate.street(active&&!flight);avenueTrees.visible=!active||flight;move(active?0:lastEx)},focus(i){needsUpdate=true;highlight=i;move(lastEx)}}
}