import test from 'node:test';
import assert from 'node:assert/strict';
import {leaves,health,dayKey,plusDays,planSession,planReviewRound,gameFor,type Event} from '../apps/web/src/garden-domain.ts';
import {clusters} from '../apps/web/src/sp1037-shadowing-domain.ts';
const day='2026-12-13',id=leaves[0].id;
const e=(kind:Event['kind'],d=day,n=1):Event=>({user_id:'a',event_id:String(n),leaf_id:id,kind,day:d,created_at:d+'T12:00:00Z'});
test('only 11.x new passages, stable IDs, no duplicate reviews, real chapter hierarchy',()=>{assert.equal(leaves.length,175);assert.equal(new Set(leaves.map(l=>l.id)).size,175);assert.ok(leaves.every(l=>l.cluster.day>=111&&l.cluster.day<=120&&!l.cluster.reviewOf));assert.deepEqual([...new Set(leaves.map(l=>l.chapter))],[1,2,3,4,5,6]);assert.equal(leaves.length,clusters.filter(c=>!c.reviewOf).reduce((s,c)=>s+c.parts.length,0));});
test('growing and watering cannot prove recall; independent correct days and decay',()=>{assert.equal(health([],id,day).grown,false);assert.equal(health([],id,day,true).level,0);const rows=[e('grow'),e('water',day,2),e('correct',day,3),e('correct',day,4)];assert.equal(health(rows,id,day).level,1);assert.equal(health(rows,id,day).due,'2026-12-14');assert.equal(health(rows,id,'2026-12-18').label,'Cần củng cố');rows.push(e('correct','2026-12-14',5));assert.equal(health(rows,id,'2026-12-14').level,2);assert.equal(health(rows,id,'2026-12-14').due,'2026-12-17');rows.push(e('wrong','2026-12-15',6));assert.equal(health(rows,id,'2026-12-15').weak,true);assert.equal(plusDays('2026-12-31',1),'2027-01-01');assert.equal(dayKey(new Date('2026-12-12T17:01:00Z')),day);});
test('quick play has bounded unique tasks, new game follows its growth, reviews only seen',()=>{const get=(l:typeof leaves[number])=>health([],l.id,day,l.index===0);const tasks=planSession(leaves,get,()=>false,day,()=>.3);assert.equal(new Set(tasks.map(t=>t.id)).size,tasks.length);assert.ok(tasks.filter(t=>t.kind==='water').every(t=>get(leaves.find(l=>l.id===t.leafId)!).grown));for(const t of tasks.filter(t=>t.kind==='game'))if(!get(leaves.find(l=>l.id===t.leafId)!).grown)assert.ok(tasks.findIndex(x=>x.kind==='grow'&&x.leafId===t.leafId)<tasks.indexOf(t));assert.equal(tasks.filter(t=>t.kind==='grow').length,6);});
test('all 175 leaves generate answerable source-linked game variants; five actual game kinds',()=>{const kinds=new Set();for(const l of leaves)for(let v=0;v<5;v++){const g=gameFor(l,v);kinds.add(g.kind);assert.ok(g.explanation===l.part.text);assert.ok(g.answers.length);assert.ok(g.answers.every(a=>a>=0&&a<(g.options.length||g.items.length)));if(g.kind==='match'||g.kind==='sort')assert.equal(new Set(g.options).size,g.options.length);if(g.kind==='choice')assert.equal(new Set(g.options).size,g.options.length);}assert.equal(kinds.size,5);});

