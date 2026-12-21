import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {pulse} from '../src/pulse.js'

const position=(mesh,index)=>new Vector3().fromArray(mesh.instanceMatrix.array,16*index+12)

test('Los 32 peatones caminan y los 37 pulsos mantienen su halo y su estela al girar',()=>{
 const root=new Group(),animate=pulse(root)
 const [people,trails,lights,glow]=root.children
 assert.equal(root.children.length,4)
 assert.equal(people.count,32*14)
 assert.equal(lights.count,37)
 animate(0)
 for(let tick=1;tick<=480;tick++){
   const heads=Array.from({length:32},(_,i)=>position(people,i*14))
   const previous=Array.from({length:37},(_,i)=>position(lights,i))
   animate(tick*.25)
   heads.forEach((head,i)=>{
     const step=head.distanceTo(position(people,i*14))
     assert.ok(step>.02 && step<.05,'paso continuo')
   })
   previous.forEach((last,i)=>{
     const point=position(lights,i),distance=last.distanceTo(point)
     assert.ok(distance>.16 && distance<.29,'trayectoria continua')
     assert.ok(point.equals(position(glow,i)))
     assert.ok(point.distanceTo(position(trails,i*8))<.061)
     assert.ok(point.distanceTo(position(trails,i*8+7))<.87)
   })
 }
})
test('El modo a pie reduce los destellos y el mismo tiempo reproduce las posiciones',()=>{
 const root=new Group(),animate=pulse(root)
 const [people,,lights]=root.children
 animate(4)
 const first=people.instanceMatrix.array.slice()
 const scale=lights.instanceMatrix.array[0]
 animate(5)
 assert.notDeepEqual(first,people.instanceMatrix.array)
 animate.street(true)
 animate(4)
 assert.deepEqual(first,people.instanceMatrix.array)
 assert.ok(lights.instanceMatrix.array[0]<scale*.4)
 animate.street(false)
 animate(4)
 assert.equal(lights.instanceMatrix.array[0],scale)
})
