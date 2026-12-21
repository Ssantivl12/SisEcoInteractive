import * as T from 'three'
import {basic,painted} from './art.js'
import {accent} from './frontage.js'
import {pct,markers} from './model.js'

// La misma cartografía sirve de brújula en la pantalla y en el mando izquierdo.
export function streetMap(scene,model){
 const map=painted(624,384,()=>{}),el=map.image,c=el.getContext('2d')
 el.id='streetMap';el.setAttribute('aria-label','Posición, orientación y tasa en el distrito')
 document.getElementById('experience').append(el)
 map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const plate=new T.Mesh(new T.PlaneGeometry(.246,.1514),basic(map,{transparent:true,depthWrite:false}))
 plate.visible=false;plate.renderOrder=9;scene.add(plate)
 let left,prior,rate
 const X=x=>312+x*3.99,Z=z=>225+z*3.87
 function rect(x,y,w,h,r,color){
   c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function paint(s,head,yaw,vr){
   const readout=vr&&model.progress,index=model.reading?.index
   const key=[s.id,s.rate.toFixed(2),Math.round(head.x*3),Math.round(head.z*3),Math.round(yaw*25),s.rows.length,index,readout,Math.round(head.y)].join(',')
   if(key===prior)return
   prior=key;rate=pct(s.rate)
   if(!plate.visible)el.setAttribute('aria-label','Posición '+Math.round(head.x)+', '+Math.round(head.z)+' m · Orientación '+Math.round(-yaw*180/Math.PI)+'° · Altitud '+Math.round(head.y)+' m · Tasa '+rate)
   c.clearRect(0,0,624,384)
   rect(0,0,624,384,36,'#130e10ea')
   c.textAlign='left';c.font='bold 33px monospace';c.fillStyle='#ffeede';c.fillText('EJ. '+s.c.number+'    /    '+Math.round(head.y)+' m',31,46)
   c.textAlign='right';c.fillStyle='#ffb98d';c.fillText(rate,593,46)
   // Conserva la dirección al distrito incluso cuando el vuelo sale de la manzana.
   const scale=Math.max(.57,Math.min(1,68/Math.abs(head.x),33/Math.abs(head.z)))
   c.save()
   c.translate(312,215);c.scale(scale,scale);c.translate(-312,-215)
   rect(32,62,560,282,12,'#492e36')
   rect(32,339,560,19,7,'#bd7868')
   for(const z of [-2.09,1.16])rect(X(-56),Z(z*10)-40,447,80,7,'#1d1217')
   for(const part of model.parts){
     const {x,z,w,d}=part
     rect(X(x*10)-w*18,Z(z*10)-d*17,w*36,d*34,5,'#e6aca2')
   }
   c.textAlign='center';c.font='bold 31px monospace'
   for(const j of markers(s)){
     const {x,z}=model.parts[j],xx=X(x*10),zz=Z(z*10)
     rect(xx-26,zz-26,52,52,14,'#fff');rect(xx-24,zz-24,48,48,12,accent(s,j+1))
     c.fillStyle='#fff';c.fillText(j+1,xx,zz+11)
   }
   if(index!=null){
     const {x,z}=model.parts[index]
     c.strokeStyle='#ffe1a4';c.lineWidth=6;c.beginPath()
     c.arc(X(x*10),Z(z*10),36,0,2*Math.PI);c.stroke()
   }
   c.restore()
   const dx=(X(head.x)-312)*scale,dz=(Z(head.z)-215)*scale
   const outer=Math.max(1,Math.abs(dx)/285,Math.abs(dz)/137)
   c.save();c.translate(312+dx/outer,215+dz/outer);c.rotate(-yaw)
   c.lineWidth=5;c.strokeStyle='#9d2855';c.fillStyle='#fff'
   c.beginPath();c.moveTo(0,-22);c.lineTo(15,14);c.lineTo(0,8);c.lineTo(-15,14);c.closePath();c.stroke();c.fill();c.restore()
   if(readout){
     rect(15,311,594,63,18,'#1d1217f5')
     c.font='bold 38px monospace';c.fillStyle='#ffd692';c.fillText(readout,312,355,555)
   }
   map.needsUpdate=true
 }
 function hide(){plate.visible=false;el.hidden=true}
 hide()
 return {hide,controller(ctrl){left=ctrl},update(s,head,yaw,vr,reading){
    hide()
    if(reading)return
    if(vr){
      if(!left?.visible)return
      left.getWorldPosition(plate.position)
      if(plate.position.distanceTo(head)<.28)return
      plate.rotation.set(0,yaw,0,'YXZ')
      // Bajo la muñeca, fuera de la línea de lectura de las cubiertas.
      plate.translateX(-.215);plate.translateY(-.12);plate.translateZ(-.048)
      plate.lookAt(head);plate.visible=true
    }else el.hidden=false
    paint(s,head,yaw,vr)
 }}
}