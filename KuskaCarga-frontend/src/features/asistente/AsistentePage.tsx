import {useState} from 'react';
import {Sparkles,MessageCircle} from 'lucide-react';
import {useAuth} from '../auth/AuthContext';
import {iaService} from './ia.service';
import {catalogosService as c} from '../catalogos/catalogos.service';
import {comercialService as commercial} from '../comercial/comercial.service';
import {notificacionesService as n} from '../notificaciones/notificaciones.service';
import {useRows} from '../../shared/hooks/useRows';
import {Form,PageHead,ErrorBox,Resource,Table,Badge} from '../../shared/components/UI';
import {choices,select,options,quantity,locationFields,locationBody,timeField,col,optNum} from '../../shared/utils/fields';
import {date,iso} from '../../shared/utils/format';
import type {Row} from '../../shared/types';

export function AsistentePage(){
 const {role}=useAuth();
 const [text,setText]=useState('');
 const [tipo,setTipo]=useState(role==='PRODUCTOR'?'oferta':role==='COMPRADOR'?'demanda':'recordatorio');
 const [result,setResult]=useState<Row|null>(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [success,setSuccess]=useState('');
 const products=useRows('productos',c.products);
 const companies=useRows('empresas',()=>role==='COMPRADOR'?c.companies():Promise.resolve([]));
 const history=useRows('interpretaciones',iaService.history);

 async function interpret(){
  setBusy(true);setError('');setSuccess('');setResult(null);
  try{setResult(await iaService.interpret(tipo,text));await history.reload();}
  catch(e){setError(e instanceof Error?e.message:'No se pudo interpretar.');}
  finally{setBusy(false);}
 }

 const data=result?.resultado??{};
 const product=(products.data??[]).find(x=>String(x.nombre).toLowerCase()===String(data.producto).toLowerCase());
 const fields=data.tipo==='recordatorio'
  ?[{name:'titulo',label:'Título'},{name:'mensaje',label:'Mensaje',type:'textarea' as const},timeField('fecha','Fecha del aviso')]
  :[...(data.tipo==='demanda'?[select('empresa_id','Empresa aprobada',options((companies.data??[]).filter(x=>x.aprobada),'id','razon_social'))]:[]),select('producto_id','Producto del catálogo',options((products.data??[]).filter(x=>x.activo))),quantity('peso_kg','Peso (kg)'),quantity('precio','Precio por kg (S/)',true,'0.01'),...(data.tipo==='oferta'?[...locationFields,quantity('volumen_m3','Volumen (m³)',false),timeField('limite','Disponible hasta',false)]:[timeField('limite','Necesita antes de',false),choices('frecuencia','Frecuencia',['unica','semanal','mensual'],'unica')])];

 return <>
  <PageHead title="Asistente Kuska AI" description="Cuéntanos qué necesitas en tus propias palabras. Tú confirmas los datos antes de publicar."/>
  <div className="assistant-grid">
   <section className="panel padded">
    <div className="assistant-heading"><div className="icon-tile"><Sparkles/></div><div><h2>¿En qué puedo ayudarte?</h2><p className="muted">Escribe como si estuvieras conversando.</p></div></div>
    <label className="field"><span>Tipo de solicitud</span><select value={tipo} onChange={event=>{setTipo(event.target.value);setResult(null);}}>{role==='PRODUCTOR'&&<option value="oferta">Vender producto</option>}{role==='COMPRADOR'&&<option value="demanda">Comprar producto</option>}<option value="recordatorio">Crear recordatorio</option></select></label>
    <textarea className="chat-input" value={text} onChange={event=>setText(event.target.value)} maxLength={3000} placeholder={tipo==='oferta'?'Tengo 500 kg de papa en Curahuasi a S/ 2 el kilo…':tipo==='demanda'?'Mi restaurante necesita 100 kg de papa…':'Recuérdame revisar mis productos el viernes…'}/>
    <button className="btn primary" disabled={busy||!text.trim()} onClick={()=>void interpret()}><Sparkles size={17}/>{busy?'Interpretando…':'Interpretar solicitud'}</button>
    <ErrorBox message={error}/>{success&&<div className="success">{success}</div>}
   </section>
   <section className="panel padded">
    <h2>Confirmación de datos</h2>
    {!result?<div className="empty"><MessageCircle size={32}/><strong>Esperando tu mensaje</strong><span>Los datos sugeridos aparecerán aquí.</span></div>:<>
     <div className="info-strip">Sugerencia de IA, verifica los datos. {data.ubicacion&&`Ubicación sugerida: ${data.ubicacion}.`} {data.fecha_limite&&`Límite sugerido: ${data.fecha_limite}.`} {data.fecha_recordatorio&&`Fecha sugerida: ${data.fecha_recordatorio}.`} {(data.campos_faltantes??[]).length>0&&`Falta confirmar: ${data.campos_faltantes.join(', ')}.`}</div>
     <Form key={result.id} fields={fields} initial={{producto_id:product?.id??'',peso_kg:data.peso_kg==null?'':String(data.peso_kg),precio:data.precio_kg_pen==null?'':String(data.precio_kg_pen),titulo:data.titulo??'',mensaje:data.mensaje??''}} submit="Confirmar y guardar" onSubmit={async values=>{
      if(data.tipo==='recordatorio'){
       await n.createReminder(false,{titulo:values.titulo,mensaje:values.mensaje,fecha:iso(values.fecha),idempotencia:crypto.randomUUID()});
      }else if(data.tipo==='oferta'){
       await commercial.create('ofertas',{producto_id:values.producto_id,peso_kg:Number(values.peso_kg),precio_kg_pen:Number(values.precio),ubicacion:locationBody(values),volumen_m3:optNum(values.volumen_m3),disponible_hasta:iso(values.limite),interpretacion_id:result.id,texto_original:result.texto_original});
      }else{
       await commercial.create('demandas',{empresa_id:values.empresa_id,producto_id:values.producto_id,peso_kg:Number(values.peso_kg),precio_max_kg_pen:Number(values.precio),frecuencia:values.frecuencia,necesita_antes:iso(values.limite),interpretacion_id:result.id});
      }
      setResult(null);setText('');setSuccess('Registro guardado correctamente.');await history.reload();
     }}/>
    </>}
   </section>
  </div>
  <h2 className="section-title">Historial de interpretaciones</h2>
  <Resource {...history}><Table rows={history.data??[]} columns={[col('Solicitud','texto_original'),{title:'Fecha',cell:item=>date(item.creado_en)},{title:'Estado',cell:item=><Badge value={item.estado}/>}]} actions={item=>item.estado==='pendiente'?<button className="btn small-btn secondary" onClick={async()=>{try{await iaService.reject(item.id);if(result?.id===item.id)setResult(null);await history.reload();}catch(e){setError(String(e));}}}>Descartar</button>:null}/></Resource>
 </>
}
