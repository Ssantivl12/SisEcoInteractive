import {cases,cross,solve,pct,answer,delta} from './model.js'

export function presets(c){
 return [
   {label:'Del ejercicio',rate:c.rate},
   {label:'Sin interés',rate:0},
   ...(!c.id?[{label:'Equilibrio',rate:cross}]:[])
 ]
}
export function library(id,flight){
 const pages=[26,35]
 const section=page=>{
   const list=cases.filter(c=>c.page===page)
   return `<section id="page${page}" class="${cases[id].page===page?'currentPage':''}"><h3>Página ${page} <small>${list.length} ejercicios</small></h3>`+
     list.map(c=>`<div class="exerciseRow ${c.id===id?'chosen':''}">
       <button data-case="${c.id}" ${c.id===id?'aria-current="true"':''}>
        <b>${c.number}</b><span>${c.title}<small>${c.label} · ${pct(c.rate)} ${c.freq}</small></span>
       </button>
       ${flight?`<button class="launchCase" data-simulate="${c.id}" aria-label="Simular ${c.title} al ${pct(c.rate)}">Simular</button>`:''}
      </div>`).join('')+'</section>'
 }
 return `<p class="menuHint">${flight?'Elige un título para resolverlo o pulsa Simular para animar las torres con la tasa del ejercicio.':'Selecciona un ejercicio para abrirlo en el laboratorio.'}</p>
  <div class="pageLinks">${pages.map(p=>`<button data-page="${p}" aria-controls="page${p}" aria-pressed="${cases[id].page===p}">Página ${p}</button>`).join('')}</div>
  <div class="library">${pages.map(section).join('')}</div>`
}

export function scenarioPanel(s,ref,history){
 const {c}=s,base=ref||s
 const options=presets(c)
 const recent=history.filter(v=>!options.some(o=>Math.abs(o.rate-v)<1e-7)&&Math.abs(s.rate-v)>1e-7).slice(0,3)
 const fixed=ref&&Math.abs(ref.rate-s.rate)<1e-7
 const card=({rate,label})=>{
   const preview=solve(c.id,rate),active=Math.abs(s.rate-rate)<1e-7
   return `<button class="preset" data-run="${rate}" aria-label="Simular ${label} al ${pct(rate)}">
    <span><small>${label}</small><b>${pct(rate)}</b></span>
    <span class="projection">${answer(preview)}<small>${delta(preview,base)}</small></span>
    <strong>${active?'Repetir':'Simular'}</strong></button>`
 }
 return `<div class="liveScenario">
    <div><small>${c.label} · ${pct(s.rate)} ${c.freq}</small><b>${answer(s)}</b>${ref&&!fixed?`<small>${delta(s,base)} frente al ${pct(base.rate)}</small>`:''}</div>
    <button id="fixRate">${fixed?'Quitar base':ref?'Cambiar base al '+pct(s.rate):'Guardar como base'}</button>
   </div>
   <div class="between sectionLabel"><h3>Simular con otra tasa</h3><small>Diferencia frente al ${pct(base.rate)}${ref?' de base':' actual'}</small></div>
   <div class="scenarioRows">${options.map(card).join('')}</div>
   <form id="tryRate">
    <label for="candidate">Tasa personalizada · ${c.freq}</label>
    <div class="rateEntry"><span><input id="candidate" autocomplete="off" inputmode="decimal" placeholder="0 – ${c.max}" required> %</span>
     <output id="prediction" for="candidate">Hasta ${pct(c.max)}</output>
     <button class="primary" disabled>Simular</button></div>
   </form>
   <div class="between historyLinks"><button id="seeHistory">Comparar y recuperar</button><button id="toPractice">Resolver ejercicio</button></div>
   ${recent.length?`<div class="recent"><small>Recientes</small>${recent.map(v=>`<button data-run="${v}" aria-label="Simular de nuevo al ${pct(v)}">${pct(v)}</button>`).join('')}</div>`:''}`
}