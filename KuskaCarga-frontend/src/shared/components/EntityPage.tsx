import {useState,type ReactNode} from 'react';
import {Plus,RefreshCw} from 'lucide-react';
import {useRows} from '../hooks/useRows';
import type {Row} from '../types';
import {ErrorBox,Form,Modal,PageHead,Resource,Table,type Field,type Column} from './UI';

export interface EntitySpec{key:string;title:string;description:string;loader:()=>Promise<Row[]>;columns:Column[];create?:{title:string;fields:Field[];submit:(v:Record<string,string>)=>Promise<unknown>};actions?:(r:Row)=>Action[];extra?:ReactNode;topAction?:{label:string;run:()=>Promise<unknown>}}
export interface Action{label:string;run?:()=>Promise<unknown>;fields?:Field[];initial?:Record<string,string>;submit?:(v:Record<string,string>)=>Promise<unknown>;danger?:boolean;link?:string}

export function EntityPage({spec}:{spec:EntitySpec}){
 const resource=useRows(spec.key,spec.loader);
 const [modal,setModal]=useState<{title:string;fields:Field[];initial?:Record<string,string>;submit:(v:Record<string,string>)=>Promise<unknown>}|null>(null);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const [success,setSuccess]=useState('');
 async function run(fn:()=>Promise<unknown>,confirmText?:string){
  if(busy)return;
  if(confirmText&&!window.confirm(confirmText))return;
  setBusy(true);setError('');setSuccess('');
  try{await fn();setSuccess('Operación realizada correctamente.');await resource.reload();}
  catch(e){setError(e instanceof Error?e.message:'No se pudo completar.');}
  finally{setBusy(false);}
 }
 return <><PageHead title={spec.title} description={spec.description} action={<div className="actions"><button className="btn secondary" onClick={resource.reload}><RefreshCw size={16}/> Actualizar</button>{spec.topAction&&<button className="btn secondary" disabled={busy} onClick={()=>void run(spec.topAction!.run)}>{spec.topAction.label}</button>}{spec.create&&<button className="btn primary" onClick={()=>setModal(spec.create!)}><Plus size={18}/>{spec.create.title}</button>}</div>}/>{spec.extra}<ErrorBox message={error}/>{success&&<div className="success">{success}</div>}<Resource {...resource}><Table rows={resource.data??[]} columns={spec.columns} actions={spec.actions?r=><>{spec.actions!(r).map(a=>a.link?<a className="btn small-btn secondary" key={a.label} href={a.link}>{a.label}</a>:<button key={a.label} disabled={busy} className={'btn small-btn '+(a.danger?'danger-btn':'secondary')} onClick={()=>a.fields&&a.submit?setModal({title:a.label,fields:a.fields,initial:a.initial,submit:a.submit}):a.run&&void run(a.run,a.danger?'¿Confirmas esta operación?':undefined)}>{a.label}</button>)}</>:undefined}/></Resource>{modal&&<Modal title={modal.title} close={()=>setModal(null)}><Form fields={modal.fields} initial={modal.initial} submit="Guardar" onSubmit={async v=>{await modal.submit(v);setModal(null);setSuccess('Operación realizada correctamente.');await resource.reload();}}/></Modal>}</>
}
