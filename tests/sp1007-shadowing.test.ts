import test from 'node:test';import assert from 'node:assert/strict';import {clusters,clustersForDay,clusterState,segmentProgress,typingFraction,matches,shadowDay,type ShadowEvent} from '../apps/web/src/sp1007-shadowing-domain.ts';
test('15 segments and three clusters',()=>{assert.equal(clustersForDay(111).length,3);assert.equal(clustersForDay(111).reduce((n,c)=>n+c.parts.length,0),15);assert.ok(matches('quyền','quyền'));assert.ok(shadowDay(111));assert.ok(shadowDay(121));assert.ok(!shadowDay(11));});
test('self report, replay, stars independent',()=>{const base={user_id:'u',event_id:'1',cluster_id:1,kind:'self_report' as const,value:1};const star:ShadowEvent={...base,event_id:'2',kind:'star'};assert.equal(clusterState([base,star],1).completed,true);assert.equal(clusterState([base,star],1).star,true);assert.equal(clusterState([base,star,{...star,event_id:'3',value:0}],1).star,false);assert.equal(clusterState([base],2).completed,false);});
test('11.2 includes a review first, 3 new clusters, and valid ordinals',()=>{const list=clustersForDay(112);assert.deepEqual(list.map(c=>c.id),[4,5,6]);assert.match(list[0].parts[0].title,/Ôn ngày 11.1/);assert.equal(list.reduce((n,c)=>n+c.parts.length,0),16);assert.ok(clusters.every(c=>c.parts.length<=6));assert.equal(clustersForDay(113).length,0);const events:ShadowEvent[]=clustersForDay(111).map(c=>({user_id:'u',event_id:'r'+c.id,cluster_id:c.id,kind:'self_report',value:1}));assert.ok(list.every(c=>!clusterState(events,c.id).completed));const c=list[0];const done:ShadowEvent[]=c.parts.map((_,i)=>({user_id:'u',event_id:'s'+i,cluster_id:c.id,kind:'segment',value:i}));assert.ok(!clusterState(done.slice(1),c.id).completed);assert.ok(clusterState(done,c.id).completed);});

test('day progress counts each saved segment and self-reports without duplicates',()=>{
 const base={user_id:'u',event_id:'1',kind:'segment' as const};
 const events:ShadowEvent[]=[
 ...[4,5].map(id=>({user_id:'u',event_id:'report'+id,cluster_id:id,kind:'self_report' as const,value:1})),
 {...base,cluster_id:6,value:0},{...base,event_id:'dup',cluster_id:6,value:0},
 {...base,event_id:'invalid',cluster_id:6,value:5},{...base,event_id:'star',cluster_id:6,kind:'star',value:1},
 {...base,event_id:'other',cluster_id:3,value:0}];
 const list=clustersForDay(112),state=(id:number)=>clusterState(events,id);
 assert.deepEqual([segmentProgress(list,state).done,segmentProgress(list,state).total,segmentProgress(list,state).percent],[12,16,75]);
 events.push({...base,event_id:'next',cluster_id:6,value:1});
 assert.deepEqual([segmentProgress(list,state).done,segmentProgress(list,state).percent],[13,81]);
 assert.deepEqual(segmentProgress([list[2]],state).segments.map(p=>p.done),[true,true,false,false,false]);
 assert.equal(segmentProgress([],state).percent,0);
});

test('live prefix preview counts only consecutive correct characters and never completes an unsaved segment',()=>{assert.equal(typingFraction('ab','abcd'),.5);assert.equal(typingFraction('axcd','abcd'),.25);assert.equal(typingFraction('','abcd'),0);assert.ok(typingFraction('abcd','abcd')<1);assert.equal(typingFraction('quyền','quyền và'),5/8);});
