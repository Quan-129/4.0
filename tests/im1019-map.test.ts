import test from 'node:test';
import assert from 'node:assert/strict';
import {marketingMapQuizDomain as d} from '../apps/web/src/im1019-map-domain.ts';
import {makeEffortPlan} from '../apps/web/src/garden-effort-domain.ts';
import type {Event} from '../apps/web/src/garden-domain.ts';
test('first 10 Marketing maps: 80 questions, source pages and linked leaves',()=>{
 assert.equal(d.mapTopics.length,10);assert.equal(d.mapQuestionCount,80);assert.equal(d.mapKnowledgeNodes.length,121);
 assert.deepEqual([1,2,3].map(ch=>d.mapQuestions.filter(q=>q.chapter===ch).length),[30,30,20]);
 const ids=new Set(d.mapKnowledgeNodes.map(n=>n.id));const parents=new Set(d.mapKnowledgeNodes.map(n=>n.parent));
 for(const q of d.mapQuestions){assert.match(q.id,/^IM1019:900\d{3}:0$/);assert.equal(new Set(q.options).size,4);assert.ok(q.explanation);assert.ok(d.mapQuestionNodes[q.id].every(id=>ids.has(id)&&!parents.has(id)));assert.match(d.mapTopics[q.map-1].source,/Chapter_[123]_.*slide/)}
 assert.equal(new Set(d.mapQuestions.map(q=>q.id)).size,80);
});
test('Marketing uses same day plan and mastery rollup, independent of Law',()=>{
 const day='2026-12-14',plan=makeEffortPlan(day,5,80,0,'quick');
 const event=(i:number,kind:'correct'|'wrong'='correct'):Event=>({user_id:'test',event_id:String(i)+kind,leaf_id:d.mapQuestions[i].id,day,kind,created_at:day+'T12:00:00Z'});
 const empty=d.mapDayPlan([],day,plan,'quick');assert.equal(empty.target,16);assert.equal(d.mapDailyTasks(empty,16).length,16);
 const rows=Array.from({length:8},(_,i)=>event(i));
 const p=d.mapProgress(rows,day);assert.equal(p.complete,1);const ns=d.mapNodeProgress(p.h,day);assert.equal(ns.find(n=>n.id==='map:1')?.complete,true);assert.ok(ns.filter(n=>n.map===1).every(n=>n.complete));assert.equal(ns.find(n=>n.id==='map:2')?.complete,false);
 const over=d.mapDayPlan(Array.from({length:32},(_,i)=>event(i)),day,plan,'quick');assert.equal(over.percent,200);assert.equal(d.mapDailyTasks(over,16).length,16);
});
