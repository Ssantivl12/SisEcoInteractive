import {flightTask,cases,solve,answer,delta,num,pct,cross,valid} from './model.js'
import {library,scenarioPanel} from './menus.js'
import {details,paired} from './details.js'
import {connect} from './link.js'
import {createScene} from './scene.js'
const $=id=>document.getElementById(id),modal=$('modal'),content=$('content')
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
const read=(key,backup)=>{try{return JSON.parse(localStorage.getItem('chronos.'+key))??backup}catch{return backup}}
const save=(key,value)=>{try{localStorage.setItem('chronos.'+key,JSON.stringify(value))}catch{}}
const slots=cases.map(c=>{
 const {rate,pins,ref,history}=read('case'+c.id,{})
 const allowed=v=>valid(c.id,v)
 return {rate:allowed(rate)?rate:c.id?c.rate:0,pins:Array.isArray(pins)?pins.filter(allowed):[],ref:allowed(ref)?ref:null,history:Array.isArray(history)?history.filter(allowed):[]}
})

let id=Number(read('id',0)),noticeTimer,enableAudio=false,audio,scene,s,ref,link
if(!cases[id])id=0
const slot=()=>slots[id]
function notice(str){clearTimeout(noticeTimer);$('notice').textContent=str;noticeTimer=setTimeout(()=>$('notice').textContent='',3000)}
function ping(f=580,d=.11){
 if(!enableAudio)return
 audio??=new AudioContext();audio.resume().catch(()=>{})
 const o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=f;g.gain.setValueAtTime(.064,audio.currentTime)
 g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+d);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d)
}
const same=(a,b)=>a!=null&&b!=null&&Math.abs(a-b)<1e-7
function draw(){
 const state=slot()
 s=solve(id,state.rate);ref=state.ref===null?null:solve(id,state.ref)
 scene?.update(s)
 $('airSolve').firstElementChild.textContent=s.id?'Ej. '+s.c.number+' · '+s.c.title:'Ej. 11 · ¿Qué vale más hoy al '+pct(s.rate)+'?'
 $('airSolve').ariaLabel='Resolver · '+flightTask(s)
 $('airRate').previousElementSibling.textContent='Tasa '+s.c.freq
 $('airRate').max=s.c.max;$('airRate').value=s.rate;$('airPct').textContent=pct(s.rate)
 $('airRate').style.setProperty('--pos',s.rate/s.c.max*100+'%')
}
let storeRemote
function persist(){
 clearTimeout(storeRemote)
 storeRemote=undefined
 const q=slot()
 q.history=[q.rate,...q.history.filter(v=>!same(q.rate,v))].slice(0,12)
 save('case'+id,q);save('id',id)
}
function commit(){
 persist();link?.send()
}
function rate(v,end=false){
 const q=slot()
 v=Math.min(s.c.max,Math.max(0,v))
 if(!id&&Math.abs(v-cross)<.035&&!end)v=cross
 if(same(v,q.rate)&&!end)return
 if(Math.floor(v)!==Math.floor(q.rate))ping(380+v*15,.047)
 q.rate=v;draw()
 if(end)commit();else link?.send()
}
function go(v){
 rate(v,true)
 scene?.replay()
}
function toggleScreen(){
 (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>notice('Usa F11 para pantalla completa'))
}
try{
 scene=createScene($('canvas'),{still,rate,go,commit,pin,clearRef,exercise,ref:()=>ref,exit:()=>notice('Sesión VR finalizada')})
}catch(err){
 console.error(err)
 document.body.classList.add('on-street','in-flight')
 $('world').innerHTML='<p class="noGraphics">Activa WebGL 2 y la aceleración gráfica para ver la ciudad. Puedes seguir resolviendo y comparando ejercicios.</p>'
 for(const key of ['airCenter','streetMenu','repeatFlow','launchXR'])$(key).hidden=true
}
draw()
function backTo(fn){
 $('menuBack').hidden=!fn
 $('menuBack').onclick=fn||null
}
function open(title,kicker,html){
 backTo(null)
 $('heading').textContent=title;$('kicker').textContent=kicker;content.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
$('close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
const steps=()=>{open('Paso a paso','Pág. '+s.c.page+' · Ejercicio '+s.c.number,details(s,null))}
const editRate=()=>{
 open('Ajustar la tasa',s.c.freq,'<form class="row" id="setrate"><input type="text" aria-label="Porcentaje" inputmode="decimal" value="'+num(s.rate)+'" required><span>%</span><button class="primary">Aplicar</button></form><p>Entre 0 y '+pct(s.c.max)+'. '+(id===4?'Se limita el intervalo para evitar depósitos iniciales negativos.':'Usa coma o punto decimal.')+'</p>')
 const field=content.querySelector('input');field.select()
 $('setrate').onsubmit=e=>{
  e.preventDefault();const v=Number(field.value.trim().replace(',','.'))
  if(!valid(id,v)||!/^\d+([.,]\d+)?$/.test(field.value.trim())){field.setCustomValidity('Introduce un porcentaje válido entre 0 y '+num(s.c.max));field.reportValidity();return}
  modal.close();rate(v,true)
 }
 field.oninput=()=>field.setCustomValidity('')
}
function exercise(n){
 commit();id=n;draw();commit()
}
const exercises=()=>{
 open('Ejercicios','Unidad 2 · '+cases.length+' ejercicios',library(id,true))
}
function pin(v){
 const q=slot()
 q.ref=v;q.pins=[v,...q.pins.filter(x=>!same(x,v))]
 draw();commit();ping(770)
}
function swap(){
 const q=slot()
 if(q.ref===null)return
 const old=q.ref;pin(q.rate);rate(old,true)
}
function clearRef(){slot().ref=null;draw();commit()}
function compare(parent){
 const q=slot(),pool=[],flight=!!scene
 const expanded=content.querySelector('.breakdown')?.open??!flight
 for(const v of [...q.pins,...q.history,s.c.rate,...(id?[]:[cross]),0])if(!pool.some(x=>same(v,x)))pool.push(v)
 const keys=pool.map(v=>{
  const fixed=same(q.ref,v),saved=q.pins.some(x=>same(x,v)),live=same(v,s.rate)
  const tag=fixed?'Base':saved?'Guardado':same(v,s.c.rate)?'Ejercicio':v===cross?'Equilibrio':v===0?'Sin interés':'Reciente'
  return '<div class="chip"><div class="between"><div><small>'+tag+' · '+pct(v)+'</small><b>'+answer(solve(id,v))+'</b></div><div class="row">'+
   (live?'<small>Actual</small>':'<button class="ghost" data-restore="'+v+'">Usar</button>')+
   (fixed?'<button class="ghost" data-unset>Quitar base</button>':'<button class="ghost" data-set="'+v+'">Usar de base</button>')+
   (saved?'<button aria-label="Borrar guardado" data-delete="'+v+'">×</button>':'')+'</div></div></div>'
 }).join('')
 open('Comparar escenarios',s.c.title,'<p>Elige una tasa como base y pulsa Usar en otra para comparar sus resultados.</p>'+
  (ref?paired(s,ref,expanded):'<div class="formula">Actual · '+pct(s.rate)+'　<b>'+answer(s)+'</b></div>')+
  '<div id="comparisonActions" class="row">'+
   (ref?'<button class="ghost" data-interchange>Intercambiar tasas</button>':'')+
   (flight?'<button class="primary" data-run="'+s.rate+'">Simular al '+pct(s.rate)+'</button>':'')+'</div>'+
  '<div class="small">Tasas del ejercicio y simulaciones</div>'+keys)
 if(parent)backTo(parent)
}
content.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if('page'in d){
   for(const tab of content.querySelectorAll('[data-page]')){
     tab.setAttribute('aria-pressed',String(tab===b))
     $(tab.getAttribute('aria-controls')).classList.toggle('currentPage',tab===b)
   }
   modal.scrollTop=0
 }
 if('simulate'in d){exercise(+d.simulate);runScenario(s.c.rate)}
 if('run'in d)runScenario(+d.run)
 if('case'in d){exercise(+d.case);practice(exercises)}
 const parent=$('menuBack').onclick
 if('set'in d){pin(+d.set);compare(parent)}
 if('restore'in d){rate(+d.restore,true);compare(parent)}
 if('unset'in d){clearRef();compare(parent)}
 if('interchange'in d){swap();compare(parent)}
 if('delete'in d){
  const q=slot();q.pins=q.pins.filter(x=>!same(x,+d.delete));q.history=q.history.filter(x=>!same(x,+d.delete))
  if(same(q.ref,+d.delete))q.ref=null
  draw();commit();compare(parent)
 }
}


const snap=()=>({id,rate:s.rate,expanded:false,challenge:null,ref:slot().ref})
let connection=''
// Una recarga puede llegar durante los 300 ms de espera de la tasa compartida.
function flushRemote(){
 if(storeRemote!==undefined)persist()
}
window.addEventListener('pagehide',flushRemote)
function status(msg,paired,failed){
 connection=msg
 $('airSettings').classList.toggle('peer',paired)
 if(failed)link=null
 if(modal.open&&$('room'))renderRoom()
 else notice(msg)
}
function receive(state){
 if(!valid(state.id,state.rate))return

 if(id!==state.id){flushRemote();id=state.id;if(modal.open&&!$('room'))modal.close()}

 const q=slot();q.rate=state.rate;q.ref=state.ref
 if(q.ref!=null&&!q.pins.some(x=>same(x,q.ref)))q.pins.unshift(q.ref)
 clearTimeout(storeRemote)
 storeRemote=setTimeout(persist,300)
 draw()
 if(modal.open&&$('solveForm'))practice($('menuBack').onclick,$('guess').value)
 if(modal.open&&$('tryRate')){
   const draft=$('candidate'),focused=document.activeElement===draft
   scenarios(draft.value)
   if(focused)$('candidate').focus({preventScroll:true})
 }
 if(modal.open&&$('comparisonActions'))compare($('menuBack').onclick)
}
function renderRoom(){
 const el=$('room')
 if(!el)return
 el.innerHTML=connection?'<p class="gold">'+connection+'</p>':''
 if(location.protocol==='file:'){
  el.innerHTML+='<p>Para enlazar dispositivos, abre CHRONOS desde el servidor del proyecto. El archivo local permite simular y comparar sin conexión.</p>';return
 }
 if(link){
  el.innerHTML+='<button id="disconnect" class="ghost">Desconectar</button>'
  $('disconnect').onclick=()=>{link.close();link=null;status('',false)}
 }else{
  el.innerHTML+='<div class="row"><button class="ghost" id="host">Crear sala</button><input id="joincode" type="text" placeholder="Código de sala" aria-label="Código de sala" inputmode="numeric" maxlength="6"><button class="ghost" id="join">Unirse</button></div>'
  const start=code=>{
   if(code!==null&&!/^\d{6}$/.test(code)){$('joincode').focus();$('joincode').placeholder='6 cifras';return}
   link=connect(code,snap,receive,status);connection='Conectando…';renderRoom()
  }
  $('host').onclick=()=>start(null);$('join').onclick=()=>start($('joincode').value.trim())
 }
}
function room(){
 open('Enlazar visor','CHRONOS','<p>Crea una sala en el portátil. Abre la misma dirección en el visor e introduce el código para compartir el ejercicio, la tasa y la base de comparación.</p><div id="room" class="chip"></div>')
 renderRoom();backTo(settings)
}
if('serviceWorker'in navigator&&location.protocol!=='file:'&&isSecureContext)navigator.serviceWorker.register('./sw.js').catch(()=>notice('No se pudo actualizar la copia sin conexión.'))


$('streetMenu').onclick=()=>scene?.menu()
$('airRate').oninput=e=>rate(+e.target.value)
$('airRate').onchange=commit
window.addEventListener('keydown',e=>{
 if(modal.open||e.key!=='Escape'||document.body.classList.contains('in-headset'))return
 if(document.body.dataset.tower)scene.menu()
 else settings()
})
$('launchXR').onclick=async()=>{
 if(scene&&isSecureContext&&navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr').catch(()=>false)){
   try{await scene.enter();return}catch{notice('Revisa los permisos de VR en el visor.');return}
 }
 open('Entrar en VR','CHRONOS','<p>Abre esta simulación en Meta Quest Browser mediante HTTPS de confianza o localhost. Este navegador no ofrece VR inmersiva.</p><button class="primary" id="walk">Continuar en pantalla</button>')
 $('walk').onclick=()=>modal.close()
}
function runScenario(v){
 modal.close()
 scene?.center()
 go(v);if(!scene)scenarios()
}
function scenarios(draft=''){
 open('Escenarios','Ej. '+s.c.number+' · '+s.c.title,scenarioPanel(s,ref,slot().history))
 const form=$('tryRate'),field=$('candidate'),out=$('prediction')
 const preview=()=>{
   const raw=field.value.trim(),v=Number(raw.replace(',','.'))
   const ok=/^\d+([.,]\d+)?$/.test(raw)&&valid(id,v)
   form.querySelector('button').disabled=!ok
   field.setAttribute('aria-invalid',String(!!raw&&!ok))
   if(!ok){
     out.textContent=raw?'Usa de 0 a '+pct(s.c.max):'Hasta '+pct(s.c.max)
     return null
   }
   const next=solve(id,v)
   out.innerHTML=answer(next)+'<small>'+delta(next,ref||s)+'</small>'
   return v
 }
 field.value=draft
 field.oninput=preview
 preview()
 form.onsubmit=e=>{e.preventDefault();const v=preview();if(v!==null)runScenario(v)}
 $('fixRate').onclick=()=>{
   if(same(ref?.rate,s.rate))clearRef();else pin(s.rate)
   scenarios(field.value)
 }
 $('seeHistory').onclick=()=>compare(()=>scenarios(field.value))
 $('toPractice').onclick=()=>practice(()=>scenarios(field.value))
}
function settings(){
 open('Ajustes','CHRONOS',`
  <button id="linkDevice" class="ghost">Enlazar visor</button>
  <section class="settingSection"><h3>Preferencias</h3><div class="actionGrid">
   <button id="toggleSound">Sonido · ${enableAudio?'Sí':'No'}</button><button id="toggleScreen">${document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa'}</button>
  </div></section>
  <details class="helpKeys"><summary>Controles de vuelo y VR</summary><p>${document.body.classList.contains('touchPilot')?'Palanca para moverte. Arrastra para mirar y usa las flechas para subir o bajar. Toca una torre para consultar su flujo.':'WASD para moverte. Espacio sube y Shift baja. Arrastra para mirar y pulsa una torre para consultar su flujo.'}</p>
  <p>En VR, la palanca izquierda mueve y la derecha controla la altura y el giro. Usa el gatillo para elegir y el agarre para abrir el menú.</p></details>`)
 const use=(key,fn)=>$(key).onclick=()=>{modal.close();fn()}
 $('linkDevice').onclick=room
 $('toggleSound').onclick=()=>{enableAudio=!enableAudio;ping();settings()}
 use('toggleScreen',toggleScreen)
}
function practice(parent,draft=""){
 const {c}=s,term=c.kind==='term'
 open(c.title,'Unidad 2 · Pág. '+c.page+' · Ejercicio '+c.number,`
   <p class="problem">${c.question}</p>
   <div class="controlGroup"><div class="between"><span>Tasa ${c.freq} en uso</span><button id="practiceRate" class="rateValue">${pct(s.rate)}</button></div>
   ${same(s.rate,c.rate)?'':'<button id="useOriginal">Usar tasa del ejercicio · '+pct(c.rate)+'</button>'}</div>
   <form id="solveForm">
    <label for="guess">${c.label} ${term?'en semestres':'en dólares'}</label>
    <div class="row"><input id="guess" inputmode="decimal" autocomplete="off" placeholder="${term?'Semestres':'0,00'}" required><button class="primary">Comprobar</button></div>
    <div id="feedback" role="status"></div>
   </form>
   <div class="practiceLinks"><button class="ghost" id="showSteps">Ver cálculo</button><button class="ghost" id="caseCompare">Comparar</button><button class="primary" id="runCase">Simular al ${pct(s.rate)}</button></div>`)
 backTo(parent)
 const guess=$('guess')
 guess.value=draft
 const resume=()=>practice(parent,guess.value)
 $('practiceRate').onclick=()=>{
   editRate()
   backTo(resume)
   const apply=$('setrate').onsubmit
   $('setrate').onsubmit=e=>{apply(e);if(!modal.open)resume()}
 }
 if($('useOriginal'))$('useOriginal').onclick=()=>{rate(c.rate,true);resume()}
 $('showSteps').onclick=()=>{steps();backTo(resume)}
 $('caseCompare').onclick=()=>compare(resume)
 $('runCase').onclick=()=>runScenario(s.rate)
 $('solveForm').onsubmit=e=>{
   e.preventDefault()
   const raw=$('guess').value.trim().replace(/^\$\s*/,'').replace(/\s/g,'')
   const value=/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(raw)?raw.replaceAll('.','').replace(',','.'):raw.replace(',','.')
   const feedback=$('feedback')
   const valid=term?/^\d+$/.test(value):/^\d+(\.\d{1,2})?$/.test(value)
   const correct=valid&&s.result!=null&&Number(value)===Number(s.result.toFixed(term?0:2))
   feedback.classList.toggle('correct',correct)
   feedback.textContent=!valid?(term?'Escribe el plazo en semestres enteros.':'Escribe el importe con hasta dos decimales.'):correct?'Correcto · '+answer(s)+' al '+pct(s.rate):'Revisa el resultado con la tasa de '+pct(s.rate)+'. Puedes consultar el cálculo paso a paso.'
 }
}
$('airCases').onclick=exercises
$('airSettings').onclick=settings
$('airCenter').onclick=()=>scene.center()
$('airSolve').onclick=()=>practice()
$('airScenarios').onclick=()=>scenarios()
$('airPct').onclick=editRate
$('guide').textContent='WASD para volar · Espacio sube · Shift baja · Arrastra para mirar'
document.body.classList.remove('boot')
