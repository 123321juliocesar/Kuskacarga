import type {Session} from '../types';
const base=(import.meta.env.VITE_API_URL||'http://localhost:3000/api/v1').replace(/\/$/,'');
let session:Session|null=null;
let refreshPromise:Promise<boolean>|null=null;
let onExpire=()=>{};
export function configureSession(s:Session|null){session=s;}
export function setExpireHandler(fn:()=>void){onExpire=fn;}
export function currentSession(){return session;}
export class ApiError extends Error {constructor(public status:number,message:string){super(message)}}
async function request<T>(path:string,method='GET',body?:unknown,auth=true):Promise<T>{
 let response:Response;
 try{response=await fetch(base+path,{method,headers:{...(body!==undefined?{'Content-Type':'application/json'}:{}),...(auth&&session?{Authorization:`Bearer ${session.access_token}`}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});}catch{throw new ApiError(0,'No se pudo conectar con el backend. Comprueba que esté activo y que CORS permita este frontend.');}
 const json=await response.json().catch(()=>null);
 if(!response.ok)throw new ApiError(response.status,json?.error?.message||`Error HTTP ${response.status}`);
 if(!json||!('data' in json))throw new ApiError(response.status,'Respuesta inesperada de la API.');
 return json.data as T;
}
async function renew(){if(!session)return false;if(!refreshPromise){const token=session.refresh_token;refreshPromise=request<{session:Session}>('/auth/refresh','POST',{refresh_token:token},false).then(x=>{if(session?.refresh_token!==token)return false;configureSession(x.session);return true;}).catch(e=>{if(e instanceof ApiError&&e.status===0)throw e;configureSession(null);onExpire();return false;}).finally(()=>{refreshPromise=null;});}return refreshPromise;}
export async function api<T>(path:string,method='GET',body?:unknown,auth=true):Promise<T>{try{return await request<T>(path,method,body,auth);}catch(e){if(auth&&e instanceof ApiError&&e.status===401&&session&&await renew())return request<T>(path,method,body,auth);throw e;}}
export const get=<T>(p:string)=>api<T>(p);
export const post=<T>(p:string,b:unknown={})=>api<T>(p,'POST',b);
export const patch=<T>(p:string,b:unknown)=>api<T>(p,'PATCH',b);
export const put=<T>(p:string,b:unknown)=>api<T>(p,'PUT',b);
export const remove=<T>(p:string)=>api<T>(p,'DELETE');
