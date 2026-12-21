import * as T from 'three'

export function startXR({scene,renderer,walk,s,floorRef}){
 const session=renderer.xr.getSession(),tracks=[],hands=[],ray=new T.Raycaster()
 document.body.classList.add('in-headset')
 function aim(ctrl){
   ctrl.updateWorldMatrix(true,false)
   ray.setFromXRController(ctrl)
   return walk.hit(ray)
 }
 for(let j=0;j<2;j++){
  const ctrl=renderer.xr.getController(j),hand=renderer.xr.getHand(j)
  const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-1)]),new T.LineBasicMaterial({color:0x9561ff,transparent:true,opacity:.55}))
  const dot=new T.Mesh(new T.SphereGeometry(.007,12,10),new T.MeshBasicMaterial({color:0xffdc67,transparent:true}))
  ctrl.add(line,dot);scene.add(ctrl,hand)
  // Mango y aro luminoso en el origen del rayo del mando.
  const pointer=new T.Group()
  const shell=new T.Mesh(new T.CapsuleGeometry(.016,.075,4,12),new T.MeshBasicMaterial({color:0x332559}))
  shell.rotation.x=-.57;shell.position.set(0,-.028,.023)
  const rim=new T.Mesh(new T.TorusGeometry(.026,.0038,6,32),new T.MeshBasicMaterial({color:0xc3a1ff}))
  const key=new T.Mesh(new T.SphereGeometry(.009,10,8),new T.MeshBasicMaterial({color:0xb38bff}))
  key.position.set(0,.009,.009)
  pointer.add(shell,rim,key);ctrl.add(pointer)
  pointer.visible=!!session.inputSources[j]?.gamepad&&!session.inputSources[j]?.hand
  const paired=e=>{pointer.visible=!!e.data?.gamepad&&!e.data?.hand;if(e.data?.handedness==='left')walk.controller(ctrl)}
  ctrl.addEventListener('connected',paired)
  if(session.inputSources[j]?.handedness==='left')walk.controller(ctrl)
  const down=()=>{aim(ctrl);walk.press(ctrl,ray)},up=()=>walk.release(ctrl)
  ctrl.addEventListener('selectstart',down);ctrl.addEventListener('selectend',up);ctrl.addEventListener('disconnected',up)
  const grip=()=>walk.menu()
  ctrl.addEventListener('squeezestart',grip);ctrl.addEventListener('squeezeend',up)
  tracks.push({ctrl,hand,line,dot,down,up,grip,paired,pointer})
  const finger=new T.Mesh(new T.SphereGeometry(.009,12,10),new T.MeshBasicMaterial({color:0xffc479}))
  hand.add(finger);hands.push({finger,hand})
 }
 walk.start(s,()=>session.end(),tracks.flatMap(({ctrl,hand})=>[ctrl,hand]),{floorRef})
 return {
  tick(dt,frame){
    const pose=frame.getViewerPose(renderer.xr.getReferenceSpace())
    if(!pose)return
    walk.tick(pose,dt,frame,session)
    let activeHit
    for(const {ctrl,line,dot} of tracks){
      if(!ctrl.visible)continue
      const hit=aim(ctrl)
      const distance=hit?.distance??(walk.active?6:1.22)
      line.scale.z=distance;dot.position.z=-distance;dot.visible=!!hit
      dot.renderOrder=23;dot.material.depthTest=!walk.active;dot.scale.setScalar(walk.active?Math.max(1,distance*.62):1)
      if(walk.active&&hit&&(!activeHit||hit.button>=0||hit.object.userData.index!=null&&activeHit.button==null))activeHit=hit
    }
    if(walk.active)walk.highlight(activeHit)
    for(const {finger,hand} of hands){
      const joint=hand.joints?.['index-finger-tip']
      finger.visible=!!joint?.visible
      if(finger.visible)finger.position.copy(joint.position)
    }
  },
  dispose(){
    walk.stop();walk.controller(null)
    document.body.classList.remove('in-headset')
    for(const {ctrl,hand,line,dot,down,up,grip,paired,pointer} of tracks){
      ctrl.removeEventListener('connected',paired)
      ctrl.removeEventListener('squeezestart',grip);ctrl.removeEventListener('squeezeend',up)
      ctrl.removeEventListener('selectstart',down);ctrl.removeEventListener('selectend',up);ctrl.removeEventListener('disconnected',up)
      ctrl.remove(line,dot,pointer);scene.remove(ctrl,hand)
      for(const m of [line,dot,...pointer.children]){m.geometry.dispose();m.material.dispose()}
    }
    for(const {finger,hand} of hands){hand.remove(finger);finger.geometry.dispose();finger.material.dispose()}
  }
 }
}
