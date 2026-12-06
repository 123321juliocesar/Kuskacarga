export const num=(v:unknown)=>Number(v??0);
export const kg=(v:unknown)=>`${num(v).toLocaleString('es-PE',{maximumFractionDigits:3})} kg`;
export const pen=(v:unknown)=>v==null?'—':new Intl.NumberFormat('es-PE',{style:'currency',currency:'PEN'}).format(num(v));
export const date=(v:unknown)=>v?new Date(String(v)).toLocaleString('es-PE',{timeZone:'America/Lima',dateStyle:'medium',timeStyle:'short'}):'Por programar';
export const label=(v:unknown)=>String(v??'—').replaceAll('_',' ');
// Los controles datetime-local representan hora peruana, sin depender de la zona del navegador.
export const iso=(v:string)=>v?new Date(v+':00-05:00').toISOString():undefined;
export const peruDateTimeInput=(v:unknown)=>{if(v==null||v==='')return '';const date=new Date(String(v));return Number.isNaN(date.getTime())?'':new Date(date.getTime()-5*60*60*1000).toISOString().slice(0,16);};
export const optional=(v:string)=>v.trim()?v.trim():undefined;
