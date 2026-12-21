import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const proc=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'}})
const errors=[]
let browser
try{
 const base=String((await once(proc.stdout,'data'))[0]).trim().split(' ')[1]
 browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 async function open(){
   const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'})
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(base)
   await page.waitForSelector('body.in-flight')
   assert.equal(await page.locator('#overview,#openLab,#swapLevel,#ar,#useAR,#feed,#dock,#pilot').count(),0)
   return page
 }
 const host=await open()
 await host.click('#launchXR');await host.click('#walk')
 await host.click('#airCases');await host.click('[data-simulate="0"]')
 await host.waitForFunction(()=>document.querySelector('#transferInfo strong').textContent.includes('12.019,13'))
 const guest=await open()
 for(const page of [host,guest]){await page.click('#airSettings');await page.click('#linkDevice')}
 await host.click('#host')
 await host.getByText(/Código de sala.*\d{6}/).waitFor()
 const code=(await host.textContent('#room')).match(/\d{6}/)[0]
 await guest.fill('#joincode',code);await guest.click('#join')
 for(const page of [host,guest]){await page.getByText(/Conectado · Sala/).waitFor();await page.click('#close')}
 await host.click('#airScenarios');await host.click('#fixRate');await host.click('[data-run="0"]')
 await guest.waitForFunction(()=>document.querySelector('#airRate').value==='0')
 await guest.click('#airScenarios')
 assert.match(await guest.innerText('.liveScenario'),/17.680,87/)
 await guest.click('[data-run="15"]')
 await host.waitForFunction(()=>document.querySelector('#airRate').value==='15')
 await guest.close()
 console.log('OK · Misma simulación en ambos navegadores, tasa y base compartidas')
 await host.evaluate(()=>navigator.serviceWorker.ready)
 await host.context().setOffline(true);await host.reload();await host.waitForSelector('body.in-flight')
 assert.equal(await host.inputValue('#airRate'),'15')
 await host.click('#repeatFlow')
 await host.waitForFunction(()=>document.querySelector('#transferInfo strong').textContent.includes('12.019,13'))
 assert.deepEqual(errors,[])
 console.log('OK · Simulación sin conexión y repetición con movimiento reducido')
}finally{await browser?.close();proc.kill()}
