import {useEffect,useRef,useSyncExternalStore} from 'react';
export type TutorContext={key:string,course:string,title:string,source?:string,knowledge?:string,question?:string,options?:string[],answer?:string,explanation?:string,table?:{headers:string[],rows:string[][]},answered?:boolean};
let current:TutorContext|null=null,owner:symbol|null=null;const listeners=new Set<()=>void>();
const notify=()=>listeners.forEach(f=>f());
const subscribe=(f:()=>void)=>{listeners.add(f);return()=>{listeners.delete(f)}};
const snapshot=()=>current;
export function useTutorContext(){return useSyncExternalStore(subscribe,snapshot,snapshot)}
export function usePublishTutorContext(value:TutorContext|null){
 const token=useRef(Symbol()).current,serialized=JSON.stringify(value);
 useEffect(()=>{return()=>{if(owner===token){owner=null;current=null;notify()}}},[token]);
 useEffect(()=>{const parsed=JSON.parse(serialized) as TutorContext|null;if(parsed){owner=token;current=parsed;notify()}else if(owner===token){owner=null;current=null;notify()}},[token,serialized]);
}
