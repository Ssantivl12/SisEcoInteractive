import test from 'node:test'
import assert from 'node:assert/strict'
import {blocks,pitch,cityRadius} from '../src/blocks.js'

test('Las manzanas dejan libres las avenidas y el espacio de vuelo del ejercicio',()=>{
 const {buildings,beacons}=blocks()
 assert.deepEqual(buildings,blocks().buildings)
 assert.ok(beacons.length>0)
 for(const [x,y,z,w,h,d] of buildings){
   const dx=Math.abs(x)-(w/2),dz=Math.abs(z)-(d/2)
   // La plataforma mide 14 × 9. Comprobar la separación real de su borde.
   assert.ok(dx>7.5||dz>5,'Manzana del ejercicio')
   assert.ok(Math.hypot(Math.abs(x)+w/2,Math.abs(z)+d/2)<cityRadius*Math.cos(Math.PI/80),'Borde del terreno')
   if(Math.hypot(Math.max(dx,0),Math.max(dz,0))<=17.5)assert.ok(y+h/2<1.2,'Altura mínima de vuelo')
   for(const [a,size] of [[x,w],[z,d]]){
     const distance=Math.abs(a-pitch*Math.round(a/pitch))
     assert.ok(distance-size/2>.37,'Carriles y acera')
   }
 }
})
test('Ninguna fachada se superpone al edificio vecino',()=>{
 const {buildings}=blocks()
 buildings.forEach(([x,y,z,w,h,d],i)=>{
   for(let j=0;j<i;j++){
     const [u,v,q,a,b,c]=buildings[j]
     if(Math.abs(x-u)>=(a+w)/2-1e-6||Math.abs(z-q)>=(d+c)/2-1e-6)continue
     assert.ok(Math.abs(y-v)>=(b+h)/2-1e-6,'Cruce de edificios '+i+' y '+j)
   }
 })
})

test('Cada parcela del fondo tiene construcción, incluidos el paseo y el anillo exterior',()=>{
 const lots=new Map()
 for(const [x,y,z,w,h,d] of blocks().buildings){
   if(y-h/2>-.84)continue
   const key=Math.floor(x/pitch)+','+Math.floor(z/pitch)
   lots.set(key,(lots.get(key)||0)+w*d)
 }
 const extent=Math.ceil(cityRadius/pitch)
 let checked=0
 for(let i=-extent;i<extent;i++)for(let j=-extent;j<extent;j++){
   const x=pitch*(i+.5),z=pitch*(j+.5)
   if(Math.hypot(x,z)>cityRadius||Math.abs(x)<7&&Math.abs(z)<4.5)continue
   const size=lots.get(i+','+j)||0
   assert.ok(size>1.5,'Parcela vacía o insuficiente en '+i+','+j)
   checked++
 }
 assert.equal(checked,lots.size)
 console.log(checked+' manzanas del fondo verificadas')
})
