// One steady desktop camera. Measures geometry submission, not headset FPS.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1366,height:768}})
 await page.addInitScript(()=>{
   const gl=WebGL2RenderingContext.prototype
   const raf=window.requestAnimationFrame.bind(window)
   let calls=0,triangles=0
   const sample=()=>{
     if(calls){window.lastFrame={calls,triangles:Math.round(triangles)};calls=triangles=0}
     raf(sample)
   }
   raf(sample)
   for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
     const original=gl[name]
     gl[name]=function(...args){
       calls++
       if(args[0]===4)triangles+=(name.startsWith('drawElements')?args[1]:args[2])*(name.endsWith('Instanced')?args.at(-1):1)/3
       return original.apply(this,args)
     }
   }
 })
 await page.goto(pathToFileURL('dist/index.html').href)
 await page.waitForSelector('body.in-flight')
 await page.evaluate(async()=>{for(let i=0;i<12;i++)await new Promise(r=>requestAnimationFrame(r))})
 console.log('flight',await page.evaluate(()=>lastFrame))
 await page.locator('#airRate').evaluate(el=>{el.value=15;el.dispatchEvent(new Event('input'))})
 // Sample every animation frame. Locator retries can skip the brief fourth transfer.
 await page.waitForFunction(()=>!document.querySelector('#transferInfo').hidden&&document.querySelector('#transferInfo strong').innerText.includes('4/11'))
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 console.log('flightWithFlows',await page.evaluate(()=>lastFrame))
}finally{await browser.close()}