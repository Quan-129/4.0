import {balanceSchedule,reviewWeight} from './garden-balance-domain.ts';
import {health,plusDays,gameFor,planReviewRound,type Event,type Leaf,type Health,type Task} from './garden-domain.ts';

// A deadline is inclusive. It never rolls forward merely because a learner misses a day.
export const reviewModes=['quick','recommended','intensive'] as const;
export type ReviewMode=typeof reviewModes[number];
export type EffortPlan={startDay:string,deadline:string,pace:number,updatedAt:number,reviewMode?:ReviewMode};
const dayPattern=/^\d{4}-\d{2}-\d{2}$/;
const validDay=(s:unknown):s is string=>typeof s==='string'&&dayPattern.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
export const dayDiff=(a:string,b:string)=>Math.round((Date.parse(b)-Date.parse(a))/86400000);
export function validEffortPlan(v:unknown):v is EffortPlan{
 if(!v||typeof v!=='object')return false;const p=v as EffortPlan;
 return validDay(p.startDay)&&validDay(p.deadline)&&dayDiff(p.startDay,p.deadline)>=0&&dayDiff(p.startDay,p.deadline)<15&&Number.isInteger(p.pace)&&p.pace>=1&&p.pace<=10000&&Number.isSafeInteger(p.updatedAt)&&p.updatedAt>=0&&(p.reviewMode===undefined||reviewModes.includes(p.reviewMode));
}
export function makeEffortPlan(today:string,days:number,remaining:number,updatedAt=Date.now(),reviewMode?:ReviewMode):EffortPlan{
 const d=Math.max(1,Math.min(15,Math.round(days)||5));
 return {startDay:today,deadline:plusDays(today,d-1),pace:Math.max(1,Math.ceil(remaining/d)),updatedAt,...(reviewMode?{reviewMode}:{})};
}
export function newerPlan(local:EffortPlan|undefined,remote:unknown):EffortPlan|undefined{
 return validEffortPlan(remote)&&(!local||remote.updatedAt>=local.updatedAt)?remote:local;
}
type DayStats={baselineNewTarget:number,newTarget:number,reviewWeightById:Record<string,number>,newDone:number,reviewTarget:number,reviewDeferred:number,reviewDone:number,reviewIds:string[],reviewPending:string[],newPending:string[],freshIds:string[],extraCorrect:number,remaining:number,weakNew:boolean};
function statsFor(all:Leaf[],events:Event[],legacy:(l:Leaf)=>boolean,day:string,deadline:string,mode?:ReviewMode):DayStats{
 const prior=events.filter(e=>e.day<day),through=events.filter(e=>e.day<=day),current=through.filter(e=>e.day===day);
 const group=(rows:Event[])=>{const map=new Map<string,Event[]>();for(const e of rows){const list=map.get(e.leaf_id)??[];list.push(e);map.set(e.leaf_id,list)}return map};
 const before=group(prior),after=group(through);
 const morning=new Map(all.map(l=>[l.id,health(before.get(l.id)??[],l.id,day,legacy(l))]));
 const now=new Map(all.map(l=>[l.id,health(after.get(l.id)??[],l.id,day,legacy(l))]));
 const rows=new Map<string,Event[]>();for(const e of current){const list=rows.get(e.leaf_id)??[];list.push(e);rows.set(e.leaf_id,list)}
 const recalled=(id:string)=>{const last=(rows.get(id)??[]).filter(e=>e.kind==='correct'||e.kind==='wrong').sort((a,b)=>(a.created_at??'').localeCompare(b.created_at??'')||a.event_id.localeCompare(b.event_id)).at(-1);return last?.kind==='correct'};
 const newToday=all.filter(l=>!morning.get(l.id)!.grown&&now.get(l.id)!.grown);
 const newDone=newToday.filter(l=>recalled(l.id)&&!now.get(l.id)!.weak).length;
 // Old leaves without a recall history are due as well. New failures stay in the new block.
 const days=Math.max(1,dayDiff(day,deadline)+1);
 const remainingBefore=all.filter(l=>!morning.get(l.id)!.grown).length;
 const baselineNewTarget=Math.ceil(remainingBefore/days);
 // Legacy plans remain readable; explicit modes keep the chosen deadline and
 // divide new learning independently of review pressure.
 const assigned=mode===undefined?balanceSchedule(all.map(l=>({id:l.id,health:morning.get(l.id)!})),day,days)[0]:undefined;
 const newTarget=assigned?.newCount??baselineNewTarget;
 const planned=new Set(assigned?.reviewIds??[]);
 const due=all.filter(l=>{const m=morning.get(l.id)!;return m.grown&&(m.weak||m.due===null||m.due<=day)});
 const priority=(a:Leaf,b:Leaf)=>{const x=morning.get(a.id)!,y=morning.get(b.id)!;return Number(y.weak)-Number(x.weak)||(x.due??'').localeCompare(y.due??'')||x.level-y.level||a.id.localeCompare(b.id)};
 let review:Leaf[];
 if(mode==='quick'){
  // At most half the due pool and half today's new quota (rounded up).
  // Once all new material is covered, review half the due pool instead.
  const cap=Math.min(Math.ceil(due.length/2),newTarget?Math.ceil(newTarget/2):due.length);
  review=due.slice().sort(priority).slice(0,cap);
 }else if(mode==='recommended'){review=due.slice().sort(priority)}
 else if(mode==='intensive'){
  const early=all.filter(l=>{const h=morning.get(l.id)!;return h.grown&&!h.weak&&h.level>=2&&h.due!==null&&h.due>day&&h.due<=plusDays(day,2)}).sort(priority);
  review=[...due.slice().sort(priority),...early.slice(0,Math.max(1,Math.ceil(newTarget/2),Math.ceil(due.length/2)))];
 }else review=all.filter(l=>{const m=morning.get(l.id)!,h=now.get(l.id)!;return m.grown&&(planned.has(l.id)||m.weak||m.due===null||m.due<=day||h.weak)});
 const chosen=new Set(review.map(l=>l.id));
 const reviewDeferred=due.filter(l=>!chosen.has(l.id)&&(!recalled(l.id)||now.get(l.id)!.weak)).length;
 const reviewWeightById=Object.fromEntries(review.map(l=>[l.id,reviewWeight(morning.get(l.id)!)]));
 const reviewPending=review.filter(l=>!recalled(l.id)||now.get(l.id)!.weak);
 const newPending=newToday.filter(l=>!recalled(l.id)||now.get(l.id)!.weak);
 const fresh=all.filter(l=>!now.get(l.id)!.grown);
 const extraCorrect=all.filter(l=>morning.get(l.id)!.grown&&!review.some(x=>x.id===l.id)&&recalled(l.id)&&!now.get(l.id)!.weak).length;
 return {baselineNewTarget,newTarget,newDone,reviewWeightById,reviewTarget:review.length,reviewDeferred,reviewDone:review.length-reviewPending.length,reviewIds:review.map(l=>l.id),reviewPending:reviewPending.map(l=>l.id),newPending:newPending.map(l=>l.id),freshIds:fresh.map(l=>l.id),extraCorrect,remaining:fresh.length,weakNew:newPending.length>0};
}
export type EffortStatus=DayStats&{reviewMode?:ReviewMode,deadline:string,originalDeadline:string,daysLeft:number,overdue:boolean,complete:boolean,percent:number,cycle:number,fill:number,units:number,target:number};
export function effortStatus(all:Leaf[],events:Event[],legacy:(l:Leaf)=>boolean,today:string,plan:EffortPlan):EffortStatus{
 let deadline=plan.deadline;
 // Replay at most the chosen 15 calendar days; the same synced events produce the same earlier deadline.
 // Only whole extra days of learning earn a shorter deadline, and only if recall obligations are met.
 const shorten=(d:string,s:DayStats)=>{if(s.reviewDone!==s.reviewTarget||s.weakNew||s.newDone<=Math.max(s.newTarget,s.baselineNewTarget))return;
  const earned=Math.floor((s.newDone-Math.max(s.newTarget,s.baselineNewTarget))/plan.pace);
  if(earned>0)deadline=plusDays(deadline,-Math.min(earned,Math.max(0,dayDiff(d,deadline))))};
 if(plan.reviewMode===undefined)for(let d=plan.startDay;d<today&&d<=deadline;d=plusDays(d,1))shorten(d,statsFor(all,events,legacy,d,deadline));
 const s=statsFor(all,events,legacy,today,deadline,plan.reviewMode);
 if(plan.reviewMode===undefined)shorten(today,s);
 const target=s.newTarget+s.reviewTarget,base=Math.min(s.newDone,s.newTarget)+s.reviewDone;
 const complete=base===target&&!s.weakNew;
 const extras=complete?Math.max(0,s.newDone-s.newTarget)+s.extraCorrect:0;
 const units=base+extras,rawPercent=target?Math.floor(units*100/target):100,percent=complete?rawPercent:Math.min(99,rawPercent);
 const cycle=Math.max(1,Math.ceil(percent/100)),fill=percent===0?0:percent%100||100;
 const allDone=s.remaining===0&&s.newPending.length===0;
 return {...s,reviewMode:plan.reviewMode,deadline,originalDeadline:plan.deadline,daysLeft:allDone?0:Math.max(1,dayDiff(today,deadline)+(complete?0:1)),overdue:today>deadline&&!allDone,complete,percent,cycle,fill,units,target};
}
/** The regular session covers today's unmet goals, old recall first. Extra rounds
 * after 100% advance another day's worth of new material, not duplicate reviews. */
