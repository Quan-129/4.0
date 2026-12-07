import {test} from 'node:test';import assert from 'node:assert/strict';import {huntDay,huntPlan,huntStage,huntAttemptId,answerHunt,learnedQuestionIds,huntSelection,dailyMastered,type HuntItem} from '../apps/web/src/hunt-domain.ts';import {emptyProgress,gachaPoints,type Manifest,type Progress} from '../apps/web/src/domain.ts';import {diffProgress,projectSnapshot,type Snapshot} from '../apps/web/src/sync-domain.ts';
const m=(id:string):Manifest=>({schemaVersion:1,versionId:id,courseCode:'T',dayNo:1,revision:1,kind:'standard',sourceSha256:'',pageCount:1,questionCount:30,sections:{},assets:[]});
const pool:HuntItem[]=Array.from({length:60},(_,i)=>({manifest:m(i<30?'v1':'v2'),q:{id:'q'+i,sourceId:'s'+i,ordinal:i%30+1,stem:'?',options:[{id:'A',text:'A'},{id:'B',text:'B'}],correctOptionId:'A',explanation:'',example:''}}));
test('20 each day, 3 days cover all 60, no overlap at cycle boundary',()=>{for(let d=100;d<120;d++){const a=huntPlan(pool,'u','T',d),b=huntPlan(pool,'u','T',d+1),c=huntPlan(pool,'u','T',d+2);assert.equal(a.length,20);assert.equal(new Set([...a,...b,...c].map(i=>i.q.id)).size,60);assert.deepEqual(a.map(i=>i.q.id),huntPlan([...pool].reverse(),'u','T',d).map(i=>i.q.id));}});
test('day rollover at midnight Vietnam time',()=>assert.equal(huntDay(Date.parse('2026-12-06T17:00:00Z'))-huntDay(Date.parse('2026-12-06T16:59:59Z')),1));
test('all 20 before wrong-only retry; points deduplicate across modes',async()=>{const plan=huntPlan(pool,'u','T',100),all:Record<string,Progress>={};let st=huntStage(plan,all,100);for(let i=0;i<20;i++){assert.equal(st.round,1);const item=st.pending[0],g=st.groups.find(g=>g.manifest.versionId===item.manifest.versionId)!;const id=await huntAttemptId('u',g.manifest.versionId,100);all[g.manifest.versionId]=answerHunt(all[g.manifest.versionId]??emptyProgress(),g,100,id,item.q,i===0?'B':'A');st=huntStage(plan,all,100);}assert.equal(st.round,2);assert.equal(st.pending.length,1);const item=st.pending[0],g=st.groups[0];const id=await huntAttemptId('u',g.manifest.versionId,100,g.parent!.id);all[g.manifest.versionId]=answerHunt(all[g.manifest.versionId],g,100,id,item.q,'A');assert.equal(huntStage(plan,all,100).done,true);assert.equal(gachaPoints(all),20);});
test('hunt metadata survives pending replay and server snapshot',async()=>{const plan=huntPlan(pool,'u','T',100),st=huntStage(plan,{},100),i=st.pending[0],g=st.groups.find(g=>g.manifest.versionId===i.manifest.versionId)!;const id=await huntAttemptId('u',g.manifest.versionId,100),p=answerHunt(emptyProgress(),g,100,id,i.q,'A');const snap:Snapshot={cursor:0,attempts:[],answers:[],readingProgress:[],essayProgress:[]};const got=projectSnapshot(snap,{},diffProgress(g.manifest.versionId,emptyProgress(),p))[g.manifest.versionId];assert.equal(got.attempts[0].huntDay,100);assert.deepEqual(got.attempts[0].huntTargets,p.attempts[0].huntTargets);assert.equal(got.attempts[0].answers[i.q.id],'A');assert.equal(id,await huntAttemptId('u',g.manifest.versionId,100));});

