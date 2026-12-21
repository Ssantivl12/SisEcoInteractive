import {markers} from './model.js'
export const accent=(s,t)=>['#6930df','#de501f'][markers(s).indexOf(t-1)]??'#183c6a'
export const valueLabel=s=>s.c.kind==='loan'?'Pago':s.future?'Al final':'Valor hoy'

