import {useCallback,useEffect,useRef,useState} from 'react';
export function useResource<T>(loader:()=>Promise<T>,key:string){const [data,setData]=useState<T>();const [error,setError]=useState('');const [loading,setLoading]=useState(true);const generation=useRef(0);const fn=useRef(loader);fn.current=loader;
 const reload=useCallback(async()=>{const g=++generation.current;setLoading(true);setError('');try{const result=await fn.current();if(g===generation.current)setData(result);}catch(e){if(g===generation.current)setError(e instanceof Error?e.message:'No se pudo cargar.');}finally{if(g===generation.current)setLoading(false);}},[key]);
 useEffect(()=>{setData(undefined);void reload();return()=>{generation.current++;};},[reload]);return {data,error,loading,reload};}
