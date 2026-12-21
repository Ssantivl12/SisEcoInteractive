import test from 'node:test'
import assert from 'node:assert/strict'
import {cases,solve,cross} from '../src/model.js'
const close=(x,y)=>assert.ok(Math.abs(x-y)<.005,x+' != '+y)
test('Cruce y máximo de los once ingresos',()=>{
 const s=solve(0,15), z=solve(0,0), e=solve(0,cross)
 close(s.result,12019.13);close(z.result,29700);assert.equal(s.peak.t,4)
 close(s.rows[3].value-s.rows[10].value,297.92)
 close(e.rows[3].value,e.rows[10].value)
})
test('Cifras de control de la entrega anterior',()=>{
 for(const [idx,val] of [[1,716.11],[5,84639.68],[6,146111.54],[7,538445.20],[8,25],[10,95335.29]])
 close(solve(idx,cases[idx].rate).result,val)
 const s=solve(8,cases[8].rate); close(s.previous,32245.12);close(s.total,34138.12)
})
for(const c of cases)test('Flujos y límites · '+c.title,()=>{
 for(const rate of [0,c.rate,c.max/2,c.max]){
 const s=solve(c.id,rate),q=1+rate/100
 assert.ok(s.result>0 && s.rows.every(r=>r.flow>=0))
 const fv=s.rows.reduce((b,r)=>b*q+r.flow,0)
 if(c.kind==='term'){assert.ok(s.previous<33558&&s.total>=33558);continue}
 if(c.kind==='loan'){close(s.rows.at(-1).balance,0);close(fv/q**s.rows.length,c.a);continue}
 close(s.future?fv:fv/q**c.n,['first','last','saving'].includes(c.kind)?c.a:s.result)
 }
})