test('daily starts with all assigned old recall games, then new growth; recently consolidated leaves can be skipped',()=>{
 const seen=leaves.slice(0,9),get=(l:typeof leaves[number])=>({...health([],l.id,day,seen.includes(l)),weak:l===seen[3]});
 const tasks=planSession(leaves,get,l=>l===seen[1],day,()=>.3,l=>l===seen[0]);const boundary=tasks.findIndex(t=>t.phase==='new');
 assert.equal(boundary,4);assert.equal(tasks[0].leafId,seen[3].id);assert.ok(tasks.slice(0,boundary).every(t=>t.kind==='game'&&t.phase==='review'&&seen.some(l=>l.id===t.leafId)&&t.leafId!==seen[0].id));assert.ok(tasks.slice(boundary).every(t=>t.phase==='new'));assert.equal(tasks[boundary].kind,'grow');
});
test('unlimited review starts with games, prioritizes weak learned leaves, covers each once before rotating',()=>{
 const seen=leaves.slice(0,4),get=(l:typeof leaves[number])=>({...health([],l.id,day,seen.includes(l)),weak:l===seen[2],level:l===seen[0]?5:0,due:l===seen[0]?'2027-01-01':null});
 const tasks=planReviewRound(leaves,get,()=>false,day,0);assert.equal(tasks.length,4);assert.equal(tasks[0].leafId,seen[2].id);assert.equal(tasks.at(-1)?.leafId,seen[0].id);assert.equal(new Set(tasks.map(t=>t.leafId)).size,4);assert.ok(tasks.every(t=>t.kind==='game'&&t.phase==='review'&&seen.some(l=>l.id===t.leafId)));assert.ok(planReviewRound(leaves,get,()=>false,day,1).every(t=>t.id.startsWith('r1:')));assert.deepEqual(planReviewRound(leaves,l=>health([],l.id,day),()=>false,day),[]);
});
test('review game variants rotate and preserve actual timeline questions',()=>{
 const get=(l:typeof leaves[number])=>health([],l.id,day,true);const a=planReviewRound(leaves,get,()=>false,day,0),b=planReviewRound(leaves,get,()=>false,day,1);
 assert.equal(a.length,leaves.length);for(let i=0;i<a.length;i++){assert.notEqual(a[i].variant,b[i].variant);const g=gameFor(leaves.find(l=>l.id===a[i].leafId)!,2);if(g.kind==='order')assert.ok(g.items.every(item=>!item.includes(' — ')));}
});

import {visualThresholds,visualAnchors} from '../apps/web/src/garden-visual-domain.ts';
test('all 175 visual anchor sets are source-aligned; each threshold corresponds to its actual phrase or completion',()=>{assert.equal(Object.keys(visualAnchors).length,leaves.length);for(const leaf of leaves){const anchors=visualAnchors[leaf.id.replace(/^SP1037:/,'')];assert.equal(anchors.length,leaf.part.visual.length);const thresholds=visualThresholds(leaf.id,leaf.part);const text=leaf.part.text.normalize('NFC').toLocaleLowerCase('vi');const chars=Array.from(text);for(let i=0;i<anchors.length;i++){assert.ok(thresholds[i]>0&&thresholds[i]<=chars.length);if(anchors[i]===null)assert.equal(thresholds[i],chars.length);else assert.ok(chars.slice(0,thresholds[i]).join('').endsWith(anchors[i]!.normalize('NFC').toLocaleLowerCase('vi')));}}});

import {dailyEffort,reconcileQueue,recentlyConsolidated,type Task} from '../apps/web/src/garden-domain.ts';
test('daily effort grows past 100 percent without counting wrong, skip, same-kind immediate repeats or previous days',()=>{
 const rows:Event[]=Array.from({length:50},(_,i)=>({...e('water',day,i+1),leaf_id:leaves[i].id}));
 rows.push({...rows[0],event_id:'repeat'},{...e('wrong'),event_id:'wrong'},e('correct','2026-12-12'));
 assert.deepEqual(dailyEffort(rows,day),{units:50,percent:250,cycle:3,fill:50});
 assert.deepEqual(dailyEffort(rows.slice(0,20),day),{units:20,percent:100,cycle:1,fill:100});
 assert.equal(dailyEffort(rows,'2026-12-14').percent,0);
});
test('reconcile pending cross-mode work without touching finished activities or replacing failed recall',()=>{
 const tasks:Task[]=[{kind:'water',id:'w',leafId:id},{kind:'game',id:'g',leafId:id},{kind:'grow',id:'n',leafId:leaves[1].id}];
 const correct=e('correct');const since=Date.parse(day+'T11:00:00Z');
 assert.deepEqual(reconcileQueue(tasks,1,[correct],since,()=>false).map(t=>t.id),['w','n']);
 assert.deepEqual(reconcileQueue(tasks,1,[correct],since,()=>false,true).map(t=>t.id),['w','g','n']);
 assert.deepEqual(reconcileQueue(tasks,1,[correct,{...e('wrong'),created_at:day+'T12:01:00Z'}],since,()=>false).map(t=>t.id),['w','g','n']);
 assert.equal(recentlyConsolidated([correct],id,Date.parse(day+'T12:20:00Z')),true);
});

