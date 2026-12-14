import test from 'node:test';
import assert from 'node:assert/strict';
import {projectMapQuizDomain as d} from '../apps/web/src/im1025-map-domain.ts';
import {makeEffortPlan} from '../apps/web/src/garden-effort-domain.ts';
import type {Event} from '../apps/web/src/garden-domain.ts';
test('IM1025 32 maps, 320 tasks, separate IDs, valid numeric and leaf mappings',()=>{assert.equal(d.mapTopics.length,32);assert.equal(d.mapQuestionCount,320);assert.equal(d.mapKnowledgeNodes.length,436);assert.equal(d.mapQuestions.filter(q=>q.numeric).length,134);const ids=new Set(d.mapKnowledgeNodes.map(n=>n.id)),parents=new Set(d.mapKnowledgeNodes.map(n=>n.parent));assert.equal(new Set(d.mapQuestions.map(q=>q.id)).size,320);for(const q of d.mapQuestions){assert.match(q.id,/^IM1025:900\d{3}:0$/);assert.equal(new Set(q.options).size,4);assert.ok(d.mapQuestionNodes[q.id].every(id=>ids.has(id)&&!parents.has(id)));if(q.numeric)assert.ok(Number.isFinite(Number(q.options[q.answer])))} });
test('IM1025 mastery and extra daily work',()=>{const day='2026-12-14',plan=makeEffortPlan(day,5,320,0,'quick');const rows:Event[]=d.mapQuestions.slice(0,128).map(q=>({user_id:'test',event_id:q.id,leaf_id:q.id,day,kind:'correct',created_at:day+'T12:00:00Z'}));assert.equal(d.mapDayPlan([],day,plan,'quick').target,64);const p=d.mapProgress(rows,day);assert.equal(p.complete,12);assert.equal(d.mapNodeProgress(p.h,day).find(n=>n.id==='map:4')?.complete,true);assert.equal(d.mapDayPlan(rows,day,plan,'quick').percent,200);assert.equal(d.mapDayPlan(rows,'2026-12-15',plan,'quick').target,48)});

test('Quiz 10 and Quiz 11 numeric answers and new IDs',()=>{const q=d.mapQuestions;assert.deepEqual(q.map(x=>x.id),Array.from({length:320},(_,i)=>'IM1025:'+(900001+i)+':0'));const value=(m:number,prefix:string)=>Number(q.find(x=>x.map===m&&x.prompt.startsWith(prefix))!.options[q.find(x=>x.map===m&&x.prompt.startsWith(prefix))!.answer]);assert.equal(value(13,'Tổng phương sai'),21);assert.equal(value(14,'Quiz 10: Ts=26'),-0.44);assert.equal(value(20,'Sau B5'),380);assert.equal(value(20,'So với phương án'),120);});

test('Final chapter counts and EVM forecast',()=>{assert.deepEqual([4,5,6,7,8].map(c=>d.mapQuestions.filter(q=>q.chapter===c).length),[90,60,70,70,30]);const q=d.mapQuestions.find(q=>q.map===28&&q.prompt==='EAC dự án?')!;assert.equal(Number(q.options[q.answer]),725);const rows:Event[]=d.mapQuestions.filter(q=>q.map===32).map(q=>({user_id:'test',event_id:q.id,leaf_id:q.id,day:'2026-12-14',kind:'correct',created_at:'2026-12-14T12:00:00Z'}));assert.equal(d.mapProgress(rows,'2026-12-14').complete,1)});

import {solutionSteps} from '../apps/web/src/project-solution-steps.ts';
test('all authored case tables have traceable calculation frames with valid source references',()=>{
 const unique=new Map(d.mapQuestions.filter(q=>q.caseTable).map(q=>[q.map+':'+JSON.stringify(q.caseTable),q]));
 assert.ok(unique.size>=20);
 for(const q of unique.values()){const steps=solutionSteps(q);assert.ok(steps.length>0,'missing '+q.map+' '+q.caseTable!.headers.join(','));for(const s of steps){assert.ok(s.formula&&s.substitution&&s.meaning);assert.doesNotMatch(s.substitution,/NaN|undefined|Infinity/);assert.ok(s.rows.every(r=>r.length===s.headers.length));for(const r of s.refs)assert.ok(q.caseTable!.rows[r.row]?.[r.col]!==undefined);for(const r of s.resultRefs??[])assert.ok(s.rows[r.row]?.[r.col]!==undefined)}}
});
test('Gantt uses exact predecessor results and does not reveal future cells',()=>{
 const s=solutionSteps(d.mapQuestions.find(q=>q.map===5&&q.caseTable)!);const e=s.find(x=>x.title==='Lượt đi · công tác E')!;
 assert.deepEqual(e.rows[4],['E','4','6','10','—','—','—']);assert.equal(e.rows[5][3],'—');assert.deepEqual(e.resultRefs,[{row:0,col:3},{row:1,col:3}]);assert.equal(e.bars!.length,5);assert.equal(s[0].rows[4][3],'—');assert.equal(s.at(-1)!.rows[5][6],'1');
});
test('PERT and EVM use source table values, exact intermediates and step-specific results',()=>{
 const pert=solutionSteps(d.mapQuestions.find(q=>q.map===14&&q.caseTable)!);assert.match(pert.at(-1)!.substitution,/33,00%/);assert.deepEqual(pert.at(-1)!.rows[1],['Σ phương sai','21']);const z=pert.find(s=>s.title.includes('chuẩn hóa'))!;assert.equal(z.rows[5][1],'—');
 const evm=solutionSteps(d.mapQuestions.find(q=>q.map===28&&q.caseTable)!);assert.deepEqual(evm[3].rows.at(-1),['Tổng','600','320','240','290']);assert.deepEqual(evm[0].rows[1].slice(2,4),['—','—']);const etc=evm.find(s=>s.title==='EVM · ETC')!;assert.match(etc.substitution,/240\/290/);assert.equal(etc.rows.find(r=>r[0]==='ETC')![1],'435');assert.equal(etc.rows.find(r=>r[0]==='EAC')![1],'—');assert.equal(evm.at(-1)!.rows.find(r=>r[0]==='EAC')![1],'725');
});
test('Quiz 11 crashing updates critical routes and cumulative direct cost',()=>{
 const s=solutionSteps(d.mapQuestions.find(q=>q.map===20&&q.caseTable)!);const last=s.at(-1)!;assert.match(last.substitution,/= 17$/);assert.deepEqual(last.rows.find(r=>r[0]==='CPTT'),['CPTT','880','—','380']);assert.equal(s[0].rows.find(r=>r[0]==='CPTT')![1],'500');
});
