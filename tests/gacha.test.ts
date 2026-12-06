import {test} from 'node:test';import assert from 'node:assert/strict';import {gachaPoints,emptyProgress,type Attempt,type Progress,type Course,type Manifest} from '../apps/web/src/domain.ts';import {projectSnapshot,type Snapshot} from '../apps/web/src/sync-domain.ts';
const a=(id:string,answers:Record<string,string>,correctness:Record<string,boolean>,versionId='v'):Attempt=>({id,versionId,answers,correctness,index:0,completed:false,createdAt:0});
const p=(...attempts:Attempt[]):Progress=>({...emptyProgress(),attempts});
test('one point per distinct correctly answered question across retakes and retries',()=>assert.equal(gachaPoints({v:p(a('first',{q1:'A',q2:'B'},{q1:true,q2:false}),a('retry',{q2:'C'},{q2:true}),a('retake',{q1:'A',q2:'C'},{q1:true,q2:true}))}),2));
test('wrong, unknown correctness, invalid option and unverified essay metadata earn no points',()=>assert.equal(gachaPoints({v:{...p(a('a',{q1:'B',q2:'A',q3:'X'},{q1:false,q3:true})),essayDone:true}}),0));
test('server snapshot recalculates reward using server grading, preserving historical points',()=>{const s:Snapshot={cursor:0,attempts:[{id:'a',version_id:'v',state:'completed',created_at:'2026-01-01T00:00:00Z'},{id:'b',version_id:'old',state:'abandoned',created_at:'2026-01-01T00:00:00Z'}],answers:[{attempt_id:'a',version_id:'v',question_id:'q1',selected_option_id:'A',is_correct:false},{attempt_id:'b',version_id:'old',question_id:'q2',selected_option_id:'B',is_correct:true}],readingProgress:[],essayProgress:[]};assert.equal(gachaPoints(projectSnapshot(s,{},[])),1);});

const essay=(id:string,dayNo:number):Manifest=>({schemaVersion:1,versionId:id,courseCode:'NMAI',dayNo,revision:1,kind:'essay',sourceSha256:'',pageCount:7,questionCount:5,sections:{},assets:[]});
const day1=essay('e1',1),day2=essay('e2',2);
const catalog:Course[]=[{code:'NMAI',title:'Nhập môn AI',kind:'essay',days:[day1,day2]}];
test('179 correctly answered MCQs plus one completed essay set earns 184 points',()=>{
 const ids=Array.from({length:179},(_,i)=>'q'+i);
 const progress={v:p(a('mcq',Object.fromEntries(ids.map(id=>[id,'A'])),Object.fromEntries(ids.map(id=>[id,true])))),e1:{...emptyProgress(),essayDone:true},e2:emptyProgress()};
 assert.equal(gachaPoints(progress,catalog),184);
 assert.equal(gachaPoints({...progress,e2:{...emptyProgress(),essayDone:true}},catalog),189);
});
test('essay credit deduplicates versions; unchecking and rechecking does not stack points',()=>{
 const duplicate=[...catalog,...catalog];
 assert.equal(gachaPoints({e1:{...emptyProgress(),essayDone:true}},duplicate),5);
 assert.equal(gachaPoints({e1:emptyProgress()},duplicate),0);
 assert.equal(gachaPoints({e1:{...emptyProgress(),essayDone:true}},duplicate),5);
});
test('completed essay from a server snapshot is credited immediately',()=>{
 const snap:Snapshot={cursor:1,attempts:[],answers:[],readingProgress:[],essayProgress:[{version_id:'e1',completed:true}]};
 assert.equal(gachaPoints(projectSnapshot(snap,{},[]),catalog),5);
});