import {adaptRecall,upgradeQueue} from '../apps/web/src/garden-domain.ts';
test('wrong recall inserts typing and a different delayed retry before the new block; strong correct needs no typing',()=>{
 const seen=leaves.slice(0,5),get=(l:typeof leaves[number])=>health([],l.id,day,seen.includes(l));const tasks=planSession(leaves,get,()=>false,day,()=>.8),l=leaves.find(x=>x.id===tasks[0].leafId)!;
 assert.deepEqual(adaptRecall(tasks,0,l,true,false),tasks);
 const repaired=adaptRecall(tasks,0,l,false,false),retry=repaired.findIndex(t=>t.id.endsWith(':retry'));
 assert.equal(repaired[1].kind,'water');assert.equal(repaired[1].leafId,l.id);assert.equal(retry,5);assert.ok(retry<repaired.findIndex(t=>t.phase==='new'));assert.notEqual(gameFor(l,repaired[retry].variant!).kind,gameFor(l,tasks[0].variant!).kind);assert.equal(new Set(repaired.map(t=>t.id)).size,repaired.length);
 const checked=adaptRecall(tasks,0,l,true,true);assert.ok(checked.some(t=>t.id.endsWith(':retry')));assert.ok(!checked.some(t=>t.kind==='water'));assert.deepEqual(adaptRecall(repaired,retry,l,true,true),repaired);
 const exhausted=[{...tasks[0],attempt:3}];assert.deepEqual(adaptRecall(exhausted,0,l,false,true),exhausted);
});
test('existing sessions keep current activity and move remaining old recall ahead of new learning',()=>{
 const legacy:Task[]=[{kind:'game',id:'current',leafId:leaves[0].id},{kind:'grow',id:'new',leafId:leaves[1].id},{kind:'game',id:'new-game',leafId:leaves[1].id},{kind:'water',id:'old-water',leafId:leaves[2].id},{kind:'game',id:'old-game',leafId:leaves[2].id}];
 const queue=upgradeQueue(legacy,0);assert.deepEqual(queue.map(t=>t.id),['current','old-game','new','new-game']);assert.deepEqual(queue.map(t=>t.phase),['review','review','new','new']);
});

test('day 11.5 adds 15 new leaves with unique stable IDs and no implicit progress',()=>{const fresh=leaves.filter(l=>l.cluster.day===115);assert.equal(fresh.length,15);assert.equal(new Set(fresh.map(l=>l.cluster.id)).size,5);assert.ok(fresh.every(l=>l.chapter===3&&!health([],l.id,day).grown));assert.ok(fresh.every(l=>l.part.sourceSlides.every(n=>n>=143&&n<=176)));assert.ok(fresh.every(l=>gameFor(l,4).options.length===4));const old=leaves.filter(l=>l.cluster.day<115);const get=(l:typeof leaves[number])=>health([],l.id,day,old.includes(l));assert.ok(planReviewRound(leaves,get,()=>false,day).every(t=>old.some(l=>l.id===t.leafId)));const tasks=planSession(leaves,get,()=>false,day,()=>.3);assert.equal(tasks.find(t=>t.kind==='grow')?.leafId,'SP1037:26:0');});

test('day 11.6 adds 15 chapter 4 leaves with stable IDs, new recall choices, and independent progress',()=>{const fresh=leaves.filter(l=>l.cluster.day===116);assert.equal(fresh.length,15);assert.equal(new Set(fresh.map(l=>l.cluster.id)).size,5);assert.ok(fresh.every(l=>l.chapter===4&&!health([],l.id,day).grown));assert.ok(fresh.every(l=>l.part.sourceSlides.every(n=>n>=177&&n<=195||n===227||n===228)));assert.ok(fresh.every(l=>gameFor(l,4).options.length===4));const old=leaves.filter(l=>l.cluster.day<116),get=(l:typeof leaves[number])=>health([],l.id,day,old.includes(l));assert.ok(planReviewRound(leaves,get,()=>false,day).every(t=>old.some(l=>l.id===t.leafId)));assert.equal(planSession(leaves,get,()=>false,day,()=>.3).find(t=>t.kind==='grow')?.leafId,'SP1037:33:0');});

test('day 11.7 adds 19 chapter 4 leaves with source-linked games and preserves old progress',()=>{const fresh=leaves.filter(l=>l.cluster.day===117);assert.equal(fresh.length,19);assert.equal(new Set(fresh.map(l=>l.cluster.id)).size,6);assert.ok(fresh.every(l=>l.chapter===4&&!health([],l.id,day).grown));assert.ok(fresh.every(l=>l.part.sourceSlides.every(n=>n>=198&&n<=232)));assert.ok(fresh.every(l=>gameFor(l,4).options.length===4));const old=leaves.filter(l=>l.cluster.day<117),get=(l:typeof leaves[number])=>health([],l.id,day,old.includes(l));assert.ok(planReviewRound(leaves,get,()=>false,day).every(t=>old.some(l=>l.id===t.leafId)));assert.equal(planSession(leaves,get,()=>false,day,()=>.3).find(t=>t.kind==='grow')?.leafId,'SP1037:40:0');});