const quizManifest=(id:string):Manifest=>({...m(id),assets:[{id:'quiz-'+id,path:'quiz.json',kind:'quiz_bundle',bytes:1,sha256:''}]});
const attempt=(versionId:string,answers:Record<string,string>,extra:Partial<Progress['attempts'][number]>={}):Progress['attempts'][number]=>({id:'attempt-'+versionId,versionId,answers,createdAt:1,index:0,completed:false,...extra});
const progress=(...attempts:Progress['attempts']):Progress=>({...emptyProgress(),attempts});
test('only regular quiz answers unlock review: wrong, unfinished and retries count; hunt-only and untouched do not',()=>{
 const a=quizManifest('v1'),b=quizManifest('v2');
 const all={v1:progress(attempt('v1',{q1:'B',q2:'A',invalid:'X'}),attempt('v1',{q3:'C'},{id:'retry',retryOf:'attempt-v1'}),attempt('v1',{q4:'A'},{id:'hunt',huntDay:99,huntTargets:['q4']}),attempt('v1',{q5:'A'},{id:'hunt-retry',huntDay:99,retryOf:'hunt'})),v2:progress(attempt('v2',{q31:'A'},{huntDay:99,huntTargets:['q31']}))};
 assert.deepEqual([...learnedQuestionIds(a,all.v1)],['q1','q2','q3']);
 assert.equal(learnedQuestionIds(b,all.v2).size,0);
 for(let day=100;day<130;day++){const s=huntSelection([a,b],all,'u','T',day);assert.equal(s.learned,3);assert.equal(s.targets.length,1);assert.ok(s.targets.every(t=>t.manifest.versionId==='v1'&&['q1','q2','q3'].includes(t.questionId)));}
});
test('empty normal quiz history gives no hunt; a single answered question is eligible every day',()=>{
 const a=quizManifest('v1');assert.equal(huntSelection([a],{},'u','T',101).targets.length,0);
 const all={v1:progress(attempt('v1',{q1:'B'}))};
 for(let day=100;day<104;day++)assert.deepEqual(huntSelection([a],all,'u','T',day).targets.map(t=>t.questionId),['q1']);
});
test('old hunt root with unseen targets is withheld without rewriting history; other versions remain eligible',()=>{
 const a=quizManifest('v1'),b=quizManifest('v2');
 const all={v1:progress(attempt('v1',{q1:'A'}),attempt('v1',{q9:'A'},{id:'legacy',huntDay:100,huntTargets:['q1','q9'],correctness:{q9:true}})),v2:progress(attempt('v2',Object.fromEntries(Array.from({length:12},(_,i)=>['b'+i,'A']))))};
 const s=huntSelection([a,b],all,'u','T',100);
 assert.equal(s.blocked,2);assert.ok(s.targets.length>0);assert.ok(s.targets.every(t=>t.manifest.versionId==='v2'));
 assert.equal(dailyMastered(['v1','v2'],all,100,new Set(s.targets.map(t=>t.questionId))),0);
 assert.deepEqual(all.v1.attempts[1].huntTargets,['q1','q9']);
});
test('existing eligible roots are frozen and new learned versions stay under daily cap',()=>{
 const a=quizManifest('v1'),b=quizManifest('v2');
 const all={v1:progress(attempt('v1',Object.fromEntries(Array.from({length:30},(_,i)=>['a'+i,'A']))),attempt('v1',{a0:'B'},{id:'root',huntDay:100,huntTargets:['a0','a1']})),v2:progress(attempt('v2',Object.fromEntries(Array.from({length:30},(_,i)=>['b'+i,'A']))))};
 const s=huntSelection([a,b],all,'u','T',100);
 assert.equal(s.targets.length,20);assert.deepEqual(s.targets.filter(t=>t.manifest.versionId==='v1').map(t=>t.questionId),['a0','a1']);assert.equal(s.blocked,0);
});

import {movingHuntState,rotateTargets} from '../apps/web/src/moving-target-domain.ts';
test('moving hunt uses existing round progress, skips mastered targets and retries only wrong ones',async()=>{
 const day=100,plan=pool.slice(0,3).map(i=>({...i.q,manifest:i.manifest})),all:Record<string,Progress>={};
 let state=movingHuntState(plan,all,day);
 assert.equal(state.queue.length,3);
 const submit=async(opt:string)=>{const q=state.queue[0],g=state.stage.groups.find(g=>g.manifest.versionId===q.manifest.versionId)!;const id=g.attempt?.id??await huntAttemptId('u',g.manifest.versionId,day,g.parent?.id);all[g.manifest.versionId]=answerHunt(all[g.manifest.versionId]??emptyProgress(),g,day,id,q,opt);state=movingHuntState(plan,all,day,rotateTargets(state.queue));};
 const first=state.queue[0].id;
 await submit('B');assert.equal(state.mastered,0);assert.equal(state.stage.round,1);assert.ok(!state.queue.some(q=>q.id===first));
 await submit('A');assert.equal(state.mastered,1);
 await submit('A');assert.equal(state.stage.round,2);assert.deepEqual(state.queue.map(q=>q.id),[first]);assert.equal(state.mastered,2);
 await submit('A');assert.equal(state.stage.done,true);assert.equal(state.queue.length,0);assert.equal(state.mastered,3);assert.equal(gachaPoints(all),3);
 assert.equal(movingHuntState(plan,all,day).stage.done,true);
});
