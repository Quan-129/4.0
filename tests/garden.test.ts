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
 const tomorrow=plusDays(day,1);assert.equal(effortStatus(sample,[],never,day,plan).newTarget,20);
 for(const [n,days,target] of [[0,4,25],[10,4,23],[20,4,20],[40,3,20],[60,2,20]]){const s=effortStatus(sample,learn(n),never,tomorrow,plan);assert.equal(s.daysLeft,days);assert.equal(s.newTarget,target)}
 assert.equal(effortStatus(sample,learn(40),never,day,plan).daysLeft,3);
 const old=(l:typeof leaves[number])=>l===sample[99];assert.equal(effortStatus(sample,learn(40),old,day,plan).deadline,plan.deadline);
 const expired=effortStatus(sample,learn(10),never,plusDays(day,6),plan);assert.equal(expired.overdue,true);assert.equal(expired.newTarget,90);
});
test('daily credit requires distinct successful recall and incomplete new leaves remain queued',()=>{
 const rows=learn(1).slice(0,1),s=effortStatus(sample,rows,never,day,plan);
 assert.equal(s.newDone,0);assert.equal(s.percent,0);assert.equal(s.newPending[0],sample[0].id);
 const get=(l:typeof leaves[number])=>health(rows,l.id,day);
 const tasks=planEffortSession(sample,get,never,day,s,plan.pace);
 assert.equal(tasks[0].leafId,sample[0].id);assert.equal(tasks[0].kind,'game');assert.equal(tasks.filter(t=>t.kind==='grow').length,19);
 const repaired=adaptNewRecall(tasks,0,sample[0],false);assert.equal(repaired[1].kind,'water');assert.equal(repaired[2].kind,'game');
 const done=learn(20),repeated=[...done,...done.map((e,i)=>({...e,event_id:'repeat'+i}))];assert.equal(effortStatus(sample,repeated,never,day,plan).percent,100);
});
test('old review first, no duplicate recall credit, and plan updates are validated',()=>{
 const old=(l:typeof leaves[number])=>l===sample[99],get=(l:typeof leaves[number])=>health([],l.id,day,old(l));
 const s=effortStatus(sample,[],old,day,plan),tasks=planEffortSession(sample,get,never,day,s,plan.pace);assert.equal(tasks[0].leafId,sample[99].id);assert.equal(tasks[0].phase,'review');assert.equal(s.reviewTarget,1);
 const p=makeEffortPlan(day,2,99,2);assert.ok(validEffortPlan(p));assert.deepEqual(newerPlan(p,plan),p);assert.deepEqual(newerPlan(plan,p),p);assert.equal(validEffortPlan({...p,deadline:'2026-02-30'}),false);
});

test('forecast uses actual intervals, finishes the new quota and never writes events',()=>{
 const events:Event[]=[],s=effortStatus(sample,events,never,day,plan),rows=forecastWorkload(sample,events,never,day,s,7);
 assert.deepEqual(rows.map(r=>r.newCount),[20,20,20,20,20,0,0]);
 assert.deepEqual(rows.map(r=>r.reviewCount),[0,20,20,20,40,40,20]);
 assert.equal(rows[6].day,plusDays(day,6));assert.equal(events.length,0);
 const slow=makeEffortPlan(day,10,100,2);assert.equal(forecastWorkload(sample,events,never,day,effortStatus(sample,events,never,day,slow))[0].newCount,10);
});
test('forecast today shows only unmet work, includes unverified new leaves and respects real recall due dates',()=>{
 const events=learn(10),s=effortStatus(sample,events,never,day,plan),rows=forecastWorkload(sample,events,never,day,s,15);
 assert.equal(rows[0].newCount,10);assert.equal(rows[1].reviewCount,20);assert.equal(rows.reduce((n,r)=>n+r.newCount,0),90);
 const old=(l:typeof leaves[number])=>l===sample[99];
 const historical:Event[]=[{user_id:'a',event_id:'old1',leaf_id:sample[99].id,kind:'correct',day:plusDays(day,-1),created_at:plusDays(day,-1)+'T12:00:00Z'}];
 const withOld=forecastWorkload(sample,historical,old,day,effortStatus(sample,historical,old,day,plan),7);
 assert.equal(withOld[0].reviewCount,1);assert.equal(withOld[3].reviewCount,21);
 const incomplete=learn(1).slice(0,1);
 assert.equal(forecastWorkload(sample,incomplete,never,day,effortStatus(sample,incomplete,never,day,plan))[0].newCount,20);
});

test('default forecast matches remaining calendar study days and ends at the adaptive deadline',()=>{
 for(const days of [1,3,5,15]){const p=makeEffortPlan(day,days,100,2),s=effortStatus(sample,[],never,day,p),rows=forecastWorkload(sample,[],never,day,s);
 assert.equal(rows.length,s.daysLeft);assert.equal(rows[0].day,day);assert.equal(rows.at(-1)?.day,s.deadline);assert.equal(rows.reduce((n,r)=>n+r.newCount,0),100)}
 const completed=learn(20),s=effortStatus(sample,completed,never,day,plan),rows=forecastWorkload(sample,completed,never,day,s);assert.equal(s.daysLeft,4);assert.equal(rows.length,4);assert.equal(rows[0].day,plusDays(day,1));assert.equal(rows.at(-1)?.day,s.deadline);assert.equal(rows[0].reviewCount,20);
 const fast=learn(40),a=effortStatus(sample,fast,never,day,plan);assert.equal(forecastWorkload(sample,fast,never,day,a).length,3);
 const all=learn(100),done=effortStatus(sample,all,never,day,plan);assert.equal(done.daysLeft,0);assert.deepEqual(forecastWorkload(sample,all,never,day,done),[]);
 const review=effortStatus(sample,[],()=>true,day,plan),only=forecastWorkload(sample,[],()=>true,day,review);assert.equal(review.daysLeft,0);assert.equal(only.length,1);assert.equal(only[0].reviewCount,100);assert.equal(only[0].newCount,0);
});
