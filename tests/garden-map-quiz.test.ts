import test from 'node:test';
import assert from 'node:assert/strict';
import {mapQuestions,mapTopics} from '../apps/web/src/sp1007-map-questions.ts';
import {mapDayPlan,mapQuestionHealth,mapProgress,mapOptionOrder,mapDailyTasks,mapForecast} from '../apps/web/src/garden-map-quiz-domain.ts';
import {makeEffortPlan} from '../apps/web/src/garden-effort-domain.ts';
import {gardenCurricula,type Event} from '../apps/web/src/garden-domain.ts';
const day='2026-12-13',plan=makeEffortPlan(day,5,180,0,'quick');
const event=(i:number,kind:Event['kind'],d=day,j=0):Event=>({user_id:'test',event_id:i+':'+j,leaf_id:mapQuestions[i].id,kind,day:d,created_at:d+'T12:00:'+String(j).padStart(2,'0')+'Z'});
test('180 unique authored questions, all 36 trees, four distinct answers and separate event IDs',()=>{
 assert.equal(mapQuestions.length,180);assert.equal(mapTopics.length,36);assert.deepEqual([1,2,3,4,5,6].map(c=>mapQuestions.filter(q=>q.chapter===c).length),[30,45,60,30,10,5]);
 assert.equal(new Set(mapQuestions.map(q=>q.id)).size,180);
 const old=new Set(gardenCurricula.SP1007.leaves.map(l=>l.id));for(const q of mapQuestions){assert.ok(!old.has(q.id));assert.match(q.id,/^SP1007:900\d{3}:0$/);assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.explanation&&q.prompt);assert.ok(q.answer>=0&&q.answer<4);assert.equal(new Set(mapOptionOrder(q,17)).size,4)}
 assert.equal(new Set(mapQuestions.map(q=>q.map)).size,36)
});
test('five day new quota stays independent of review demand',()=>{
 const first=mapDayPlan([],day,plan,'quick');assert.equal(first.target,36);assert.equal(first.newPending.length,36);assert.equal(first.review.length,0);
 const rows=Array.from({length:36},(_,i)=>event(i,'correct'));const next=mapDayPlan(rows,'2026-12-14',plan,'quick');assert.equal(next.target,36);assert.equal(next.newPending.length,36);assert.equal(next.review.length,8);
 assert.equal(mapDayPlan(rows,'2026-12-14',plan,'recommended').review.length,36);
 assert.equal(mapDayPlan(rows,'2026-12-14',plan,'intensive').newPending.length,36);
});
test('wrong remains weak; recall intervals are 1, 3, 7 and same-day correct never upgrades level twice',()=>{
 const q=mapQuestions[0];const rows=[event(0,'correct',day,1)];assert.equal(mapQuestionHealth(rows,q.id,day).due,'2026-12-14');
 rows.push(event(0,'correct','2026-12-14',2),event(0,'correct','2026-12-14',3));assert.equal(mapQuestionHealth(rows,q.id,'2026-12-14').due,'2026-12-17');
 rows.push(event(0,'correct','2026-12-17',4));assert.equal(mapQuestionHealth(rows,q.id,'2026-12-17').due,'2026-12-24');
 rows.push(event(0,'wrong','2026-12-17',5));assert.equal(mapQuestionHealth(rows,q.id,'2026-12-17').weak,true);
 assert.equal(mapProgress(rows,'2026-12-17').seen,1);assert.equal(mapProgress(rows,'2026-12-17').correct,0)
});

test('daily milestone never locks fresh learning; extra rounds reach 200 and 300 percent',()=>{
 for(const n of [0,36,72,108,144]){
  const rows=Array.from({length:n},(_,i)=>event(i,'correct'));
  const status=mapDayPlan(rows,day,plan,'quick');
  assert.equal(status.target,36);assert.equal(status.percent,Math.floor(n*100/36));
  assert.equal(status.complete,n>=36);assert.equal(status.cycle,Math.max(1,Math.ceil(n/36)));
  const tasks=mapDailyTasks(status,plan.pace);
  assert.equal(tasks.length,36);assert.equal(tasks[0].leafId,mapQuestions[n].id);
  assert.ok(tasks.every(task=>task.phase==='new'&&!status.p.h.get(task.leafId)!.seen));
  assert.equal(new Set(tasks.map(task=>task.leafId)).size,36);
 }
 const halfway=mapDayPlan(Array.from({length:54},(_,i)=>event(i,'correct')),day,plan,'quick');
 assert.equal(halfway.percent,150);assert.equal(halfway.cycle,2);assert.equal(halfway.fill,50);
 const forecast=mapForecast(Array.from({length:72},(_,i)=>event(i,'correct')),day,plan,'quick');
 assert.equal(forecast[0].newCount,0);assert.equal(forecast.reduce((sum,v)=>sum+v.newCount,0),108);
});
test('old review obligations remain first; extra review cannot double-count repeated answers',()=>{
 const prior=Array.from({length:36},(_,i)=>event(i,'correct','2026-12-12'));
 const fresh=Array.from({length:29},(_,i)=>event(i+36,'correct'));
 const due=mapDayPlan([...prior,...fresh],day,plan,'quick');
 assert.equal(due.target,29);assert.equal(due.review.length,6);assert.equal(due.complete,false);
 assert.ok(mapDailyTasks(due,plan.pace).every(task=>task.phase==='review'));
 const done=due.review.map((q,j)=>event(mapQuestions.indexOf(q),'correct',day,j+1));
 const rows=[...prior,...fresh,...done],status=mapDayPlan(rows,day,plan,'quick');
 assert.equal(status.percent,100);assert.ok(status.complete);
 assert.equal(mapDailyTasks(status,plan.pace).length,36);
 const extra=mapQuestions.slice(0,36).find(q=>!due.review.includes(q))!;
 const i=mapQuestions.indexOf(extra),repeat=event(i,'correct',day,40);
 const once=mapDayPlan([...rows,repeat],day,plan,'quick');
 const twice=mapDayPlan([...rows,repeat,event(i,'correct',day,41)],day,plan,'quick');
 assert.equal(once.percent,twice.percent);assert.ok(once.percent>100);
});
test('after all 180 questions, daily remains available as recall',()=>{
 const rows=Array.from({length:180},(_,i)=>event(i,'correct'));
 const status=mapDayPlan(rows,day,plan,'quick'),tasks=mapDailyTasks(status,plan.pace);
 assert.equal(status.percent,500);assert.equal(status.remaining,0);
 assert.equal(tasks.length,36);assert.ok(tasks.every(t=>t.phase==='review'));
});
