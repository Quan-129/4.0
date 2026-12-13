import test from 'node:test';
import assert from 'node:assert/strict';
import {marketingMapQuizDomain as d} from '../apps/web/src/im1019-map-domain.ts';
import {makeEffortPlan} from '../apps/web/src/garden-effort-domain.ts';
import type {Event} from '../apps/web/src/garden-domain.ts';
test('first 30 Marketing maps: 295 questions, source pages and linked leaves',()=>{
 assert.equal(d.mapTopics.length,30);assert.equal(d.mapQuestionCount,295);assert.equal(d.mapKnowledgeNodes.length,426);
 assert.deepEqual([1,2,3,4,5,6].map(ch=>d.mapQuestions.filter(q=>q.chapter===ch).length),[30,30,50,65,75,45]);
 const ids=new Set(d.mapKnowledgeNodes.map(n=>n.id));const parents=new Set(d.mapKnowledgeNodes.map(n=>n.parent));
 for(const q of d.mapQuestions){assert.match(q.id,/^IM1019:900\d{3}:0$/);assert.equal(new Set(q.options).size,4);assert.ok(q.explanation);assert.ok(d.mapQuestionNodes[q.id].every(id=>ids.has(id)&&!parents.has(id)));assert.match(d.mapTopics[q.map-1].source,/Chapter_[123456]_.*slide/)}
 assert.equal(new Set(d.mapQuestions.map(q=>q.id)).size,295);
});
test('Marketing uses same day plan and mastery rollup, independent of Law',()=>{
 const day='2026-12-14',plan=makeEffortPlan(day,5,295,0,'quick');
 const event=(i:number,kind:'correct'|'wrong'='correct'):Event=>({user_id:'test',event_id:String(i)+kind,leaf_id:d.mapQuestions[i].id,day,kind,created_at:day+'T12:00:00Z'});
 const empty=d.mapDayPlan([],day,plan,'quick');assert.equal(empty.target,59);assert.equal(d.mapDailyTasks(empty,59).length,59);
 const rows=Array.from({length:8},(_,i)=>event(i));
 const p=d.mapProgress(rows,day);assert.equal(p.complete,1);const ns=d.mapNodeProgress(p.h,day);assert.equal(ns.find(n=>n.id==='map:1')?.complete,true);assert.ok(ns.filter(n=>n.map===1).every(n=>n.complete));assert.equal(ns.find(n=>n.id==='map:2')?.complete,false);
 const over=d.mapDayPlan(Array.from({length:118},(_,i)=>event(i)),day,plan,'quick');assert.equal(over.percent,200);assert.equal(d.mapDailyTasks(over,59).length,59);
});

test('previous question IDs remain unchanged; newly added maps complete only on correct answers',()=>{
 assert.equal(d.mapQuestions[79].id,'IM1019:900080:0');assert.equal(d.mapQuestions[80].id,'IM1019:900081:0');assert.equal(d.mapQuestions[184].id,'IM1019:900185:0');
 const day='2026-12-14',qs=d.mapQuestions.filter(q=>q.map===20);const events:Event[]=qs.map(q=>({user_id:'test',event_id:q.id,leaf_id:q.id,day,kind:'correct',created_at:day+'T12:00:00Z'}));
 const p=d.mapProgress(events,day);assert.equal(p.complete,1);assert.equal(d.mapNodeProgress(p.h,day).find(n=>n.id==='map:20')?.complete,true);assert.equal(d.mapNodeProgress(p.h,day).find(n=>n.id==='map:19')?.complete,false);
});

test('new questions extend IDs and retain earlier mastery; map 30 can complete independently',()=>{
 assert.equal(d.mapQuestions[184].id,'IM1019:900185:0');assert.equal(d.mapQuestions[185].id,'IM1019:900186:0');assert.equal(d.mapQuestions[294].id,'IM1019:900295:0');
 const day='2026-12-14';const events:Event[]=d.mapQuestions.filter(q=>q.map===30).map(q=>({user_id:'test',event_id:q.id,leaf_id:q.id,day,kind:'correct',created_at:day+'T12:00:00Z'}));
 const p=d.mapProgress(events,day);assert.equal(p.complete,1);assert.equal(d.mapNodeProgress(p.h,day).find(n=>n.id==='map:30')?.complete,true);assert.equal(d.mapNodeProgress(p.h,day).find(n=>n.id==='map:29')?.complete,false);
});
