import test from 'node:test';import assert from 'node:assert/strict';import {clusters,clustersForDay,clusterState,segmentProgress,segmentStarValue,starredSegments,starredItems,shadowItemKey,adjacentShadowItem,chooseShadowItem,matches,shadowDay,type ShadowEvent} from '../apps/web/src/sp1007-shadowing-domain.ts';
test('15 segments and three clusters',()=>{assert.equal(clustersForDay(111).length,3);assert.equal(clustersForDay(111).reduce((n,c)=>n+c.parts.length,0),15);assert.ok(matches('quyền','quyền'));assert.ok(shadowDay(111));assert.ok(shadowDay(121));assert.ok(!shadowDay(11));});
test('self report, replay, stars independent',()=>{const base={user_id:'u',event_id:'1',cluster_id:1,kind:'self_report' as const,value:1};const star:ShadowEvent={...base,event_id:'2',kind:'star'};assert.equal(clusterState([base,star],1).completed,true);assert.equal(clusterState([base,star],1).star,true);assert.equal(clusterState([base,star,{...star,event_id:'3',value:0}],1).star,false);assert.equal(clusterState([base],2).completed,false);});
test('11.2 includes a review first, 3 new clusters, and valid ordinals',()=>{const list=clustersForDay(112);assert.deepEqual(list.map(c=>c.id),[4,5,6]);assert.match(list[0].parts[0].title,/Ôn ngày 11.1/);assert.equal(list.reduce((n,c)=>n+c.parts.length,0),16);assert.ok(clusters.every(c=>c.parts.length<=6));assert.equal(clustersForDay(121).length,0);const events:ShadowEvent[]=clustersForDay(111).map(c=>({user_id:'u',event_id:'r'+c.id,cluster_id:c.id,kind:'self_report',value:1}));assert.ok(list.every(c=>!clusterState(events,c.id).completed));const c=list[0];const done:ShadowEvent[]=c.parts.map((_,i)=>({user_id:'u',event_id:'s'+i,cluster_id:c.id,kind:'segment',value:i}));assert.ok(!clusterState(done.slice(1),c.id).completed);assert.ok(clusterState(done,c.id).completed);});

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

test('individual stars are independent of legacy stars and completion',()=>{
 const c=clustersForDay(112)[0],base={user_id:'u',cluster_id:c.id,event_id:'1'};
 const events:ShadowEvent[]=[{...base,kind:'star',value:1},{...base,event_id:'2',kind:'segment_star',value:segmentStarValue(2,true)},{...base,event_id:'3',kind:'segment_star',value:segmentStarValue(4,true)},{...base,event_id:'4',kind:'segment_star',value:segmentStarValue(2,false)}];
 assert.deepEqual([...starredSegments(events,c)],[4]);
 assert.equal(clusterState(events,c.id).star,true);
 assert.equal(clusterState(events,c.id).completed,false);
 assert.deepEqual(starredItems(clusters,c=>starredSegments(events,c)).map(x=>[x.cluster.id,x.index]),[[c.id,4]]);
 assert.deepEqual([...starredSegments(events.slice(0,1),c)],[]);
 assert.throws(()=>segmentStarValue(6,true));
 const oldCleared=[...events,{...base,event_id:'5',kind:'star' as const,value:0}];
 assert.deepEqual([...starredSegments(oldCleared,c)],[4]);
 assert.equal(clusterState(oldCleared,c.id).star,false);
});

test('free navigation opens any completed or unfinished passage without completing it',()=>{
 const list=clustersForDay(112),items=list.flatMap(cluster=>cluster.parts.map((_,index)=>({cluster,index})));
 const events:ShadowEvent[]=[{user_id:'u',event_id:'r',cluster_id:4,kind:'self_report',value:1}];
 const state=(id:number)=>clusterState(events,id);
 assert.equal(shadowItemKey(chooseShadowItem(items,null,state)!),'5:0');
 assert.equal(shadowItemKey(chooseShadowItem(items,'4:3',state)!),'4:3');
 assert.equal(shadowItemKey(chooseShadowItem(items,'6:4',state)!),'6:4');
 assert.equal(shadowItemKey(adjacentShadowItem(items,items[5],1)!),'5:0');
 assert.equal(shadowItemKey(adjacentShadowItem(items,items[6],-1)!),'4:5');
 assert.equal(adjacentShadowItem(items,items[0],-1),undefined);
 assert.equal(segmentProgress(list,state).done,6);
});