test('day 11.8 adds 30 chapter 5 leaves, all with source-linked games and no implicit progress',()=>{const fresh=leaves.filter(l=>l.cluster.day===118);assert.equal(fresh.length,30);assert.equal(new Set(fresh.map(l=>l.cluster.id)).size,9);assert.ok(fresh.every(l=>l.chapter===5&&!health([],l.id,day).grown));assert.ok(fresh.every(l=>l.part.sourceSlides.every(n=>n>=233&&n<=299)));assert.ok(fresh.every(l=>gameFor(l,4).options.length===4));const old=leaves.filter(l=>l.cluster.day<118),get=(l:typeof leaves[number])=>health([],l.id,day,old.includes(l));assert.ok(planReviewRound(leaves,get,()=>false,day).every(t=>old.some(l=>l.id===t.leafId)));assert.equal(planSession(leaves,get,()=>false,day,()=>.3).find(t=>t.kind==='grow')?.leafId,'SP1037:49:0');});

test('day 11.9 adds 21 chapter 6 leaves and preserves all earlier progress',()=>{const fresh=leaves.filter(l=>l.cluster.day===119);assert.equal(fresh.length,21);assert.equal(new Set(fresh.map(l=>l.cluster.id)).size,7);assert.ok(fresh.every(l=>l.chapter===6&&!health([],l.id,day).grown));assert.ok(fresh.every(l=>l.part.sourceSlides.every(n=>n>=300&&n<=316||n>=350&&n<=362)));assert.ok(fresh.every(l=>gameFor(l,4).options.length===4));const old=leaves.filter(l=>l.cluster.day<119),get=(l:typeof leaves[number])=>health([],l.id,day,old.includes(l));assert.ok(planReviewRound(leaves,get,()=>false,day).every(t=>old.some(l=>l.id===t.leafId)));assert.equal(planSession(leaves,get,()=>false,day,()=>.3).find(t=>t.kind==='grow')?.leafId,'SP1037:61:0');});

test('day 11.10 completes the tree with 20 chapter 6 ethics leaves and preserves old progress',()=>{const fresh=leaves.filter(l=>l.cluster.day===120);assert.equal(fresh.length,20);assert.equal(new Set(fresh.map(l=>l.cluster.id)).size,7);assert.ok(fresh.every(l=>l.chapter===6&&!health([],l.id,day).grown));assert.ok(fresh.every(l=>l.part.sourceSlides.every(n=>n>=317&&n<=349||n===362)));assert.ok(fresh.every(l=>gameFor(l,4).options.length===4));const old=leaves.filter(l=>l.cluster.day<120),get=(l:typeof leaves[number])=>health([],l.id,day,old.includes(l));assert.ok(planReviewRound(leaves,get,()=>false,day).every(t=>old.some(l=>l.id===t.leafId)));assert.equal(planSession(leaves,get,()=>false,day,()=>.3).find(t=>t.kind==='grow')?.leafId,'SP1037:71:0');assert.deepEqual([...new Set(leaves.map(l=>l.cluster.day))],[111,112,113,114,115,116,117,118,119,120]);});

