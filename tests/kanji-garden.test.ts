import test from 'node:test';
import assert from 'node:assert/strict';
import {buildKanjiGarden,lessonCounts,wordId,kanjiTiles} from '../apps/web/src/kanji-garden-domain.ts';
import {fixturePacks} from './kanji-garden-fixture.mjs';
import {makeEffortPlan} from '../apps/web/src/garden-effort-domain.ts';
test('16 source lessons, 239 leaves and 956 distinct tasks; exact group mapping',()=>{
 const {maps,words,domain:d}=buildKanjiGarden(fixturePacks());assert.equal(maps.length,16);assert.equal(words.length,239);assert.equal(d.mapQuestionCount,956);assert.deepEqual(maps.map(m=>m.words.length),lessonCounts);assert.equal(new Set(d.mapQuestions.map(q=>q.id)).size,956);assert.equal(d.mapQuestions.filter(q=>q.textAnswers||q.numeric).length,0);assert.equal(d.mapKnowledgeNodes.filter(n=>n.id.split('.').length===3).length,239);
 for(const q of d.mapQuestions){assert.equal(new Set(q.options).size,4);assert.equal(d.mapQuestionNodes[q.id].length,1);assert.deepEqual(d.mapOptionOrder(q,42).sort(),[0,1,2,3])}
 const w=words[0];assert.equal(wordId(w,0),'N2KANJI:1-k60-1-1:0');const tiles=kanjiTiles(w,words);for(const c of new Set(Array.from(w.item.jp)))assert.ok(tiles.filter(t=>t.c===c).length>=Array.from(w.item.jp).filter(x=>x===c).length);
 assert.throws(()=>buildKanjiGarden(fixturePacks().slice(0,6)));const broken=fixturePacks();broken[0].groups[0].items[0].hanviet='';assert.throws(()=>buildKanjiGarden(broken));
});
test('four fields light one leaf; review and daily effort remain separate',()=>{
 const {domain:d,words}=buildKanjiGarden(fixturePacks());const day='2026-12-14',plan=makeEffortPlan(day,5,956,0,'quick');
 const events=[0,1,2,3].map((f)=>({user_id:'test',event_id:'event-'+f,leaf_id:wordId(words[0],f),kind:'correct' as const,day,created_at:day+'T12:00:00Z'}));
 const leaf=d.mapQuestionNodes[events[0].leaf_id][0];assert.equal(d.mapNodeProgress(d.mapProgress(events.slice(0,3),day).h,day).find(n=>n.id===leaf)?.complete,false);assert.equal(d.mapNodeProgress(d.mapProgress(events,day).h,day).find(n=>n.id===leaf)?.complete,true);
 assert.equal(d.mapDayPlan([],day,plan,'quick').target,192);assert.equal(d.mapProgress(events,'2026-12-15').due,4);
 const fail={...events[3],event_id:'late',kind:'wrong' as const,created_at:day+'T13:00:00Z'};assert.equal(d.mapNodeProgress(d.mapProgress([...events,fail],day).h,day).find(n=>n.id===leaf)?.complete,false);
});

import {startGuided,advanceGuided,guidedPercent} from '../apps/web/src/kanji-guided-flow.ts';
test('guided lesson automatically visits all five stages, retries mistakes without inflating progress',()=>{
 let s=startGuided(3);assert.deepEqual(s.queue,[0,1,2]);assert.equal(s.step,1);assert.equal(guidedPercent(s),0);
 s=advanceGuided(s,false);assert.deepEqual(s.queue,[1,2,0]);assert.equal(guidedPercent(s),0);
 for(let j=0;j<3;j++)s=advanceGuided(s);assert.equal(s.step,2);assert.deepEqual(s.queue,[0,1,2]);assert.equal(guidedPercent(s),20);
 for(let j=0;j<12;j++)s=advanceGuided(s);assert.equal(s.step,6);assert.equal(guidedPercent(s),100);assert.deepEqual(s.queue,[]);assert.deepEqual(advanceGuided(s),s)
});
