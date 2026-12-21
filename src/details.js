import {diagram} from './diagram.js'
import {period,num,pct,money,answer,delta} from './model.js'
export const table=(header,rows)=>'<div class="tablewrap"><table><thead><tr>'+header.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const chunk=(title,content)=>'<div class="formula"><b>'+title+'</b><br>'+content+'</div>'
export function details(s,chosen){
 const {c,rate,rows,first,future}=s
 const r=rows[chosen]??s.peak,q='(1 + '+pct(rate)+')'
 let out='<p>'+c.question+'</p><div class="gold">Tasa del ejercicio · '+pct(c.rate)+' '+c.freq+'<br>Tasa en uso · '+pct(rate)+' '+c.freq+'</div>'
 if(c.kind==='loan'){
  return out+chunk('01 · Cuota inicial','R = P × i / [1 − (1 + i)⁻ᴺ] = '+money(first)+'. Si i = 0, R = P / N.')+
    chunk('02 · Pagos adicionales','Desde el mes '+(c.k+1)+' se paga R + (t − '+c.k+') × '+money(c.g)+'. Primero se calcula el interés sobre el saldo anterior.')+
    chunk('03 · Liquidación','La última cuota se sustituye por el saldo con intereses. '+money(rows.at(-2).balance)+' × '+q+' ≈ '+answer(s)+'.')+
    table(['Mes','Pago','Interés','Capital','Saldo'],rows.map(r=>[r.t,money(r.flow),money(r.interest),money(r.flow-r.interest),money(r.balance)]))
 }
 const weight=future?'(1 + i)ⁿ⁻ᵗ':'1 / (1 + i)ᵗ'
 if(['first','saving','last'].includes(c.kind))out+=chunk('Despejar la base','Cada peso wₜ = '+weight+'. La meta de '+money(c.a)+' determina el primer pago.<br>A = [meta − Σ (t − 1) G wₜ] / Σ wₜ = '+money(first))
 if([6,9].includes(c.id))out+=chunk('Hallar el plazo','n = 1 + (último − primero) / G = '+c.n+' semestres.')
 out+=chunk('01 · Construir la serie','Xₜ = A + (t − 1) G<br>'+period(c,r.t)+' → '+money(first)+' '+(c.g>0?'+':'−')+' '+(r.t-1)+' × '+money(Math.abs(c.g))+' = '+money(r.flow))+
 chunk('02 · '+(future?'Acumular hasta el final':'Traer al presente'),money(r.flow)+(future?' × ':' / ')+q+'<sup>'+(future?rows.length-r.t:r.t)+'</sup> = '+money(r.value))+
 chunk('03 · Sumar los equivalentes',(future?'F':'P')+' = Σ Xₜ × '+weight+' = '+money(s.total)+'<br>'+c.label+' · '+answer(s))
 if(c.id===0)out+='<div class="row compare-art">'+diagram([rows[3].value,rows[10].value])+'<div><b>Año 4 y año 11</b><p>'+money(rows[3].value)+' frente a '+money(rows[10].value)+'.</p><p>El segundo ingreso duplica al primero, pero se recibe siete años después. Se igualan si (1 + i)⁷ = 2, al 10,409 % aproximadamente.</p></div></div>'
 if(c.kind==='term')out+=chunk('Primer cruce','Con '+(rows.length-1)+' cuotas se llega a '+money(s.previous)+'. Con '+rows.length+' se llega a '+money(s.total)+'. '+(Math.abs(s.total-33558)>.005?'No hay coincidencia exacta con $33.558.':'Se alcanza la meta exacta.'))
 let acc=0
 return out+table(['Periodo','Flujo',future?'Al final':'Hoy','Acumulado'],rows.map(r=>[r.t,money(r.flow),money(r.value),money(acc+=r.value)]))+'<p>Se calcula con precisión completa. Los importes se redondean al mostrar los centavos.</p>'
}
export function paired(s,r,expanded){
 const n=Math.max(s.rows.length,r.rows.length)
 return '<div class="formula">Actual · '+pct(s.rate)+' → '+answer(s)+'<br>Base · '+pct(r.rate)+' → '+answer(r)+'<br><b>Diferencia · '+delta(s,r)+'</b></div>'+
 '<details class="breakdown"'+(expanded?' open':'')+'><summary>Ver los '+n+' periodos</summary>'+
 table(['Periodo','Base','Actual','Variación'],Array.from({length:n},(_,i)=>{
 const a=s.rows[i]?.value,b=r.rows[i]?.value
 return [i+1,b==null?'—':money(b),a==null?'—':money(a),a==null||b==null?'—':money(a-b)]
 }))+'</details>'
}
