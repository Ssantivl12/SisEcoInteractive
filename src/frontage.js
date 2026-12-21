import {markers} from './model.js'
export const accent=(s,t)=>['#af215b','#b05a17'][markers(s).indexOf(t-1)]??'#61394a'
export const valueLabel=s=>s.c.kind==='loan'?'Pago':s.future?'Al final':'Valor hoy'

