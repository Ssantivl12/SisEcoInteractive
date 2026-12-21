import {test} from 'node:test'
import assert from 'node:assert/strict'
import {schedule,towerFrame} from '../src/transfer.js'
import {cases,solve} from '../src/model.js'
test('Cada torre entrega su equivalente en la fecha correcta para los 13 ejercicios',()=>{
 for(const c of cases)for(const rate of [0,c.rate,c.max]){
   const s=solve(c.id,rate),data=schedule(s)
   assert.equal(data.items.length,s.rows.length)
   assert.equal(data.destination,c.kind==='loan'?'Pagos':s.future?c.unit[0].toUpperCase()+c.unit.slice(1)+' '+c.n:'Hoy')
   let total=0,last=0
   for(const item of data.items){
     const discount=(1+rate/100)**(c.kind==='loan'?item.t:s.future?c.n-item.t:-item.t)
     assert.ok(item.flow>=0&&item.end>=0)
     assert.ok(item.arrival>last)
     assert.ok(Math.abs(item.end-item.flow*discount)<1e-7)
     const first=towerFrame(item,item.start),end=towerFrame(item,item.arrival)
     assert.equal(first.value,item.flow)
     assert.equal(end.value,s.rows[item.t-1].value)
     assert.equal(end.light,0)
     let previous=first.value
     for(let i=1;i<=80;i++){
       const f=towerFrame(item,item.start+(item.arrival-item.start)*i/80)
       assert.ok(Number.isFinite(f.value)&&f.light>=0&&f.light<=1)
       assert.ok((item.end>=item.flow?1:-1)*(f.value-previous)>=-1e-7)
       previous=f.value
     }
     total+=item.end
     assert.equal(item.total,total)
     last=item.arrival
   }
   assert.ok(Math.abs(total-(s.total))<1e-6)
   assert.equal(data.end,last)
 }
})
test('El contador suma sin redondear los once ingresos al 15 %',()=>{
 const {items,total}=schedule(solve(0,15))
 assert.equal(items[3].end.toFixed(2),'1200.68')
 assert.equal(items[10].end.toFixed(2),'902.76')
 assert.equal(items[3].total.toFixed(2),'4561.90')
 assert.equal(total.toFixed(2),'12019.13')
})
