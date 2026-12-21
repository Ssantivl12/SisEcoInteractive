import {build} from 'esbuild'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import * as icons from 'lucide'
const read=p=>readFile(p,'utf8')
await mkdir('dist',{recursive:true})
const bundle=await build({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,target:'es2022',legalComments:'none'})
const css=await build({entryPoints:['src/style.css'],bundle:true,minify:true,write:false,loader:{'.woff2':'dataurl'}})
let html=(await read('src/page.html')).replace(/@([A-Z]\w*)/g,(_,id)=>{
 const [,attr,list]=icons[id]
 const props=obj=>Object.entries(obj).map(([k,v])=>k+'="'+v+'"').join(' ')
 return '<svg aria-hidden="true" '+props(attr)+'>'+list.map(([name,attrs])=>'<'+name+' '+props(attrs)+'/>').join('')+'</svg>'
}).replace('/*STYLE*/',()=>css.outputFiles[0].text).replace('/*SCRIPT*/',()=>bundle.outputFiles[0].text.replaceAll('</script','<\\/script'))
await writeFile('dist/index.html',html)
const version=createHash('sha256').update(html).digest('hex').slice(0,12)
await writeFile('dist/sw.js',(await read('src/sw.js')).replace('VERSION',version))
const licenses=['three/LICENSE','lucide/LICENSE','@fontsource-variable/dm-sans/LICENSE','@fontsource/instrument-serif/LICENSE']
await writeFile('dist/LICENSES.txt',(await Promise.all(licenses.map(p=>read('node_modules/'+p)))).join('\n')+'\n'+await read('src/anatomy.LICENSE'))
console.log('CHRONOS · '+version+' · '+Math.round(html.length/1024)+' KiB')
