// Una celda de 37,5 m entre ejes de calle. Edificios, patios y tráfico
// comparten los mismos ejes. El radio de vuelo queda libre de torres altas.
export const pitch=3.75,cityRadius=18*pitch
export function blocks(){
 let seed=14352
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const districts=[[-24,-21,9.6],[8,-31,7.9],[27,-7,8],[-32,13,7],[16,25,8.4],[-15,34,7.2]]
 const buildings=[],beacons=[]
 const colors=[0x7971aa,0x6496b7,0x9473ab,0x6081b4,0x90719d]
 for(let i=-18;i<18;i++)for(let j=-18;j<18;j++){
   const x=pitch*(i+.5),z=pitch*(j+.5),r=Math.hypot(x,z)
   if(r>cityRadius||Math.abs(x)<7.5&&Math.abs(z)<pitch)continue
   // Las parcelas de relleno no alteran la semilla de las torres existentes.
   const variation=((i+18)*73+(j+18)*37+(i+18)*(j+18)*13)%101/101
   const sign=(i+j)%2?-1:1
   if(r>60){
     // En el último anillo, retranquear hacia el centro para apoyar toda la base.
     const size=Math.min(2.3,1.25+(cityRadius-r)*.46)
     const shift=Math.max(0,.71*size+.08-(cityRadius-r))
     const h=1.8+variation*2.6
     buildings.push([x*(1-shift/r),h/2-.85,z*(1-shift/r),size,h,size,colors[Math.floor(variation*5)]])
     continue
   }
   if(Math.abs(x)<7.5&&Math.abs(z)<7.5){
     // El distrito mide 14 × 9. El resto de las dos filas junto al muelle
     // y la avenida trasera admite comercios de una planta y cubiertas bajas.
     const front=Math.sign(z),h=1.03+variation*.33
     buildings.push([x,h/2-.85,z+front*.34,2.67,h,1.79,0x5e75a2])
     buildings.push([x+.39*sign,h-.69,z+front*.54,1.52,.32,1.03,0x716895])
     continue
   }
   const near=r<20
   const cluster=Math.max(...districts.map(([a,b,h])=>h*Math.exp(-((x-a)**2+(z-b)**2)/92)))
   const color=colors[Math.floor(rand()*colors.length)]
   const add=(dx,dz,w,d,h,base=0,tint=color)=>{
     buildings.push([x+dx,base+h/2-.85,z+dz,w,h,d,tint])
   }
   // Cada manzana recibe edificios. La altura se mantiene baja en los
   // ejes de aproximación y bajo todo el radio de vuelo (mínimo 12 m).
   const approach=near&&(Math.abs(z)<pitch||Math.abs(x)<pitch||x>0&&z>0&&r<13)
   if(approach||rand()<(near?.19:cluster>1?.07:.24)){
     const h=near?1.19+.46*variation:1.62+variation*1.38
     if(r>36){
       add(0,0,1.82+.56*variation,1.98,h)
     }else if(variation<.47){
       add(-.64*sign,0,1.38,2.54,h)
       add(.78*sign,.42*sign,1.07,1.7,h*.8)
       add(.78*sign,-.92*sign,1.07,.73,h*.61)
     }else{
       add(0,0,2.52,2.27,h*.76)
       add(.4*sign,-.19*sign,1.49,1.49,h*.34,h*.76,0x9b81ae)
     }
     continue
   }
   const height=near?1.18+rand()*.61:1+rand()*1.43+cluster*(.31+rand()*.56)
   if((near||cluster<1.3)&&r<33&&rand()<.62){
     // Frentes bajos con una plaza interior abierta a la calle.
     const side=rand()<.5?-1:1
     add(-.97,0,.74,2.6,height)
     add(.97,0,.74,2.6,height*(.68+rand()*.32))
     add(0,side*.99,1.15,.62,height*.8)
   }else{
     const w=1.38+rand()*.6,d=1.53+rand()*.55
     const flank=rand()<.5?-1:1
     const offset=flank*(1.32-w/2)
     add(offset,.08,w,d,height)
     if(r<34){
       const long=rand()<.59
       add(-flank*1.02,long?-.18:.23,.57,long?2.18:1.72,Math.max(1.04,height*.49))
     }
     if(height>4.8){
       const cap=.44+rand()*.86
       add(offset,.08,w*.69,d*.69,cap,height,0xbb9eb6)
       if(height>6.1)beacons.push([x+offset,height+cap-.85,z+.08])
     }
   }
 }
 return {buildings,beacons}
}