test('11.3 has stable ids, review first, three axis diagrams and safe event ordinals',()=>{
 const list=clustersForDay(113);
 assert.deepEqual(list.map(c=>c.id),[7,8,9]);assert.match(list[0].parts[0].title,/Ôn 11.2/);
 const parts=list.flatMap(c=>c.parts);assert.equal(parts.length,18);
 assert.ok(list.every(c=>c.parts.length<=6));assert.equal(parts.filter(p=>p.axis).length,3);
 for(const p of parts.filter(p=>p.axis)){const a=p.axis!;assert.ok(a.marks.every(m=>m.at>=0&&m.at<=100));assert.ok(a.bands.every(b=>b.from>=0&&b.to<=100&&b.from<b.to));}
 const state=(id:number)=>clusterState([],id);assert.equal(segmentProgress(list,state).total,18);assert.equal(segmentProgress(list,state).done,0);
 assert.equal(segmentStarValue(5,true),11);
});

test('11.4 covers adult sentencing, old/new crimes and suspended sentence with stable ids',()=>{
 const list=clustersForDay(114),parts=list.flatMap(c=>c.parts);
 assert.deepEqual(list.map(c=>c.id),[10,11,12]);
 assert.match(parts[0].title,/Ôn 11.3 và 11.1/);
 assert.equal(parts.length,18);assert.ok(list.every(c=>c.parts.length===6));
 assert.ok(parts.some(p=>p.text.includes('min(30, A + B) - C')));
 assert.ok(parts.some(p=>p.text.includes('min(30, A - C + B)')));
 assert.ok(parts.some(p=>p.text.includes('không trừ 18 tháng thử thách')));
 for(const p of parts.filter(p=>p.axis)){const a=p.axis!;assert.ok(a.marks.every(m=>m.at>=0&&m.at<=100));assert.ok(a.bands.every(b=>b.from>=0&&b.to<=100&&b.from<b.to));}
 const state=(id:number)=>clusterState([],id);assert.equal(segmentProgress(list,state).total,18);assert.equal(segmentProgress(list,state).done,0);
});

test('11.5 covers age, property recovery and damages with stable ordinals',()=>{
 const list=clustersForDay(115),parts=list.flatMap(c=>c.parts);
 assert.deepEqual(list.map(c=>c.id),[13,14,15]);
 assert.match(parts[0].title,/Ôn 11.4 và 11.2/);
 assert.equal(parts.length,18);assert.ok(list.every(c=>c.parts.length===6));
 assert.ok(parts.some(p=>p.title.includes('Điều 21')&&p.axis));
 assert.ok(parts.some(p=>p.text.includes('có, không, có')));
 assert.ok(parts.some(p=>p.text.includes('18 triệu')&&p.axis));
 for(const p of parts.filter(p=>p.axis)){const a=p.axis!;assert.ok(a.marks.every(m=>m.at>=0&&m.at<=100));assert.ok(a.bands.every(b=>b.from>=0&&b.to<=100&&b.from<b.to));}
 const state=(id:number)=>clusterState([],id);assert.equal(segmentProgress(list,state).total,18);assert.equal(segmentProgress(list,state).done,0);
 const events:ShadowEvent[]=[{user_id:'u',event_id:'a',cluster_id:13,kind:'segment_star',value:segmentStarValue(2,true)}];
 assert.deepEqual(starredItems(list,c=>starredSegments(events,c)).map(shadowItemKey),['13:2']);
 assert.equal(shadowItemKey(chooseShadowItem(list.flatMap(cluster=>cluster.parts.map((_,index)=>({cluster,index}))),'15:4',state)!),'15:4');
});