export function planEffortSession(all:Leaf[],get:(l:Leaf)=>Health,star:(l:Leaf)=>boolean,today:string,s:EffortStatus,pace:number):Task[]{
 const old=planReviewRound(all,get,star,today).filter(t=>s.reviewPending.includes(t.leafId));
 const out:Task[]=old.map(t=>({...t,id:'effort:'+t.id}));
 const pending=all.filter(l=>s.newPending.includes(l.id));
 for(const l of pending){if(get(l).weak)out.push({kind:'water',id:'effort:repair:'+l.id,leafId:l.id,phase:'new'});out.push({kind:'game',id:'effort:pending:'+l.id,leafId:l.id,variant:4,phase:'new'})}
 const quota=Math.max(0,s.newTarget-s.newDone-pending.length);
 const fresh=all.filter(l=>!get(l).grown).slice(0,s.complete?Math.max(1,pace):quota);
 for(let i=0;i<fresh.length;i++){const l=fresh[i];out.push({kind:'grow',id:'grow:'+l.id,leafId:l.id,phase:'new'},{kind:'game',id:'game:'+l.id,leafId:l.id,variant:i%5,phase:'new'});
  if(!all.some(x=>x.cluster.id===l.cluster.id&&!get(x).grown&&!fresh.slice(0,i+1).includes(x)))out.push({kind:'summary',id:'summary:'+l.id,leafId:l.id,phase:'new'});
 }
 if(!out.length&&s.complete)return planReviewRound(all,get,star,today).slice(0,Math.max(1,pace)).map(t=>({...t,id:'extra:'+t.id}));
 return out;
}
/** New leaves must also pass recall; repair immediately and retry with a different game. */
export function adaptNewRecall(tasks:Task[],cursor:number,leaf:Leaf,ok:boolean):Task[]{
 const current=tasks[cursor];if(ok||!current||current.kind!=='game'||current.phase!=='new'||(current.attempt??0)>=3)return tasks;
 const previous=current.variant??0,variant=Array.from({length:4},(_,i)=>(previous+i+1)%5).find(v=>gameFor(leaf,v).kind!==gameFor(leaf,previous).kind)??(previous+1)%5;
 const attempt=(current.attempt??0)+1;
 return [...tasks.slice(0,cursor+1),{kind:'water',id:current.id+':repair',leafId:leaf.id,phase:'new',attempt},{kind:'game',id:current.id+':retry',leafId:leaf.id,phase:'new',variant,attempt},...tasks.slice(cursor+1)];
}

