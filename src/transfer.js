import {money,period,answer} from './model.js'

// Las torres de préstamos representan la cuota que se paga en cada mes.
// Su origen es el capital de hoy que financia esa cuota, no el saldo restante.
export function schedule(s){
 const n=s.rows.length, q=1+s.rate/100,loan=s.c.kind==='loan'
 let total=0,max=1
 const items=s.rows.map(({flow,value,t},j)=>{
   const steps=loan?t:s.future?n-t:-t
   const initial=loan?flow/q**t:flow
   total+=value
   max=Math.max(max,initial,value)
   const start=1.36*j
   return {t,flow:initial,end:value,steps,start,arrival:start+1.36,total}
 })
 return {items,max,total,destination:loan?'Pagos':s.future?period(s.c,n):'Hoy',end:items.at(-1).arrival}
}

// Curva de activación del ejemplo turning-dial de Anatomy. El exponente
// recorre fracciones del plazo. No hay sobrepaso del valor de llegada.
const ease=x=>x*x*(3-2*x)
export function towerFrame(item,time){
 const u=Math.max(0,Math.min(1,(time-item.start)/(item.arrival-item.start)))
 const fraction=ease(Math.min(1,u*1.24))
 const value=u===0?item.flow:fraction===1?item.end:item.flow>0?item.flow*(item.end/item.flow)**fraction:0
 return {value,phase:u,light:4*u*(1-u)}
}

export function transfers(model,reduced){
 const el=id=>document.getElementById(id)
 const bar=el('transferInfo'),repeat=el('repeatFlow'),hold=el('holdFlow')
 let paused=false
 function pause(value){
   paused=value
   hold.ariaPressed=String(value)
   hold.title=hold.ariaLabel=value?'Continuar animación':'Pausar animación'
 }
 hold.onclick=()=>pause(!paused)
 let s,data,age=0,active=false,lastCount=-1,from=[],amounts=[],lastLabel=0
 function stop(){
   active=false
   bar.hidden=true;model.progress='';model.reading=null
   repeat.lastElementChild.textContent='Animar torres'
 }
 function play(){
   data=schedule(s)
   from=amounts.slice()
   age=reduced?data.end:-.85
   active=true;lastCount=-1;lastLabel=-1;pause(false)
   bar.hidden=false
   repeat.lastElementChild.textContent='Repetir'
   show(reduced?data.items.length:0)
 }
 repeat.onclick=play
 function update(next){
   const sameCase=s?.id===next.id
   const reset=!sameCase||s.rows.length!==next.rows.length
   const changed=!s||s.rate!==next.rate
   s=next
   if(reset){stop();amounts=s.rows.map(r=>r.value)}
   model.set(s,amounts)
   if(changed&&sameCase)play()
 }
 function show(count){
   const last=data.items[count-1],sum=last?.total??0
   const done=count===data.items.length
   const r=data.items[done?count-1:count]
   const loan=s.c.kind==='loan'
   const name=period(s.c,r.t)
   const origin=loan?'Capital hoy':name+' · Original'
   const target=loan?'Pago · '+name.toLowerCase():s.future?'Al '+data.destination.toLowerCase():'Valor hoy'
   el('fromName').textContent=origin
   el('fromAmount').textContent=money(r.flow)
   el('toName').textContent=target
   el('toAmount').textContent=money(r.end)
   hold.hidden=done
   model.reading=done?null:{index:count,name,origin,target,from:r.flow,to:r.end}
   const label=(done?data.destination:'Acumulado')+'  '+money(sum)+'  ·  '+count+'/'+data.items.length
   bar.lastElementChild.textContent=done&&s.id?s.c.label+'  '+answer(s)+'  ·  '+count+'/'+data.items.length:label
   model.progress=done?s.c.label+'  '+answer(s):label
   lastCount=count
 }
 function draw(dt,blocked){
   if(!active||blocked||paused)return false
   const before=age
   age+=dt
   if(age>data.end+5){stop();return false}
   if(before>=data.end&&lastLabel>=data.end)return false
   let count=0
   for(let j=0;j<data.items.length;j++){
     const r=data.items[j],f=towerFrame(r,age)
     if(age>=r.arrival)count++
     amounts[j]=age<0?from[j]+(r.flow-from[j])*ease(1+age/.85):f.value
     const b=model.parts[j].b
     b.userData.light=f.light
     b.userData.sweep=r.steps<0?1-f.phase:f.phase
   }
   const advance=lastCount!==count
   if(advance)show(count)
   const labels=age-lastLabel>=.065||age>=data.end||before<0&&age>=0||advance
   if(labels)lastLabel=age
   model.present(amounts,labels)
   return true
 }
 return {update,draw,play,get moving(){return active&&age<data.end},get pending(){return active}}
}
