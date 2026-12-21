import {test} from 'node:test'
import assert from 'node:assert/strict'
import {solve,answer,cases,money} from '../src/model.js'
import {transfers} from '../src/transfer.js'

function rig(t,reduced){
 const info={firstElementChild:{},lastElementChild:{}}
 const button={lastElementChild:{}},nodes={repeatFlow:button,transferInfo:info}
 const model={
   set(s,values){
     if(this.parts?.length!==values.length)this.parts=values.map(()=>({b:{userData:{}}}))
     this.present(values)
   },
   present(values){this.values=values.slice()}
 }
 globalThis.document={getElementById:key=>nodes[key]??={}}
 t.after(()=>delete globalThis.document)
 const flow=transfers(model,reduced)
 flow.update(solve(0,0))
 return {model,info,button,flow,nodes}
}

test('La animación se pausa al leer y se puede redirigir en pleno movimiento',t=>{
 const {flow,model,button,nodes}=rig(t,false)
 flow.update(solve(0,15))
 for(let i=0;i<325;i++)flow.draw(1/60,false)
 assert.ok(model.values[3]<2100&&model.values[3]>1200)
 assert.equal(model.values[10],4200)
 assert.ok(model.parts[3].b.userData.light>0)
 assert.equal(nodes.fromName.textContent,'Año 4 · Original')
 assert.equal(nodes.fromAmount.textContent,'$2.100,00')
 assert.equal(nodes.toAmount.textContent,'$1.200,68')
 assert.equal(model.parts.filter(p=>p.b.userData.light>0).length,1)
 const before=model.values.slice()
 nodes.holdFlow.onclick()
 flow.draw(1,false)
 assert.deepEqual(model.values,before)
 nodes.holdFlow.onclick()
 flow.draw(2,true)
 assert.deepEqual(model.values,before)
 flow.update(solve(0,12.5))
 flow.draw(0,false)
 assert.deepEqual(model.values,before)
 for(let i=0;i<1070;i++)flow.draw(1/60,false)
 assert.deepEqual(model.values,solve(0,12.5).rows.map(r=>r.value))
 button.onclick()
 flow.draw(.85,false)
 assert.deepEqual(model.values,solve(0,0).rows.map(r=>r.value))
})
test('Movimiento reducido muestra la meta de inmediato incluso al cambiar la cantidad de torres',t=>{
 const {flow,model,info}=rig(t,true)
 for(const id of [0,8,7,10]){
   flow.update(solve(id,0))
   const s=solve(id,3)
   flow.update(s);flow.draw(.016,false)
   assert.deepEqual(model.values,s.rows.map(r=>r.value))
   assert.equal(model.progress,s.c.label+'  '+answer(s))
   assert.ok(info.lastElementChild.textContent.endsWith(s.rows.length+'/'+s.rows.length))
 }
})

test('La comparación recorre cada periodo de los 13 casos, en el mismo orden que la luz de las fachadas',t=>{
 const {flow,model,nodes}=rig(t,false)
 for(const c of cases){
   const s=solve(c.id,c.rate)
   flow.update(s)
   flow.play()
   const seen=new Set()
   for(let frame=0;frame<500&&model.reading;frame++){
     flow.draw(.12,false)
     if(!model.reading)break
     const j=model.reading.index,row=s.rows[j]
     seen.add(j)
     const initial=c.kind==='loan'?row.flow/(1+s.rate/100)**row.t:row.flow
     assert.equal(nodes.fromAmount.textContent,money(initial))
     assert.equal(nodes.toAmount.textContent,money(row.value))
     assert.equal(model.reading.name.toLowerCase(),c.unit+' '+row.t)
     for(const [i,p] of model.parts.entries())if(i!==j)assert.ok(p.b.userData.light<1e-8)
   }
   assert.equal(seen.size,s.rows.length,c.title)
   assert.deepEqual(model.values,s.rows.map(row=>row.value))
 }
})