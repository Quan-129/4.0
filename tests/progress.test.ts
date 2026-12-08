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

import {dayPracticeStatus} from '../apps/web/src/domain.ts';
test('day completion uses unique ordinary answered questions, not notes or perfect rounds',()=>{const manifest={...m('v1','standard',3),courseCode:'SP1037'};const first={...a('a',{q1:'A',q2:'B',q3:'C'}),correctness:{q1:true,q2:false,q3:true}};assert.deepEqual(dayPracticeStatus(manifest,p(first)),{answered:3,correct:2,total:3,done:true});const retry={...a('b',{q2:'A'}),correctness:{q2:true}};assert.deepEqual(dayPracticeStatus(manifest,p(first,retry)),{answered:3,correct:3,total:3,done:true});assert.equal(dayPracticeStatus(manifest,recordPage(emptyProgress(),'notes',1)).done,false);});
test('practice day status ignores hunt-only answers, invalid options and other versions',()=>{const manifest={...m('v1','standard',3),courseCode:'SP1007'};const ordinary=a('a',{q1:'A',q2:'X'}),hunt={...a('h',{q2:'B',q3:'C'}),huntDay:1};assert.deepEqual(dayPracticeStatus(manifest,p(ordinary,hunt,a('other',{q3:'C'},'old'))),{answered:1,correct:0,total:3,done:false});assert.equal(dayPracticeStatus({...manifest,courseCode:'CO3117'},p(ordinary)).done,false);});

import {studyDayLabel} from '../apps/web/src/domain.ts';
test('named supplemental reference is separate from normal numbered study days',()=>{const reference={...m(),courseCode:'CO3117',dayNo:999,referenceTitle:'Tổng hợp ôn thi · 4 mặt A4'};assert.equal(studyDayLabel(reference),'Tổng hợp ôn thi · 4 mặt A4');assert.equal(studyDayLabel({...reference,courseCode:'SP1037',dayNo:5}),'Ngày 05');assert.equal(studyDayLabel({...reference,referenceTitle:undefined,dayNo:4}),'Ngày 04');});

import {keyboardIsOpen,pdfGesturePage,pdfGestureZoom} from '../apps/web/src/mobile-domain.ts';
test('mobile keyboard detection excludes unfocused viewport changes and browser pinch zoom',()=>{assert.equal(keyboardIsOpen(800,450,true),true);assert.equal(keyboardIsOpen(800,450,false),false);assert.equal(keyboardIsOpen(800,760,true),false);assert.equal(keyboardIsOpen(800,450,true,1.5),false);});
test('PDF gestures preserve scroll, page limits and zoom limits',()=>{assert.equal(pdfGesturePage(2,4,-100,10,false),3);assert.equal(pdfGesturePage(2,4,100,10,false),1);assert.equal(pdfGesturePage(2,4,-100,100,false),2);assert.equal(pdfGesturePage(2,4,-100,10,true),2);assert.equal(pdfGesturePage(4,4,-100,0,false),4);assert.equal(pdfGestureZoom(1,100,150),1.5);assert.equal(pdfGestureZoom(2,100,200),2.5);assert.equal(pdfGestureZoom(1,100,102),1);});

import {activeInterval,exactMatch,parseTypingPack,scoreTyping,typingDelta,typingStats,type Material} from '../apps/web/src/typing-domain.ts';
test('typing requires every character and preserves Vietnamese NFC',()=>{assert.equal(exactMatch(String.fromCodePoint(97,769),'á'),true);assert.equal(exactMatch('Á','á'),false);assert.equal(exactMatch('a.','a'),false);assert.deepEqual(typingDelta('a','ab','ab'),{correct:1,total:1});assert.deepEqual(typingDelta('ax','a','ab'),{correct:0,total:0});assert.equal(activeInterval(0,60000),15000);assert.equal(scoreTyping(42,96.5,100),9.35);});
test('typing progress is day-wide and duplicate segment results do not inflate it',()=>{const m:Material={id:'id',user_id:'u',course_code:'SP1007',day_no:1,passages:['abc','de'],source_sha256:'h'};const r={user_id:'u',material_id:'id',ordinal:0,submitted_text:'abc',correct_keys:3,total_keys:4,active_ms:6000};const s=typingStats(m,[r,r],[]);assert.equal(s.covered,3);assert.equal(s.completed,1);assert.equal(s.ordinal,1);assert.equal(s.progress,60);assert.equal(s.accuracy,75);assert.equal(typingStats(m,[r,{...r,ordinal:1,submitted_text:'de',correct_keys:2,total_keys:2}],[]).done,true);assert.equal(parseTypingPack({course:'SP1007',days:[{day:1,passages:['abc']}]},'SP1007',[1]).length,1);assert.throws(()=>parseTypingPack({course:'SP1007',days:[{day:2,passages:['abc']}]},'SP1007',[1]));});

