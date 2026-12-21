// Tasa en puntos porcentuales por periodo. Todos los flujos son vencidos.
export const cross = 100 * Math.expm1(Math.log(2)/7)
export const cases = [
  ['Ciudad financiera','Once ingresos anuales. El primero es de $1.200 y cada año se reciben $300 más. ¿Cuánto vale la serie hoy?',15,'año','pv',1200,300,11],
  ['Compra de una computadora','Se paga $90 al final del primer mes y doce mensualidades adicionales que disminuyen $5 cada mes. Halla el precio al contado.',1.5,'mes','pv',90,-5,13],
  ['El primer pago','Un préstamo de $4.000 se cubre con cinco pagos. Cada pago supera al anterior en $250. Halla la primera cuota.',12,'periodo','first',4000,250,5],
  ['Alquiler de un almacén','El primer alquiler anual es de $25.000. Durante diez años aumenta $1.800 por año. Halla el equivalente de hoy.',8,'año','pv',25000,1800,10],
  ['Meta de ahorro','Se quiere reunir $190.500 con 15 depósitos anuales. Cada depósito supera al anterior en $1.200. ¿De cuánto debe ser el primero?',5,'año','saving',190500,1200,15],
  ['Préstamo a 48 meses','Préstamo de $250.000 a 48 meses. Tras siete cuotas normales, el pago sube $12.000 cada mes. Liquida en el mes 12 antes de pagar la cuota.',1.25,'mes','loan',250000,12000,12,48,7],
  ['Cuotas semestrales','Se empieza en $30.000 y se baja $2.000 por semestre hasta $10.000. Halla el plazo y el valor actual.',9.27,'semestre','pv',30000,-2000,11],
  ['La fábrica del ahorro','Se ahorra la mitad de 300 ventas mensuales. El precio comienza en $180 y sube $20 cada mes. A = 150 × 180 y G = 150 × 20. ¿Cuánto se reúne al cabo de un año?',0.66,'mes','fv',27000,3000,12],
  ['¿Cuántos pagos?','Se comienza en $400 y se suman $150 por semestre. ¿Cuándo se cubren $33.558 de valor presente? La tasa original de 0,5 % mensual equivale a (1,005)⁶ − 1 por semestre.',100*Math.expm1(6*Math.log1p(.005)),'semestre','term',400,150,25],
  ['Plan de ventas','Los pagos semestrales bajan desde $40.000 hasta $10.000 en pasos de $1.500. Halla el plazo y el valor presente.',4.04,'semestre','pv',40000,-1500,21],
  ['Liquidación en el mes 12','Préstamo de $300.000 a 36 meses. Después de seis pagos, la cuota sube $8.000 cada mes. Liquida antes de pagar la cuota 12. Del 8 % nominal anual capitalizable trimestralmente resulta (1,02)^(1/3) − 1 al mes.',100*Math.expm1(Math.log1p(.02)/3),'mes','loan',300000,8000,12,36,6],
  ['Préstamo de $8.000','Cinco pagos con incrementos de $500. ¿Cuál es el primero si el préstamo es de $8.000?',15,'periodo','first',8000,500,5],
  ['La última cuota','Se deben $3.800. Las cuotas se reducen $90 cada año durante siete años. ¿Cuál será la última?',9,'año','last',3800,-90,7]
].map(([title,question,rate,unit,kind,a,g,n,N,k],id)=>({
  id,title,question,rate,unit,kind,a,g,n,N,k,page:id<6?26:35,number:id<6?id+11:id-5,
  freq:{año:'anual',mes:'mensual',periodo:'por periodo',semestre:'semestral'}[unit],
  max:kind==='term'?7:kind==='saving'?8.8:unit==='mes'?5:30,
  label:({pv:'Valor presente',fv:'Valor futuro',first:'Primer pago',saving:'Primer depósito',loan:'Pago de liquidación',term:'Plazo mínimo',last:'Último pago'})[kind]
}))
export function solve(id,rate){
  const c=cases[id]
  if(!c||!Number.isFinite(rate)||rate<0||rate>c.max)throw RangeError('Tasa fuera de rango')
  const {kind,a,g,n,N,k}=c, i=rate/100, q=1+i, rows=[]
  const future=kind==='fv'||kind==='saving'
  let first=a,total=0,nominal=0,result,previous=0
  if(['saving','first','last'].includes(kind)){
    let sum=0,grad=0
    for(let t=1;t<=n;t++){const w=q**(future?n-t:-t);sum+=w;grad+=w*(t-1)*g}
    first=(a-grad)/sum
  }
  if(kind==='loan'){
    first=i?a*i/(-Math.expm1(-N*Math.log1p(i))):a/N
    let balance=a
    for(let t=1;t<=n;t++){
      const interest=balance*i, due=balance+interest
      const flow=t===n?due:Math.min(due,first+Math.max(0,t-k)*g)
      balance=due-flow;nominal+=flow
      rows.push({t,flow,value:flow,interest,balance})
      if(!balance)break
    }
    total=nominal;result=rows.at(-1).flow
  }else{
    for(let t=1;t<=(kind==='term'?1200:n);t++){
      const flow=first+(t-1)*g,value=flow*q**(future?n-t:-t)
      rows.push({t,flow,value});nominal+=flow;previous=total;total+=value
      if(kind==='term'&&total>=33558-1e-7)break
    }
    result=kind==='term'?(total>=33558-1e-7?rows.length:null):kind==='last'?rows.at(-1).flow:
      ['first','saving'].includes(kind)?first:total
  }
  const peak=rows.reduce((best,r)=>r.value>best.value+1e-8?r:best)
  return {id,c,rate,rows,result,total,first,peak,nominal,previous,future}
}
const fmt=new Intl.NumberFormat('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})
const plain=new Intl.NumberFormat('de-DE',{maximumFractionDigits:3})
export const money=v=>'$'+fmt.format(v), num=v=>plain.format(v), pct=v=>num(v)+' %'
export const answer=s=>s.result==null?'Sin plazo':s.c.kind==='term'?s.result+' semestres':money(s.result)
export function delta(s,r){
  const d=s.result-r.result
  return (Math.abs(d)<.005?'':d>0?'+':'−')+(s.c.kind==='term'?Math.abs(d)+' sem.':money(Math.abs(d)))
}
export const period=(c,t)=>c.unit[0].toUpperCase()+c.unit.slice(1)+' '+t
// El reto inicial enfrenta los años 4 y 11. En el resto se destacan los extremos de la serie.
export const markers=s=>s.id?[0,s.rows.length-1]:[3,10]
export const flightTask=s=>'Ejercicio '+s.c.number+'   ·   '+(s.id?s.c.title:'¿Qué ingreso vale más hoy al '+pct(s.rate)+' anual?')
export const valid=(id,rate)=>Number.isInteger(id)&&!!cases[id]&&Number.isFinite(rate)&&rate>=0&&rate<=cases[id].max
