import {useEffect,useRef,useState} from 'react';
import {db} from './db';
import {cloud} from './cloud';
import {newUuid,timeoutSignal} from './compat';
import {dayKey,type Event,type Kind,type Task,type GardenCourseCode} from './garden-domain';
import {validEffortPlan,type EffortPlan} from './garden-effort-domain';
export type Mode='daily'|'review';
export type Session={tasks:Task[],cursor:number,day:string,started:number,feedback?:boolean,mode?:'daily'|'review',round?:number,paused?:boolean,pausedAt?:number,schedulerVersion?:number,effortRevision?:number};
type Cache={events:Event[],pending:Event[],session:Session|null,sessions?:Partial<Record<Mode,Session>>,effortPlan?:EffortPlan,effortPending?:boolean};
const blank=():Cache=>({events:[],pending:[],session:null,sessions:{}});
export function useGarden(account:string,course:GardenCourseCode='SP1037'){
 const key='garden-v1:'+account+(course==='SP1037'?'':':'+course),planKey=course==='SP1037'?'garden_effort_v1':'garden_effort_v1_'+course;const [cache,setCache]=useState<Cache>(blank),[ready,setReady]=useState(false),[status,setStatus]=useState('Đang tải vườn…');
 const ref=useRef(cache),live=useRef(false),loaded=useRef(false),running=useRef<Promise<void>|null>(null),writes=useRef<Promise<unknown>>(Promise.resolve());
 function update(fn:(c:Cache)=>Cache){const next=fn(ref.current);ref.current=next;if(live.current)setCache(next);writes.current=writes.current.catch(()=>{}).then(()=>db.meta.put({key,value:next}));return writes.current;}
 function sync(){if(running.current)return running.current;if(!cloud||!loaded.current||!navigator.onLine||account==='local-preview')return Promise.resolve();const client=cloud;
 const run=async()=>{try{await writes.current;const auth=await client.auth.getUser();if(auth.error||auth.data.user?.id!==account)throw Error('Cần đăng nhập đúng tài khoản');const pending=[...ref.current.pending];for(let i=0;i<pending.length;i+=50){const payload=pending.slice(i,i+50);const res=await client.from('garden_events').upsert(payload,{onConflict:'user_id,event_id',ignoreDuplicates:true}).abortSignal(timeoutSignal(15000));if(res.error)throw res.error;}const remote:Event[]=[];for(let i=0;;i+=500){const res=await client.from('garden_events').select('*').eq('user_id',account).like('leaf_id',course+':%').order('created_at').order('event_id').range(i,i+499).abortSignal(timeoutSignal(15000));if(res.error)throw res.error;remote.push(...(res.data as Event[]??[]));if((res.data??[]).length<500)break;}if(!live.current)return;const ack=new Set(remote.map(e=>e.event_id));await update(c=>{const pending=c.pending.filter(e=>!ack.has(e.event_id));return {...c,events:[...remote,...pending],pending}});const remotePlan=auth.data.user?.user_metadata?.[planKey],localPlan=ref.current.effortPlan;
 if(validEffortPlan(remotePlan)&&(!localPlan||remotePlan.updatedAt>=localPlan.updatedAt)){await update(c=>!c.effortPlan||remotePlan.updatedAt>=c.effortPlan.updatedAt?{...c,effortPlan:remotePlan,effortPending:false}:c)}
 else if(localPlan&&ref.current.effortPending){const res=await client.auth.updateUser({data:{[planKey]:localPlan}});if(res.error)throw res.error;if(live.current)await update(c=>c.effortPlan?.updatedAt===localPlan.updatedAt?{...c,effortPending:false}:c)}
 setStatus(ref.current.pending.length||ref.current.effortPending?'Còn thay đổi chờ đồng bộ':'Đã đồng bộ');}catch(e){if(live.current)setStatus('Lưu trên thiết bị · '+String((e as {message?:string})?.message??e));}};
 const p=run().finally(()=>{running.current=null});running.current=p;return p;}
 useEffect(()=>{let active=true;live.current=true;void(async()=>{try{const old=(await db.meta.get(key))?.value as Cache|undefined;if(!active)return;ref.current=old?{...old,sessions:{...old.sessions,...(old.session?{[old.session.mode??'daily']:old.session}:{})}}:blank();setCache(ref.current);loaded.current=true;setReady(true);setStatus('Đã mở dữ liệu thiết bị');void sync();}catch(e){if(active)setStatus(String(e))}})();const wake=()=>void sync();window.addEventListener('online',wake);window.addEventListener('focus',wake);const timer=window.setInterval(wake,15000);return()=>{active=false;live.current=false;loaded.current=false;window.removeEventListener('online',wake);window.removeEventListener('focus',wake);clearInterval(timer)}},[account,course]);
 function withSession(c:Cache,session:Session|null):Cache{const sessions={...c.sessions};if(session)sessions[session.mode??'daily']=session;else if(c.session)delete sessions[c.session.mode??'daily'];return {...c,session,sessions};}
 async function setSession(session:Session|null){if(!loaded.current)throw Error('Chưa tải vườn');await update(c=>withSession(c,session));}
 async function record(leaf_id:string,kind:Kind,session:Session|null){if(!loaded.current||!leaf_id.startsWith(course+':'))throw Error('Lá không thuộc vườn hiện tại');const e:Event={user_id:account,event_id:newUuid(),leaf_id,kind,day:dayKey(),created_at:new Date().toISOString()};await update(c=>({...withSession(c,session),events:[...c.events,e],pending:cloud&&account!=='local-preview'?[...c.pending,e]:c.pending}));setStatus(cloud?'Đã lưu thiết bị · chờ đồng bộ':'Đã lưu thiết bị');void sync();}
 async function setEffortPlan(plan:EffortPlan){if(!loaded.current||!validEffortPlan(plan))throw Error('Kế hoạch không hợp lệ');await update(c=>({...c,effortPlan:plan,effortPending:!!cloud&&account!=='local-preview'}));void sync();}
 async function flush(){await sync();return ref.current.pending.length+Number(!!ref.current.effortPending);}
 return {account,ready,status,events:cache.events,session:cache.session,sessions:cache.sessions??{},setSession,record,sync,flush,effortPlan:validEffortPlan(cache.effortPlan)?cache.effortPlan:undefined,setEffortPlan};
}
export type GardenStore=ReturnType<typeof useGarden>;
