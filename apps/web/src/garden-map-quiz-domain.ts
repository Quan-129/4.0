import {mapQuestions as lawQuestions,mapTopics as lawTopics,type MapQuestion} from './sp1007-map-questions.ts';
import {mapKnowledgeNodes as lawNodes,mapQuestionNodes as lawLinks,type MapKnowledgeNode} from './sp1007-map-knowledge.ts';
import {plusDays,type Event,type Task} from './garden-domain.ts';
import {dayDiff,type EffortPlan,type ReviewMode} from './garden-effort-domain.ts';
export type MapNodeState='reference'|'new'|'learning'|'weak'|'due'|'mastered';
type MapTopic={n:number,chapter:number,title:string,source:string};
export function createMapQuizDomain(mapQuestions:MapQuestion[],mapTopics:MapTopic[],mapKnowledgeNodes:MapKnowledgeNode[],mapQuestionNodes:Record<string,string[]>){
 const mapQuestionCount=mapQuestions.length;
 const mapById=new Map(mapQuestions.map(q=>[q.id,q]));
const mapQuestionHealth=(events:Event[],id:string,day:string)=>{
 const rows=events.filter(e=>e.leaf_id===id&&e.day<=day&&(e.kind==='correct'||e.kind==='wrong')).sort((a,b)=>a.day.localeCompare(b.day)||(a.created_at??'').localeCompare(b.created_at??'')||a.event_id.localeCompare(b.event_id));
 let level=0,weak=false,due='',last='';
 for(const e of rows){if(e.kind==='wrong'){weak=true;level=Math.max(0,level-1);due=plusDays(e.day,1)}else{const wasWeak=weak;weak=false;if(last!==e.day){due=plusDays(e.day,[1,3,7][Math.min(2,level)]);level=Math.min(3,level+1);last=e.day}else if(wasWeak)due=plusDays(e.day,1)}}
 return {seen:rows.length>0,weak,level,due,last,correct:rows.at(-1)?.kind==='correct',today:rows.at(-1)?.day===day};
};
function mapProgress(events:Event[],day:string){
 const groups=new Map<string,Event[]>();for(const e of events){const rows=groups.get(e.leaf_id)??[];rows.push(e);groups.set(e.leaf_id,rows)}
 const h=new Map(mapQuestions.map(q=>[q.id,mapQuestionHealth(groups.get(q.id)??[],q.id,day)]));
 const topics=mapTopics.map(m=>{const qs=mapQuestions.filter(q=>q.map===m.n),seen=qs.filter(q=>h.get(q.id)!.seen).length,correct=qs.filter(q=>h.get(q.id)!.correct).length,due=qs.filter(q=>{const s=h.get(q.id)!;return s.seen&&(s.weak||s.due<=day)}).length;return {n:m.n,seen,correct,total:qs.length,due,state:seen===0?'new':due?'due':correct===qs.length?'mastered':'learning'}});
 return {h,topics,seen:mapQuestions.filter(q=>h.get(q.id)!.seen).length,correct:mapQuestions.filter(q=>h.get(q.id)!.correct).length,due:mapQuestions.filter(q=>{const s=h.get(q.id)!;return s.seen&&(s.weak||s.due<=day)}).length,complete:topics.filter(m=>m.correct===m.total).length};
}
// Link each question to its specific nodes and propagate once to each ancestor.
const knowledgeById=new Map(mapKnowledgeNodes.map(n=>[n.id,n]));
const nodeQuestionIds=new Map(mapKnowledgeNodes.map(n=>[n.id,new Set<string>()]));
for(const q of mapQuestions)for(const id of mapQuestionNodes[q.id]??[]){
 let n=knowledgeById.get(id);while(n){nodeQuestionIds.get(n.id)!.add(q.id);n=n.parent?knowledgeById.get(n.parent):undefined}
}

function mapNodeProgress(h:ReturnType<typeof mapProgress>['h'],day:string){
 return mapKnowledgeNodes.map(n=>{
  const ids=[...nodeQuestionIds.get(n.id)!];let seen=0,correct=0,weak=0,due=0;
  for(const id of ids){const s=h.get(id);if(!s)continue;if(s.seen)seen++;if(s.correct)correct++;if(s.weak)weak++;if(s.seen&&(s.weak||s.due<=day))due++}
  const total=ids.length,complete=total>0&&correct===total;
  const state:MapNodeState=!total?'reference':!seen?'new':weak?'weak':complete?(due?'due':'mastered'):'learning';
  return {id:n.id,map:n.map,total,seen,correct,due,weak,complete,state};
 })
}
function mapDayPlan(events:Event[],day:string,plan:EffortPlan,mode:ReviewMode){
 const p=mapProgress(events,day),morning=mapProgress(events.filter(e=>e.day<day),day),days=Math.max(1,dayDiff(day,plan.deadline)+1),target=Math.ceil((mapQuestionCount-morning.seen)/days),fresh=mapQuestions.filter(q=>!p.h.get(q.id)!.seen);
 const newDone=mapQuestions.filter(q=>!morning.h.get(q.id)!.seen&&p.h.get(q.id)!.seen).length;
 const order=(a:MapQuestion,b:MapQuestion)=>{const x=morning.h.get(a.id)!,y=morning.h.get(b.id)!;return Number(y.weak)-Number(x.weak)||x.due.localeCompare(y.due)||x.level-y.level||a.id.localeCompare(b.id)};
 const due=mapQuestions.filter(q=>{const s=morning.h.get(q.id)!;return s.seen&&(s.weak||s.due<=day)}).sort(order);
 const early=mapQuestions.filter(q=>{const s=morning.h.get(q.id)!;return s.seen&&!s.weak&&s.due>day&&s.due<=plusDays(day,2)}).sort(order);
 const cap=mode==='quick'?Math.min(due.length,target?Math.ceil(target*.2):Math.max(1,Math.ceil(due.length/2))):due.length;
 const review=[...due.slice(0,cap),...(mode==='intensive'?early.slice(0,Math.max(1,Math.ceil(target/2))):[])];
 const reviewPending=review.filter(q=>!p.h.get(q.id)!.today||!p.h.get(q.id)!.correct);
 const newPending=fresh.slice(0,Math.max(0,target-newDone));
 const reviewDone=review.length-reviewPending.length,goal=target+review.length;
 const base=Math.min(target,newDone)+reviewDone,complete=base===goal;
 // Match Tab 1: the daily quota is a milestone, not a hard stop. Count each
 // distinct extra question only once; retries do not inflate progress.
 const extraCorrect=mapQuestions.filter(q=>morning.h.get(q.id)!.seen&&!review.includes(q)&&p.h.get(q.id)!.today&&p.h.get(q.id)!.correct).length;
 const extras=complete?Math.max(0,newDone-target)+extraCorrect:0;
 const percent=goal?Math.floor((base+extras)*100/goal):100;
 const cycle=Math.max(1,Math.ceil(percent/100)),fill=percent===0?0:percent%100||100;
 return {p,days,target,newDone,review,reviewPending,newPending,reviewDone,units:base+extras,goal,deferred:due.length-cap,complete,percent,cycle,fill,remaining:fresh.length};
}
function mapTasks(qs:MapQuestion[],phase:'new'|'review'='review'):Task[]{return qs.map(q=>({id:'map:'+q.id,kind:'game',leafId:q.id,phase}))}
/** Finish unmet daily tasks first; after 100%, start another batch of new
 * questions at the configured pace. After all new questions, keep reviewing. */
function mapDailyTasks(d:ReturnType<typeof mapDayPlan>,pace:number):Task[]{
 const regular=[...mapTasks(d.reviewPending),...mapTasks(d.newPending,'new')];
 if(regular.length||!d.complete)return regular;
 const limit=Math.max(1,Math.floor(pace)||1);
 const fresh=mapQuestions.filter(q=>!d.p.h.get(q.id)!.seen).slice(0,limit);
 if(fresh.length)return mapTasks(fresh,'new');
 const seen=mapQuestions.filter(q=>d.p.h.get(q.id)!.seen).sort((a,b)=>{
  const x=d.p.h.get(a.id)!,y=d.p.h.get(b.id)!;
  return Number(y.weak)-Number(x.weak)||Number(x.today)-Number(y.today)||x.due.localeCompare(y.due)||x.level-y.level||a.id.localeCompare(b.id)
 });
 return mapTasks(seen.slice(0,limit));
}
function mapOptionOrder(q:MapQuestion,seed:number){let a=[0,1,2,3],x=(seed+(q.id.startsWith('N2KANJI:')?Array.from(q.id).reduce((h,c)=>Math.imul(h,31)+c.charCodeAt(0),0):Number(q.id.split(':')[1])))>>>0;for(let i=3;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;const j=x%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}

/** Forecast on a copy, assuming completion of each future day's assigned questions. */
function mapForecast(events:Event[],day:string,plan:EffortPlan,mode:ReviewMode){
 const rows=events.slice(),out:{day:string,newCount:number,reviewCount:number,reviewDeferred:number,work:number}[]=[];
 const horizon=Math.min(15,Math.max(1,dayDiff(day,plan.deadline)+1));
 for(let i=0;i<horizon;i++){
  const date=plusDays(day,i),v=mapDayPlan(rows,date,plan,mode),newCount=v.newPending.length,reviewCount=v.reviewPending.length;
  out.push({day:date,newCount,reviewCount,reviewDeferred:v.deferred,work:newCount+reviewCount});
  for(const q of [...v.newPending,...v.reviewPending])rows.push({user_id:'forecast',event_id:'forecast:'+date+':'+q.id,leaf_id:q.id,kind:'correct',day:date,created_at:date+'T23:59:59Z'});
 }
 return out
}

 return {mapQuestions,mapTopics,mapQuestionCount,mapQuestionNodes,mapKnowledgeNodes,mapById,mapQuestionHealth,mapProgress,mapNodeProgress,mapDayPlan,mapTasks,mapDailyTasks,mapOptionOrder,mapForecast};
}
export type MapQuizDomain=ReturnType<typeof createMapQuizDomain>;
export const lawMapQuizDomain=createMapQuizDomain(lawQuestions,lawTopics,lawNodes,lawLinks);
export const {mapById,mapQuestionHealth,mapProgress,mapNodeProgress,mapDayPlan,mapTasks,mapDailyTasks,mapOptionOrder,mapForecast}=lawMapQuizDomain;
