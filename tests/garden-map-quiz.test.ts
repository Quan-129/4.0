import test from 'node:test';
import assert from 'node:assert/strict';
import {mapQuestions,mapTopics,mapQuestionCount} from '../apps/web/src/sp1007-map-questions.ts';
import {mapDayPlan,mapQuestionHealth,mapProgress,mapOptionOrder,mapDailyTasks,mapForecast,mapNodeProgress} from '../apps/web/src/garden-map-quiz-domain.ts';
import {mapKnowledgeNodes,mapQuestionNodes} from '../apps/web/src/sp1007-map-knowledge.ts';
import {makeEffortPlan} from '../apps/web/src/garden-effort-domain.ts';
import {gardenCurricula,type Event} from '../apps/web/src/garden-domain.ts';
const day='2026-12-13',plan=makeEffortPlan(day,5,mapQuestionCount,0,'quick');
const event=(i:number,kind:Event['kind'],d=day,j=0):Event=>({user_id:'test',event_id:i+':'+j,leaf_id:mapQuestions[i].id,kind,day:d,created_at:d+'T12:00:'+String(j).padStart(2,'0')+'Z'});
test('360 unique authored questions, all 36 trees, four distinct answers and separate event IDs',()=>{
 assert.equal(mapQuestions.length,360);assert.equal(mapTopics.length,36);assert.deepEqual([1,2,3,4,5,6].map(c=>mapQuestions.filter(q=>q.chapter===c).length),[60,90,120,60,20,10]);
 assert.equal(new Set(mapQuestions.map(q=>q.id)).size,360);
 assert.deepEqual(mapQuestions.map(q=>q.id).sort(),Array.from({length:360},(_,i)=>'SP1007:'+(900001+i)+':0'));
 const old=new Set(gardenCurricula.SP1007.leaves.map(l=>l.id));for(const q of mapQuestions){assert.ok(!old.has(q.id));assert.match(q.id,/^SP1007:900\d{3}:0$/);assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.explanation&&q.prompt);assert.ok(q.answer>=0&&q.answer<4);assert.equal(new Set(mapOptionOrder(q,17)).size,4)}
 assert.equal(new Set(mapQuestions.map(q=>q.map)).size,36)
});
test('five day new quota stays independent of review demand',()=>{
 const first=mapDayPlan([],day,plan,'quick');assert.equal(first.target,72);assert.equal(first.newPending.length,72);assert.equal(first.review.length,0);
 const rows=Array.from({length:72},(_,i)=>event(i,'correct'));const next=mapDayPlan(rows,'2026-12-14',plan,'quick');assert.equal(next.target,72);assert.equal(next.newPending.length,72);assert.equal(next.review.length,15);
 assert.equal(mapDayPlan(rows,'2026-12-14',plan,'recommended').review.length,72);
 assert.equal(mapDayPlan(rows,'2026-12-14',plan,'intensive').newPending.length,72);
});
test('wrong remains weak; recall intervals are 1, 3, 7 and same-day correct never upgrades level twice',()=>{
 const q=mapQuestions[0];const rows=[event(0,'correct',day,1)];assert.equal(mapQuestionHealth(rows,q.id,day).due,'2026-12-14');
 rows.push(event(0,'correct','2026-12-14',2),event(0,'correct','2026-12-14',3));assert.equal(mapQuestionHealth(rows,q.id,'2026-12-14').due,'2026-12-17');
 rows.push(event(0,'correct','2026-12-17',4));assert.equal(mapQuestionHealth(rows,q.id,'2026-12-17').due,'2026-12-24');
 rows.push(event(0,'wrong','2026-12-17',5));assert.equal(mapQuestionHealth(rows,q.id,'2026-12-17').weak,true);
 assert.equal(mapProgress(rows,'2026-12-17').seen,1);assert.equal(mapProgress(rows,'2026-12-17').correct,0)
});

