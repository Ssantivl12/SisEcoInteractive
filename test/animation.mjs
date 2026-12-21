import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {solve,money} from '../src/model.js'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1366,height:768}})
 await page.addInitScript(()=>{
   const put=CanvasRenderingContext2D.prototype.fillText
   window.tags={}
   CanvasRenderingContext2D.prototype.fillText=function(label,...args){
     if(this.canvas.width===768&&this.canvas.height===336||this.canvas.width===512&&this.canvas.height===256){
       if(label.startsWith('$'))(tags[this.period]??=[]).push(label)
       else this.period=label
     }
     return put.call(this,label,...args)
   }
 })
 page.setDefaultTimeout(70000)
 await page.goto(pathToFileURL('dist/index.html').href)
 for(const [id,rate] of [[0,15],[7,.66]]){
   const s=solve(id,rate),n=s.rows.length
   await page.click('#airCases')
   await page.click('[data-simulate="'+id+'"]')
   await page.waitForFunction(n=>document.querySelector('#transferInfo strong').textContent.endsWith(n+'/'+n),n)
   const values=await page.evaluate(()=>tags)
   for(const index of s.rows.keys()){
     const label=(s.c.unit+' '+(index+1)).toUpperCase()
     const series=values[label]
     assert.equal(series.at(-1),money(s.rows[index].value))
     if(s.rows[index].value!==s.rows[index].flow)assert.ok(new Set(series).size>=3,label)
   }
   await page.screenshot({path:'checks/settled-'+id+'.jpg',quality:94})
 }
 console.log('OK · Los letreros de las torres reflejan el descuento y la acumulación durante el movimiento')
}finally{await browser.close()}