import {makeEffortPlan,effortStatus,planEffortSession,adaptNewRecall,validEffortPlan,newerPlan,forecastWorkload} from '../apps/web/src/garden-effort-domain.ts';
const sample=leaves.slice(0,100),never=()=>false,plan=makeEffortPlan(day,5,100,1);
const learn=(n:number,d=day):Event[]=>sample.slice(0,n).flatMap((l,i)=>['grow','correct'].map((kind,j)=>({user_id:'a',event_id:i+':'+j,leaf_id:l.id,kind:kind as Event['kind'],day:d,created_at:d+'T12:0'+j+':00Z'})));
test('effort deadline counts calendar days and accelerates only for verified surplus',()=>{
 const tomorrow=plusDays(day,1),initial=effortStatus(sample,[],never,day,plan);
 assert.ok(initial.newTarget>0);
 const threshold=Math.max(initial.newTarget,initial.baselineNewTarget);
 for(const n of [0,10,20,threshold,threshold+plan.pace-1,threshold+plan.pace,threshold+2*plan.pace].filter(n=>n<100)){
  const earned=Math.min(4,Math.max(0,Math.floor((n-threshold)/plan.pace)));
  const deadline=plusDays(plan.deadline,-earned);
  const sameDay=effortStatus(sample,learn(n),never,day,plan),s=effortStatus(sample,learn(n),never,tomorrow,plan);
  assert.equal(sameDay.deadline,deadline);assert.equal(s.deadline,deadline);
  assert.equal(s.daysLeft,Math.max(1,4-earned));assert.equal(s.baselineNewTarget,Math.ceil((100-n)/Math.max(1,4-earned)));
  assert.ok(s.newTarget>=0&&s.newTarget<=100-n);
 }
 assert.ok(threshold+plan.pace<100,'fixture must exercise actual acceleration');
 const old=(l:typeof leaves[number])=>l===sample[99];assert.equal(effortStatus(sample,learn(40),old,day,plan).deadline,plan.deadline);
 const expired=effortStatus(sample,learn(10),never,plusDays(day,6),plan);assert.equal(expired.overdue,true);assert.equal(expired.newTarget,90);
});
test('daily credit requires distinct successful recall and incomplete new leaves remain queued',()=>{
 const rows=learn(1).slice(0,1),s=effortStatus(sample,rows,never,day,plan);
 assert.equal(s.newDone,0);assert.equal(s.percent,0);assert.equal(s.newPending[0],sample[0].id);
 const get=(l:typeof leaves[number])=>health(rows,l.id,day);
 const tasks=planEffortSession(sample,get,never,day,s,plan.pace);
 assert.equal(tasks[0].leafId,sample[0].id);assert.equal(tasks[0].kind,'game');assert.equal(tasks.filter(t=>t.kind==='grow').length,Math.max(0,s.newTarget-1));
 const repaired=adaptNewRecall(tasks,0,sample[0],false);assert.equal(repaired[1].kind,'water');assert.equal(repaired[2].kind,'game');
 const done=learn(s.newTarget),repeated=[...done,...done.map((e,i)=>({...e,event_id:'repeat'+i}))];assert.equal(effortStatus(sample,repeated,never,day,plan).percent,100);
});
test('old review first, no duplicate recall credit, and plan updates are validated',()=>{
 const old=(l:typeof leaves[number])=>l===sample[99],get=(l:typeof leaves[number])=>health([],l.id,day,old(l));
 const s=effortStatus(sample,[],old,day,plan),tasks=planEffortSession(sample,get,never,day,s,plan.pace);assert.equal(tasks[0].leafId,sample[99].id);assert.equal(tasks[0].phase,'review');assert.equal(s.reviewTarget,1);
 const p=makeEffortPlan(day,2,99,2);assert.ok(validEffortPlan(p));assert.deepEqual(newerPlan(p,plan),p);assert.deepEqual(newerPlan(plan,p),p);assert.equal(validEffortPlan({...p,deadline:'2026-02-30'}),false);
});

test('forecast uses actual intervals, finishes the new quota and never writes events',()=>{
 const events:Event[]=[],s=effortStatus(sample,events,never,day,plan),rows=forecastWorkload(sample,events,never,day,s,7);
 assert.equal(rows.reduce((n,r)=>n+r.newCount,0),100);assert.ok(rows.slice(5).every(r=>r.newCount===0));assert.equal(rows[0].newCount,s.newTarget);assert.equal(rows[1].reviewCount,rows[0].newCount);
 assert.equal(rows[6].day,plusDays(day,6));assert.equal(events.length,0);
 const slow=makeEffortPlan(day,10,100,2);assert.equal(forecastWorkload(sample,events,never,day,effortStatus(sample,events,never,day,slow)).length,10);
});
test('forecast today shows only unmet work, includes unverified new leaves and respects real recall due dates',()=>{
 const events=learn(10),s=effortStatus(sample,events,never,day,plan),rows=forecastWorkload(sample,events,never,day,s,15);
 assert.equal(rows[0].newCount,Math.max(0,s.newTarget-10));assert.equal(rows[1].reviewCount,10+rows[0].newCount);assert.equal(rows.reduce((n,r)=>n+r.newCount,0),90);
 const old=(l:typeof leaves[number])=>l===sample[99];
 const historical:Event[]=[{user_id:'a',event_id:'old1',leaf_id:sample[99].id,kind:'correct',day:plusDays(day,-1),created_at:plusDays(day,-1)+'T12:00:00Z'}];
 const withOld=forecastWorkload(sample,historical,old,day,effortStatus(sample,historical,old,day,plan),7);
 assert.equal(withOld[0].reviewCount,1);assert.ok(withOld[3].reviewCount>=1);
 const incomplete=learn(1).slice(0,1);
 const partial=effortStatus(sample,incomplete,never,day,plan);assert.equal(forecastWorkload(sample,incomplete,never,day,partial)[0].newCount,Math.max(1,partial.newTarget));
});

