import test from 'node:test';
import assert from 'node:assert/strict';
import {thoughtMapQuizDomain as d} from '../apps/web/src/sp1037-map-domain.ts';
import {makeEffortPlan} from '../apps/web/src/garden-effort-domain.ts';
import {gardenCurricula,type Event} from '../apps/web/src/garden-domain.ts';
test('SP1037 first 10 maps, 90 questions, separate IDs and assessed leaves',()=>{
 assert.equal(d.mapTopics.length,10);assert.equal(d.mapQuestionCount,90);
 assert.deepEqual([1,2].map(c=>d.mapQuestions.filter(q=>q.chapter===c).length),[20,70]);
 const ids=new Set(d.mapKnowledgeNodes.map(n=>n.id)),parents=new Set(d.mapKnowledgeNodes.map(n=>n.parent)),old=new Set(gardenCurricula.SP1037.leaves.map(l=>l.id));
 assert.equal(new Set(d.mapQuestions.map(q=>q.id)).size,90);
 for(const q of d.mapQuestions){assert.match(q.id,/^SP1037:900\d{3}:0$/);assert.ok(!old.has(q.id));assert.equal(new Set(q.options).size,4);assert.ok(q.explanation);assert.ok(d.mapQuestionNodes[q.id].every(id=>ids.has(id)&&!parents.has(id)));assert.match(d.mapTopics[q.map-1].source,/Slide gốc/)}
});
test('mastery and daily effort are independent of Tab 1',()=>{
 const day='2026-12-14',plan=makeEffortPlan(day,5,90,0,'quick');
 const event=(i:number,kind:'correct'|'wrong'='correct'):Event=>({user_id:'test',event_id:String(i)+kind,leaf_id:d.mapQuestions[i].id,day,kind,created_at:day+'T12:00:00Z'});
 const first=d.mapDayPlan([],day,plan,'quick');assert.equal(first.target,18);assert.equal(d.mapDailyTasks(first,18).length,18);
 const rows=Array.from({length:6},(_,i)=>event(i)),p=d.mapProgress(rows,day);
 assert.equal(p.complete,1);assert.equal(d.mapNodeProgress(p.h,day).find(n=>n.id==='map:1')?.complete,true);
 const over=d.mapDayPlan(Array.from({length:36},(_,i)=>event(i)),day,plan,'quick');assert.equal(over.percent,200);assert.equal(d.mapDailyTasks(over,18).length,18);
 const tomorrow=d.mapDayPlan(Array.from({length:36},(_,i)=>event(i)),'2026-12-15',plan,'quick');assert.equal(tomorrow.target,14);
});
