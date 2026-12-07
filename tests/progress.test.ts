import {test} from 'node:test';
import assert from 'node:assert/strict';
import {questionCoverage,courseCoverage,emptyProgress,recordPage,type Manifest,type Attempt,type Progress,type Course} from '../apps/web/src/domain.ts';
const m=(id='v1',kind:Manifest['kind']='standard',count=30):Manifest=>({schemaVersion:1,versionId:id,courseCode:'TEST',dayNo:1,revision:1,kind,sourceSha256:'',pageCount:4,questionCount:count,sections:{},assets:[]});
const a=(id:string,answers:Record<string,string>,versionId='v1',abandoned=false):Attempt=>({id,versionId,answers,index:0,completed:false,abandoned,createdAt:0});
const p=(...attempts:Attempt[]):Progress=>({...emptyProgress(),attempts});
test('partial day counts immediately, without requiring reading or completion',()=>assert.deepEqual(questionCoverage(m(),p(a('a',{q1:'A',q2:'D'}))),{answered:2,total:30}));
test('repeat and abandoned attempts count each question once',()=>assert.equal(questionCoverage(m(),p(a('a',{q1:'A',q2:'B'},'v1',true),a('b',{q1:'D',q3:'C'}))).answered,3));
test('other versions and invalid options ignored; cap at total',()=>{assert.equal(questionCoverage(m(),p(a('a',{q1:'X'}),a('b',{q2:'A'},'old'))).answered,0);assert.equal(questionCoverage(m('v1','standard',1),p(a('a',{q1:'A',q2:'B'}))).answered,1);});
test('notes alone do not increase question coverage',()=>assert.equal(questionCoverage(m(),recordPage(emptyProgress(),'notes',1)).answered,0));
test('course combines two days, keeping separate question identities',()=>{const c:Course={code:'TEST',title:'Test',kind:'standard',days:[m(),m('v2')]};assert.deepEqual(courseCoverage(c,{v1:p(a('a',{q1:'A'})),v2:p(a('b',{q1:'B',q2:'C'},'v2'))}),{answered:3,total:60});});
test('essay questions use existing whole-set completion flag',()=>{assert.deepEqual(questionCoverage(m('v1','essay',5),emptyProgress()),{answered:0,total:5});assert.deepEqual(questionCoverage(m('v1','essay',5),{...emptyProgress(),essayDone:true}),{answered:5,total:5});});

import {notesOnlyCourse,referencePages} from '../apps/web/src/domain.ts';
test('read-only courses are exactly Học máy and Nhập môn AI',()=>{assert.ok(notesOnlyCourse('CO3117'));assert.ok(notesOnlyCourse('NMAI'));for(const code of ['SP1037','SP1007','IM1019','IM1025'])assert.equal(notesOnlyCourse(code),false);});
test('reference reader keeps notes only when present, otherwise combines actual exam and answer PDF sections',()=>{
 const base={schemaVersion:1,versionId:'ref',courseCode:'CO3117',dayNo:1,revision:1,kind:'essay',sourceSha256:'',pageCount:3,questionCount:0,assets:[]} as const;
 const sections={exam:{pageFrom:1,pageTo:2},answer:{pageFrom:3,pageTo:3}};
 assert.deepEqual(referencePages({...base,assets:[],sections:{...sections,notes:{pageFrom:1,pageTo:1}}}),[{section:'notes',page:1}]);
 assert.deepEqual(referencePages({...base,assets:[],courseCode:'NMAI',sections}),[{section:'exam',page:1},{section:'exam',page:2},{section:'answer',page:3}]);
 assert.deepEqual(referencePages({...base,assets:[],sections:{}}),[]);
});

import {newCatalogVersions} from '../apps/web/src/domain.ts';
test('catalog refresh exposes new published days without inventing unavailable days',()=>{
 const make=(code:string,n:number)=>({code,title:code,kind:'standard' as const,days:Array.from({length:n},(_,i)=>({schemaVersion:1 as const,versionId:code+'-'+(i+1),courseCode:code,dayNo:i+1,revision:1,kind:'standard' as const,sourceSha256:'',pageCount:1,questionCount:30,sections:{},assets:[]}))});
 const old=[make('SP1037',4),make('CO3117',4)],next=[make('SP1037',6),make('CO3117',4)];
 assert.deepEqual(newCatalogVersions(old,next).map(m=>m.versionId),['SP1037-5','SP1037-6']);
 assert.equal(newCatalogVersions(next,next).length,0);assert.equal(newCatalogVersions([],next).length,10);
});
