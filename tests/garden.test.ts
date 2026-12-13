import test from 'node:test';
import assert from 'node:assert/strict';
import {leaves,health,dayKey,plusDays,planSession,planReviewRound,gameFor,type Event} from '../apps/web/src/garden-domain.ts';
import {clusters} from '../apps/web/src/sp1037-shadowing-domain.ts';
const day='2026-12-13',id=leaves[0].id;
const e=(kind:Event['kind'],d=day,n=1):Event=>({user_id:'a',event_id:String(n),leaf_id:id,kind,day:d,created_at:d+'T12:00:00Z'});
test('only 11.x new passages, stable IDs, no duplicate reviews, real chapter hierarchy',()=>{assert.equal(leaves.length,55);assert.equal(new Set(leaves.map(l=>l.id)).size,55);assert.ok(leaves.every(l=>l.cluster.day>=111&&l.cluster.day<=114&&!l.cluster.reviewOf));assert.deepEqual([...new Set(leaves.map(l=>l.chapter))],[1,2,3]);assert.equal(leaves.length,clusters.filter(c=>!c.reviewOf).reduce((s,c)=>s+c.parts.length,0));});
test('growing and watering cannot prove recall; independent correct days and decay',()=>{assert.equal(health([],id,day).grown,false);assert.equal(health([],id,day,true).level,0);const rows=[e('grow'),e('water',day,2),e('correct',day,3),e('correct',day,4)];assert.equal(health(rows,id,day).level,1);assert.equal(health(rows,id,day).due,'2026-12-14');assert.equal(health(rows,id,'2026-12-18').label,'Cần củng cố');rows.push(e('correct','2026-12-14',5));assert.equal(health(rows,id,'2026-12-14').level,2);assert.equal(health(rows,id,'2026-12-14').due,'2026-12-17');rows.push(e('wrong','2026-12-15',6));assert.equal(health(rows,id,'2026-12-15').weak,true);assert.equal(plusDays('2026-12-31',1),'2027-01-01');assert.equal(dayKey(new Date('2026-12-12T17:01:00Z')),day);});
test('quick play has bounded unique tasks, new game follows its growth, reviews only seen',()=>{const get=(l:typeof leaves[number])=>health([],l.id,day,l.index===0);const tasks=planSession(leaves,get,()=>false,day,()=>.3);assert.equal(new Set(tasks.map(t=>t.id)).size,tasks.length);assert.ok(tasks.filter(t=>t.kind==='water').every(t=>get(leaves.find(l=>l.id===t.leafId)!).grown));for(const t of tasks.filter(t=>t.kind==='game'))if(!get(leaves.find(l=>l.id===t.leafId)!).grown)assert.ok(tasks.findIndex(x=>x.kind==='grow'&&x.leafId===t.leafId)<tasks.indexOf(t));assert.equal(tasks.filter(t=>t.kind==='grow').length,6);});
test('all 55 leaves generate answerable source-linked game variants; five actual game kinds',()=>{const kinds=new Set();for(const l of leaves)for(let v=0;v<5;v++){const g=gameFor(l,v);kinds.add(g.kind);assert.ok(g.explanation===l.part.text);assert.ok(g.answers.length);assert.ok(g.answers.every(a=>a>=0&&a<(g.options.length||g.items.length)));if(g.kind==='match'||g.kind==='sort')assert.equal(new Set(g.options).size,g.options.length);if(g.kind==='choice')assert.equal(new Set(g.options).size,g.options.length);}assert.equal(kinds.size,5);});

test('unlimited review prioritizes weak learned leaves and covers each once before rotating',()=>{const seen=leaves.slice(0,4),get=(l:typeof leaves[number])=>{const h=health([],l.id,day,seen.includes(l));return {...h,weak:l===seen[2],level:l===seen[0]?5:0,due:l===seen[0]?'2027-01-01':null}};const tasks=planReviewRound(leaves,get,()=>false,day,0);const water=tasks.filter(t=>t.kind==='water');assert.equal(water.length,4);assert.equal(water[0].leafId,seen[2].id);assert.equal(water.at(-1)?.leafId,seen[0].id);assert.equal(new Set(water.map(t=>t.leafId)).size,4);for(const t of tasks.filter(t=>t.kind==='game'))assert.ok(tasks.findIndex(x=>x.kind==='water'&&x.leafId===t.leafId)<tasks.indexOf(t));assert.ok(tasks.every(t=>seen.some(l=>l.id===t.leafId)));assert.ok(planReviewRound(leaves,get,()=>false,day,1).every(t=>t.id.startsWith('r1:')));assert.deepEqual(planReviewRound(leaves,l=>health([],l.id,day),()=>false,day),[]);});
test('review picks distinct game mechanisms when possible and does not expose dates in ordering',()=>{const tasks=planReviewRound(leaves,l=>health([],l.id,day,true),()=>false,day);for(const l of leaves){const games=tasks.filter(t=>t.kind==='game'&&t.leafId===l.id);assert.ok(games.length>=1&&games.length<=2);assert.equal(new Set(games.map(t=>gameFor(l,t.variant!).kind)).size,games.length);const g=gameFor(l,2);if(g.kind==='order')assert.ok(g.items.every(item=>!item.includes(' — ')));}});

import {visualThresholds,visualAnchors} from '../apps/web/src/garden-visual-domain.ts';
test('all 55 visual anchor sets are source-aligned; each threshold corresponds to its actual phrase or completion',()=>{assert.equal(Object.keys(visualAnchors).length,leaves.length);for(const leaf of leaves){const anchors=visualAnchors[leaf.id.replace(/^SP1037:/,'')];assert.equal(anchors.length,leaf.part.visual.length);const thresholds=visualThresholds(leaf.id,leaf.part);const text=leaf.part.text.normalize('NFC').toLocaleLowerCase('vi');const chars=Array.from(text);for(let i=0;i<anchors.length;i++){assert.ok(thresholds[i]>0&&thresholds[i]<=chars.length);if(anchors[i]===null)assert.equal(thresholds[i],chars.length);else assert.ok(chars.slice(0,thresholds[i]).join('').endsWith(anchors[i]!.normalize('NFC').toLocaleLowerCase('vi')));}}});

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
