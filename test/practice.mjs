import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {cases,solve} from '../src/model.js'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))})
 const shot=async n=>{await p.waitForTimeout(250);await p.screenshot({path:'checks/'+n+'.jpg',quality:95})}
 await p.goto(pathToFileURL('dist/index.html').href)
 await p.waitForSelector('body.in-flight')
 assert.equal(await p.isVisible('#headline'),false)
 await shot('digital-city')
 await p.click('#airSolve')
 await p.click('#useOriginal')
 await p.fill('#guess','1200')
 await p.click('#solveForm button')
 assert.match(await p.textContent('#feedback'),/Revisa/)
 await p.fill('#guess','12.019,13')
 await p.click('#solveForm button')
 assert.match(await p.textContent('#feedback'),/Correcto/)
 await shot('practice')
 await p.click('#runCase')
 await p.click('#airScenarios')
 await p.click('#fixRate');await p.click('#close')
 await p.click('#airPct')
 await p.fill('#setrate input','12,5')
 await p.click('#setrate button')
 await p.click('#airScenarios');await p.click('#seeHistory')
 assert.equal(await p.locator('#modal tbody tr').count(),11)
 await p.click('#close')
 for(const c of cases.slice(1)){
   await p.click('#airCases')
   await p.click('[data-case="'+c.id+'"]')
   const result=solve(c.id,c.rate).result
   await p.fill('#guess',result.toFixed(c.kind==='term'?0:2).replace('.',','))
   await p.click('#solveForm button')
   assert.match(await p.textContent('#feedback'),/Correcto/)
   await p.click('#close')
   if([1,2,8,10].includes(c.id))await shot('example-'+c.id)
 }
 await p.click('#airCases');await p.click('[data-case="0"]');await p.click('#close')
 assert.equal(await p.inputValue('#airRate'),'12.5')
 await p.reload();await p.waitForSelector('body.in-flight')
 assert.equal(await p.inputValue('#airRate'),'12.5')
 await p.click('#airSolve');await p.click('#practiceRate');await p.fill('#setrate input','15');await p.click('#setrate button')
 assert.equal(await p.inputValue('#airRate'),'15')
 await p.click('#showSteps')
 assert.equal(await p.locator('#modal tbody tr').count(),11)
 await p.keyboard.press('Escape');await p.waitForSelector('#modal',{state:'hidden'})
 assert.deepEqual(errors,[])
 console.log('OK · Inicio directo, 13 respuestas, decimales, fijación, comparación, persistencia y cálculo')
}finally{await browser.close()}