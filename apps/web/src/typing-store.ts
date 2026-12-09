import {useEffect,useRef,useState} from 'react';
import {db} from './db';
import {cloud} from './cloud';
import {newUuid,timeoutSignal} from './compat';
import {dayKey,parseTypingBatch,typingStats,type Material,type Draft,type Result} from './typing-domain';
import {mindmapCourse,mindmapCode,parseMindmapBatch,sha256Text,copiedOriginalResults} from './mindmap-domain';
import {REVIEW_CODE,practiceCode,practiceDay,parseReviewPack,parsePracticePack,isPracticePack,compactPractice} from './review-domain';
type Cache={materials:Material[],results:Result[],drafts:Draft[],pendingResults:Result[],pendingDrafts:Draft[],device:string};
const blank=():Cache=>({materials:[],results:[],drafts:[],pendingResults:[],pendingDrafts:[],device:''});
const resultKey=(r:Result)=>r.material_id+':'+r.ordinal;
const draftKey=(r:Draft)=>r.material_id+':'+r.device_id;
function merge<T>(a:T[],b:T[],key:(v:T)=>string){return [...new Map([...a,...b].map(v=>[key(v),v])).values()];}
export function useTypingStore(account:string){
 const [cache,setCache]=useState<Cache>(blank),[status,setStatus]=useState('Đang mở tiến độ gõ…'),[ready,setReady]=useState(false);
 const ref=useRef(cache),live=useRef(true),loaded=useRef(false),writes=useRef<Promise<unknown>>(Promise.resolve()),syncing=useRef<Promise<void>|null>(null),timer=useRef<number|undefined>();
 const key='typing-cache:'+account;
 function update(fn:(c:Cache)=>Cache){const next=fn(ref.current);ref.current=next;if(live.current)setCache(next);writes.current=writes.current.catch(()=>{}).then(()=>db.meta.put({key,value:next})).catch(e=>{if(live.current)setStatus('Không lưu được trên thiết bị: '+String(e));throw e;});void writes.current.catch(()=>{});return writes.current;}
 async function rows(table:string){const out:unknown[]=[];for(let from=0;from<20000;from+=500){let query=cloud!.from(table).select('*').eq('user_id',account).order(table==='typing_materials'?'id':'material_id');if(table!=='typing_materials')query=query.order(table==='typing_drafts'?'device_id':'ordinal');const r=await query.range(from,from+499).abortSignal(timeoutSignal(15000));if(r.error)throw r.error;out.push(...(r.data??[]));if((r.data??[]).length<500)return out;}throw Error('Quá nhiều dữ liệu gõ');}
 function sync(){if(syncing.current)return syncing.current;if(!loaded.current||!cloud||!navigator.onLine||account==='local-preview')return Promise.resolve();const run=async()=>{try{await writes.current;const auth=await cloud!.auth.getUser();if(auth.error||auth.data.user?.id!==account)throw Error('Cần đăng nhập đúng tài khoản');
  const pendingR=[...ref.current.pendingResults],pendingD=[...ref.current.pendingDrafts];
  for(let i=0;i<pendingR.length;i+=50){const r=await cloud!.from('typing_passage_results').upsert(pendingR.slice(i,i+50),{onConflict:'user_id,material_id,ordinal',ignoreDuplicates:true}).abortSignal(timeoutSignal(20000));if(r.error)throw r.error;}
  if(pendingD.length){const r=await cloud!.from('typing_drafts').upsert(pendingD,{onConflict:'user_id,material_id,device_id'}).abortSignal(timeoutSignal(20000));if(r.error)throw r.error;}
  const [materials,results,drafts]=await Promise.all([rows('typing_materials'),rows('typing_passage_results'),rows('typing_drafts')]) as [Material[],Result[],Draft[]];if(!live.current)return;
  await update(c=>{const pr=c.pendingResults.filter(x=>!pendingR.some(y=>resultKey(y)===resultKey(x))),pd=c.pendingDrafts.filter(x=>!pendingD.some(y=>draftKey(y)===draftKey(x)&&y.updated_at===x.updated_at));return {...c,materials:merge(c.materials,materials,m=>m.id),results:merge(results,pr,resultKey),drafts:merge(drafts,pd,draftKey),pendingResults:pr,pendingDrafts:pd};});if(live.current)setStatus('Đã đồng bộ phần gõ');
 }catch(e){if(live.current)setStatus('Chưa đồng bộ phần gõ · '+String((e as {message?:string})?.message??e));}};const p=run().finally(()=>{syncing.current=null;});syncing.current=p;return p;}
 function schedule(){window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>void sync(),1000);}
 useEffect(()=>{live.current=true;let active=true;void (async()=>{try{const old=(await db.meta.get(key))?.value as Cache|undefined;if(!active)return;await update(()=>({...blank(),...old,device:old?.device||newUuid()}));loaded.current=true;setReady(true);void sync();}catch(e){if(active)setStatus(String(e));}})();const f=()=>void sync();window.addEventListener('online',f);window.addEventListener('focus',f);const t=window.setInterval(f,30000);return()=>{active=false;live.current=false;window.clearTimeout(timer.current);clearInterval(t);window.removeEventListener('online',f);window.removeEventListener('focus',f);};},[account]);
 function draft(d:Draft){if(!loaded.current)return;void update(c=>({...c,drafts:merge(c.drafts,[d],draftKey),pendingDrafts:merge(c.pendingDrafts,[d],draftKey)}));schedule();}
 async function complete(r:Result){if(!loaded.current)throw Error('Chưa mở dữ liệu');await update(c=>({...c,results:merge(c.results,[r],resultKey),pendingResults:merge(c.pendingResults,[r],resultKey)}));schedule();}
 async function importBatch(file:File,allowed:Record<string,number[]>){
 if(!cloud||!navigator.onLine||account==='local-preview'||!loaded.current)throw Error('Cần đăng nhập và kết nối mạng');if(file.size>3000000)throw Error('Gói quá lớn');
 const packs=parseTypingBatch(JSON.parse(await file.text()),allowed);const auth=await cloud.auth.getUser();if(auth.error||auth.data.user?.id!==account)throw Error('Sai tài khoản');
 // Read current server versions before preparing a single atomic insert.
 const remote=await rows('typing_materials') as Material[];const incoming:Material[]=[];let total=0,passages=0;
 for(const p of packs)for(const d of p.days){total++;passages+=d.passages.length;const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(d.passages)))),b=>b.toString(16).padStart(2,'0')).join('');const existing=remote.find(m=>m.course_code===p.course&&m.day_no===d.day);if(existing){if(existing.source_sha256!==digest)throw Error(p.course+' · Ngày '+d.day+' đã có bộ khác; không ghi đè tiến độ');continue;}incoming.push({id:newUuid(),user_id:account,course_code:p.course,day_no:d.day,passages:d.passages,source_sha256:digest});}
 let added:Material[]=[];if(incoming.length){const r=await cloud.from('typing_materials').insert(incoming).select('*').abortSignal(timeoutSignal(60000));if(r.error)throw r.error;added=(r.data??[]) as Material[];if(added.length!==incoming.length)throw Error('Chưa xác minh đủ ngày đã nhập; thử nhập lại.');}
 await update(c=>({...c,materials:merge(c.materials,[...remote,...added],m=>m.id)}));void sync();return {days:total,passages,courses:packs.length,added:added.length};
 }
 async function importPack(file:File,course:string,allowed:number[]){return (await importBatch(file,{[course]:allowed})).days;}
 async function importMindmap(file:File,onlyCourse?:string){
 if(!cloud||!navigator.onLine||account==='local-preview'||!loaded.current)throw Error('Cần đăng nhập và kết nối mạng');if(file.size>3000000)throw Error('Gói quá lớn');
 const packs=parseMindmapBatch(JSON.parse(await file.text()),onlyCourse),days=packs.flatMap(p=>p.days.map(d=>({...d,course:p.course})));const auth=await cloud.auth.getUser();if(auth.error||auth.data.user?.id!==account)throw Error('Sai tài khoản');
 const [remote,remoteResults]=await Promise.all([rows('typing_materials'),rows('typing_passage_results')]) as [Material[],Result[]];const incoming:Material[]=[],selected:Material[]=[];
 for(const d of days){for(const o of d.plan.originals)if(await sha256Text(d.passages[o.ordinal])!==o.sha256)throw Error('Sai SHA nguồn ngày '+d.day+' đoạn '+(o.index+1));const digest=await sha256Text(JSON.stringify([d.passages,d.plan]));const code=mindmapCode(d.course),old=remote.find(m=>m.course_code===code&&m.day_no===d.day);if(old){if(old.source_sha256!==digest)throw Error(d.course+' · Ngày '+d.day+' đã có phiên bản cây khác; không ghi đè');selected.push(old);}else incoming.push({id:newUuid(),user_id:account,course_code:code,day_no:d.day,passages:d.passages,source_sha256:digest,mindmap:d.plan});}
 if(incoming.length){const r=await cloud.from('typing_materials').insert(incoming).select('*').abortSignal(timeoutSignal(60000));if(r.error)throw r.error;const added=(r.data??[]) as Material[];if(added.length!==incoming.length)throw Error('Chưa xác minh đủ ngày đã nhập');selected.push(...added);}
 let copied=0;await update(c=>{const all=merge(remoteResults,c.results,resultKey),migration=selected.flatMap(m=>copiedOriginalResults(remote.find(x=>mindmapCode(x.course_code)===m.course_code&&x.day_no===m.day_no),m,all));copied=migration.length;return {...c,materials:merge(c.materials,[...remote,...selected],m=>m.id),results:merge(all,migration,resultKey),pendingResults:merge(c.pendingResults,migration,resultKey)};});schedule();void sync();return {courses:packs.length,days:days.length,passages:days.reduce((n,d)=>n+d.passages.length,0),copied};
 }
 async function importReview(file:File){
 if(!cloud||!navigator.onLine||account==='local-preview'||!loaded.current)throw Error('Cần đăng nhập và kết nối mạng');if(file.size>1000000)throw Error('Gói quá lớn');
 const raw=JSON.parse(await file.text()),practice=isPracticePack(raw),code=practice?practiceCode(raw.course):REVIEW_CODE,day=practice?raw.day:6,{passages,plan}=practice?parsePracticePack(raw):parseReviewPack(raw),digest=await sha256Text(JSON.stringify([passages,plan]));const auth=await cloud.auth.getUser();if(auth.error||auth.data.user?.id!==account)throw Error('Sai tài khoản');
 const remote=await rows('typing_materials') as Material[];const existing=remote.find(m=>m.course_code===code&&m.day_no===day);let material=existing;
 if(existing&&existing.source_sha256!==digest)throw Error('Ngày '+day+' đã có học liệu khác; không ghi đè');
 if(!material){const r=await cloud.from('typing_materials').insert({id:newUuid(),user_id:account,course_code:code,day_no:day,passages,source_sha256:digest,mindmap:plan}).select('*').abortSignal(timeoutSignal(60000)).single();if(r.error)throw r.error;material=r.data as Material;}
 if(!material||material.source_sha256!==digest)throw Error('Chưa xác minh được bản ôn thi');
 await update(c=>({...c,materials:merge(c.materials,[...remote,material!],m=>m.id)}));void sync();return material;
 }
 const byDay=Object.fromEntries(cache.materials.map(m=>[dayKey(m.course_code,m.day_no),m]));
 const stats=(course:string,day:number)=>typingStats(practiceDay(course,day)?compactPractice(byDay[dayKey(practiceCode(course),day)]):(mindmapCourse(course)?byDay[dayKey(mindmapCode(course),day)]:undefined)??byDay[dayKey(course,day)],cache.results,cache.drafts);
 return {ready,status,device:cache.device,byDay,stats,draft,complete,importPack,importBatch,importMindmap,importReview,sync,flush:async()=>{await writes.current;await sync();return ref.current.pendingResults.length+ref.current.pendingDrafts.length;},results:cache.results,drafts:cache.drafts};
}
export type TypingStore=ReturnType<typeof useTypingStore>;
