import {createServer as http} from 'node:http'
import {createServer as https} from 'node:https'
import {createReadStream,readFileSync} from 'node:fs'
import {WebSocketServer} from 'ws'
import {valid} from './src/model.js'
import {randomInt} from 'node:crypto'

const env=process.env
const files=new Map(['index.html','sw.js','LICENSES.txt'].map((file,i)=>['/'+file,[new URL('dist/'+file,import.meta.url),['text/html','text/javascript','text/plain'][i]]]))
function serve(req,res){
 const path=req.url.split('?')[0],file=files.get(path==='/'?'/index.html':path)
 if(!file||!['GET','HEAD'].includes(req.method)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':file[1]+'; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'})
 createReadStream(file[0]).on('error',()=>res.destroy()).pipe(res)
}
const server=env.TLS_KEY&&env.TLS_CERT?https({key:readFileSync(env.TLS_KEY),cert:readFileSync(env.TLS_CERT)},serve):http(serve)
const wss=new WebSocketServer({noServer:true,maxPayload:1024})
const rooms=new Map()
server.on('upgrade',(req,socket,head)=>{
 let origin
 try{origin=new URL(req.headers.origin)}catch{return socket.destroy()}
 if(req.url!=='/sync'||origin.host!==req.headers.host||wss.clients.size>=64)return socket.destroy()
 wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws))
})
function clean({id,rate,expanded,challenge,ref}){
 if(!valid(id,rate)||typeof expanded!=='boolean'||![null,4,11].includes(challenge)||!(ref===null||valid(id,ref)))return
 return {id,rate,expanded,challenge,ref}
}
wss.on('connection',ws=>{
 let room,code,guest=false,last=Date.now(),count=0
 const send=msg=>ws.send(JSON.stringify(msg))
 const timeout=setTimeout(()=>{if(!room)ws.close()},10000)
 ws.alive=true;ws.on('pong',()=>ws.alive=true)
 ws.on('error',()=>ws.terminate())
 ws.on('message',data=>{
  if(Date.now()-last>1000){last=Date.now();count=0}
  if(++count>100)return ws.close()
  let msg
  try{msg=JSON.parse(data)}catch{return ws.close()}
  if(!msg||typeof msg!=='object')return ws.close()
  if(!room){
   if(msg.host&&clean(msg.host)){
    do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
    room={host:ws,state:clean(msg.host)};rooms.set(code,room);send({code})
   }else if(typeof msg.join==='string'&&rooms.has(msg.join)&&!rooms.get(msg.join).guest){
    code=msg.join;room=rooms.get(code);guest=true;room.guest=ws
    send({paired:true,state:room.state});room.host.send('{"paired":true}')
   }else{send({error:'Código incorrecto o sala ocupada'});ws.close()}
   return
  }
  const state=msg.state&&clean(msg.state)
  if(!state)return
  room.state=state
  const peer=guest?room.host:room.guest
  if(peer?.readyState===1&&peer.bufferedAmount<64000)peer.send(JSON.stringify({state}))
 })
 ws.on('close',()=>{
  clearTimeout(timeout)
  if(!room)return
  if(guest){room.guest=null;if(room.host.readyState===1)room.host.send('{"paired":false}')}
  else{rooms.delete(code);room.guest?.close()}
 })
})
setInterval(()=>{for(const ws of wss.clients){if(!ws.alive)ws.terminate();else{ws.alive=false;ws.ping()}}},20000).unref()
const host=env.HOST||'127.0.0.1'
server.listen(Number(env.PORT||4173),host,()=>console.log('CHRONOS '+(server.setSecureContext?'https':'http')+'://'+host+':'+server.address().port))
