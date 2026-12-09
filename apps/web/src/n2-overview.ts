import {useEffect,useState} from 'react';
import {db} from './db';
import {cloud} from './cloud';
import {timeoutSignal} from './compat';
import {N2_COURSES,n2DayProgress,type N2Course,type N2DayProgress,validatePack} from './n2-domain';
type DayState={digest?:string;keys:Set<string>;count?:number};
type Overview=Record<N2Course,N2DayProgress[]>;
const days=Array.from({length:7},(_,i)=>i+1);
const empty=()=>Object.fromEntries(N2_COURSES.map(c=>[c,days.map(d=>n2DayProgress(c,d,undefined,[]))])) as Overview;
export function useN2Overview(account:string){
 const [result,setResult]=useState<Overview>(empty);
 useEffect(()=>{
  let alive=true;
  async function load(){
   const state:Record<string,DayState>={};
   await Promise.all(N2_COURSES.flatMap(c=>days.map(async d=>{
    const key=c+':'+d;
    const entry:DayState={keys:new Set()};state[key]=entry;
    try{const row=await db.meta.get('n2:'+account+':'+key),r=(row?.value??{}) as Record<string,Record<string,unknown>>;
     if(r.pack){const p=validatePack(r.pack.data,c,d);entry.digest=String(r.pack.digest??'v1');entry.count=p.groups.reduce((n,g)=>n+g.items.length,0);}
     entry.keys=new Set(Object.keys(r));
    }catch{/* cache unavailable */}
   })));
   const publish=()=>{if(alive)setResult(Object.fromEntries(N2_COURSES.map(c=>[c,days.map(d=>{const v=state[c+':'+d];return n2DayProgress(c,d,v.digest,v.keys,v.count);})])) as Overview);};
   publish();
   if(!alive||!cloud||account==='local-preview'||!navigator.onLine)return;
   try{
    const auth=await cloud.auth.getUser();if(!alive||auth.error||auth.data.user?.id!==account)return;
    // Read only pack identity and completion keys, not the full lessons or failure log.
    for(let offset=0;offset<10000;offset+=500){
     const r=await cloud.from('n2_study_records').select('course,day_no,record_key,digest:payload->>digest').eq('user_id',account).or('record_key.eq.pack,record_key.like.official-%:sim:%,record_key.like.official-%:type:%,record_key.like.official-%:hit:%').order('course').order('day_no').order('record_key').range(offset,offset+499).abortSignal(timeoutSignal(15000));
     if(r.error)throw r.error;
     for(const row of r.data??[]){const v=state[row.course+':'+row.day_no];if(!v)continue;if(row.record_key==='pack'){const digest=String(row.digest??'v1');if(v.digest!==digest)v.count=undefined;v.digest=digest;}else v.keys.add(row.record_key);}
     if((r.data??[]).length<500)break;
    }
    publish();
   }catch{/* preserve local progress when offline or cloud unavailable */}
  }
  void load();const refresh=()=>void load();window.addEventListener('online',refresh);window.addEventListener('focus',refresh);return()=>{alive=false;window.removeEventListener('online',refresh);window.removeEventListener('focus',refresh);};
 },[account]);
 return result;
}
