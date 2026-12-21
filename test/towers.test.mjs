import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {towers} from '../src/towers.js'
import {traffic} from '../src/traffic.js'
import {solve,markers} from '../src/model.js'

test('Seis perfiles con alturas financieras exactas y cubiertas independientes',()=>{
 const parent=new Group(),model=towers(parent)
 for(const j of [0,1,2,3,4,10]){
   const kind=markers(solve(0,0)).indexOf(j)+1
   const b=new Group(),cap=new Group()
   // Construye el distrito hasta el índice de interés para seleccionar su perfil.
   const parts=Array.from({length:j+1},(_,k)=>({x:k*4,z:0,w:1.25,d:1.27,kind:k===j?kind:0,floors:13,b,cap}))
   const move=model.build(parts)
   assert.equal(parent.children.length,1)
   const {position,data}=parent.children[0].geometry.attributes
   for(const rate of [0,15,30]){
     const h=solve(0,rate).rows[j].value/4200*5.18
     b.position.y=.325;b.scale.y=h;cap.position.y=.325+h
     move()
     let top=0
     for(let i=0;i<position.count;i++){
       const x=position.getX(i),y=position.getY(i)
       assert.ok(Number.isFinite(x+y+position.getZ(i)))
       if(x<j*4-1||data.getX(i)!==0)continue
       top=Math.max(top,y)
     }
     assert.ok(Math.abs(top-cap.position.y)<.00001)
     const old=position.array.slice()
     cap.position.y+=1
     move()
     assert.notDeepEqual(position.array,old)
     for(let i=0;i<position.count;i++)if(data.getX(i)===0)assert.equal(position.getY(i),old[i*3+1])
   }
 }
})
test('Las luces de tráfico y de las ventanas comparten el reloj sin reconstruir mallas',()=>{
 const root=new Group(),model=towers(root),tick=traffic(root)
 model.build([{x:0,z:0,w:1,d:1,kind:1,floors:14,b:new Group(),cap:new Group()}])()
 const meshes=[...root.children]
 assert.equal(meshes.length,2)
 for(const t of [0,1.3,2.7,0]){
   tick(t);model.tick(t)
   for(const [i,mesh] of meshes.entries()){
     assert.equal(root.children[i],mesh)
     assert.equal(mesh.material.uniforms.time.value,t)
   }
 }
})
