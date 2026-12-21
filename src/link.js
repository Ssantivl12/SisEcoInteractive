export function connect(code,get,receive,status){
 const socket=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/sync')
 let waiting,room,ended=false,paired=false,last=0
 const post=msg=>{if(socket.readyState===1)socket.send(JSON.stringify(msg))}
 const send=()=>{
   clearTimeout(waiting)
   const ms=performance.now()-last
   if(ms<60){waiting=setTimeout(send,62-ms);return}
   last=performance.now();post({state:get()})
 }
 socket.onopen=()=>post(code?{join:code}:{host:get()})
 socket.onmessage=event=>{
  const m=JSON.parse(event.data)
  if(m.error){ended=true;status(m.error,false,true);return}
  if(m.code){room=m.code;status('Código de sala  ·  '+room,false)}
  if('paired' in m){
   paired=m.paired
   status(paired?'Conectado · Sala '+(code||room):'Esperando al visor · '+room,paired)
  }
  if(m.state){clearTimeout(waiting);receive(m.state)}
 }
 socket.onclose=()=>{clearTimeout(waiting);if(!ended)status('Sin conexión. Puedes seguir simulando y volver a enlazar.',false,true)}
 return {send,close(){ended=true;clearTimeout(waiting);socket.close()}}
}