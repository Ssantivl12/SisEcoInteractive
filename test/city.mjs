import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))})
 const shot=async name=>{
   await p.waitForTimeout(280)
   await p.screenshot({path:'checks/city-'+(process.argv[2]||'new')+'-'+name+'.jpg',quality:94})
 }
 await p.goto(pathToFileURL('dist/index.html').href)
 await p.waitForSelector('body.in-flight')
 await p.click('#airCases')
 await p.click('[data-simulate="0"]')
 await shot('start')
 await p.keyboard.down('Space')
 await p.waitForFunction(()=>document.getElementById('streetMap').ariaLabel.includes('Altitud 139 '))
 await p.keyboard.up('Space')
 const turn=async(dx,dy)=>{
   await p.mouse.move(220,280);await p.mouse.down()
   await p.mouse.move(220+dx,280+dy,{steps:4})
   await p.mouse.up()
 }
 await turn(0,260)
 await shot('top')
 await turn(390,-231)
 await shot('west')
 await turn(760,0)
 await shot('east')
 await p.click('#airCenter')
 await p.setViewportSize({width:390,height:844})
 await p.click('#airCenter')
 await shot('narrow')
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 mobile.on('pageerror',e=>errors.push(e.message))
 await mobile.goto(pathToFileURL('dist/index.html').href)
 await mobile.waitForSelector('#stick')
 await mobile.waitForTimeout(300)
 await mobile.screenshot({path:'checks/city-'+(process.argv[2]||'new')+'-phone.jpg',quality:94})
 assert.deepEqual(errors,[])
 console.log('OK · Inicio al 15 %, cenital a 139 m, laterales y móvil')
}finally{await browser.close()}
