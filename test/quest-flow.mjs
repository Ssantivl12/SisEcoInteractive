import {chromium} from 'playwright'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 p.setDefaultTimeout(70000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const mock=await build({stdin:{contents:"import {XRDevice,metaQuest3} from 'iwer'; window.device=new XRDevice(metaQuest3);device.installRuntime({forceInstall:true})",resolveDir:process.cwd()},write:false,bundle:true})
 await p.addInitScript({content:mock.outputFiles[0].text})
 await p.addInitScript(()=>{
    window.comparisons=[]
    const put=CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText=function(label,...args){
      if(this.canvas.width===768&&this.canvas.height===336&&String(label).startsWith('$'))comparisons.push(label)
      return put.call(this,label,...args)
    }
 })
 await p.goto(pathToFileURL('dist/index.html').href)
 await p.click('#launchXR')
 await p.waitForSelector('body.in-headset.in-flight')
 const action=async(x,y,key='trigger')=>p.evaluate(async({x,y,key})=>{
   const c=device.controllers.right,frame=()=>new Promise(r=>device.activeSession.requestAnimationFrame(()=>r()))
   c.position.set(x,device.position.y+y,-.36);c.quaternion.set(0,0,0,1)
   await frame();await frame()
   c.updateButtonValue(key,1);await frame();await frame()
   c.updateButtonValue(key,0);await frame();await frame()
 },{x,y,key})
 await action(0,-.2,'squeeze')
 await action(.155,-.18)
 await p.waitForFunction(()=>document.querySelector('#airPct').textContent==='15 %')
 await action(.44,-.31)
 await p.evaluate(()=>{device.quaternion.set(Math.sin(-.12),0,0,Math.cos(-.12))})
 await p.waitForFunction(()=>document.querySelector('#transferInfo strong').textContent.includes('4/11'))
 await p.screenshot({path:'checks/quest-flow.jpg',quality:96})
 await p.waitForFunction(()=>document.querySelector('#transferInfo strong').textContent.includes('11/11'))
 assert.match(await p.textContent('#transferInfo strong'),/12\.019,13/)
 const pairs=await p.evaluate(()=>[...new Set(comparisons)])
 assert.equal(pairs.length,11)
 assert.match(pairs[3],/2\.100,00.*→.*1\.200,68/)
 assert.match(pairs[10],/4\.200,00.*→.*902,76/)
 assert.deepEqual(errors,[])
 console.log('OK · Quest 3 IWER, tasa al 15 %, contador de 4 a 11, $12.019,13')
}finally{await browser.close()}