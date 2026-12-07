import {choose,emptyProgress,type Attempt,type Manifest,type Progress,type Question} from './domain.ts';
export type HuntItem={manifest:Manifest,q:Question};
export type HuntGroup={manifest:Manifest,targets:Question[],attempt?:Attempt,parent?:Attempt};
export const huntDay=(now=Date.now())=>Math.floor((now+7*3600000)/86400000);
export const huntDate=(day:number)=>new Date(day*86400000).toISOString().slice(0,10);
function hash(s:string){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
export function huntQuota(n:number){return n===1?1:Math.min(20,Math.floor(n/2));}
/** Stable random circular permutation, daily adjacent blocks never overlap for a stable pool >=2. */
function rotate<T>(items:T[],id:(item:T)=>string,account:string,course:string,day:number,limit:number):T[]{
 const unique=[...new Map(items.map(i=>[id(i),i])).values()];
 const seed='hunt-v1:'+account+':'+course+':';
 const sorted=unique.sort((a,b)=>hash(seed+id(a))-hash(seed+id(b))||(id(a)<id(b)?-1:id(a)>id(b)?1:0));
 const n=sorted.length,k=Math.min(n,Math.max(0,limit));if(!k)return [];
 const start=((day*k)%n+n)%n;
 return Array.from({length:k},(_,i)=>sorted[(start+i)%n]);
}
export function huntPlan(items:HuntItem[],account:string,course:string,day:number):HuntItem[]{
 return rotate(items,i=>i.q.id,account,course,day,huntQuota(new Set(items.map(i=>i.q.id)).size));
}
/** Only answers given in regular quiz mode qualify, even wrong or unfinished.
 * Hunt answers, including its retries, never unlock questions. */
export function learnedQuestionIds(m:Manifest,p?:Progress):Set<string>{
 const ids=new Set<string>();
 for(const a of p?.attempts??[]){
  if(a.versionId!==m.versionId||a.huntDay!==undefined||a.huntTargets!==undefined)continue;
  for(const [id,option] of Object.entries(a.answers))if(['A','B','C','D'].includes(option))ids.add(id);
 }
 return ids;
}
export type HuntTarget={manifest:Manifest,questionId:string};
/** Use saved root targets unchanged so retries and cross-device sync remain valid.
 * Legacy roots containing unlearned questions are withheld, not rewritten.
 * Reserve their slots because the server counts every root toward its daily cap. */
export function huntSelection(manifests:Manifest[],all:Record<string,Progress>,account:string,course:string,day:number){
 const candidates:HuntTarget[]=[],fixed:HuntTarget[]=[];
 let learned=0,reserved=0,blocked=0;
 for(const m of manifests){
  if(m.kind!=='standard'||!m.assets.some(a=>a.kind==='quiz_bundle'))continue;
  const ids=learnedQuestionIds(m,all[m.versionId]);learned+=ids.size;
  const roots=(all[m.versionId]?.attempts??[]).filter(a=>a.versionId===m.versionId&&a.huntDay===day&&!a.retryOf);
  if(roots.length){
   const root=roots[0],targets=root.huntTargets??[];
   reserved+=roots.reduce((n,a)=>n+(a.huntTargets?.length??0),0);
   if(roots.length!==1||root.abandoned||!targets.length||!targets.every(id=>ids.has(id))){blocked+=targets.length;continue;}
   fixed.push(...targets.map(questionId=>({manifest:m,questionId})));continue;
  }
  candidates.push(...[...ids].map(questionId=>({manifest:m,questionId})));
 }
 const available=Math.max(0,Math.min(20-reserved,huntQuota(learned)-reserved));
 return {learned,blocked,targets:[...fixed,...rotate(candidates,i=>i.questionId,account,course,day,available)]};
}
export function weakRank(item:HuntItem,all:Record<string,Progress>){
 const attempts=all[item.manifest.versionId]?.attempts??[];
 const graded=attempts.filter(a=>a.answers[item.q.id]!==undefined).sort((a,b)=>b.createdAt-a.createdAt);
 return graded.length?graded[0].answers[item.q.id]===item.q.correctOptionId?2:0:1;
}
export function dailyMastered(courseVersions:string[],all:Record<string,Progress>,day:number,eligible?:ReadonlySet<string>){
 const ids=new Set<string>();for(const v of courseVersions)for(const a of all[v]?.attempts??[])if(a.huntDay===day)for(const q of Object.keys(a.answers))if(a.correctness?.[q]===true&&(!eligible||eligible.has(q)))ids.add(q);return ids.size;
}
/** Advance across ALL selected questions before repeating wrong ones. */
export function huntStage(plan:HuntItem[],all:Record<string,Progress>,day:number):{round:number,groups:HuntGroup[],pending:HuntItem[],done:boolean}{
 const groups=new Map<string,HuntGroup>();
 for(const i of plan){const v=i.manifest.versionId;const g=groups.get(v)??{manifest:i.manifest,targets:[]};g.targets.push(i.q);groups.set(v,g);}
 let current=[...groups.values()];let round=1;
 while(current.length){
  current=current.map(g=>({...g,attempt:(all[g.manifest.versionId]?.attempts??[]).find(a=>a.huntDay===day&&!a.abandoned&&(g.parent?a.retryOf===g.parent.id:!a.retryOf))}));
  const pending=current.flatMap(g=>g.targets.filter(q=>g.attempt?.answers[q.id]===undefined).map(q=>({manifest:g.manifest,q})));
  if(pending.length)return {round,groups:current,pending,done:false};
  const next=current.flatMap(g=>{const wrong=g.targets.filter(q=>g.attempt?.answers[q.id]!==q.correctOptionId);return wrong.length&&g.attempt?.completed?[{manifest:g.manifest,targets:wrong,parent:g.attempt}]:[];});
  if(!next.length)return {round,groups:current,pending:[],done:current.every(g=>g.targets.every(q=>g.attempt?.answers[q.id]===q.correctOptionId))};
  current=next;round++;
 }
 return {round,groups:[],pending:[],done:true};
}
export async function huntAttemptId(account:string,version:string,day:number,parent?:string){
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(['hunt-v1',account,version,day,parent??'root'].join(':'))));
 bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
 const h=Array.from(bytes.slice(0,16),b=>b.toString(16).padStart(2,'0')).join('');
 return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-');
}
export function answerHunt(p:Progress,g:HuntGroup,day:number,id:string,q:Question,opt:string):Progress{
 const existing=p.attempts.find(a=>a.id===id);
 const a:Attempt=existing??{id,versionId:g.manifest.versionId,createdAt:Date.now(),index:0,answers:{},completed:false,huntDay:day,...(g.parent?{retryOf:g.parent.id}:{huntTargets:g.targets.map(q=>q.id).sort()})};
 const next=choose(a,q,opt,g.targets);if(next===a)return p;
 return {...p,attempts:existing?p.attempts.map(v=>v.id===id?next:v):[...p.attempts,next]};
}