test('default forecast matches remaining calendar study days and ends at the adaptive deadline',()=>{
 for(const days of [1,3,5,15]){const p=makeEffortPlan(day,days,100,2),s=effortStatus(sample,[],never,day,p),rows=forecastWorkload(sample,[],never,day,s);
 assert.equal(rows.length,s.daysLeft);assert.equal(rows[0].day,day);assert.equal(rows.at(-1)?.day,s.deadline);assert.equal(rows.reduce((n,r)=>n+r.newCount,0),100)}
 const completed=learn(effortStatus(sample,[],never,day,plan).newTarget),s=effortStatus(sample,completed,never,day,plan),rows=forecastWorkload(sample,completed,never,day,s);assert.equal(s.daysLeft,4);assert.equal(rows.length,4);assert.equal(rows[0].day,plusDays(day,1));assert.equal(rows.at(-1)?.day,s.deadline);assert.equal(rows[0].reviewCount,s.newDone);
 const fast=learn(40),a=effortStatus(sample,fast,never,day,plan);assert.equal(forecastWorkload(sample,fast,never,day,a).length,a.daysLeft);
 const all=learn(100),done=effortStatus(sample,all,never,day,plan);assert.equal(done.daysLeft,0);assert.deepEqual(forecastWorkload(sample,all,never,day,done),[]);
 const review=effortStatus(sample,[],()=>true,day,plan),only=forecastWorkload(sample,[],()=>true,day,review);assert.equal(review.daysLeft,0);assert.equal(only.length,1);assert.equal(only[0].reviewCount,100);assert.equal(only[0].newCount,0);
});

import {balanceSchedule,reviewWeight} from '../apps/web/src/garden-balance-domain.ts';
test('balanced schedule conserves new material, respects mandatory recall, and reduces weighted peak',()=>{
 const ids=leaves.slice(0,175),old=ids.slice(0,55);
 const input=ids.map(l=>({id:l.id,health:health([],l.id,day,old.includes(l))}));
 const rows=balanceSchedule(input,day,5);
 assert.equal(rows.reduce((n,r)=>n+r.newCount,0),120);
 assert.ok(old.every(l=>rows[0].reviewIds.includes(l.id)));
 assert.ok(rows.every(r=>new Set(r.reviewIds).size===r.reviewIds.length&&r.work===3*r.newCount+r.reviewCost));
 // Uniform 24 new/day creates a 110 + 72 initial load and later cohorts.
 assert.ok(Math.max(...rows.map(r=>r.work))<182);
 assert.ok(rows.every(r=>r.newCount<=42));assert.ok(rows.at(-1)!.newCount<=24);
 assert.ok(rows.slice(0,-1).reduce((n,r)=>n+r.newCount,0)>=96);
 assert.deepEqual(balanceSchedule(input,day,5),rows);
 assert.equal(reviewWeight({weak:true,level:4}),2);assert.equal(reviewWeight({weak:false,level:4}),1);
 const s=effortStatus(ids,[],l=>old.includes(l),day,makeEffortPlan(day,5,120,1));
 const tasks=planEffortSession(ids,l=>health([],l.id,day,old.includes(l)),never,day,s,24);
 const chart=forecastWorkload(ids,[],l=>old.includes(l),day,s);
 assert.equal(tasks.filter(t=>t.kind==='grow').length,chart[0].newCount);
 assert.equal(tasks.filter(t=>t.kind==='game'&&t.phase==='review').length,chart[0].reviewCount);
 assert.equal(chart.reduce((n,r)=>n+r.newCount,0),120);
 assert.ok(Math.max(...chart.map(r=>r.work))<182);
 assert.ok(chart.at(-1)!.newCount<=24);
 assert.equal(chart[0].reviewCount,55);
 // Partially grown leaves remain part of today's quota and appear once.
 const pending:Event[]=[{user_id:'a',event_id:'pending',leaf_id:ids[55].id,kind:'grow',day,created_at:day+'T12:00:00Z'}];
 const partial=effortStatus(ids,pending,l=>old.includes(l),day,makeEffortPlan(day,5,120,1));
 const partialTasks=planEffortSession(ids,l=>health(pending,l.id,day,old.includes(l)),never,day,partial,24);
 const partialChart=forecastWorkload(ids,pending,l=>old.includes(l),day,partial);
 const newGames=partialTasks.filter(t=>t.kind==='game'&&t.phase==='new');
 assert.equal(newGames.length,partialChart[0].newCount);
 assert.equal(new Set(newGames.map(t=>t.leafId)).size,newGames.length);
 assert.equal(partial.newTarget,s.newTarget);
});
test('strong leaves can advance but cannot miss due dates; all new leaves finish by deadline',()=>{
 const input=leaves.slice(0,50).map((l,i)=>({id:l.id,health:{...health([],l.id,day,i<30),level:i<30?3:0,weak:i===0,due:i<30?plusDays(day,2):null}}));
 const rows=balanceSchedule(input,day,5);assert.ok(rows[0].reviewIds.includes(input[0].id));
 for(const x of input.slice(1,30)){const first=rows.findIndex(r=>r.reviewIds.includes(x.id));assert.ok(first>=0&&first<=2)}
 assert.equal(rows.reduce((n,r)=>n+r.newCount,0),20);
});


