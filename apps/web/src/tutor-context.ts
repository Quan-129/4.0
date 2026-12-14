import {useEffect,useSyncExternalStore} from 'react';
export type TutorContext={key:string,course:string,title:string,source?:string,knowledge?:string,question?:string,options?:string[],answer?:string,explanation?:string,table?:{headers:string[],rows:string[][]},answered?:boolean};
let current:TutorContext|null=null,owner:symbol|null=null;const listeners=new Set<()=>void>();
const notify=()=>listeners.forEach(f=>f());
const subscribe=(f:()=>void)=>{listeners.add(f);return()=>{listeners.delete(f)}};
const snapshot=()=>current;
export function useTutorContext(){return useSyncExternalStore(subscribe,snapshot,snapshot)}
export function usePublishTutorContext(value:TutorContext|null){const serialized=JSON.stringify(value);useEffect(()=>{if(!value)return;const token=Symbol();owner=token;current=JSON.parse(serialized);notify();return()=>{if(owner===token){owner=null;current=null;notify()}}},[serialized]);}
