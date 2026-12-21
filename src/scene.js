import {lettering} from './lettering.js'
import * as T from 'three'
import {pilot} from './pilot.js'
import {transfers} from './transfer.js'
import {avenue} from './avenue.js'
import {surroundings} from './district.js'
import {instrument} from './art.js'

export function createScene(canvas,api){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));renderer.xr.enabled=true
 renderer.setClearColor(0,0)
 const scene=new T.Scene(),root=new T.Group(),camera=new T.PerspectiveCamera(34,1,.015,240)
 scene.add(root)
 const letters=lettering()
 const model=instrument(root,letters),sky=surroundings(letters)
 scene.add(sky.world)
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFShadowMap
 const flow=transfers(model,api.still)
 const walk=avenue({scene,root,model,camera,sky,api,renderer,replay:flow.play})
 const controls=pilot(walk),{keys,pad}=controls
 let lastShadow=-Infinity,lookX=0,lookY=0,width=0,height=0,moving,dirty=true,s,session=null,xr=null,previousPaint=-1
 const anchor=new T.Vector3()
 const task = document.getElementById('flightTask')
 const toolbar = document.getElementById('playTools')
 let panel, toolbarBottom
 function measureControls() {
   panel = task.getBoundingClientRect()
   toolbarBottom = toolbar.getBoundingClientRect().bottom
   dirty = true
 }
 const resize = new ResizeObserver(measureControls)
 resize.observe(task)
 resize.observe(toolbar)
 resize.observe(canvas.parentElement)

 // Mantener los rótulos cerca de su azotea al volar por encima del distrito.
 function fitLabels() {
   for (const {sprite} of model.pins) {
     sprite.center.set(.5,.5)
     if (!walk.flying || !sprite.visible) continue
     sprite.getWorldPosition(anchor).applyMatrix4(camera.matrixWorldInverse)
     if (anchor.z >= -1) continue
     const scale = height * camera.projectionMatrix.elements[5] * root.scale.x / (-2 * anchor.z)
     const pixels = Math.min(sprite.userData.width * scale, 186, width * .36)
     const {image} = sprite.material.map
     const ratio = image.height / image.width
     sprite.scale.set(pixels / scale, pixels * ratio / scale, 1)
     anchor.applyMatrix4(camera.projectionMatrix)
     const x = width * .5 * (1 + anchor.x)
     const y = height * .5 * (1 - anchor.y)
     if (x < 0 || x > width || y < 0 || y > height) continue
     const margin = pixels * .5 + 7
     const targetX = T.MathUtils.clamp(x, margin, width - margin)
     const underTask = targetX > panel.left - margin && targetX < panel.right + margin
     const top = (underTask ? panel.bottom : toolbarBottom) + 6
     const offset = top - y + pixels * ratio / 2
     sprite.center.y += T.MathUtils.clamp(offset / (pixels * ratio), 0, 1.35)
     sprite.center.x += T.MathUtils.clamp((x - targetX) / pixels, -.38, .38)
   }
 }
 const ray=new T.Raycaster(),mouse=new T.Vector2()
 function locate(e){
  const rect=canvas.getBoundingClientRect()
  mouse.set((e.clientX-rect.left)/width*2-1,1-(e.clientY-rect.top)/height*2)
  ray.setFromCamera(mouse,camera)
  const hit=walk.hit(ray);walk.highlight(hit);dirty=true
  return hit
 }
 canvas.onpointerdown=e=>{
   if(moving)return
   canvas.setPointerCapture(e.pointerId)
   moving={pointer:e.pointerId,lookX,lookY,x:e.clientX,y:e.clientY}
 }
 canvas.onpointermove=e=>{
   if(!moving){canvas.style.cursor=locate(e)?'pointer':'grab';return}
   if(e.pointerId!==moving.pointer)return
   const dx=e.clientX-moving.x,dy=e.clientY-moving.y
   if(Math.abs(dx)+Math.abs(dy)>4)moving.drag=true
   if(!moving.drag||walk.reading)return
   walk.highlight(null);dirty=true
   lookX=moving.lookX-dx*.004;lookY=T.MathUtils.clamp(moving.lookY-dy*.004,-1.45,1.45)
 }
 canvas.onpointerup=e=>{
   if(e.pointerId!==moving?.pointer)return
   if(!moving.drag){locate(e);walk.select(ray);dirty=true}
   moving=null
 }
 canvas.onpointercancel=e=>{if(e.pointerId===moving?.pointer)moving=null}
 canvas.onpointerleave=()=>{walk.highlight(null);dirty=true}
 function center(){controls.clear();lookX=lookY=0;walk.center();dirty=true}
 function update(snap){
   s=snap;flow.update(s);dirty=true
   if(!walk.active&&!session)walk.start(s)
   else walk.refresh(s)
 }
 function restore(){
   xr?.dispose();xr=null;session=null
   width=0
   walk.start(s);center();api.exit()
 }
 async function enter(){
   if(session)return
   const {startXR}=await import('./xr.js')
   session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','hand-tracking']})
   try{
     controls.clear();walk.stop();model.compact(false);fitLabels()
     dirty=true
     renderer.xr.setReferenceSpaceType('local')
     const floor=session.requestReferenceSpace('local-floor').catch(()=>null)
     await renderer.xr.setSession(session)
     xr=startXR({scene,renderer,walk,s,floorRef:await floor})
   }catch(e){await session.end().catch(()=>{});restore();throw e}
   session.addEventListener('end',restore,{once:true})
 }
 renderer.setAnimationLoop((time,frame)=>{
   if(!s||session&&!xr)return
   const elapsed=Math.min(.25,Math.max(0,(time-previousPaint)/1000)),dt=Math.min(elapsed,.07)
   if(!dirty&&!session&&((api.still&&!controls.active&&!flow.pending)||time-previousPaint<15))return
   previousPaint=time
   const dialog=document.querySelector('dialog[open]')
   const changed=flow.draw(elapsed,walk.reading||!!dialog)
   if(dirty||changed)model.move(0)
   const seconds=api.still?0:time*.001
   model.animate(seconds);sky.animate(seconds)
   if(!session){
     if(dialog&&controls.active)controls.clear()
     if(width!==canvas.clientWidth||height!==canvas.clientHeight){
       width=canvas.clientWidth;height=canvas.clientHeight
       measureControls()
       if(!height||!width)return
       renderer.setSize(width,height,false)
       model.compact(width<560||height<500)
       const portrait=width<=height*1.08||width<780
       camera.aspect=width/height
       camera.fov=portrait?Math.min(119,Math.max(82,2*Math.atan(.61/camera.aspect)*180/Math.PI)):height<540?79:66
       camera.updateProjectionMatrix()
     }
     walk.desktop(dt,keys,lookY+(height<540&&width>height?.117:0),lookX,pad)
     camera.updateMatrixWorld();fitLabels()
   }else if(frame)xr.tick(dt,frame)
   // La sombra del suelo puede seguir el movimiento a menor frecuencia.
   // La fachada, los rótulos y la selección mantienen el ritmo del visor.
   if((dirty||changed)&&(!flow.moving||time-lastShadow>=125)){
     renderer.shadowMap.needsUpdate=true;lastShadow=time
   }
   dirty=false;renderer.render(scene,camera)
 })
 return {center,replay:flow.play,update,enter,menu(){walk.menu();dirty=true}}
}
