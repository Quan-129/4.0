import {mapQuestions,mapTopics,type MapQuestion} from './sp1007-map-questions.ts';
import {plusDays,type Event,type Task} from './garden-domain.ts';
import {dayDiff,type EffortPlan,type ReviewMode} from './garden-effort-domain.ts';
export const mapById=new Map(mapQuestions.map(q=>[q.id,q]));
export const mapQuestionHealth=(events:Event[],id:string,day:string)=>{
 const rows=events.filter(e=>e.leaf_id===id&&e.day<=day&&(e.kind==='correct'||e.kind==='wrong')).sort((a,b)=>a.day.localeCompare(b.day)||(a.created_at??'').localeCompare(b.created_at??'')||a.event_id.localeCompare(b.event_id));
 let level=0,weak=false,due='',last='';
 for(const e of rows){if(e.kind==='wrong'){weak=true;level=Math.max(0,level-1);due=plusDays(e.day,1)}else{const wasWeak=weak;weak=false;if(last!==e.day){due=plusDays(e.day,[1,3,7][Math.min(2,level)]);level=Math.min(3,level+1);last=e.day}else if(wasWeak)due=plusDays(e.day,1)}}
 return {seen:rows.length>0,weak,level,due,last,correct:rows.at(-1)?.kind==='correct',today:rows.at(-1)?.day===day};
};
export function mapProgress(events:Event[],day:string){
 const h=new Map(mapQuestions.map(q=>[q.id,mapQuestionHealth(events,q.id,day)]));
 const topics=mapTopics.map(m=>{const qs=mapQuestions.filter(q=>q.map===m.n),seen=qs.filter(q=>h.get(q.id)!.seen).length,correct=qs.filter(q=>h.get(q.id)!.correct).length,due=qs.filter(q=>{const s=h.get(q.id)!;return s.seen&&(s.weak||s.due<=day)}).length;return {n:m.n,seen,correct,total:qs.length,due,state:seen===0?'new':due?'due':correct===qs.length?'mastered':'learning'}});
 return {h,topics,seen:mapQuestions.filter(q=>h.get(q.id)!.seen).length,correct:mapQuestions.filter(q=>h.get(q.id)!.correct).length,due:mapQuestions.filter(q=>{const s=h.get(q.id)!;return s.seen&&(s.weak||s.due<=day)}).length,complete:topics.filter(m=>m.correct===m.total).length};
}
export function mapDayPlan(events:Event[],day:string,plan:EffortPlan,mode:ReviewMode){
 const p=mapProgress(events,day),morning=mapProgress(events.filter(e=>e.day<day),day),days=Math.max(1,dayDiff(day,plan.deadline)+1),target=Math.ceil((180-morning.seen)/days),fresh=mapQuestions.filter(q=>!p.h.get(q.id)!.seen);
 const newDone=mapQuestions.filter(q=>!morning.h.get(q.id)!.seen&&p.h.get(q.id)!.seen).length;
 const order=(a:MapQuestion,b:MapQuestion)=>{const x=morning.h.get(a.id)!,y=morning.h.get(b.id)!;return Number(y.weak)-Number(x.weak)||x.due.localeCompare(y.due)||x.level-y.level||a.id.localeCompare(b.id)};
 const due=mapQuestions.filter(q=>{const s=morning.h.get(q.id)!;return s.seen&&(s.weak||s.due<=day)}).sort(order);
 const early=mapQuestions.filter(q=>{const s=morning.h.get(q.id)!;return s.seen&&!s.weak&&s.due>day&&s.due<=plusDays(day,2)}).sort(order);
 const cap=mode==='quick'?Math.min(due.length,target?Math.ceil(target*.2):Math.max(1,Math.ceil(due.length/2))):due.length;
 const review=[...due.slice(0,cap),...(mode==='intensive'?early.slice(0,Math.max(1,Math.ceil(target/2))):[])];
 const reviewPending=review.filter(q=>!p.h.get(q.id)!.today||!p.h.get(q.id)!.correct);
 const newPending=fresh.slice(0,Math.max(0,target-newDone));
 const reviewDone=review.length-reviewPending.length;
 return {p,days,target,newDone,review,reviewPending,newPending,reviewDone,deferred:due.length-cap,percent:target+review.length?Math.min(100,Math.floor(100*(Math.min(target,newDone)+reviewDone)/(target+review.length))):100};
}
export function mapTasks(qs:MapQuestion[],phase:'new'|'review'='review'):Task[]{return qs.map(q=>({id:'map:'+q.id,kind:'game',leafId:q.id,phase}))}
export function mapOptionOrder(q:MapQuestion,seed:number){let a=[0,1,2,3],x=(seed+Number(q.id.split(':')[1]))>>>0;for(let i=3;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;const j=x%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}

/** Forecast on a copy, assuming completion of each future day's assigned questions. */
export function mapForecast(events:Event[],day:string,plan:EffortPlan,mode:ReviewMode){
 const rows=events.slice(),out:{day:string,newCount:number,reviewCount:number,reviewDeferred:number,work:number}[]=[];
 const horizon=Math.min(15,Math.max(1,dayDiff(day,plan.deadline)+1));
 for(let i=0;i<horizon;i++){
  const date=plusDays(day,i),v=mapDayPlan(rows,date,plan,mode),newCount=v.newPending.length,reviewCount=v.reviewPending.length;
  out.push({day:date,newCount,reviewCount,reviewDeferred:v.deferred,work:newCount+reviewCount});
  for(const q of [...v.newPending,...v.reviewPending])rows.push({user_id:'forecast',event_id:'forecast:'+date+':'+q.id,leaf_id:q.id,kind:'correct',day:date,created_at:date+'T23:59:59Z'});
 }
 return out
}