test('daily milestone never locks fresh learning; extra rounds reach 200 and 300 percent',()=>{
 for(const n of [0,72,144,216,288]){
  const rows=Array.from({length:n},(_,i)=>event(i,'correct'));
  const status=mapDayPlan(rows,day,plan,'quick');
  assert.equal(status.target,72);assert.equal(status.percent,Math.floor(n*100/72));
  assert.equal(status.complete,n>=72);assert.equal(status.cycle,Math.max(1,Math.ceil(n/72)));
  const tasks=mapDailyTasks(status,plan.pace);
  assert.equal(tasks.length,72);assert.equal(tasks[0].leafId,mapQuestions[n].id);
  assert.ok(tasks.every(task=>task.phase==='new'&&!status.p.h.get(task.leafId)!.seen));
  assert.equal(new Set(tasks.map(task=>task.leafId)).size,72);
 }
 const halfway=mapDayPlan(Array.from({length:108},(_,i)=>event(i,'correct')),day,plan,'quick');
 assert.equal(halfway.percent,150);assert.equal(halfway.cycle,2);assert.equal(halfway.fill,50);
 const forecast=mapForecast(Array.from({length:144},(_,i)=>event(i,'correct')),day,plan,'quick');
 assert.equal(forecast[0].newCount,0);assert.equal(forecast.reduce((sum,v)=>sum+v.newCount,0),216);
});
test('old review obligations remain first; extra review cannot double-count repeated answers',()=>{
 const prior=Array.from({length:72},(_,i)=>event(i,'correct','2026-12-12'));
 const fresh=Array.from({length:58},(_,i)=>event(i+72,'correct'));
 const due=mapDayPlan([...prior,...fresh],day,plan,'quick');
 assert.equal(due.target,58);assert.equal(due.review.length,12);assert.equal(due.complete,false);
 assert.ok(mapDailyTasks(due,plan.pace).every(task=>task.phase==='review'));
 const done=due.review.map((q,j)=>event(mapQuestions.indexOf(q),'correct',day,j+1));
 const rows=[...prior,...fresh,...done],status=mapDayPlan(rows,day,plan,'quick');
 assert.equal(status.percent,100);assert.ok(status.complete);
 assert.equal(mapDailyTasks(status,plan.pace).length,72);
 const extra=mapQuestions.slice(0,72).find(q=>!due.review.includes(q))!;
 const i=mapQuestions.indexOf(extra),repeat=event(i,'correct',day,40);
 const once=mapDayPlan([...rows,repeat],day,plan,'quick');
 const twice=mapDayPlan([...rows,repeat,event(i,'correct',day,41)],day,plan,'quick');
 assert.equal(once.percent,twice.percent);assert.ok(once.percent>100);
});
test('after all 360 questions, daily remains available as recall',()=>{
 const rows=Array.from({length:360},(_,i)=>event(i,'correct'));
 const status=mapDayPlan(rows,day,plan,'quick'),tasks=mapDailyTasks(status,plan.pace);
 assert.equal(status.percent,500);assert.equal(status.remaining,0);
 assert.equal(tasks.length,72);assert.ok(tasks.every(t=>t.phase==='review'));
});

test('every question links to real map nodes; a node lights only after all linked questions are correct',()=>{
 const byId=new Map(mapKnowledgeNodes.map(n=>[n.id,n]));
 assert.equal(mapKnowledgeNodes.length,556);assert.equal(Object.keys(mapQuestionNodes).length,360);
 for(const q of mapQuestions){const ids=mapQuestionNodes[q.id];assert.ok(ids.length);for(const id of ids)assert.equal(byId.get(id)?.map,q.map)}
 const rows:Event[]=[];let state=mapNodeProgress(mapProgress(rows,day).h,day);
 assert.equal(state.filter(n=>n.complete).length,0);
 const q=mapQuestions[0],index=mapQuestions.indexOf(q),id=mapQuestionNodes[q.id][0];
 rows.push(event(index,'wrong',day,1));state=mapNodeProgress(mapProgress(rows,day).h,day);
 assert.equal(state.find(n=>n.id===id)?.state,'weak');
 rows.push(event(index,'correct',day,2));state=mapNodeProgress(mapProgress(rows,day).h,day);
 assert.equal(state.find(n=>n.id===id)?.correct,1);
 assert.equal(state.find(n=>n.id==='map:1')?.complete,false);
 const allFirst=mapQuestions.filter(q=>q.map===1).map(q=>event(mapQuestions.indexOf(q),'correct',day,3));
 state=mapNodeProgress(mapProgress(allFirst,day).h,day);
 assert.equal(state.find(n=>n.id==='map:1')?.complete,true);
 assert.ok(state.filter(n=>n.map===1).every(n=>n.total===0||n.complete));
 assert.ok(state.filter(n=>n.map!==1).every(n=>!n.complete));
 const all=mapQuestions.map((q,i)=>event(i,'correct',day,4));
 state=mapNodeProgress(mapProgress(all,day).h,day);
 assert.equal(state.filter(n=>n.id.match(/^map:\d+$/)&&n.complete).length,36);
 assert.ok(state.every(n=>n.total===0||n.complete));
 const again=mapNodeProgress(mapProgress([...all,event(index,'wrong',day,5)],day).h,day);
 assert.equal(again.find(n=>n.id==='map:1')?.complete,false);
 assert.equal(again.find(n=>n.id===id)?.state,'weak');
});

test('picker daily counters expose same uncapped effort as map quiz',()=>{for(const n of [0,36,72,108,144,216]){const d=mapDayPlan(Array.from({length:n},(_,i)=>event(i,'correct')),day,plan,'quick');assert.equal(d.goal,72);assert.equal(d.units,n);assert.equal(d.percent,Math.floor(n*100/72));assert.equal(d.cycle,Math.max(1,Math.ceil(n/72)));assert.equal(d.fill,n===0?0:d.percent%100||100)}});
