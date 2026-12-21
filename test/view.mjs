import { chromium } from 'playwright'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
const page=await browser.newPage({viewport:{width:+process.argv[2]||1440,height:+process.argv[3]||900},reducedMotion:'reduce'})
page.on('pageerror',e=>console.log('error',e.stack))
page.on('console',m=>console.log(m.text().slice(0,400)))
await page.goto(pathToFileURL('dist/index.html').href)
await page.waitForTimeout(1200)
async function shot(n){await page.screenshot({path:'checks/'+n+'.jpg',quality:91,fullPage:true,timeout:15000})}
await shot('desk')
if(process.argv[4]){
await page.click('#airCases');await page.click('[data-simulate="0"]')
await page.waitForTimeout(500);await shot('target')
await page.click('#airScenarios');await shot('projections');await page.click('#close')
await page.setViewportSize({width:390,height:844});await page.waitForTimeout(500);await shot('phone')
}
}finally{await browser.close()}
