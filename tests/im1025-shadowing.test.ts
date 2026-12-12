import test from 'node:test';
import assert from 'node:assert/strict';
import {bai2,quiz08,variant,airFilter,airProgress,cueState,workload,isExercise,requiresContinue,exerciseBrief,exerciseAxisMax,schedule,clusters,clustersForDay,matches,visibleCount,segmentStarValue,starredSegments,dueReviews,type ShadowEvent} from '../apps/web/src/im1025-shadowing-domain.ts';
test('Bài 2: đối chiếu lời giải mục 06',()=>{const s=schedule(bai2);assert.equal(s.duration,22);assert.deepEqual(s.rows.filter(r=>r.sl===0).map(r=>r.id),['A','C','F','G']);assert.deepEqual(['B','D','E'].map(id=>s.rows.find(r=>r.id===id)?.sl),[3,1,6]);assert.deepEqual(s.rows.map(r=>[r.es,r.ef]),[[0,5],[0,3],[5,13],[5,12],[0,7],[13,17],[17,22]]);});
test('Quiz 08 đủ 10 đáp án số và bẫy',()=>{const s=schedule(quiz08),r=Object.fromEntries(s.rows.map(r=>[r.id,r]));assert.equal(s.duration,21);assert.equal(r.G.es,10);assert.equal(r.C.sl,1);assert.equal(s.rows.filter(r=>r.ef<=9).length,5);assert.deepEqual(s.rows.filter(r=>r.sl>0).map(r=>r.id),['A','C','D','F','G']);assert.equal(r.J.es,19);assert.equal(r.I.ef,19);assert.equal(r.F.sl,1);assert.equal(r.H.es,10);assert.equal(schedule(variant).duration,22);});
test('kiểm tra độc lập bằng liệt kê tuyến',()=>{for(const tasks of [bai2,quiz08,variant,airFilter]){function paths(id:string):number[]{const t=tasks.find(x=>x.id===id)!;return t.before.length?t.before.flatMap(b=>paths(b).map(v=>v+t.t)):[t.t];}const s=schedule(tasks);for(const r of s.rows)assert.equal(r.ef,Math.max(...paths(r.id)));assert.equal(s.duration,Math.max(...tasks.flatMap(t=>paths(t.id))));}});
test('mạng lỗi bị từ chối',()=>{assert.throws(()=>schedule([{id:'A',t:1,before:['A']} ]));assert.throws(()=>schedule([{id:'A',t:1,before:['B']} ]));});
test('pilot only, exact signs, visual cues, stable IDs',()=>{assert.equal(clustersForDay(111).length,7);assert.equal(clustersForDay(112).length,0);assert.equal(new Set(clusters.map(c=>c.id)).size,clusters.length);for(const c of clusters)for(const p of c.parts){assert.ok(p.source);assert.equal(visibleCount(p,''),0);assert.equal(visibleCount(p,p.text),p.visual.length);}assert.ok(matches('hoạch định'.normalize('NFD'),'hoạch định'));assert.equal(matches('EF=5-2','EF=5+2'),false);});
test('individual stars and review 1/3/7 beyond day 11.10',()=>{const c=clusters[5];const ev=(kind:ShadowEvent['kind'],value:number):ShadowEvent=>({user_id:'u',event_id:String(value)+kind,cluster_id:c.id,kind,value,studied_at:'2026-12-21T00:00:00Z'});assert.deepEqual([...starredSegments([ev('segment_star',segmentStarValue(8,true))],c)],[8]);assert.equal(dueReviews([ev('segment',8)],'2026-12-22T00:00:00Z').length,1);assert.equal(dueReviews([ev('segment',8)],'2026-12-28T00:00:00Z').length,3);});

test('slide 4-28, đường dài nhất 15 tuần, kiểm soát 4-30',()=>{const s=schedule(airFilter);assert.deepEqual(s.rows.map(r=>[r.es,r.ef]),[[0,2],[0,3],[2,4],[3,7],[4,8],[4,7],[8,13],[13,15]]);assert.equal(s.duration,15);assert.deepEqual(s.rows.filter(r=>r.sl===0).map(r=>r.id),['A','C','E','G','H']);assert.equal(airProgress.E,60);});
test('AON/Gantt hiện ES trước EF, không lộ kết quả thay đổi D/G/I/J trước khi gõ',()=>{const p=clusters.find(c=>c.id===11105)!.parts[1];const prefix=Array.from(p.text).slice(0,p.cues[0]).join('');let state=cueState(p,prefix);assert.ok(state.es.has('A'));assert.ok(!state.ef.has('A'));state=cueState(p,p.text);assert.ok(state.ef.has('A'));const v=clusters.find(c=>c.id===11106)!.parts.find(p=>p.title==='Thay đổi D')!;assert.ok(!cueState(v,'').ef.has('D'));assert.ok(!cueState(v,v.text).ef.has('I'));});

test('ngân sách 30 phút là ước tính, không phải điều kiện hoàn thành',()=>{const parts=clustersForDay(111).flatMap(c=>c.parts);const w=workload(parts);assert.equal(w.segments,parts.length);assert.equal(w.chars,parts.map(p=>Array.from(p.text.normalize('NFC')).length).reduce((a,b)=>a+b,0));assert.ok(workload(parts,240).minutes<workload(parts,120).minutes);assert.equal(workload([]).minutes,0);console.log('IM1025 workload:',JSON.stringify({segments:w.segments,chars:w.chars,at120:workload(parts,120).minutes,at180:w.minutes,at240:workload(parts,240).minutes}));});

test('theory fully visible from zero characters, exercise inputs readable but answer progressive',()=>{
 const theory=clusters.filter(c=>c.id<=11104).flatMap(c=>c.parts);
 for(const p of theory){assert.equal(isExercise(p),false);assert.equal(cueState(p,'').n,p.visual.length);assert.equal(requiresContinue(p),false);}
 const c=clusters.find(c=>c.id===11105)!;
 assert.ok(exerciseBrief(c.parts[0])?.question.includes('ES'));
 assert.equal(cueState(c.parts[0],'').n,c.parts[0].visual.length);
 assert.equal(cueState(c.parts[0],'').ef.size,0);
 assert.equal(requiresContinue(c.parts[1]),true);
 assert.equal(cueState(c.parts[1],'').n,0);
 assert.ok(exerciseAxisMax(bai2)>schedule(bai2).duration);
 const p=clusters.find(c=>c.id===11106)!.parts.find(p=>p.title==='Thay đổi D')!;
 const first=Array.from(p.text).slice(0,p.cues[0]).join('');
 assert.ok(cueState(p,first).ef.has('D'));assert.ok(!cueState(p,first).ef.has('G'));assert.ok(cueState(p,p.text).ef.has('G'));
});