import {typingPreview} from '../apps/web/src/typing-domain.ts';
test('Vietnamese IME preedit updates visible characters and progress before Space without recording provisional mistakes',()=>{const m:Material={id:'id',user_id:'u',course_code:'SP1007',day_no:1,passages:['nhà nước'],source_sha256:'h'};const d={user_id:'u',material_id:'id',device_id:'device',ordinal:0,draft_text:'nh',correct_keys:2,total_keys:2,active_ms:500,updated_at:'2026-12-08T00:00:00Z'};const preview=typingPreview(d,'nha',0);assert.equal(preview.draft_text,'nha');assert.equal(typingPreview(d,'nha'+String.fromCodePoint(768),0).draft_text,'nhà');assert.equal(typingStats(m,[],[typingPreview(d,'nhà',0)]).covered,3);assert.equal(d.draft_text,'nh');assert.equal(preview.correct_keys,2);assert.equal(preview.total_keys,2);assert.equal(typingPreview(d,'wrong',1),d);assert.equal(typingStats(m,[],[typingPreview(d,'nhà nước',0)]).done,false);});
test('typing UI renders preedit immediately but does not complete during composition',async()=>{const {readFileSync}=await import('node:fs');const source=readFileSync(new URL('../apps/web/src/TypingStudy.tsx',import.meta.url),'utf8');assert.ok(source.includes('entered=chars(preview.draft_text)'));assert.ok(source.includes('if(composing.current||isComposing)return;'));assert.ok(source.includes('onInput={'));assert.ok(source.includes('onCompositionEnd={'));assert.ok(source.includes('previewStats.covered'));});

import {typingMismatch,typingSymbol} from '../apps/web/src/typing-domain.ts';
test('typing error recovery preserves the source and correct prefix without skipping errors',()=>{const source='Theo quan điểm';const x=typingMismatch('ssTheo quan',source);assert.equal(x.prefix,0);assert.equal(x.hasError,true);assert.equal(x.expected,'T');assert.equal(x.actual,'s');assert.equal(x.correctPrefix,'');const y=typingMismatch('Theo quxn',source);assert.equal(y.correctPrefix,'Theo qu');assert.equal(y.expected,'a');assert.equal(y.actual,'x');assert.equal(typingMismatch('Theo',source).hasError,false);assert.equal(typingMismatch(source+'x',source).hasError,true);assert.equal(typingSymbol(' '),'khoảng trắng');assert.equal(exactMatch(x.correctPrefix,source),false);});

import {completeTypingWord} from '../apps/web/src/typing-domain.ts';
test('Tab finishes exactly one word, including trailing separator and NFC accents',()=>{assert.deepEqual(completeTypingWord('','Theo quan điểm.'),{text:'Theo ',added:5});assert.deepEqual(completeTypingWord('Theo qu','Theo quan điểm.'),{text:'Theo quan ',added:3});assert.deepEqual(completeTypingWord('Theo quan ','Theo quan điểm.'),{text:'Theo quan điểm.',added:5});assert.equal(completeTypingWord('ssTheo','Theo quan điểm.'),null);assert.equal(completeTypingWord('Theo','Theo'),null);assert.equal(completeTypingWord('nha'+String.fromCodePoint(768),'nhà nước').text,'nhà ');assert.equal(completeTypingWord('a','a  b c').text,'a  b ');});
test('Tab assistance contributes to completion but not manual WPM or accuracy',()=>{const m:Material={id:'id',user_id:'u',course_code:'SP1007',day_no:1,passages:['abc de'],source_sha256:'h'};const r={user_id:'u',material_id:'id',ordinal:0,submitted_text:'abc de',correct_keys:6,total_keys:7,active_ms:12000,assisted_chars:4};const s=typingStats(m,[r],[]);assert.equal(s.progress,100);assert.equal(s.done,true);assert.equal(s.manualChars,2);assert.equal(s.wpm,2);assert.ok(Math.abs(s.accuracy-200/3)<1e-9);assert.equal(s.assisted,4);const all=typingStats(m,[{...r,total_keys:6,assisted_chars:6}],[]);assert.equal(all.wpm,0);assert.equal(all.accuracy,0);assert.equal(all.score,2);});
