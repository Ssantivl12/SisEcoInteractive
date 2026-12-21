import * as T from 'three'
import {streetMap} from './streetMap.js'
import {painted,basic} from './art.js'
import {accent,valueLabel} from './frontage.js'
import {presets} from './menus.js'
import {solve,flightTask,period,money,pct,cross,answer,cases,delta} from './model.js'

export function avenue({scene,root,model,camera,sky,api,renderer,replay}){
 const locator=streetMap(scene,model)
 const rig=new T.Group(),floor=new T.Mesh(new T.PlaneGeometry(139,73))
 floor.rotation.x=-Math.PI/2;floor.position.z=-8;floor.visible=false;scene.add(floor)
 scene.add(rig)
 const map=painted(1280,720,()=>{}),ctx=map.image.getContext('2d')
 map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const panel=new T.Mesh(new T.PlaneGeometry(1.28,.72),basic(map,{transparent:true,depthTest:false,depthWrite:false}))
 panel.renderOrder=20;panel.visible=false;scene.add(panel)
 const dot=new T.Mesh(new T.RingGeometry(.31,.39,48),new T.MeshBasicMaterial({color:0xff6399,side:T.DoubleSide}))
 dot.rotation.x=-Math.PI/2;dot.visible=false;scene.add(dot)
 const frame=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({transparent:true,opacity:.18,color:0xffafba,depthWrite:false}))
 frame.visible=false;scene.add(frame)
 const ribbonMap=painted(1408,172,()=>{}),ribbonCtx=ribbonMap.image.getContext('2d')
 const ribbon=new T.Mesh(new T.PlaneGeometry(1.44,.176),basic(ribbonMap,{transparent:true,depthWrite:false,depthTest:false}))
 ribbon.renderOrder=19;ribbon.visible=false;scene.add(ribbon)
 let held=null,eyeLevel=1.66,airTargets=[],pitchOffset=.135
 function caption(a,b){
   const ctx=ribbonCtx
   ctx.clearRect(0,0,1408,172);ctx.fillStyle='#24141ced';ctx.beginPath();ctx.roundRect(0,0,1408,172,36);ctx.fill()
   ctx.textAlign='center';ctx.font='bold 49px Arial';ctx.fillStyle='#ffffff';ctx.fillText(a,704,69,1340)
   ctx.fillStyle='#ffddde';ctx.font='40px Arial';ctx.fillText(b,704,132,1340)
   ribbonMap.needsUpdate=true;ribbon.position.copy(head);ribbon.rotation.set(0,viewerYaw,0,'YXZ')
   ribbon.translateZ(-1.57);ribbon.position.y+=!held?.dragging?.7:-.53;ribbon.rotation.x=!held?.dragging?.42:-.31;ribbon.visible=true;ribbon.updateMatrixWorld(true)
 }
 const up=new T.Vector3(0,1,0),localHead=new T.Vector3(),head=new T.Vector3(),cameraAngles=new T.Euler(0,0,0,'YXZ')
 let viewerYaw=0,s,selected=-1,exit,active=false,vr=false,buttons=[],hot=-1,turnReady=true,started=false
 let saved,floorRef,originY=1.66
 const text=(label,x,y,font,color='#fff',max=1160)=>{
   ctx.fillStyle=color;ctx.font=font;ctx.fillText(label,x,y,max)
 }
 function rect(x,y,w,h,r,c){
   ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 let sheet='menu',page=0,showAnswer=false,proposed=0
 function openSheet(name){
   sheet=name;hot=-1;showAnswer=false
   if(name==='scenarios')proposed=s.rate
   if(name==='list')page=Math.floor(s.id/6)
   document.body.dataset.tower=name
   drawPanel()
 }
 function simulate(v){
   center()
   api.rate(v,true);replay()
 }
 function scenarios(rowOf){
   const base=api.ref(),preview=solve(s.id,proposed),c=s.c
   text('Escenarios',52,74,'bold 52px Arial')
   ctx.textAlign='right'
   text('Ej. '+c.number+' · '+c.title,1227,72,'37px Arial','#fda9be',765)
   const select=v=>{proposed=Math.max(0,Math.min(c.max,v));drawPanel()}
   rowOf(presets(c).map(({label,rate})=>[label+' · '+pct(rate),()=>select(rate),rate===proposed]),109)
   ctx.textAlign='left'
   text('Tasa '+c.freq,51,278,'33px Arial','#e1c9c6',305)
   text(pct(proposed),51,358,'bold 60px Arial','#fff',300)
   text(c.label,384,278,'33px Arial','#e1c9c6',390)
   text(answer(preview),384,358,'bold 57px Arial','#ffcf87',390)
   text('Cambio frente al '+pct((base||s).rate),835,278,'33px Arial','#e1c9c6',390)
   text(delta(preview,base||s),835,358,'bold 49px Arial','#ffacbb',390)
   const adjust=d=>select(Math.round((proposed+d)*1000)/1000)
   rowOf([['− 0,1',()=>adjust(-.1)],['+ 0,1',()=>adjust(.1)],[base?.rate===proposed?'Quitar base':'Guardar como base',()=>base?.rate===proposed?api.clearRef():api.pin(proposed)]],405)
   rowOf([['Menú',()=>openSheet('menu')],['Resolver',()=>openSheet('lesson')],['Simular al '+pct(proposed),()=>simulate(proposed),true]],554)
   map.needsUpdate=true
 }
 function lesson(rowOf){
   const c=s.c
   if(sheet==='list'){
     text('Ejercicios   /   Unidad 2',55,86,'bold 56px Arial')
     ctx.textAlign='right'
     text('Pág. '+cases[page*6].page+'    ·    '+(page+1)+' / '+Math.ceil(cases.length/6),1220,83,'36px Arial','#fda9be')
     for(let r=0;r<3;r++){
       const start=page*6+r*2
       const items=cases.slice(start,start+2).map(item=>[
          item.number+' · '+item.title,
          ()=>{api.exercise(item.id);placePanel(-1,'lesson')},item.id===s.id])
       if(items.length)rowOf(items,136+r*132)
     }
     const pages=Math.ceil(cases.length/6)
     const turn=dir=>{page=(page+dir+pages)%pages;hot=-1;drawPanel()}
     rowOf([['‹ Anterior',()=>turn(-1)],['Menú',()=>openSheet('menu')],['Siguiente ›',()=>turn(1)]],554)
   }else{
     const other=api.ref()
     text('Ej. '+c.number+'   ·   '+c.title,51,76,'bold 46px Arial','#fff',785)
     ctx.textAlign='right';text(pct(s.rate)+' '+c.freq,1227,75,'bold 38px Arial','#ffc68e',375)
     ctx.textAlign='left'
     let line='',y=145
     ctx.font='37px Arial'
     for(const word of c.question.split(' ')){
       if(ctx.measureText(line+word).width>1165){text(line,52,y,'37px Arial','#fce0e1');line='';y+=47}
       line+=word+' '
     }
     text(line,52,y,'37px Arial','#fce0e1')
     const summary=showAnswer?c.label+'   '+answer(s)+(other?'   ·   '+delta(s,other)+' frente al '+pct(other.rate):''):'Ajusta la tasa y comprueba tu resultado.'
     text(summary,52,368,'bold 40px Arial',showAnswer?'#ffcf87':'#ff99af')
     const adjust=d=>api.rate(Math.round((s.rate+d)*1000)/1000,true)
     rowOf([['− 0,1',()=>adjust(-.1)],['+ 0,1',()=>adjust(.1)],['Original '+pct(c.rate),()=>api.rate(c.rate,true)],[other?.rate===s.rate?'Fijado':'Fijar',()=>api.pin(s.rate)]],411)
     rowOf([['Ejercicios',()=>openSheet('list')],[showAnswer?'Ocultar':'Ver resultado',()=>{showAnswer=!showAnswer;drawPanel()},true],['Simular',()=>simulate(s.rate)],['Continuar',close]],554)
   }
   map.needsUpdate=true
 }
 function drawPanel(){
   if(!panel.visible)return
   ctx.clearRect(0,0,1280,720)
   rect(0,0,1280,720,47,'#120e12fc')
   buttons=[]
   ctx.textAlign='left'
   if(sheet==='scenarios'){scenarios(rowOf);return}
   if(sheet==='list'||sheet==='lesson'){lesson(rowOf);return}
   const row=s.rows[selected],color=row?accent(s,row.t):'#ff719c'
   rect(42,40,29,44,9,color)
   ctx.textAlign='left'
   text(row?period(s.c,row.t).toUpperCase():'CHRONOS    /    DISTRITO FINANCIERO',91,77,'bold 41px Arial','#ffdbda',799)
   ctx.textAlign='right'
   text('Tasa '+s.c.freq+'   '+pct(s.rate),1226,76,'bold 37px Arial','#fbbcc1',428)
   ctx.textAlign='left'
   if(row){
     const ref=api.ref(),old=ref?.rows[selected],diff=old?row.value-old.value:0
     text(s.c.kind==='loan'?'Capital hoy':'Flujo original',54,152,'36px Arial','#dbc2bf')
     text(valueLabel(s),669,152,'36px Arial','#dbc2bf')
     text(money(s.c.kind==='loan'?row.flow/(1+s.rate/100)**row.t:row.flow),50,239,'bold 76px Arial','#ffffff',515)
     text('→',552,235,'bold 63px Arial','#ff819c')
     text(money(row.value),665,239,'bold 76px Arial','#ffb4c6',548)
     const formula=s.c.kind==='loan'?'Interés   '+money(row.interest)+'    ·    Saldo   '+money(row.balance):money(row.flow)+(s.future?' × ':' ÷ ')+'(1 + '+pct(s.rate)+') ^ '+(s.future?s.rows.length-row.t:row.t)
     text(formula,55,310,'39px Arial')
     let hint=old?'Frente al '+pct(ref.rate)+'    '+(diff<-.005?'−':diff>.005?'+':'')+money(Math.abs(diff)):'Fija un resultado y cambia la tasa para ver la diferencia.'
     if(!ref&&!s.id){
       const d=s.rows[3].value-s.rows[10].value
       hint=Math.abs(d)<.005?'Las torres 4 y 11 tienen el mismo valor hoy.':'El año '+(d>0?4:11)+' vale '+money(Math.abs(d))+' más que el año '+(d>0?11:4)+'.'
     }
     text(hint,55,375,'36px Arial','#e3bdc3')
   }else{
     if(!vr)text('Destinos',49,182,'bold 72px Arial')
     text('Selecciona una torre para ver su importe o el suelo para viajar.',54,249,'37px Arial','#f9e3df')
     text(vr?'Palanca izquierda para volar. Derecha para altura y giro.':document.body.classList.contains('touchPilot')?'Arrastra para mirar y usa las flechas para cambiar la altura.':'Vuela con WASD. Espacio sube y Shift baja.',54,312,'37px Arial','#f9e3df')
     text('La altura representa '+(s.c.kind==='loan'?'cada pago.':s.future?'el valor al final del plazo.':'el valor de cada ingreso o pago hoy.'),54,375,'35px Arial','#ffcf87')
   }
   function rowOf(list,y){
     const w=(1180-(list.length-1)*16)/list.length
     list.forEach(([name,fn,primary],i)=>{
       const x=50+i*(w+16),idx=buttons.length
       buttons.push({fn,x,y,w})
       rect(x,y,w,110,22,hot===idx?'#c6466d':primary?'#9c264c':'#3e252e')
       ctx.textAlign='center';text(name,x+w/2,y+69,'bold 38px Arial','#fff',w-22)
     })
   }
   if(vr&&!row)rowOf([['Resolver ejercicio',()=>openSheet('lesson')],['Tasa del ejercicio · '+pct(s.c.rate),()=>api.go(s.c.rate)]],425)
   else if(row)rowOf([['0 %',()=>api.go(0)],...(!s.id?[['Equilibrio',()=>api.go(cross)]]:[]),[pct(s.c.rate),()=>api.go(s.c.rate),true],[api.ref()?.rate===s.rate?'Fijado':'Fijar',()=>api.pin(s.rate)]],425)
   rowOf([...(vr&&!row?[['Salir de VR',()=>exit()]]:[]),['Centrar',center],...(!s.id?[['Ir al año 4',()=>travel(3)],['Ir al año 11',()=>travel(10)]]:[['Primer periodo',()=>travel(0)],['Último periodo',()=>travel(s.rows.length-1)]]),['Continuar',close,true]],554)
   if(vr&&!row)rowOf([['Ejercicios',()=>openSheet('list'),true],['Escenarios',()=>openSheet('scenarios')],['Animar torres',()=>{close();replay()}]],99)
   map.needsUpdate=true
 }
 function close(){panel.visible=false;hot=-1;selected=-1;delete document.body.dataset.tower}
 function placePanel(index=-1,section='menu'){
   sheet=section;showAnswer=false
   ribbon.visible=false;selected=index;hot=-1
   panel.rotation.set(vr?0:cameraAngles.x,viewerYaw,0,'YXZ')
   panel.position.copy(head);panel.translateZ(vr?-1.18:-Math.max(1.18,.77/(camera.aspect*Math.tan(camera.fov*Math.PI/360))))
   panel.position.y-=.06;panel.visible=true;panel.updateMatrixWorld(true)
   document.body.dataset.tower=index<0?sheet:String(index+1)
   drawPanel()
 }
 function track(position,rotation){
   localHead.copy(position)
   cameraAngles.setFromQuaternion(new T.Quaternion().copy(rotation),'YXZ')
   sync()
 }
 function sync(){
   rig.updateMatrixWorld(true)
   head.copy(localHead).applyMatrix4(rig.matrixWorld)
   viewerYaw=rig.rotation.y+cameraAngles.y
 }
 function move(x,z,yaw=viewerYaw){
   rig.rotation.y=yaw-cameraAngles.y
   const delta=localHead.clone().applyAxisAngle(up,rig.rotation.y)
   rig.position.set(x-delta.x,originY,z-delta.z);sync()
 }
 function travel(j){
   ribbon.visible=false;close()
   const part=model.parts[j]
     if(!part){
       originY=(vr?54:77)-localHead.y
       const narrow=!vr&&renderer.domElement.clientWidth<renderer.domElement.clientHeight*.78
       if(narrow)move(24,92,.22)
       else move(vr?34:36,vr?75:84,.405)
     }
     else{
       originY=Math.max(21,part.cap.position.y*10+12)-localHead.y
       move(part.x*10,part.z*10+(part.z<0?-46:46),part.z<0?Math.PI:0)
     }
 }
 function center(){
   if(!active)return
   if(!vr){
     pitchOffset=-.51
     camera.rotation.set(pitchOffset,0,0,'YXZ');track(camera.position,camera.quaternion)
   }
   travel()
 }
 function beginFlight(){
   document.body.classList.add('in-flight')
   renderer.shadowMap.needsUpdate=true
   if(!vr)pitchOffset=-.51
   travel()
   if(vr)caption(flightTask(s),'Altura = importe · Gatillo elige · Agarre abre el menú')
 }
 function limit(x,z,y){
   const d=Math.hypot(x,z)
   if(d>175){x*=175/d;z*=175/d}
   y=T.MathUtils.clamp(y,12,139)
   for(const p of model.parts){
     if(y>p.cap.position.y*10+9)continue
     const dx=x-p.x*10,dz=z-p.z*10,a=p.w*5+2.6,b=p.d*5+2.6
     if(Math.abs(dx)<a&&Math.abs(dz)<b){
       // Al bajar sobre una azotea se detiene el descenso sin empujar al visitante de lado.
       if(y<head.y && head.y>=p.cap.position.y*10+9){y=p.cap.position.y*10+9;continue}
       if(a-Math.abs(dx)<b-Math.abs(dz))x=p.x*10+(dx<0?-a:a)
       else z=p.z*10+(dz<0?-b:b)
     }
   }
   originY=y-localHead.y;move(x,z)
 }
 function climb(amount,dt){
   if(panel.visible||Math.abs(amount)<.18)return
   limit(head.x,head.z,head.y+amount*Math.min(.07,dt)*(vr?13:29));ribbon.visible=false
 }
 function step(x,y,dt){
   const strength=Math.min(1,Math.hypot(x,y))
   if(strength<=.16)return
   const distance=(strength-.16)/.84*(vr?18:39)*Math.max(0,Math.min(dt,.07))/Math.hypot(x,y)
   const right=Math.cos(viewerYaw),front=Math.sin(viewerYaw)
   limit(head.x+(x*right+y*front)*distance,head.z+(y*right-x*front)*distance,head.y)
 }
 function refresh(state){
   if(s?.id!==state.id||!state.rows[selected]&&selected>=0){close();held=null;ribbon.visible=false}
   s=state;airTargets=model.parts.map(p=>p.tube)
   if(active)drawPanel()
 }
 function start(state,onExit,controls=[],space=null){
   if(active)return
   active=true;exit=onExit;pitchOffset=.135;vr=!!space;floorRef=space?.floorRef;started=false;turnReady=true
   document.body.classList.add('on-street')
   saved={parent:root.parent,pos:root.position.clone(),rot:root.rotation.clone(),scale:root.scale.x,
     sky:sky.world.position.clone(),skyRot:sky.world.rotation.clone(),skyScale:sky.world.scale.x,
     sun:model.sun.position.clone(),bias:model.sun.shadow.normalBias,range:model.sun.shadow.camera.right,controls}
   rig.add(camera,...controls);scene.add(root)
   camera.near=.055;camera.far=980;camera.updateProjectionMatrix()
   root.position.set(0,0,0);root.rotation.set(0,0,0);root.scale.setScalar(10)
   model.sun.position.set(-7,14,8);model.sun.shadow.normalBias=.11
   bounds(100,400)
   model.vr=vr;model.street(true,true)
   sky.world.position.set(0,0,0);sky.world.rotation.set(0,0,0);sky.world.scale.setScalar(10)
   scene.fog=new T.FogExp2(0x070509,.0037)
   refresh(state);scene.updateMatrixWorld(true)
   if(!vr){
     eyeLevel=1.66;originY=0;camera.position.set(0,1.66,0);camera.rotation.set(.135,0,0,'YXZ')
     track(camera.position,camera.quaternion);beginFlight()
   }
 }
 function bounds(r,far){
   const cam=model.sun.shadow.camera
   Object.assign(cam,{left:-r,right:r,top:r,bottom:-r,far})
   cam.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true
 }
 function stop(){
   if(!active)return
   document.body.classList.remove('in-flight');locator.hide();held=null;ribbon.visible=false;active=false;document.body.classList.remove('on-street');close()
   dot.visible=frame.visible=false
   rig.remove(camera);for(const obj of saved.controls)scene.add(obj)
   rig.position.set(0,0,0);rig.rotation.set(0,0,0)
   scene.fog=null;camera.near=.015;camera.far=240;camera.updateProjectionMatrix()
   saved.parent.add(root);root.position.copy(saved.pos);root.rotation.copy(saved.rot);root.scale.setScalar(saved.scale)
   model.street(false);model.sun.position.copy(saved.sun);model.sun.shadow.normalBias=saved.bias;bounds(saved.range,40)
   sky.world.position.copy(saved.sky);sky.world.rotation.copy(saved.skyRot);sky.world.scale.setScalar(saved.skyScale)
   scene.updateMatrixWorld(true)
 }

 function hit(ray){
   if(panel.visible){
     const h=ray.intersectObject(panel,false)[0]
     if(h){
       const x=h.uv.x*1280,y=(1-h.uv.y)*720
       h.button=buttons.findIndex(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+110)
       return h
     }
     return
   }
   {
     for(const {sprite} of model.pins){
       if(!sprite.visible)continue
       if(!vr){
         const hit=ray.intersectObject(sprite,false)[0]
         if(hit)return hit
         continue
       }
       const point=sprite.getWorldPosition(new T.Vector3()),nearest=ray.ray.closestPointToPoint(point,new T.Vector3())
       if(point.distanceTo(nearest)<sprite.scale.x*4.25)return {object:sprite,point:nearest,distance:nearest.distanceTo(ray.ray.origin)}
     }
   }
   const building=ray.intersectObjects(airTargets,false)[0]
   const ground=ray.intersectObject(floor,false)[0]
   if(ground&&(!building||ground.distance<building.distance)){
     return ground
   }
   return building
 }
 function highlight(h){
   dot.visible=frame.visible=false
   if(held)h={object:model.parts[held.index].tube}
   if(panel.visible){
     const i=h?.button??-1
     if(i!==hot){hot=i;drawPanel()}
     return
   }
   if(!h)return
   if(h.object===floor){
     dot.scale.setScalar(7);dot.position.copy(h.point);dot.position.y=.5;dot.visible=true
   }else{
     const p=model.parts[h.object.userData.index]
     if(!p)return
     frame.position.copy(p.tube.position).multiplyScalar(10)
     frame.scale.copy(p.tube.scale).multiplyScalar(10).addScalar(.4)
     frame.visible=true
   }
 }
 function press(ctrl,ray){
   if(held)return
   ribbon.visible=false
   const h=hit(ray)
   if(h?.object.userData.index!=null&&s.c.kind!=='term'){
     held={ctrl,index:h.object.userData.index,y:ctrl.position.y,rate:s.rate,dragging:false}
     return
   }
   select(ray)
 }
 function release(ctrl){
   if(held?.ctrl!==ctrl)return
   const {dragging,index}=held
   held=null;ribbon.visible=false
   if(dragging)api.commit()
   placePanel(index)
 }
 function select(ray){
   const h=hit(ray)
   if(panel.visible){
     if(h)buttons[h.button]?.fn()
     else close()
   }else if(h?.object===floor){limit(h.point.x,h.point.z,head.y)}
   else if(h)placePanel(h.object.userData.index)
   else if(vr)placePanel()
   highlight(null)
 }
 function desktop(dt,keys,pitch,yaw,pad){
   camera.rotation.set(T.MathUtils.clamp(pitch+pitchOffset,-1.53,1.53),yaw,0,'YXZ');track(camera.position,camera.quaternion)
   climb(Number(keys.has(' ')||keys.has('e')||pad.up)-Number(keys.has('shift')||keys.has('q')||pad.down),dt)
   locator.update(s,head,viewerYaw,false,panel.visible)
   if(!panel.visible)step(pad.x+Number(keys.has('d'))-Number(keys.has('a')),pad.z+Number(keys.has('s'))-Number(keys.has('w')),dt)
 }
 function tick(pose,dt,frame,session){
   track(pose.transform.position,pose.transform.orientation)
   if(!started){
     const eyeSpace=floorRef
     let eye=eyeSpace?frame.getViewerPose(eyeSpace)?.transform.position.y:null
     if(!Number.isFinite(eye)||eye<.75||eye>2.25)eye=1.66
     eyeLevel=eye;started=true;beginFlight()
   }
   locator.update(s,head,viewerYaw,true,panel.visible)
   if(ribbon.visible&&!held&&head.distanceTo(ribbon.position)>2.3)ribbon.visible=false
   if(held){
     const dy=held.y-held.ctrl.position.y
     if(Math.abs(dy)>.032)held.dragging=true
     if(held.dragging){
       const v=T.MathUtils.clamp(Math.round((held.rate+dy*s.c.max*2)*10)/10,0,s.c.max)
       if(Math.abs(v-s.rate)>.001){
         api.rate(v)
         const row=s.rows[held.index]
         caption(period(s.c,row.t)+'   ·   '+money(row.value)+' · '+valueLabel(s),'Tasa '+pct(s.rate)+'   ·   Suelta para consultar el cálculo')
       }
     }
     return
   }
   let turn=0
   for(const input of session.inputSources){
     const axes=input.gamepad?.axes
     if(!axes?.length)continue
     const x=axes[axes.length>=4?2:0]||0,y=axes[axes.length>=4?3:1]||0
     if(input.handedness==='right'){if(Math.abs(y)>Math.abs(x))climb(-y,dt);else turn=x}
     else if(!panel.visible){if(Math.hypot(x,y)>.16)ribbon.visible=false;step(x,y,dt)}
   }
   if(!panel.visible){
     if(Math.abs(turn)<.32)turnReady=true
     if(turnReady&&Math.abs(turn)>.7){
       ribbon.visible=false;move(head.x,head.z,viewerYaw-Math.sign(turn)*Math.PI/6);turnReady=false
     }
     limit(head.x,head.z,head.y)
   }
 }
 return {center,get flying(){return active},get active(){return active},get reading(){return panel.visible},select,hit,highlight,start,stop,refresh,desktop,tick,press,release,controller:locator.controller,menu(){if(held)return;if(panel.visible)close();else placePanel()}}
}