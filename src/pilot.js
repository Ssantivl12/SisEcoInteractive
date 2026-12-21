// El stick, la altura y la cámara tienen capturas independientes para usar varios dedos.
export function pilot(walk){
 const stick=document.getElementById('stick'),knob=stick.firstElementChild
 const pad={x:0,z:0,up:0,down:0},keys=new Set()
 const pointers=new Map()
 const touch=matchMedia('(any-pointer: coarse)').matches||navigator.maxTouchPoints>0
 document.body.classList.toggle('touchPilot',touch)
 function clear(){
   keys.clear()
   for(const finish of [...pointers.values()])finish()
 }
 function bind(el,move,reset){
   let active=null
   function release(){
     pointers.delete(active);active=null;el.classList.remove('held');reset()
   }
   el.onpointerdown=e=>{
     if(active!==null||walk.reading)return
     e.preventDefault()
     el.setPointerCapture(e.pointerId)
     active=e.pointerId;pointers.set(active,release);el.classList.add('held');move(e)
   }
   el.onpointermove=e=>{if(e.pointerId===active)move(e)}
   el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{if(active===e.pointerId)release()}
 }
 function aim(x,z){
   pad.x=x;pad.z=z
   knob.style.transform='translate('+x*84+'%,'+z*84+'%)'
 }
 bind(stick,e=>{
   const box=stick.getBoundingClientRect()
   const x=e.clientX-box.left-box.width/2,z=e.clientY-box.top-box.height/2
   const norm=Math.max(box.width*.31,Math.hypot(x,z))
   aim(x/norm,z/norm)
 },()=>aim(0,0))
 for(const key of ['up','down'])bind(document.getElementById('fly-'+key),()=>pad[key]=1,()=>pad[key]=0)
 window.addEventListener('keydown',e=>{
   if(!walk.active||walk.reading||document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return
   const key=e.key.toLowerCase()
   if(walk.flying&&key===' ')e.preventDefault()
   if(['w','a','s','d',' ','shift','q','e'].includes(key))keys.add(key)
 })
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 window.addEventListener('blur',clear)
 document.addEventListener('visibilitychange',clear)
 return {pad,keys,clear,get active(){return keys.size>0||pointers.size>0}}
}