test('three review intensities keep equal new quotas and preserve the actual due backlog',()=>{
 const ids=leaves.slice(0,175),old=ids.slice(0,55),legacy=(l:typeof leaves[number])=>old.includes(l);
 const prior=plusDays(day,-1),weak:Event={user_id:'a',event_id:'weak',leaf_id:old[54].id,kind:'wrong',day:prior,created_at:prior+'T12:00:00Z'};
 const rows=[weak],quick=makeEffortPlan(day,5,120,3,'quick'),recommended={...quick,reviewMode:'recommended' as const},intensive={...quick,reviewMode:'intensive' as const};
 assert.ok(validEffortPlan(quick));assert.equal(validEffortPlan({...quick,reviewMode:'unknown'}),false);
 for(const p of [quick,recommended,intensive]){
  const s=effortStatus(ids,rows,legacy,day,p),chart=forecastWorkload(ids,rows,legacy,day,s);
  assert.equal(s.newTarget,24);assert.equal(s.deadline,p.deadline);
  assert.deepEqual(chart.map(r=>r.newCount),[24,24,24,24,24]);
  const tasks=planEffortSession(ids,l=>health(rows,l.id,day,legacy(l)),never,day,s,p.pace);
  assert.equal(tasks.filter(t=>t.kind==='grow').length,24);
  assert.equal(tasks.filter(t=>t.phase==='review').length,chart[0].reviewCount);
 }
 const q=effortStatus(ids,rows,legacy,day,quick),r=effortStatus(ids,rows,legacy,day,recommended);
 assert.equal(q.reviewTarget,12);assert.equal(q.reviewDeferred,43);assert.ok(q.reviewIds.includes(weak.leaf_id));
 assert.equal(r.reviewTarget,55);assert.equal(r.reviewDeferred,0);
 assert.equal(rows.length,1);assert.ok(old.every(l=>health(rows,l.id,day,true).due===null||l.id===weak.leaf_id));
 const early=old.slice(0,10).flatMap(l=>[-4,-2].map((n,i)=>({user_id:'a',event_id:l.id+':early:'+i,leaf_id:l.id,kind:'correct' as const,day:plusDays(day,n),created_at:plusDays(day,n)+'T12:00:00Z'})));
 const due=effortStatus(ids,early,legacy,day,recommended),more=effortStatus(ids,early,legacy,day,intensive);
 assert.equal(due.reviewTarget,45);assert.equal(more.reviewTarget,55);assert.equal(more.newTarget,due.newTarget);
 assert.ok(early.every(e=>e.kind==='correct'));
});
test('extra learning redistributes the remaining quota without moving the chosen deadline',()=>{
 const p=makeEffortPlan(day,5,100,1,'quick'),events=learn(40),s=effortStatus(sample,events,never,day,p);
 assert.equal(s.deadline,p.deadline);assert.equal(s.newTarget,20);assert.equal(s.daysLeft,4);
 assert.deepEqual(forecastWorkload(sample,events,never,day,s).map(r=>r.newCount),[15,15,15,15]);
 const t=effortStatus(sample,events,never,plusDays(day,1),p);assert.equal(t.newTarget,15);assert.equal(t.deadline,p.deadline);
 const uneven=effortStatus(sample.slice(0,99),[],never,day,makeEffortPlan(day,5,99,2,'quick'));
 assert.deepEqual(forecastWorkload(sample.slice(0,99),[],never,day,uneven).map(r=>r.newCount),[20,20,20,20,19]);
});

