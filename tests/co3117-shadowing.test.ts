import test from 'node:test';
import assert from 'node:assert/strict';
import {clusters,clustersForDay,tennis,classCount,featureCount,score,posterior,sampleStats,gaussian,tennisScore,visibleCount,segmentStarValue,starredSegments,dueReviews,reviewValue,exerciseClusters,exerciseDay,coDayLabel,a4Sections,clusterState} from '../apps/web/src/co3117-shadowing-domain.ts';
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-10, a+' ≠ '+b);
test('pilot stable IDs and 19 segments, no unpublished content',()=>{assert.equal(clustersForDay(111).length,4);assert.deepEqual(clustersForDay(111).map(c=>c.parts.length),[4,5,4,6]);assert.equal(clustersForDay(112).length,0);for(const c of clusters)for(const p of c.parts){assert.equal(visibleCount(p,''),0);assert.equal(visibleCount(p,p.text),p.visual.length);assert.equal(visibleCount(p,'!'+p.text),0);assert.ok(p.source);}});
test('slide 25 frequencies and conditional sums',()=>{assert.equal(tennis.length,14);assert.equal(classCount('Yes'),9);assert.equal(classCount('No'),5);assert.deepEqual(['Sunny','Overcast','Rain'].map(v=>featureCount(0,v,'Yes')),[2,4,3]);assert.deepEqual(['Sunny','Overcast','Rain'].map(v=>featureCount(0,v,'No')),[3,0,2]);for(const c of ['Yes','No'])for(const [d,vs] of [['Sunny','Overcast','Rain'],['Hot','Mild','Cool'],['High','Normal'],['Weak','Strong']].entries())assert.equal(vs.reduce((n,v)=>n+featureCount(d,v,c),0),classCount(c));});
test('examples 1 and 2 and posterior',()=>{const a=score(.001,[.8,.95,.3]),b=score(.999,[.3,.2,.6]);near(a,.000228);near(b,.035964);near(a*.999,.000227772);near(b*.002,.000071928);assert.ok(a<b&&a*.999>b*.002);near(posterior([a,b])!.reduce((s,x)=>s+x,0),1);assert.equal(posterior([0,0]),null);});
test('sample variance and supplementary tennis inference',()=>{assert.deepEqual(sampleStats([1,2,3]),{mean:2,variance:1});near(gaussian(2,2,1),1/Math.sqrt(2*Math.PI));const x=['Sunny','Cool','High','Strong'];near(tennisScore(x,'Yes'),9/14*2/9*3/9*3/9*3/9);near(tennisScore(x,'No'),5/14*3/5*1/5*4/5*3/5);assert.ok(tennisScore(x,'No')>tennisScore(x,'Yes'));});
test('stars independent per segment',()=>{const c=clusters[3];const e=(index:number,on:boolean)=>({user_id:'u',event_id:String(index)+on,cluster_id:c.id,kind:'segment_star' as const,value:segmentStarValue(index,on)});assert.deepEqual([...starredSegments([e(0,true),e(5,true),e(0,false)],c)],[5]);});

test('spaced review 1/3/7 days based on actual study date and no duplicate review',()=>{
 const e={user_id:'u',event_id:'a',cluster_id:1,kind:'segment' as const,value:0,studied_at:'2026-12-11T15:00:00Z',created_at:'2026-12-20T00:00:00Z'};
 assert.equal(dueReviews([e],'2026-12-11T16:00:00Z').length,0);
 assert.deepEqual(dueReviews([e],'2026-12-11T17:00:00Z').map(d=>d.interval),[1]);
 assert.deepEqual(dueReviews([e],'2026-12-14T12:00:00Z').map(d=>d.interval),[1,3]);
 const review={...e,event_id:'r',kind:'review_segment' as const,value:reviewValue(0,1)};
 assert.deepEqual(dueReviews([e,review],'2026-12-18T12:00:00Z').map(d=>d.interval),[3,7]);
});

test('Day 12.1 keeps stable day 11 IDs, eight skills and 8 practice prompts',()=>{
 assert.equal(clustersForDay(131).length,12);assert.equal(exerciseClusters.slice(0,8).length,8);
 assert.equal(exerciseClusters.flatMap(c=>c.parts).filter(p=>p.practice).length,9);
 assert.equal(new Set(clusters.map(c=>c.id)).size,clusters.length);
 assert.ok(exerciseClusters.every(c=>c.id>=120101&&c.parts.length<=6&&c.parts.every(p=>p.question&&p.source.startsWith('V3'))));
 assert.equal(clustersForDay(132).length,0);assert.equal(coDayLabel(131),'Ngày 12.1');assert.ok(exerciseDay(142));assert.equal(a4Sections.length,4);
 const e={user_id:'u',event_id:'x',cluster_id:120101,kind:'segment' as const,value:0,studied_at:'2026-12-12T00:00:00Z'};
 assert.equal(clusterState([e],1).done.size,0);assert.equal(clusterState([e],120101).done.size,1);assert.deepEqual(dueReviews([e],'2026-12-13T00:00:00Z').map(d=>d.cluster.id),[120101]);
});
test('V3 worked numerical values',()=>{near(16/24,2/3);near(.18/(.18+.14),.5625);near(.3*.9*.2,.054);near(.3*.9+.7*.2,.41);near(.4*.7+.6*.1,.34);assert.deepEqual(sampleStats([2,4,6]),{mean:4,variance:4});near(score(.6,[.7,.3]),.126);near(score(.4,[.2,.8]),.064);near(posterior([.2,.06])![0],10/13);near(score(.4,[.75,.5]),.15);near(score(.6,[.1,.25]),.015);near(posterior([.15,.015])![0],10/11);});

test('A4 ten worked references follow chapter order and separate concise copy',async()=>{
 const {a4Topics,a4Copy}=await import('../apps/web/src/co3117-a4-examples.ts');
 assert.equal(a4Topics.length,10);assert.deepEqual(a4Topics.map(t=>t.chapter),[6,6,7,7,8,8,9,9,10,10]);
 for(const [i,t] of a4Topics.entries()){assert.equal(t.id,i+1);assert.ok(t.examples[0].title.includes('TH-'+String(i+1).padStart(2,'0')));assert.ok(t.examples[0].steps.length>=3);assert.ok(a4Copy(t,true).includes(t.examples[0].result));assert.ok(!a4Copy(t,false).includes(t.examples[0].question));}
 near((.3*.7+.32*.4)*.5+(.3*.3+.32*.6)*.2,.2254);
 near(.5+.2*(.6+1.5),.92);near((3/4)**4,81/256);near(.8/1.6,.5);near(Math.exp(1)/(Math.exp(1)+Math.exp(-1)),.8807970779778823);
 near(Math.exp(2)/(1+Math.exp(1)+Math.exp(-1)+Math.exp(2)),.6439142598879724);
});