test('11.6 has 18 stable segments, review +1/+3, family diagrams and exact estate examples',()=>{
 const list=clustersForDay(116),parts=list.flatMap(c=>c.parts);
 assert.deepEqual(list.map(c=>c.id),[16,17,18]);assert.equal(parts.length,18);
 assert.ok(list.every(c=>c.parts.length===6));assert.match(parts[0].title,/Ôn 11.5 và 11.3/);
 assert.equal((1200-120)/2+210-30-20,700);
 assert.equal(240+240+120+120,720);assert.equal(360+360+180+90+90,1080);
 assert.equal(450+300+150+150,1050);assert.equal(220*3,660);
 assert.equal(parts.filter(p=>p.tree).length,4);
 for(const p of parts.filter(p=>p.tree)){const tree=p.tree!;const ids=new Set(tree.nodes.map(n=>n.id));assert.equal(ids.size,tree.nodes.length);assert.ok(tree.edges.every(([a,b])=>ids.has(a)&&ids.has(b)));assert.ok(tree.nodes.every(n=>n.x>=45&&n.x<=335&&n.y>=21));}
 const state=(id:number)=>clusterState([],id);assert.equal(segmentProgress(list,state).total,18);assert.equal(segmentProgress(list,state).done,0);
 assert.equal(shadowItemKey(chooseShadowItem(list.flatMap(cluster=>cluster.parts.map((_,index)=>({cluster,index}))),'18:3',state)!),'18:3');
 const events:ShadowEvent[]=[{user_id:'u',event_id:'star',cluster_id:17,kind:'segment_star',value:segmentStarValue(3,true)}];
 assert.deepEqual(starredItems(list,c=>starredSegments(events,c)).map(shadowItemKey),['17:3']);
});

test('11.7 stable segments and exact balance of every estate table',()=>{
 const list=clustersForDay(117),parts=list.flatMap(c=>c.parts);
 assert.deepEqual(list.map(c=>c.id),[19,20,21]);assert.equal(parts.length,18);assert.ok(list.every(c=>c.parts.length===6));
 assert.match(parts[0].title,/Ôn 11.6 và 11.4/);
 const tables=parts.flatMap(p=>p.tables??[]);assert.equal(tables.length,8);
 // Work in thirds of a million to avoid floating-point rounding.
 const third=(s:string)=>{if(s==='—')return 0;const sign=s.startsWith('−')?-1:1;const clean=s.replace(/^[+−]/,'');return sign*(Number(clean.replace(/[⅓⅔]/g,''))*3+(clean.endsWith('⅓')?1:clean.endsWith('⅔')?2:0));};
 for(const tab of tables){let dc=0,pl=0,adjust=0,result=0;for(const r of tab.rows){assert.equal(r.length,7);assert.equal(third(r[1])+third(r[2]),third(r[3]));assert.equal(third(r[3])+third(r[5]),third(r[6]));if(r[4]!=='—')assert.ok(third(r[6])>=third(r[4]));dc+=third(r[1]);pl+=third(r[2]);adjust+=third(r[5]);result+=third(r[6]);}assert.equal(dc+pl,third(tab.total));assert.equal(adjust,0);assert.equal(result,third(tab.total));}
 assert.ok(parts.some(p=>p.text.includes('nBB=2')));
 const state=(id:number)=>clusterState([],id);assert.equal(segmentProgress(list,state).total,18);assert.equal(segmentProgress(list,state).done,0);
 assert.equal(shadowItemKey(chooseShadowItem(list.flatMap(cluster=>cluster.parts.map((_,index)=>({cluster,index}))),'21:5',state)!),'21:5');
 const events:ShadowEvent[]=[{user_id:'u',event_id:'star',cluster_id:20,kind:'segment_star',value:segmentStarValue(5,true)}];assert.deepEqual(starredItems(list,c=>starredSegments(events,c)).map(shadowItemKey),['20:5']);
});

test('11.8 covers source exercises 25–27 and variants 37–39,45, review +1/+3/+7',()=>{
 const list=clustersForDay(118),parts=list.flatMap(c=>c.parts);
 assert.deepEqual(list.map(c=>c.id),[22,23,24]);assert.equal(parts.length,18);assert.ok(list.every(c=>c.parts.length===6));
 assert.match(parts[0].title,/Ôn 11.7, 11.5 và 11.1/);
 assert.ok(parts.some(p=>p.text.includes('11,9 triệu')&&p.text.includes('0,9 triệu')));
 assert.ok(parts.some(p=>p.title.includes('Bài 26')&&p.text.includes('40 ngày')));
 assert.ok(parts.some(p=>p.title.includes('Bài 27')&&p.text.includes('3 ngày làm việc')));
 assert.equal(140*85/100,119);assert.equal(160*85/100,136);assert.equal(Math.max(15,20*85/100,10),17);
 for(const p of parts.filter(p=>p.axis)){const a=p.axis!;assert.ok(a.marks.every(m=>m.at>=0&&m.at<=100));assert.ok(a.bands.every(b=>b.from>=0&&b.to<=100&&b.from<b.to));}
 const state=(id:number)=>clusterState([],id);assert.equal(segmentProgress(list,state).total,18);assert.equal(segmentProgress(list,state).done,0);
 const events:ShadowEvent[]=[{user_id:'u',event_id:'star',cluster_id:24,kind:'segment_star',value:segmentStarValue(1,true)}];assert.deepEqual(starredItems(list,c=>starredSegments(events,c)).map(shadowItemKey),['24:1']);
 assert.equal(shadowItemKey(chooseShadowItem(list.flatMap(cluster=>cluster.parts.map((_,index)=>({cluster,index}))),'23:4',state)!),'23:4');
});

