// Isometric comparison plate using Anatomy (MIT, see anatomy.LICENSE).
import {fitProjection,slabOf,solidSvg,boxCorners,figureSvg} from './iso-kit.mjs'
export function diagram(values){
 const W=320,H=192,n=values.length,pitch=Math.min(64,240/n),width=pitch*n+24
 const base={x:-width/2,y:-28,w:width,d:56,r:3}
 const p=fitProjection(boxCorners(base,0,104),W,H,{pad:7,azimuth:78,elevation:17})
 const pieces=[]
 function slab(x,w,d,y,h,lit=false){
   pieces.push(solidSvg(slabOf({x:x-w/2,y:-d/2,w,d,r:.4},y,h,p,2),{lit}))
 }
 pieces.push(solidSvg(slabOf(base,0,7,p,5,1)))
 const max=Math.max(...values,1)
 values.forEach((v,j)=>{
   const h=Math.max(.1,78*v/max),x=pitch*(j-(n-1)/2),w=pitch*.65,d=Math.min(w,34)
   slab(x,w+4,d+4,7,3)
   slab(x,w,d,10,h,true)
   for(let y=5;y<h;y+=6)slab(x,w+1,d+1,10+y,.65)
   slab(x,w+2,d+2,10+h,2)
   slab(x,w*.6,d*.53,12+h,4)
   slab(x-w*.17,1,1,16+h,6)
 })
 return figureSvg({width:W,height:H,body:pieces,label:'Torres con alturas proporcionales a los importes'})
}