import {gardenCurricula} from '../apps/web/src/garden-domain.ts';
import {clusters as legalSource} from '../apps/web/src/sp1007-shadowing-domain.ts';
test('SP1007 days 11.1–11.10 reuse exact source paragraphs, keep stable ordinals and omit review duplicates',()=>{
 const legal=gardenCurricula.SP1007.leaves;
 assert.equal(legal.length,164);assert.deepEqual(Array.from({length:6},(_,i)=>i+1).map(n=>legal.filter(l=>l.chapter===n).length),[30,38,51,34,5,6]);
 assert.deepEqual(Array.from({length:10},(_,i)=>111+i).map(d=>legal.filter(l=>l.cluster.day===d).length),[15,15,17,17,17,17,17,17,17,15]);
 assert.equal(legal.filter(l=>l.cluster.id<=12).length,64);
 assert.equal(new Set(legal.map(l=>l.id)).size,164);
 assert.ok(legal.every(l=>!leaves.some(x=>x.id===l.id)));
 for(const l of legal){const p=legalSource.find(c=>c.id===l.cluster.id)!.parts[l.index];assert.equal(l.part.text,p.text);assert.deepEqual(l.part.visual,p.visual);assert.deepEqual(l.part.axis,p.axis);assert.deepEqual(l.part.tree,p.tree);assert.deepEqual(l.part.tables,p.tables);assert.ok(l.part.sourceLabel?.includes('SP1007'));assert.ok(!/^(Ôn\s|Tổng ôn\s)/u.test(l.part.title));
  for(let v=0;v<5;v++){const g=gameFor(l,v);assert.equal(g.explanation,p.text);assert.ok(g.answers.length>0);assert.ok(g.answers.every(a=>a>=0&&a<(g.options.length||g.items.length)));if(g.kind==='choice')assert.equal(new Set(g.options).size,4);else if(g.kind==='match'||g.kind==='sort')assert.equal(new Set(g.options).size,g.options.length);}
 }
 const s=effortStatus(legal,[],never,day,makeEffortPlan(day,5,164,3,'quick'));
 const rows=forecastWorkload(legal,[],never,day,s);assert.deepEqual(rows.map(r=>r.newCount),[33,33,33,33,32]);assert.equal(rows.reduce((n,r)=>n+r.newCount,0),164);
 assert.ok(planEffortSession(legal,l=>health([],l.id,day),never,day,s,33).every(t=>t.leafId.startsWith('SP1007:')));
 const foreign=learn(10);assert.equal(effortStatus(legal,foreign,never,day,makeEffortPlan(day,5,164,3,'quick')).newDone,0);
});

test('SP1007 expansion preserves old leaf progress and adds only unlearned source material',()=>{
 const legal=gardenCurricula.SP1007.leaves,old=legal.filter(l=>l.cluster.id<=12),legacy=(l:typeof legal[number])=>old.includes(l);
 const plan=makeEffortPlan(day,5,64,1,'quick'),s=effortStatus(legal,[],legacy,day,plan);
 const chart=forecastWorkload(legal,[],legacy,day,s);
 assert.equal(chart.reduce((n,r)=>n+r.newCount,0),100);
 assert.deepEqual(chart.map(r=>r.newCount),[20,20,20,20,20]);
 assert.ok(legal.some(l=>l.part.tree)&&legal.some(l=>l.part.tables?.length));
 assert.ok(planEffortSession(legal,l=>health([],l.id,day,legacy(l)),never,day,s,13).filter(t=>t.kind==='grow').every(t=>!old.some(l=>l.id===t.leafId)));
});

test('SP1007 official six chapters preserve stable leaf IDs and source days',()=>{
 const c=gardenCurricula.SP1007,legal=c.leaves;
 assert.equal(c.titles.length,6);assert.match(c.titles[1],/phòng, chống tham nhũng/);
 const expected=legalSource.flatMap(cluster=>cluster.parts.flatMap((p,index)=>/^(Ôn\s|Tổng ôn\s)/u.test(p.title)?[]:['SP1007:'+cluster.id+':'+index])).sort();
 assert.deepEqual(legal.map(l=>l.id).sort(),expected);
 for(const [id,ch] of [[1,1],[6,1],[7,2],[12,2],[13,3],[21,3],[22,4],[27,4],[28,5],[29,6],[30,2]])assert.ok(legal.filter(l=>l.cluster.id===id).every(l=>l.chapter===ch));
 assert.ok(legal.every((l,i)=>i===0||legal[i-1].chapter<=l.chapter));
 const first=legal.find(l=>l.id==='SP1007:30:0')!;
 const events:Event[]=[{user_id:'a',event_id:'before-reorg',leaf_id:first.id,kind:'grow',day,created_at:day+'T12:00:00Z'}];
 assert.equal(health(events,first.id,day).grown,true);
 assert.equal(first.cluster.day,120);
});