test('11.9 covers source exercises 28–32 and variants 40–44,46–47 with stable ids',()=>{
 const list=clustersForDay(119),parts=list.flatMap(c=>c.parts);
 assert.deepEqual(list.map(c=>c.id),[25,26,27]);assert.equal(parts.length,18);assert.ok(list.every(c=>c.parts.length===6));
 assert.match(parts[0].title,/Ôn 11.8, 11.6 và 11.2/);
 const examples=[[0.5*12000+10*400+8000,18000],[2*15000+2*15000+15*500,67500],[0.5*14000+12*500+9000,22000],[3*18000+2*18000+10*600,96000],[24000+24000+0.5*2*12000,60000],[24000+24000+6000+24000,78000],[0.5*(7-4-1)*12000,12000],[Math.max((6-5)*12000,24000),24000],[60000*(3*1.5+4*2+2*3),1110000],[80000*(2*1.5+3*2+2*3),1200000],[2*100000*1.3+100000*2,460000],[Math.min(3*9000,8000),8000],[8000*0.3,2400],[Math.min(3*10000,12000),12000],[9000*0.3,2700]];
 for(const [actual,expected] of examples)assert.equal(actual,expected);
 for(const p of parts.filter(p=>p.axis)){const a=p.axis!;assert.ok(a.marks.every(m=>m.at>=0&&m.at<=100));assert.ok(a.bands.every(b=>b.from>=0&&b.to<=100&&b.from<b.to));}
 const state=(id:number)=>clusterState([],id);assert.equal(segmentProgress(list,state).total,18);assert.equal(segmentProgress(list,state).done,0);
 const events:ShadowEvent[]=[{user_id:'u',event_id:'star',cluster_id:26,kind:'segment_star',value:segmentStarValue(3,true)}];assert.deepEqual(starredItems(list,c=>starredSegments(events,c)).map(shadowItemKey),['26:3']);
 assert.equal(shadowItemKey(chooseShadowItem(list.flatMap(cluster=>cluster.parts.map((_,index)=>({cluster,index}))),'27:4',state)!),'27:4');
});

test('11.10 completes the ten-day course without changing past progress',()=>{
 const list=clustersForDay(120),parts=list.flatMap(c=>c.parts);
 assert.deepEqual(list.map(c=>c.id),[28,29,30]);assert.equal(parts.length,18);
 assert.match(parts[0].title,/Ôn 11.9, 11.7 và 11.3/);
 assert.deepEqual(clusters.map(c=>c.id),Array.from({length:30},(_,i)=>i+1));
 assert.equal(clusters.reduce((n,c)=>n+c.parts.length,0),175);
 for(let day=111;day<=120;day++)assert.equal(clustersForDay(day).length,3);
 assert.ok(clusters.every(c=>c.parts.length>0&&c.parts.length<=6));
 assert.ok(parts.some(p=>p.title.includes('bầu cử')&&p.axis));assert.ok(parts.some(p=>p.visual.some(v=>v[1].includes('thiếu slide chuyên đề'))));
 const events:ShadowEvent[]=[{user_id:'u',event_id:'old',cluster_id:1,kind:'self_report',value:1},{user_id:'u',event_id:'star',cluster_id:30,kind:'segment_star',value:segmentStarValue(5,true)}];
 const state=(id:number)=>clusterState(events,id);assert.ok(state(1).completed);assert.equal(segmentProgress(list,state).done,0);
 assert.deepEqual(starredItems(list,c=>starredSegments(events,c)).map(shadowItemKey),['30:5']);
 assert.equal(shadowItemKey(chooseShadowItem(list.flatMap(cluster=>cluster.parts.map((_,index)=>({cluster,index}))),'30:5',state)!),'30:5');
});
