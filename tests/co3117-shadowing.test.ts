import test from 'node:test';
import assert from 'node:assert/strict';
import {clusters,clustersForDay,tennis,classCount,featureCount,score,posterior,sampleStats,gaussian,tennisScore,visibleCount,segmentStarValue,starredSegments,dueReviews,reviewValue} from '../apps/web/src/co3117-shadowing-domain.ts';
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-10, a+' ≠ '+b);
test('pilot stable IDs and 19 segments, no unpublished content',()=>{assert.equal(clustersForDay(111).length,4);assert.deepEqual(clusters.map(c=>c.parts.length),[4,5,4,6]);assert.equal(clustersForDay(112).length,0);for(const c of clusters)for(const p of c.parts){assert.equal(visibleCount(p,''),0);assert.equal(visibleCount(p,p.text),p.visual.length);assert.equal(visibleCount(p,'!'+p.text),0);assert.ok(p.source);}});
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
