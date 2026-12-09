import {useEffect,useRef,useState} from 'react';
import {db} from './db';
import {cloud} from './cloud';
import {timeoutSignal} from './compat';
import type {N2Course} from './n2-domain';
type Payload=Record<string,unknown>;
type Records=Record<string,Payload>;
export function useN2Records(account:string,course:N2Course,day:number){
 const key='n2:'+account+':'+course+':'+day;
 const [records,setRecords]=useState<Records>({}),[ready,setReady]=useState(false),[status,setStatus]=useState('Đang tải…'),[remoteChecked,setRemoteChecked]=useState(account==='local-preview'||!navigator.onLine||!cloud);
 const ref=useRef<Records>({}),alive=useRef(true),busy=useRef(false),loaded=useRef(false),dirty=useRef(new Set<string>()),writes=useRef<Promise<unknown>>(Promise.resolve());
 function update(next:Records){ref.current=next;if(alive.current)setRecords(next);writes.current=writes.current.catch(()=>{}).then(()=>db.meta.put({key,value:next}));void writes.current.catch(()=>{if(alive.current)setStatus('Không lưu được offline');});}
 async function sync(){
  if(!alive.current||!loaded.current||busy.current||!cloud||account==='local-preview'||!navigator.onLine)return;
  busy.current=true;
  try{
   await writes.current;const auth=await cloud.auth.getUser();if(!alive.current)return;if(auth.error||auth.data.user?.id!==account)throw Error('Sai tài khoản');
   const keys=[...dirty.current];for(let j=0;j<keys.length;j+=40){const batch=keys.slice(j,j+40);const res=await cloud.from('n2_study_records').upsert(batch.map(k=>({user_id:account,course,day_no:day,record_key:k,payload:ref.current[k]})),{onConflict:'user_id,course,day_no,record_key',ignoreDuplicates:true}).abortSignal(timeoutSignal(20000));if(res.error)throw res.error;batch.forEach(k=>dirty.current.delete(k));}
   const remote:Records={};for(let offset=0;offset<20000;offset+=500){const r=await cloud.from('n2_study_records').select('record_key,payload').eq('user_id',account).eq('course',course).eq('day_no',day).order('record_key').range(offset,offset+499).abortSignal(timeoutSignal(15000));if(r.error)throw r.error;for(const row of r.data??[])remote[row.record_key]=row.payload as Payload;if((r.data??[]).length<500)break;if(offset===19500)throw Error('Quá nhiều bản ghi');}
   if(!alive.current)return;const conflict=remote.pack&&ref.current.pack&&JSON.stringify(remote.pack)!==JSON.stringify(ref.current.pack);update({...ref.current,...remote});await writes.current;setStatus(conflict?'Đã dùng gói trên tài khoản (gói chỉ nhập một lần)':'Đã đồng bộ');
  }catch(e){if(alive.current)setStatus('Lưu offline · đồng bộ lại khi có mạng: '+String((e as {message?:string})?.message??e));}finally{busy.current=false;if(alive.current)setRemoteChecked(true);}
 }
 function record(k:string,payload:Payload={done:true}){if(!loaded.current||ref.current[k])return;dirty.current.add(k);update({...ref.current,[k]:payload});void writes.current.then(()=>sync()).catch(()=>{});}
 useEffect(()=>{alive.current=true;void db.meta.get(key).then(row=>{if(!alive.current)return;const v=(row?.value??{}) as Records;ref.current=v;setRecords(v);dirty.current=new Set(Object.keys(v));loaded.current=true;setReady(true);setStatus('Sẵn sàng offline');void sync();}).catch(e=>{if(alive.current)setStatus('Không mở được bộ nhớ: '+String(e));});const online=()=>void sync();window.addEventListener('online',online);const timer=window.setInterval(online,15000);return()=>{alive.current=false;window.removeEventListener('online',online);clearInterval(timer);};},[key]);
 return {records,ready,status,record,sync,remoteChecked};
}