export type ForecastDay={day:string,newCount:number,reviewCount:number,reviewDeferred:number,work:number};
/** Read-only projection: remaining work today, then scheduled work assuming each
 * preceding day's targets are completed correctly. Use the actual recall intervals
 * through health(), not a constant review multiplier. Never persist synthetic events. */
export function forecastWorkload(all:Leaf[],events:Event[],legacy:(l:Leaf)=>boolean,today:string,status:EffortStatus,horizon?:number):ForecastDay[]{
 const projected=events.filter(e=>e.day<=today).slice(),out:ForecastDay[]=[];
 // Default to the exact remaining study days. A completed today is not counted
 // in daysLeft; when all new material is done, show only today's outstanding review.
 const start=horizon===undefined&&status.complete&&status.daysLeft>0?1:0;
 const size=horizon===undefined?(status.daysLeft||Number(status.reviewPending.length>0)):Math.max(1,Math.min(15,Math.floor(horizon)||7));
 for(let i=start;i<start+size;i++){
  const day=plusDays(today,i),s=i===0?status:statsFor(all,projected,legacy,day,status.deadline,status.reviewMode);
  const pending=s.newPending,quota=Math.max(0,s.newTarget-s.newDone-pending.length);
  const fresh=s.freshIds.slice(0,quota);
  out.push({day,newCount:pending.length+fresh.length,reviewCount:s.reviewPending.length,reviewDeferred:s.reviewDeferred,work:3*(pending.length+fresh.length)+s.reviewPending.reduce((sum,id)=>sum+(s.reviewWeightById[id]??1),0)});
  const add=(id:string,kind:Event['kind'],order:number)=>projected.push({user_id:'forecast',event_id:'forecast:'+day+':'+id+':'+kind,leaf_id:id,kind,day,created_at:day+'T23:59:59.99'+order+'Z'});
  for(const id of s.reviewPending)add(id,'correct',2);
  for(const id of pending)add(id,'correct',2);
  for(const id of fresh){add(id,'grow',1);add(id,'correct',2)}
 }
 return out;
}
