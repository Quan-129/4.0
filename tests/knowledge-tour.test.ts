import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildTour,tourBounds,tourIndex} from '../apps/web/src/knowledge-tour-domain.ts';
import type {MindNode} from '../apps/web/src/mindmap-domain.ts';
const n=(id:string,parent_id:string|null,order:number,kind:string,depth:number):MindNode=>({id,parent_id,order,kind,depth,title:id,prepare:''});
const nodes=[n('r',null,0,'root',1),n('a','r',0,'group',2),n('b','r',1,'group',2),n('rt','r',2,'recap-trap',2),n('rk','r',3,'recap-key',2),n('rn','r',4,'recap-note',2),n('ak','a',0,'recap-key',3),n('at','a',1,'recap-trap',3),n('bn','b',0,'recap-note',3)];
const ids=(mode:'semantic'|'bfs'|'dfs',enabled?:string[])=>buildTour(nodes,mode,enabled).flatMap(s=>s.ids);
test('three traversal orders differ, visit every node once, end at overview',()=>{assert.deepEqual(ids('semantic'),['r','rk','rt','rn','a','ak','at','b','bn']);assert.deepEqual(ids('bfs'),['r','a','b','rt','rk','rn','ak','at','bn']);assert.deepEqual(ids('dfs'),['r','a','ak','at','b','bn','rt','rk','rn']);for(const mode of ['semantic','bfs','dfs'] as const){assert.equal(new Set(ids(mode)).size,nodes.length);assert.equal(buildTour(nodes,mode).at(-1)?.kind,'overview');}});
test('filters omit only disabled colors and keep structural nodes',()=>{assert.deepEqual(ids('semantic',['recap-trap']),['r','rt','a','at','b']);assert.deepEqual(ids('dfs',[]),['r','a','b']);assert.deepEqual(buildTour([],'bfs'),[]);assert.equal(tourIndex(100,4),3);assert.equal(tourIndex(-1,4),0);});
test('camera target bounds include every selected box',()=>{assert.deepEqual(tourBounds([{x:10,y:20,width:100,height:50},{x:140,y:80,width:50,height:30}]),{x:-18,y:-4,width:236,height:138});assert.equal(tourBounds([]),undefined);});

import {tourDelay} from '../apps/web/src/knowledge-tour-domain.ts';
import {fitCamera,fitRecapNodeCamera,layoutKnowledge} from '../apps/web/src/knowledge-camera.ts';
test('camera keeps root and leaves readable across resize and restores overview',()=>{const many=[n('root',null,0,'root',1),...Array.from({length:95},(_,i)=>n('leaf'+i,'root',i,'recap-key',2))],layout=layoutKnowledge(many);for(const size of [{width:1180,height:650},{width:370,height:270},{width:1650,height:390}]){const overview=fitCamera(layout.bounds,size);assert.ok(overview.scale<.15);for(const node of [layout.nodes[0],layout.nodes.at(-1)!]){const b=tourBounds([node])!,c=fitRecapNodeCamera(b,size);assert.equal(c.scale,.9);assert.ok(Math.abs(c.x+(node.x+node.width/2)*c.scale-size.width/2)<1);assert.ok(Math.abs(c.y+(node.y+node.height/2)*c.scale-size.height/2)<1);}}});
test('playback speed slider changes reading time and never yields invalid timeout',()=>{assert.equal(tourDelay('abc',1),3000);assert.equal(tourDelay('abc',.5),6000);assert.equal(tourDelay('abc',2.5),1200);assert.ok(tourDelay('word '.repeat(50),1)>tourDelay('abc',1));assert.equal(tourDelay('word '.repeat(1000),1),14000);assert.equal(tourDelay('abc',NaN),3000);});

test('recap focus fits smaller screens without clipping and never exceeds 90 percent',()=>{const b={x:100,y:400,width:276,height:110};const c=fitRecapNodeCamera(b,{width:240,height:140});assert.ok(c.scale<.9);assert.ok(b.width*c.scale<=192);assert.ok(b.height*c.scale<=92);assert.equal(fitRecapNodeCamera(b,{width:1200,height:600}).scale,.9);});
