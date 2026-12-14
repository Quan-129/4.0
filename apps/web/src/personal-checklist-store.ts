import {useEffect,useRef,useState} from 'react';
import {cloud} from './cloud';
import {db} from './db';
import {timeoutSignal} from './compat';
import {blankJournal,validatePlan,validateJournal,validValue,updateJournal,reconcile,equal,type Plan,type Journal,type Value,type Values,valuesOf,emptyValue} from './personal-checklist-domain';
type Cache={plan:Plan|null;journal:Journal};
const key=(account:string)=>'private-checklist:'+account;
const safeStatus='Không kết nối được. Dữ liệu chờ được giữ trên thiết bị.';
export async function pendingPrivateChecklist(account:string){const v=(await db.meta.get(key(account)))?.value as Cache|undefined;return Object.keys(v?.journal?.pending??{}).length}
export async function clearPrivateChecklist(account:string){await db.meta.delete(key(account))}
async function read(account:string):Promise<Cache|undefined>{const raw=(await db.meta.get(key(account)))?.value as Cache|undefined;if(!raw)return;const plan=raw.plan?validatePlan(raw.plan):null;return {plan,journal:plan?validateJournal(plan,raw.journal):blankJournal()}}
async function mutate(account:string,fn:(v:Cache)=>Cache):Promise<Cache>{return db.transaction('rw',db.meta,async()=>{const v=await read(account);if(!v)throw Error('Chưa cấp quyền cho tiện ích.');const next=fn(v);await db.meta.put({key:key(account),value:next});return next})}
export function usePersonalChecklistAccess(account:string|undefined,online:boolean){
 const [allowed,setAllowed]=useState(false);
 useEffect(()=>{let live=true;setAllowed(false);if(!account||!cloud)return;const c=cloud;
 void (async()=>{try{if(!online){if(live)setAllowed(!!await read(account));return}const auth=await c.auth.getUser();if(!live||auth.error||auth.data.user?.id!==account)return;const r=await c.from('personal_checklist_plans').select('user_id').eq('user_id',account).maybeSingle().abortSignal(timeoutSignal(8000));if(live&&!r.error)setAllowed(!!r.data)}catch{}})();
 return()=>{live=false}},[account,online]);return allowed;
}
export function usePersonalChecklist(account:string){
 const [cache,setCache]=useState<Cache|null>(null),[status,setStatus]=useState('Đang kiểm tra quyền truy cập…'),[error,setError]=useState(''),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false);
 const live=useRef(false),lock=useRef(false);
 const publish=(v:Cache)=>{if(live.current)setCache(v)};
 async function verify(){if(!cloud||!navigator.onLine)throw Error('Offline');const auth=await cloud.auth.getUser();if(auth.error||auth.data.user?.id!==account||!live.current){if(live.current&&(auth.error?.status===401||auth.error?.status===403||(!auth.error&&auth.data.user?.id!==account)))setCache(null);throw Error('Không xác thực được tài khoản')}return cloud}
 async function remoteRows(p:Plan,c:NonNullable<typeof cloud>){
 const rows:Journal['rows']={};for(let from=0;;from+=500){if(!live.current)throw Error('Closed');const r=await c.from('personal_checklist_entries').select('entry_key,value,revision').eq('user_id',account).order('entry_key').range(from,from+499).abortSignal(timeoutSignal(10000));if(r.error)throw Error('Sync failed');for(const x of r.data??[]){if(!validValue(p,x.entry_key,x.value)||!Number.isInteger(x.revision)||x.revision<1)throw Error('Invalid remote entry');rows[x.entry_key]={value:x.value,revision:x.revision}}if((r.data??[]).length<500)break}return rows}
 async function sync(){
 if(lock.current||!live.current||!navigator.onLine)return;lock.current=true;setBusy(true);
 try{const c=await verify(),r=await c.from('personal_checklist_plans').select('plan').eq('user_id',account).maybeSingle().abortSignal(timeoutSignal(10000));
 if(!live.current)return;if(r.error)throw Error('Access check failed');if(!r.data){setCache(null);setLoaded(true);setStatus('Tài khoản không có quyền truy cập.');await clearPrivateChecklist(account);return}
 const plan=r.data.plan?validatePlan(r.data.plan):null;
 const old=await read(account);
 if(!live.current)return;
 // Plan is immutable after initialization. Preserve queued edits in the transaction.
 await db.transaction('rw',db.meta,async()=>{if(!live.current)return;const latest=await read(account);const v={plan,journal:plan?(latest?.journal??old?.journal??blankJournal()):blankJournal()};await db.meta.put({key:key(account),value:v});publish(v)});
 if(!plan){setLoaded(true);setStatus('Chưa nhập kế hoạch riêng tư.');return}
 let rows=await remoteRows(plan,c);if(!live.current)return;
 let next=await mutate(account,v=>({...v,journal:reconcile(v.journal,rows)}));publish(next);setLoaded(true);
 for(const k of Object.keys(next.journal.pending)){
 if(!live.current||!navigator.onLine)break;
 const current=await read(account),p=current?.journal.pending[k];if(!p||p.conflict)continue;
 const session=await c.auth.getSession();if(!live.current||session.data.session?.user.id!==account)break;
 const request=p.base===0?c.from('personal_checklist_entries').insert({user_id:account,entry_key:k,value:p.value,revision:1}).select('entry_key,value,revision').maybeSingle():c.from('personal_checklist_entries').update({value:p.value,revision:p.base+1}).eq('user_id',account).eq('entry_key',k).eq('revision',p.base).select('entry_key,value,revision').maybeSingle();
 const result=await request.abortSignal(timeoutSignal(10000));if(!live.current)break;
 if(result.error&&result.error.code!=='23505')throw Error('Write failed');
 if(!result.data)continue;
 const saved={value:p.value,revision:result.data.revision};
 next=await mutate(account,v=>{const pending={...v.journal.pending},latest=pending[k];if(latest&&equal(latest.value,p.value))delete pending[k];else if(latest)pending[k]={...latest,base:saved.revision,conflict:false};return {...v,journal:{rows:{...v.journal.rows,[k]:saved},pending}}});publish(next);
 }
 if(live.current){rows=await remoteRows(plan,c);if(!live.current)return;next=await mutate(account,v=>({...v,journal:reconcile(v.journal,rows)}));publish(next);setStatus(Object.keys(next.journal.pending).length?'Có mục chờ đồng bộ hoặc cần xử lý xung đột.':'Đã đồng bộ theo tài khoản.');setError('')}
 }catch{if(live.current){setStatus(safeStatus);setError('Không xác minh hoặc đồng bộ được.');setLoaded(true)}}finally{lock.current=false;if(live.current)setBusy(false)}
 }
 useEffect(()=>{live.current=true;void (async()=>{if(!navigator.onLine){try{const saved=await read(account);if(live.current){if(saved)publish(saved);setStatus(saved?'Offline · dữ liệu riêng trên thiết bị.':'Chưa tải dữ liệu riêng về thiết bị.');setLoaded(true)}}catch{if(live.current){setError('Không đọc được bộ nhớ riêng.');setLoaded(true)}}}else await sync()})();
 const online=()=>void sync(),offline=()=>{if(live.current)setStatus('Offline · thay đổi sẽ được gửi khi có mạng.')};window.addEventListener('online',online);window.addEventListener('offline',offline);window.addEventListener('focus',online);const timer=window.setInterval(online,15000);
 return()=>{live.current=false;clearInterval(timer);window.removeEventListener('online',online);window.removeEventListener('offline',offline);window.removeEventListener('focus',online)}},[account]);
 async function initialize(plan:Plan){try{setBusy(true);const c=await verify();const r=await c.from('personal_checklist_plans').update({plan}).eq('user_id',account).is('plan',null).select('user_id').maybeSingle().abortSignal(timeoutSignal(12000));if(!live.current)return;if(r.error||!r.data)throw Error();await sync()}catch{if(live.current)setError('Không nhập được kế hoạch. Cần mạng và tài khoản được cấp quyền.')}finally{if(live.current)setBusy(false)}}
 async function edit(k:string,v:Value){try{const next=await mutate(account,c=>{if(!c.plan)throw Error();return {...c,journal:updateJournal(c.plan,c.journal,k,v)}});publish(next);if(live.current){setStatus(navigator.onLine?'Đã lưu trên thiết bị · chờ đồng bộ':'Offline · đã lưu trên thiết bị');setError('');void sync()}}catch{if(live.current)setError('Không lưu được thay đổi. Hãy thử lại.')}} 
 async function replace(values:Values){try{const next=await mutate(account,c=>{if(!c.plan)throw Error();let j=c.journal;for(const k of new Set([...Object.keys(valuesOf(j)),...Object.keys(values)]))j=updateJournal(c.plan,j,k,values[k]??emptyValue(k));return {...c,journal:j}});publish(next);if(live.current){setStatus('Đã nhập sao lưu · chờ đồng bộ');void sync()}}catch{if(live.current)setError('Không lưu được bản sao lưu.')}} 
 async function resolve(k:string,local:boolean){try{const next=await mutate(account,c=>{const pending={...c.journal.pending};if(!local)delete pending[k];else if(pending[k])pending[k]={...pending[k],base:c.journal.rows[k]?.revision??0,conflict:false};return {...c,journal:{...c.journal,pending}}});publish(next);void sync()}catch{if(live.current)setError('Không xử lý được xung đột.')}}
 return {cache,loaded,status,error,busy,sync,initialize,edit,replace,resolve};
}
