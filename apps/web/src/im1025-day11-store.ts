import {useEffect,useRef,useState} from 'react';
import {cloud} from './cloud';
import {db} from './db';
import {newUuid,timeoutSignal} from './compat';
import {validData,type Data} from './im1025-day11-domain';
import {blankJournal,mergeEvents,projectEvents,makeEvent,acknowledge,type Journal,type StudyEvent} from './im1025-day11-events';
export const DAY11_VERSION='im1025-day11-v2';
export const day11CacheKey=(account:string)=>'im11:'+account+':'+DAY11_VERSION;
export function useIM1025Day11(account:string){
 const key=day11CacheKey(account),[data,setData]=useState<Data|null>(null),[journal,setJournal]=useState<Journal>(blankJournal),[ready,setReady]=useState(false),[status,setStatus]=useState('Đang mở Ngày 11…'),[contentError,setContentError]=useState('');
 const ref=useRef(journal),live=useRef(true),loaded=useRef(false),writes=useRef<Promise<unknown>>(Promise.resolve()),syncing=useRef<Promise<void>|null>(null),channel=useRef<BroadcastChannel|null>(null),timer=useRef<number>();
 function publish(j:Journal){ref.current=j;if(live.current)setJournal(j);}
 async function save(fn:(j:Journal)=>Journal){let next:Journal|undefined;await db.transaction('rw',db.meta,async()=>{const old=(await db.meta.get(key))?.value as Journal|undefined;next=fn(old??ref.current);await db.meta.put({key,value:next});});if(next)publish(next);channel.current?.postMessage('changed');}
 function enqueue(fn:()=>Promise<unknown>){const task=writes.current.catch(()=>{}).then(fn);writes.current=task;void task.catch(()=>{if(live.current)setStatus('Chưa lưu được trên thiết bị. Hãy giữ trang mở và thử lại.');});return task;}
 function record(k:string,value:unknown){if(!loaded.current)return Promise.reject(Error('Chưa mở tiến độ'));return enqueue(()=>save(j=>{const e=makeEvent(j,k,value,newUuid(),Date.now());return {...j,last:Number(e.stamp.slice(0,15)),events:mergeEvents(j.events,[e]),pending:[...j.pending,e]};})).then(()=>{window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>void sync(),800);});}
 async function loadContent(){setContentError('');try{
  const cached=(await db.meta.get(key+':content'))?.value;if(validData(cached)&&live.current)setData(cached);
  if(cloud&&navigator.onLine&&account!=='local-preview'){const r=await cloud.from('im1025_day11_content').select('payload').eq('version',DAY11_VERSION).eq('published',true).abortSignal(timeoutSignal(15000)).maybeSingle();if(r.error)throw r.error;if(!validData(r.data?.payload))throw Error('Ngày 11 chưa được xuất bản hoặc gói chưa đầy đủ.');await db.meta.put({key:key+':content',value:r.data!.payload});if(live.current)setData(r.data!.payload);}
  else if(!validData(cached))throw Error('Chưa tải Ngày 11 trên thiết bị này. Kết nối mạng và mở ngày một lần để tải.');
 }catch(e){if(live.current)setContentError(String((e as {message?:string})?.message??e));}}
 function sync(){if(syncing.current)return syncing.current;if(!loaded.current||!cloud||!navigator.onLine||account==='local-preview')return Promise.resolve();
  const run=async()=>{try{await writes.current;const a=await cloud!.auth.getUser();if(a.error||a.data.user?.id!==account)throw Error('Cần đăng nhập đúng tài khoản');
   const disk=(await db.meta.get(key))?.value as Journal|undefined,sent=[...(disk??ref.current).pending];
   for(let i=0;i<sent.length;i+=100){const batch=sent.slice(i,i+100).map(e=>({user_id:account,version:DAY11_VERSION,event_id:e.id,payload:e}));const r=await cloud!.from('im1025_day11_events').upsert(batch,{onConflict:'user_id,version,event_id',ignoreDuplicates:true}).abortSignal(timeoutSignal(20000));if(r.error)throw r.error;}
   const remote:StudyEvent[]=[];let after=0;for(let page=0;page<200;page++){const r=await cloud!.from('im1025_day11_events').select('seq,payload').eq('user_id',account).eq('version',DAY11_VERSION).gt('seq',after).order('seq').limit(500).abortSignal(timeoutSignal(15000));if(r.error)throw r.error;for(const row of r.data??[])remote.push(row.payload as StudyEvent);if((r.data?.length??0)<500)break;after=Number(r.data!.at(-1)!.seq);if(page===199)throw Error('Tiến độ quá lớn; giữ bản cục bộ');}
   if(!live.current)return;await enqueue(()=>save(current=>acknowledge(current,sent,remote)));if(live.current)setStatus(ref.current.pending.length?'Đã lưu · còn thay đổi chờ gửi':'Đã đồng bộ Ngày 11');
  }catch(e){if(live.current)setStatus('Đã lưu cục bộ · chưa đồng bộ: '+String((e as {message?:string})?.message??e));}};
  const task=(async()=>{if(typeof navigator.locks?.request==='function')await navigator.locks.request(key+':sync',run);else await run();})().finally(()=>{syncing.current=null;});syncing.current=task;return task;
 }
 useEffect(()=>{live.current=true;loaded.current=false;void (async()=>{try{const old=(await db.meta.get(key))?.value as Journal|undefined;if(!live.current)return;publish({...blankJournal(),...old,device:old?.device||newUuid()});loaded.current=true;setReady(true);setStatus(navigator.onLine?'Đã mở tiến độ cục bộ':'Offline · đã lưu trên thiết bị');void loadContent();void sync();}catch{if(live.current)setStatus('Không mở được bộ nhớ thiết bị');}})();
  if(typeof BroadcastChannel!=='undefined'){const bc=new BroadcastChannel(key);channel.current=bc;bc.onmessage=()=>{void writes.current.catch(()=>{}).then(()=>db.meta.get(key)).then(row=>{if(live.current&&row)publish(row.value as Journal);});};}
  const refresh=()=>{void sync();};const online=()=>{void loadContent();void sync();};window.addEventListener('online',online);window.addEventListener('focus',refresh);const tick=window.setInterval(refresh,20000);
  return()=>{live.current=false;window.clearTimeout(timer.current);clearInterval(tick);channel.current?.close();channel.current=null;window.removeEventListener('online',online);window.removeEventListener('focus',refresh);};
 },[key]);
 const state=projectEvents(journal.events);
 const stats={completed:data?.lessons.reduce((n,l,i)=>n+l.steps.filter((_,j)=>state.done[i+':'+j]).length,0)??0,total:data?.lessons.reduce((n,l)=>n+l.steps.length,0)??0,answered:data?.questions.filter(q=>state.quiz[q.quiz+'-'+q.no]!==undefined).length??0};
 return {data,state,ready,status,contentError,pending:journal.pending.length,stats,record,sync,loadContent,flush:async()=>{await writes.current;await sync();await writes.current;return ref.current.pending.length;}};
}
export type Day11Store=ReturnType<typeof useIM1025Day11>;
