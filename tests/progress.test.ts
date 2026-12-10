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
test('Tab finishes exactly one word, including trailing separator and NFC accents',()=>{assert.deepEqual(completeTypingWord('','Theo quan điểm.'),{text:'Theo ',added:5});assert.deepEqual(completeTypingWord('Theo qu','Theo quan điểm.'),{text:'Theo quan ',added:3});assert.deepEqual(completeTypingWord('Theo quan ','Theo quan điểm.'),{text:'Theo quan điểm.',added:5});assert.equal(completeTypingWord('ssTheo','Theo quan điểm.'),null);assert.equal(completeTypingWord('Theo','Theo'),null);assert.equal(completeTypingWord('nha'+String.fromCodePoint(768),'nhà nước')?.text,'nhà ');assert.equal(completeTypingWord('a','a  b c')?.text,'a  ');assert.equal(completeTypingWord('a  ','a  b c')?.text,'a  b ');});
test('Tab assistance contributes to completion but not manual WPM or accuracy',()=>{const m:Material={id:'id',user_id:'u',course_code:'SP1007',day_no:1,passages:['abc de'],source_sha256:'h'};const r={user_id:'u',material_id:'id',ordinal:0,submitted_text:'abc de',correct_keys:6,total_keys:7,active_ms:12000,assisted_chars:4};const s=typingStats(m,[r],[]);assert.equal(s.progress,100);assert.equal(s.done,true);assert.equal(s.manualChars,2);assert.equal(s.wpm,2);assert.ok(Math.abs(s.accuracy-200/3)<1e-9);assert.equal(s.assisted,4);const all=typingStats(m,[{...r,total_keys:6,assisted_chars:6}],[]);assert.equal(all.wpm,0);assert.equal(all.accuracy,0);assert.equal(all.score,2);});

import {typingDayNumbers,courseDayNumbers,parseTypingBatch} from '../apps/web/src/typing-domain.ts';
test('CO3117 supports ten typing days without publishing fake PDF or quiz manifests',()=>{assert.deepEqual(typingDayNumbers('CO3117',[1,2,3,4,999]),[1,2,3,4,5,6,7,8,9,10]);assert.deepEqual(courseDayNumbers('CO3117',[1,2,3,4,999]),[1,2,3,4,5,6,7,8,9,10,999]);assert.deepEqual(typingDayNumbers('NMAI',[1]),[]);assert.deepEqual(typingDayNumbers('SP1037',[2,1]),[1,2]);});
test('bulk import validates every course and rejects duplicate or out-of-range packs',()=>{const a={course:'SP1037',days:[{day:1,passages:['abc']}]},b={course:'CO3117',days:[{day:10,passages:['SVM']}]},allowed={SP1037:[1],CO3117:[10]};assert.equal(parseTypingBatch({packs:[a,b]},allowed).length,2);assert.equal(parseTypingBatch(a,allowed).length,1);assert.throws(()=>parseTypingBatch({packs:[a,a]},allowed));assert.throws(()=>parseTypingBatch({packs:[a,b]},{SP1037:[1],CO3117:[1]}));});

import {bubbleSamples,bubbleEvent} from '../apps/web/src/typing-bubble-audio.ts';
test('water bubble PCM is short, bounded and smoothly returns to silence',()=>{for(const kind of ['correct','wrong','space','delete','tab','complete','preview'] as const){const a=bubbleSamples(kind,48000,0,7);assert.ok(a.length>=1920&&a.length<=5760);assert.equal(a[0],0);assert.equal(a[a.length-1],0);assert.ok(a.every(x=>Number.isFinite(x)&&Math.abs(x)<.5));assert.ok(a.some(x=>Math.abs(x)>.015));}assert.notDeepEqual(bubbleSamples('correct',44100,-1),bubbleSamples('correct',44100,1));});
test('water bubbles follow actual input, not duplicate events or provisional Vietnamese errors',()=>{assert.equal(bubbleEvent('','n','nhà'),'correct');assert.equal(bubbleEvent('n','nh','nhà'),'correct');assert.equal(bubbleEvent('nh','nha','nhà',true),'preview');assert.equal(bubbleEvent('nha','nhà','nhà',true),'preview');assert.equal(bubbleEvent('nhà','nha'+String.fromCodePoint(768),'nhà'),null);assert.equal(bubbleEvent('nhà','nhà ','nhà nước'),'space');assert.equal(bubbleEvent('nhà ','nhà x','nhà nước'),'wrong');assert.equal(bubbleEvent('nhà x','nhà ','nhà nước'),'delete');});

import {taskAt,visibleNodes,copiedOriginalResults,parseMindmapPack} from '../apps/web/src/mindmap-domain.ts';
test('knowledge tree unlocks by level summary, not by individual node',()=>{const plan={version:'1.0' as const,title:'Root',nodes:[{id:'r',parent_id:null,order:0,title:'R',kind:'concept',prepare:'',depth:1},{id:'a',parent_id:'r',order:0,title:'A',kind:'example',prepare:'',depth:2},{id:'b',parent_id:'r',order:1,title:'B',kind:'analysis',prepare:'',depth:2},{id:'c',parent_id:'a',order:0,title:'C',kind:'detail',prepare:'',depth:3}],tasks:[{id:'r',kind:'node' as const,nodeId:'r',depth:1,title:'R',start:0,end:1},{id:'level:1',kind:'level' as const,depth:1,title:'KL',start:1,end:2},{id:'a',kind:'node' as const,nodeId:'a',depth:2,title:'A',start:2,end:3},{id:'b',kind:'node' as const,nodeId:'b',depth:2,title:'B',start:3,end:4},{id:'level:2',kind:'level' as const,depth:2,title:'KL2',start:4,end:5},{id:'c',kind:'node' as const,nodeId:'c',depth:3,title:'C',start:5,end:6}],originals:[]};assert.equal(visibleNodes(plan,1).length,1);assert.equal(visibleNodes(plan,2).length,3);assert.equal(visibleNodes(plan,4).length,3);assert.equal(visibleNodes(plan,5).length,4);assert.equal(taskAt(plan,4)?.kind,'level');assert.throws(()=>parseMindmapPack({schema_version:'1.0',course:'SP1007',status:'sample',days:[]}));});
test('tree migration only copies matching original ordinal and text, never editorial',()=>{const old={id:'old',user_id:'u',course_code:'SP1007',day_no:1,passages:['abc','def'],source_sha256:'x'},next={...old,id:'new',course_code:'SP1007_MAP',passages:['intro','def','abc'],mindmap:{version:'1.0' as const,title:'t',nodes:[],tasks:[],originals:[{ordinal:1,index:1,sha256:'x'},{ordinal:2,index:0,sha256:'y'}]}};const r={user_id:'u',material_id:'old',ordinal:0,submitted_text:'abc',correct_keys:3,total_keys:3,active_ms:100};assert.deepEqual(copiedOriginalResults(old,next,[r]).map(x=>[x.material_id,x.ordinal]),[['new',2]]);assert.deepEqual(copiedOriginalResults(old,next,[{...r,submitted_text:'xyz'}]),[]);assert.deepEqual(copiedOriginalResults(old,next,[r,{...r,material_id:'new',ordinal:2}]),[]);});

import {layoutKnowledge,fitCamera,zoomCamera,gestureCamera,measurePointers} from '../apps/web/src/knowledge-camera.ts';
test('knowledge canvas fits complete tree, preserves pointer anchor and supports pinch translation',()=>{
 const layout=layoutKnowledge([{id:'r',parent_id:null,order:0,title:'Root',kind:'concept',prepare:'',depth:1},{id:'a',parent_id:'r',order:0,title:'Một nhánh với tên rất dài để kiểm tra xuống dòng và kích thước',kind:'example',prepare:'',depth:2},{id:'b',parent_id:'r',order:1,title:'B',kind:'analysis',prepare:'',depth:2}]);
 assert.equal(layout.nodes.length,3);const a=layout.nodes[1],b=layout.nodes[2];assert.ok(a.y+a.height<b.y);assert.ok(a.lines.length>1);
 for(const v of [{width:360,height:240},{width:1200,height:700}]){const c=fitCamera(layout.bounds,v);assert.ok(c.x>=0&&c.y>=0);assert.ok(c.x+layout.bounds.width*c.scale<=v.width+.0001);assert.ok(c.y+layout.bounds.height*c.scale<=v.height+.0001);}
 const c={x:40,y:30,scale:.5},p={x:100,y:140},z=zoomCamera(c,p,2);assert.equal((p.x-z.x)/z.scale,(p.x-c.x)/c.scale);assert.equal((p.y-z.y)/z.scale,(p.y-c.y)/c.scale);
 const g=gestureCamera(c,p,{x:130,y:160},2);assert.equal(g.x,z.x+30);assert.equal(g.y,z.y+20);assert.deepEqual(measurePointers([{x:10,y:20},{x:30,y:20}]),{x:20,y:20,distance:20});
});

import {mindmapCourse,mindmapCode,mindmapSourceCounts,parseMindmapBatch,isMindmapPack} from '../apps/web/src/mindmap-domain.ts';
test('five knowledge tree courses, versioned keys and batch validation',()=>{
 assert.equal(mindmapCourse('CO3117'),true);assert.equal(mindmapCourse('NMAI'),false);assert.equal(mindmapCourse('constructor'),false);
 assert.equal(mindmapCode('IM1025'),'IM1025_MAP');
 assert.deepEqual(Object.values(mindmapSourceCounts).map(a=>a.reduce((s,n)=>s+n,0)),[670,405,508,450,303]);
 assert.equal(isMindmapPack({packs:[{schema_version:'1.0'}]}),true);assert.equal(isMindmapPack({packs:[{course:'SP1007'}]}),false);
 assert.throws(()=>parseMindmapBatch({packs:[{course:'NMAI'}]}));assert.throws(()=>parseMindmapBatch({course:'SP1037'},'IM1019'));
});
test('all course packs parse full breadth-first curriculum and reject duplicate packs',()=>{
 const pack=(course:string)=>({course,schema_version:'1.0',status:'full',days:mindmapSourceCounts[course].map((count,i)=>{const day=i+1,ref={day,index:0,sha256:'a'.repeat(64)},block=(id:string)=>({id:'d'+day+id,text:'summary',origin:'editorial',source_refs:[ref]});return {day,title:'Day '+day,root_id:'root',nodes:[{id:'root',parent_id:null,order:0,title:'Root',kind:'concept',blocks:Array.from({length:count},(_,index)=>({id:'d'+day+'p'+index,text:'text '+index,origin:'original',source_refs:[{...ref,index}]}))}],level_summaries:[{depth:1,blocks:[block('level')]}],day_summary:[block('day')]};})});
 const packs=['SP1037','IM1019','IM1025','CO3117'].map(pack),parsed=parseMindmapBatch({packs});assert.equal(parsed.length,4);assert.equal(parsed.reduce((n,p)=>n+p.days.length,0),40);assert.equal(parsed.reduce((n,p)=>n+p.days.reduce((m,d)=>m+d.plan.originals.length,0),0),1666);assert.throws(()=>parseMindmapBatch({packs:[packs[0],packs[0]]}));
 const old={id:'old',user_id:'u',course_code:'CO3117',day_no:1,passages:['SVM'],source_sha256:'x'},next={...old,id:'new',course_code:'CO3117_MAP',passages:['intro','SVM'],mindmap:{version:'1.0' as const,title:'T',nodes:[],tasks:[],originals:[{ordinal:1,index:0,sha256:'x'}]}};
 const r={user_id:'u',material_id:'old',ordinal:0,submitted_text:'SVM',correct_keys:3,total_keys:3,active_ms:100};assert.equal(copiedOriginalResults(old,next,[r])[0].ordinal,1);assert.equal(copiedOriginalResults(old,{...next,course_code:'IM1019_MAP'},[r]).length,0);
});

test('day study flow nests three practice modes and retains existing typing progress',async()=>{const {readFileSync}=await import('node:fs');const flow=readFileSync(new URL('../apps/web/src/StudyFlow.tsx',import.meta.url),'utf8'),main=readFileSync(new URL('../apps/web/src/main.tsx',import.meta.url),'utf8');assert.equal((flow.match(/className="study-flow-node stage-(?:simulation|typing|practice)"/g)||[]).length,3);assert.ok(flow.includes("p.active==='practice'&&p.canPractice"));assert.ok(flow.includes('p.canGame&&'));assert.ok(flow.includes('value={p.typing.covered}'));assert.ok(flow.includes('value={p.answered}'));assert.ok(main.includes('openTarget={()=>nav(\'/game-learn/'));assert.ok(main.includes('openEndless={()=>nav(\'/game-endless/'));assert.ok(main.includes('canPractice={false}'));assert.ok(main.includes('flow={currentTypingDay}'));});

import {reviewDay,isReviewPack,parseReviewPack} from '../apps/web/src/review-domain.ts';
test('review edition is restricted to SP1007 day 6 and rejects incomplete coverage',()=>{assert.equal(reviewDay('SP1007',6),true);assert.equal(reviewDay('SP1007',5),false);assert.equal(reviewDay('SP1037',6),false);assert.equal(isReviewPack({schema_version:'review-1.0'}),true);assert.throws(()=>parseReviewPack({schema_version:'review-1.0',course:'SP1007',day:6,passages:['x'],plan:{}}));});
test('simulation reveals only current and earlier steps and keeps exercise outline',async()=>{const {readFileSync}=await import('node:fs');const s=readFileSync(new URL('../apps/web/src/SimulationStudy.tsx',import.meta.url),'utf8');assert.ok(s.includes('l.steps.slice(0,pos.step)'));assert.ok(s.includes('Sườn giải'));assert.ok(s.includes("e.code==='Space'"));});

test('completed simulation lessons show green status in desktop and mobile navigation',async()=>{const {readFileSync}=await import('node:fs');const s=readFileSync(new URL('../apps/web/src/SimulationStudy.tsx',import.meta.url),'utf8'),css=readFileSync(new URL('../apps/web/src/typing.css',import.meta.url),'utf8');assert.ok(s.includes("className={pos.seen.includes(i)?'simulation-lesson-done':undefined}"));assert.ok(s.includes("pos.seen.includes(pos.lesson)?' simulation-lesson-done'"));assert.ok(css.includes('.simulation-list button.simulation-lesson-done{color:var(--good)'));assert.ok(css.includes('.simulation-list button.simulation-lesson-done[aria-current=step]'));});

import {isPracticePack,parsePracticePack,practiceAt,practiceCompleted} from '../apps/web/src/review-domain.ts';
test('practice question completion requires all stages and next ordinal changes question',()=>{
 const q={id:'a',typeId:'a',title:'A',round:1,totalRounds:2,refs:[1],start:0,end:4,labels:['Câu hỏi','Trả lời','Giải thích','Mẹo nhớ']},r={...q,id:'b',typeId:'b',start:4,end:8};
 assert.equal(practiceAt([q,r],3)?.id,'a');assert.equal(practiceAt([q,r],4)?.id,'b');assert.equal(practiceCompleted(q,new Set([0,1,2])),false);assert.equal(practiceCompleted(q,new Set([0,1,2,3])),true);assert.equal(isPracticePack({schema_version:'practice-1.0'}),true);assert.throws(()=>parsePracticePack({schema_version:'practice-1.0',course:'SP1007',day:5}));
});

import {isCompactPracticePack,compactPractice} from '../apps/web/src/review-domain.ts';
test('compact day 6 accepts 19 distinct families once, covers all 78 refs and validates diagrams',()=>{const pack={schema_version:'practice-compact-1.0',course:'SP1007',day:6,questions:Array.from({length:19},(_,i)=>({id:'q'+i,typeId:'t'+i,title:'Title '+i,round:1,totalRounds:1,refs:Array.from({length:i===18?6:4},(_,j)=>i*4+j+1),parts:[{label:'Câu hỏi',text:'Question '+i,diagrams:[{kind:'flow',title:'Timeline',items:['A','B']}]},{label:'Lời giải',text:'Answer'},{label:'Giải thích',text:'Explain'},{label:'Mẹo nhớ',text:'Tip'}]})),simulationDiagrams:[]};assert.ok(isCompactPracticePack(pack));const p=parsePracticePack(pack);assert.equal(p.passages.length,76);assert.equal(p.plan.practice?.length,19);assert.equal(p.plan.practice?.[0].diagrams?.[0][0].kind,'flow');assert.ok(compactPractice({mindmap:p.plan}));assert.throws(()=>parsePracticePack({...pack,questions:pack.questions.slice(1)}));assert.throws(()=>parsePracticePack({...pack,questions:pack.questions.map((q,i)=>i===0?{...q,totalRounds:2}:q)}));assert.throws(()=>parsePracticePack({...pack,questions:pack.questions.map((q,i)=>i===0?{...q,parts:[{...q.parts[0],diagrams:[{kind:'html',title:'x'}]},...q.parts.slice(1)]}:q)}));});

import {layoutFamily,familyConnector} from '../apps/web/src/study-diagram-layout.ts';
test('family tree lays siblings at the same depth and routes connectors to each child',()=>{
 const leaf=(name:string)=>({name,note:'',dead:false,children:[]});
 const root={...leaf('An'),children:[{...leaf('Bình'),dead:true,note:'chết trước An',children:[leaf('Minh'),leaf('Nam')]},leaf('Cường')]};
 const l=layoutFamily(root),[a,b,m,n,c]=l.cells;
 assert.equal(l.columns,3);assert.equal(l.depth,2);
 assert.equal(b.depth,c.depth);assert.equal(m.depth,n.depth);
 assert.deepEqual([a.start,a.span,b.start,b.span,c.start,c.span],[0,3,0,2,2,1]);
 const lines=familyConnector(a);assert.equal(lines.length,4);
 assert.ok(Math.abs(lines[2].x1-100/3)<1e-9);assert.ok(Math.abs(lines[3].x1-250/3)<1e-9);
 assert.equal(lines[2].y2,100);assert.equal(lines[3].y2,100);
 assert.deepEqual(familyConnector(c),[]);
 const single=layoutFamily({...leaf('Root'),children:[leaf('Only')]});assert.equal(single.columns,1);assert.equal(familyConnector(single.cells[0])[2].x1,50);
});

import {practiceDay} from '../apps/web/src/review-domain.ts';
import {practiceMap,practiceNodeDone} from '../apps/web/src/practice-map.ts';
test('practice map keeps existing question ranges, colors branch only when every question is done',()=>{
 const questions=[{id:'a',typeId:'mo-thua-ke',title:'A',round:1,totalRounds:1,refs:[1],start:0,end:4,labels:['Q','A','E','T']},{id:'b',typeId:'nguoi-nhan',title:'B',round:1,totalRounds:1,refs:[2],start:4,end:8,labels:['Q','A','E','T']}];
 const plan=practiceMap({version:'1.0',title:'T',nodes:[],tasks:[],originals:[],practice:questions},6);
 assert.equal(plan.nodes.length,4);assert.deepEqual(plan.tasks.map(t=>[t.start,t.end]),[[0,4],[4,8]]);
 assert.equal(taskAt(plan,0)?.id,taskAt(plan,3)?.id);assert.notEqual(taskAt(plan,3)?.id,taskAt(plan,4)?.id);
 assert.equal(practiceNodeDone(plan,'practice:question:a',new Set([0,1,2])),false);
 assert.equal(practiceNodeDone(plan,'practice:question:a',new Set([0,1,2,3])),true);
 assert.equal(practiceNodeDone(plan,'practice:group:0',new Set([0,1,2,3])),false);
 assert.equal(practiceNodeDone(plan,'practice:root',new Set([0,1,2,3,4,5,6,7])),true);
 assert.equal(practiceNodeDone(plan,'practice:root',new Set()),false);
});
test('day 7 compact practice requires all 69 refs and complete simulation and matches step diagrams',()=>{
 const refs=Array.from({length:69},(_,i)=>i+1),pack={schema_version:'practice-compact-1.0',course:'SP1007',day:7,questions:[{id:'q',typeId:'labor-test',title:'Q',round:1,totalRounds:1,refs,parts:[{label:'Câu hỏi',text:'Question'},{label:'Lời giải',text:'Answer'},{label:'Giải thích',text:'Explain'},{label:'Mẹo nhớ',text:'Tip'}]}],simulation:[{kind:'theory',title:'Lesson',intro:'Intro',refs,steps:[{title:'Step',text:'Text'}]}],simulationDiagrams:[{lesson:0,step:0,lessonTitle:'Lesson',stepTitle:'Step',diagrams:[{kind:'flow',title:'Flow',items:['A','B']}]}]};
 assert.ok(practiceDay('SP1007',6));assert.ok(practiceDay('SP1007',7));assert.ok(practiceDay('SP1007',8));assert.equal(practiceDay('SP1007',11),false);
 assert.ok(practiceDay('SP1037',7));assert.equal(practiceDay('SP1037',5),false);const p=parsePracticePack(pack);assert.equal(p.plan.simulation?.length,1);assert.ok(compactPractice({day_no:7,mindmap:p.plan}));
 assert.throws(()=>parsePracticePack({...pack,simulation:[]}));assert.throws(()=>parsePracticePack({...pack,questions:[{...pack.questions[0],refs:refs.slice(1)}]}));assert.throws(()=>parsePracticePack({...pack,simulationDiagrams:[{...pack.simulationDiagrams[0],stepTitle:'Wrong'}]}));
});

import {practiceSourceCounts,practiceTitles,practiceFileName} from '../apps/web/src/review-domain.ts';
test('compact practice days 8–10 validate their own source coverage, simulation links and map groups',()=>{
 for(const [day,prefix] of [[8,'exit-'],[9,'patent-'],[10,'rights-']] as const){
  const refs=Array.from({length:practiceSourceCounts[day]},(_,i)=>i+1),q={id:'q',typeId:prefix+'test',title:'Q',round:1,totalRounds:1,refs,parts:[{label:'Câu hỏi',text:'Question'},{label:'Trả lời',text:'Answer'},{label:'Giải thích',text:'Explain'},{label:'Mẹo nhớ',text:'Tip'}]},l={kind:'exercise',title:'Lesson',intro:'Intro',refs,steps:[{title:'Step',text:'Text'}]},pack={schema_version:'practice-compact-1.0',course:'SP1007',day,questions:[q],simulation:[l],simulationDiagrams:[{lesson:0,step:0,lessonTitle:'Lesson',stepTitle:'Step',diagrams:[{kind:'flow',title:'Flow',items:['A','B']}]}]};
  assert.ok(practiceDay('SP1007',day));const p=parsePracticePack(pack);assert.ok(compactPractice({day_no:day,mindmap:p.plan}));assert.equal(p.passages.length,4);assert.equal(p.plan.title,practiceTitles[day]+' · Gõ vận dụng');assert.ok(practiceFileName(day).includes(String(day).padStart(2,'0')));
  const tree=practiceMap(p.plan,day);assert.equal(tree.nodes[0].title,practiceTitles[day]);assert.equal(tree.nodes.length,3);assert.notEqual(tree.nodes[1].title,'Kiến thức khác');
  assert.throws(()=>parsePracticePack({...pack,questions:[{...q,refs:refs.slice(1)}]}));assert.throws(()=>parsePracticePack({...pack,simulation:[{...l,refs:refs.slice(1)}]}));assert.throws(()=>parsePracticePack({...pack,simulationDiagrams:[{...pack.simulationDiagrams[0],step:5}]}));
 }
 assert.equal(practiceDay('SP1007',11),false);assert.ok(practiceDay('SP1037',8));assert.equal(practiceDay('SP1037',11),false);
});

import {practiceCode,practiceCourse,practiceSourceCount,practiceTitle,thoughtPracticeSourceCounts} from '../apps/web/src/review-domain.ts';
test('SP1037 compact practice covers days 6–10 independently of law materials',()=>{
 for(const [day,prefix] of [[6,'party-'],[7,'state-'],[8,'unity-'],[9,'culture-'],[10,'human-']] as const){
  const refs=Array.from({length:thoughtPracticeSourceCounts[day]},(_,i)=>i+1),q={id:'q',typeId:prefix+'example',title:'Q',round:1,totalRounds:1,refs,parts:[{label:'Câu hỏi',text:'Question'},{label:'Trả lời',text:'Answer'},{label:'Giải thích',text:'Explain'},{label:'Mẹo nhớ',text:'Tip'}]},l={kind:'theory',title:'Lesson',intro:'Intro',refs,steps:[{title:'Step',text:'Text'}]},pack={schema_version:'practice-compact-1.0',course:'SP1037',day,questions:[q],simulation:[l],simulationDiagrams:[{lesson:0,step:0,lessonTitle:'Lesson',stepTitle:'Step',diagrams:[{kind:'group',title:'Compare',items:['A','B']}]}]};
  assert.ok(practiceDay('SP1037',day));assert.equal(practiceCode('SP1037'),'SP1037_PRACTICE');assert.equal(practiceCourse('SP1037_PRACTICE'),'SP1037');assert.equal(practiceCode('SP1007'),'SP1007_PRACTICE');
  const p=parsePracticePack(pack);assert.equal(p.plan.title,practiceTitle(day,'SP1037')+' · Gõ vận dụng');assert.equal(practiceSourceCount(day,'SP1037'),refs.length);assert.ok(compactPractice({day_no:day,course_code:practiceCode('SP1037'),mindmap:p.plan}));assert.ok(practiceFileName(day,'SP1037').startsWith('SP1037_'));
  const map=practiceMap(p.plan,day,'SP1037');assert.equal(map.nodes[0].title,practiceTitle(day,'SP1037'));assert.notEqual(map.nodes[1].title,'Kiến thức khác');assert.equal(map.tasks[0].start,0);assert.equal(map.tasks[0].end,4);assert.equal(practiceNodeDone(map,map.tasks[0].nodeId!,new Set([0,1,2,3])),true);
  assert.throws(()=>parsePracticePack({...pack,course:'SP1007'}));assert.throws(()=>parsePracticePack({...pack,day:5}));assert.throws(()=>parsePracticePack({...pack,simulation:[]}));assert.throws(()=>parsePracticePack({...pack,questions:[{...q,refs:refs.slice(1)}]}));assert.throws(()=>parsePracticePack({...pack,simulationDiagrams:[{...pack.simulationDiagrams[0],stepTitle:'Wrong'}]}));assert.throws(()=>parsePracticePack({...pack,schema_version:'practice-1.0'}));
 }
 assert.ok(practiceDay('IM1019',6));assert.equal(practiceDay('IM1019',4),false);assert.equal(practiceDay('IM1025',6),false);
});

import {marketingPracticeSourceCounts} from '../apps/web/src/review-domain.ts';
test('IM1019 days 5–10 have separate keys, source counts, simulation and grouped maps',()=>{
 for(const [day,prefix] of [[5,'product-'],[6,'npd-'],[7,'cost-'],[8,'channel-'],[9,'promotion-'],[10,'mix-']] as const){
  const refs=Array.from({length:marketingPracticeSourceCounts[day]},(_,i)=>i+1),q={id:'q',typeId:prefix+'example',title:'Q',round:1,totalRounds:1,refs,parts:[{label:'Câu hỏi',text:'Question'},{label:'Trả lời',text:'Answer',diagrams:[{kind:'group',title:'Compare',items:['A','B']}]},{label:'Giải thích',text:'Explain'},{label:'Mẹo nhớ',text:'Tip'}]},l={kind:'exercise',title:'Lesson',intro:'Intro',refs,steps:[{title:'Step',text:'Text'}]},pack={schema_version:'practice-compact-1.0',course:'IM1019',day,questions:[q],simulation:[l],simulationDiagrams:[{lesson:0,step:0,lessonTitle:'Lesson',stepTitle:'Step',diagrams:[{kind:'group',title:'Compare',items:['A','B']}]}]};
  assert.ok(practiceDay('IM1019',day));assert.equal(practiceCode('IM1019'),'IM1019_PRACTICE');assert.equal(practiceCourse('IM1019_PRACTICE'),'IM1019');
  const p=parsePracticePack(pack);assert.equal(p.passages.length,4);assert.equal(p.plan.title,practiceTitle(day,'IM1019')+' · Gõ vận dụng');assert.equal(practiceSourceCount(day,'IM1019'),refs.length);assert.ok(compactPractice({day_no:day,course_code:practiceCode('IM1019'),mindmap:p.plan}));assert.equal(practiceFileName(day,'IM1019'),'IM1019_NGAY_'+String(day).padStart(2,'0')+'_GO_VAN_DUNG_IMPORT.json');
  const map=practiceMap(p.plan,day,'IM1019');assert.equal(map.nodes[0].title,practiceTitle(day,'IM1019'));assert.notEqual(map.nodes[1].title,'Kiến thức khác');assert.deepEqual([map.tasks[0].start,map.tasks[0].end],[0,4]);assert.equal(practiceNodeDone(map,map.tasks[0].nodeId!,new Set([0,1,2])),false);assert.equal(practiceNodeDone(map,map.tasks[0].nodeId!,new Set([0,1,2,3])),true);
  assert.throws(()=>parsePracticePack({...pack,course:'SP1007'}));assert.throws(()=>parsePracticePack({...pack,day:4}));assert.throws(()=>parsePracticePack({...pack,simulation:[]}));assert.throws(()=>parsePracticePack({...pack,questions:[{...q,refs:refs.slice(1)}]}));assert.throws(()=>parsePracticePack({...pack,simulationDiagrams:[{...pack.simulationDiagrams[0],stepTitle:'Wrong'}]}));assert.throws(()=>parsePracticePack({...pack,schema_version:'practice-1.0'}));
 }
 assert.equal(practiceDay('IM1019',11),false);assert.equal(practiceDay('IM1025',5),false);assert.equal(practiceDay('SP1007',5),false);assert.equal(practiceDay('SP1037',5),false);
});

import {simulationKey,readSimulationPosition,parseSimulationPosition,simulationMaterial,simulationStats,courseSimulationStats} from '../apps/web/src/simulation-progress.ts';
test('simulation progress reuses saved local positions, counts only unique completed lessons, and keeps course isolation',()=>{
 const make=(code:string,day:number,id:string,steps:number[])=>({id,user_id:'user',course_code:code,day_no:day,passages:[],source_sha256:'',mindmap:{version:'1.0',title:'T',nodes:[],tasks:[],originals:[],simulation:steps.map((n,i)=>({kind:'theory' as const,title:'L'+i,intro:'Intro',refs:[1],steps:Array.from({length:n},()=>({title:'Step',text:'Text'}))}))}});
 const legacy=make('SP1007_REVIEW',6,'legacy',[3,4]),compact=make('SP1007_PRACTICE',6,'compact',[2]),thought=make('SP1037_PRACTICE',6,'thought',[1,2,3]),marketing=make('IM1019_PRACTICE',5,'marketing',[2]);
 const data=Object.fromEntries([legacy,compact,thought,marketing].map(m=>[m.course_code+':'+m.day_no,m]));
 const stored:Record<string,string>={[simulationKey(legacy)]:JSON.stringify({lesson:1,step:2,seen:[0,0,-1,99]}),[simulationKey(thought)]:JSON.stringify({lesson:2,step:1,seen:[0,1]})};
 const read=(m:Parameters<typeof readSimulationPosition>[0])=>readSimulationPosition(m,{getItem:key=>stored[key]??null});
 assert.deepEqual(read(legacy),{lesson:1,step:2,seen:[0]});
 assert.deepEqual(parseSimulationPosition({lesson:99,step:99,seen:[0,0,2,-1,'1']},[3,4]),{lesson:0,step:0,seen:[0]});
 assert.equal(simulationMaterial('SP1007',6,data)?.id,'legacy');assert.equal(simulationMaterial('SP1037',6,data)?.id,'thought');assert.equal(simulationMaterial('IM1019',5,data)?.id,'marketing');
 assert.deepEqual(courseSimulationStats('SP1007',[5,6,7,7,8],data,read),{completed:1,total:2,availableDays:1,completedDays:0,eligibleDays:3});
 assert.deepEqual(courseSimulationStats('SP1037',[6,7],data,read),{completed:2,total:3,availableDays:1,completedDays:0,eligibleDays:2});
 assert.deepEqual(simulationStats(marketing,read),{completed:0,total:1,done:false});
 assert.deepEqual(simulationStats(undefined,read),{completed:0,total:0,done:false});
 assert.equal(courseSimulationStats('IM1025',[6,7],data,read).eligibleDays,0);
});

import {mlPracticeSourceCounts,parseMLInteractive} from '../apps/web/src/review-domain.ts';
import {svmDemo,lagrangeDemo,kernelDemo,slackDemo,pcaProjection,pcaVariance,reconstructionDemo} from '../apps/web/src/ml-interactive-domain.ts';
test('CO3117 pilot validates all five days, source references and allowed interactive IDs',()=>{
 const ids=['svm-margin','lagrange-line','kernel-map','pca-angle','pca-variance'];
 for(let day=1;day<=5;day++){
  const refs=Array.from({length:mlPracticeSourceCounts[day]},(_,i)=>i+1),q={id:'q',typeId:['svm-','lagrange-','kernel-','pca-purpose','reduce-'][day-1]+'test',title:'Q',round:1,totalRounds:1,refs,parts:[{label:'Câu hỏi',text:'Question'},{label:'Trả lời',text:'Answer'},{label:'Giải thích',text:'Explain'},{label:'Mẹo nhớ',text:'Tip'}]},l={kind:'theory',title:'Lesson',intro:'Intro',refs,steps:[{title:'Step',text:'Text',interactive:ids[day-1]}]},pack={schema_version:'practice-compact-1.0',course:'CO3117',day,questions:[q],simulation:[l],simulationDiagrams:[{lesson:0,step:0,lessonTitle:'Lesson',stepTitle:'Step',diagrams:[{kind:'group',title:'Compare',items:['A','B']}]}]};
  const p=parsePracticePack(pack);assert.equal(p.plan.simulation?.[0].steps[0].interactive,ids[day-1]);assert.equal(practiceCode('CO3117'),'CO3117_PRACTICE');assert.equal(practiceCourse('CO3117_PRACTICE'),'CO3117');assert.ok(compactPractice({course_code:'CO3117_PRACTICE',day_no:day,mindmap:p.plan}));assert.notEqual(practiceMap(p.plan,day,'CO3117').nodes[1].title,'Kiến thức khác');
  assert.throws(()=>parsePracticePack({...pack,simulation:[{...l,steps:[{...l.steps[0],interactive:'unknown'}]}]}));
  assert.throws(()=>parsePracticePack({...pack,questions:[{...q,refs:refs.slice(1)}]}));
 }
 assert.ok(practiceDay('CO3117',6));assert.equal(practiceDay('CO3117',11),false);assert.equal(practiceDay('CO3117',0),false);assert.throws(()=>parseMLInteractive('svm-margin','SP1007',6));assert.throws(()=>parseMLInteractive('pca-angle','CO3117',1));
});
test('ML interactive arithmetic and limiting cases',()=>{
 assert.equal(svmDemo(0).margin,2);assert.equal(svmDemo(2).feasible,false);assert.equal(svmDemo(-1).margin,1);
 assert.deepEqual(lagrangeDemo(.5),{u:.5,v:.5,f:.5});assert.equal(lagrangeDemo(0).f,0);
 assert.equal(kernelDemo(-2).score,3);assert.equal(kernelDemo(1).score,0);assert.equal(kernelDemo(0).score,-1);
 assert.deepEqual(slackDemo(-.5,.2),{xi:1.5,penalty:.30000000000000004,status:'Sai lớp'});assert.equal(slackDemo(2,1).xi,0);
 assert.ok(pcaProjection(35).variance>pcaProjection(125).variance);assert.ok(Math.abs(pcaProjection(0).variance-pcaProjection(180).variance)<1e-10);
 assert.deepEqual(pcaVariance(2),{ratio:.9,error:1});assert.deepEqual(pcaVariance(3),{ratio:1,error:0});
 assert.deepEqual(reconstructionDemo(0),{q:3,x:4,y:1,error:4});assert.ok(reconstructionDemo(Math.atan2(2,3)*180/Math.PI).error<1e-10);
});

import {studyMathSpans,parseStudyFormula,completeStudyFormula} from '../apps/web/src/study-math-domain.ts';
test('CO3117 mathematical source spans preserve text and Tab fills an entire exact formula',()=>{
 const target='Lề tổng quát gamma=min(t*y)/norm(w). Chia w,b cùng hệ số dương.';
 const spans=studyMathSpans(target),f=spans.find(s=>s.raw==='gamma=min(t*y)/norm(w)');assert.ok(f);
 assert.ok(JSON.stringify(f.node).includes('mfrac'));assert.ok(JSON.stringify(f.node).includes('γ'));
 const prefix=Array.from(target).slice(0,f.start).join(''),r=completeStudyFormula(prefix,target,spans);
 assert.equal(r?.text,prefix+f.raw);assert.equal(r?.added,Array.from(f.raw).length);
 assert.equal(completeStudyFormula(prefix+'WRONG',target,spans),null);
 assert.equal(completeStudyFormula(prefix+'gamma=',target,spans)?.text,prefix+f.raw);
 assert.equal(studyMathSpans('Không tối đa khoảng cách trung bình.').length,0);
 for(const raw of ['S=[[5,2],[2,2]]','q=U_hat^T*(x-mu)','u1=(2,1)/sqrt(5)','L*=sum(a)-0.5*norm(w)^2','0<=a<=C','xi=max(0,1-m)','lambda=sigma^2/N','K(u,v)=phi(u)^T*phi(v)']){
  assert.ok(parseStudyFormula(raw),raw);assert.equal(studyMathSpans(raw)[0]?.raw,raw);
 }
 assert.ok(JSON.stringify(parseStudyFormula('S=[[5,2],[2,2]]')).includes('mtable'));
 assert.ok(JSON.stringify(parseStudyFormula('u1=(2,1)/sqrt(5)')).includes('msqrt'));
 assert.ok(JSON.stringify(parseStudyFormula('q=U_hat^T*(x-mu)')).includes('mover'));
 assert.equal(studyMathSpans('R=sum(lambda giữ)/sum(lambda)')[0]?.raw,'R=sum(lambda giữ)/sum(lambda)');
 const mixed='Độ dài d=2/sqrt(13)≈0.5547. Dữ liệu gốc.';
 const cs=Array.from(mixed),ranges=studyMathSpans(mixed);for(const s of ranges)assert.equal(cs.slice(s.start,s.end).join(''),s.raw);
});

import {ldaProjection,bootstrapDemo,committeeError,majorityProb,adaAlpha,adaWeights,weightedVote,bayesPosterior,softmaxDemo,binaryEntropy,hmmPaths,crfScores} from '../apps/web/src/ml-interactive-domain.ts';
test('CO3117 days 6–10 accept per-day interactive diagrams and source coverage',()=>{
 for(const [day,id,prefix] of [[6,'lda-angle','lda-purpose'],[7,'bootstrap-draw','bootstrap-'],[8,'adaboost-alpha','boost-'],[9,'bayes-posterior','bayes-'],[10,'hmm-paths','hmm-']] as const){
  const refs=Array.from({length:mlPracticeSourceCounts[day]},(_,i)=>i+1),q={id:'q',typeId:prefix+'x',title:'Q',round:1,totalRounds:1,refs,parts:[{label:'Câu hỏi',text:'Question'},{label:'Trả lời',text:'Answer'},{label:'Giải thích',text:'Explain'},{label:'Mẹo nhớ',text:'Tip'}]},l={kind:'theory',title:'Lesson',intro:'Intro',refs,steps:[{title:'Step',text:'Text',interactive:id}]};
  const pack={schema_version:'practice-compact-1.0',course:'CO3117',day,questions:[q],simulation:[l]};
  assert.ok(practiceDay('CO3117',day));const p=parsePracticePack(pack);assert.equal(p.plan.simulation?.[0].steps[0].interactive,id);assert.ok(compactPractice({course_code:'CO3117_PRACTICE',day_no:day,mindmap:p.plan}));assert.notEqual(practiceMap(p.plan,day,'CO3117').nodes[1].title,'Kiến thức khác');assert.throws(()=>parsePracticePack({...pack,simulation:[{...l,steps:[{...l.steps[0],interactive:'svm-margin'}]}]}));
 }
});
test('ML final interactive arithmetic matches source examples',()=>{
 const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8);
 assert.ok(ldaProjection(45).ratio>ldaProjection(135).ratio);
 const b=bootstrapDemo(5,[0,1,1,3,4]);assert.equal(b.unique,4);assert.deepEqual(b.oob,[3]);near(b.p0,.32768);
 near(committeeError(5,0),.2);near(committeeError(5,1),1);near(majorityProb(3,.6),.648);near(majorityProb(7,.6),.710208);
 near(adaAlpha(.25),Math.log(3));const w=adaWeights([.25,.25,.25,.25],[true,false,false,false])!;near(w.weights[0],.5);near(w.weights[1],1/6);assert.equal(adaWeights([1],[true]),null);
 near(weightedVote([2,.4,.5],[1,-1,-1]),1.1);near(bayesPosterior(.3,.8,.05).posterior,.24/.275);near(softmaxDemo([.4,-.4])[0],1/(1+Math.exp(-.8)));
 near(binaryEntropy(.5),Math.log(2));near(binaryEntropy(0),0);const h=hmmPaths(.5,.8);near(h.total,.2314);near(h.best.value,.105);assert.equal(h.best.label,'1→1');const c=crfScores(-.5);assert.deepEqual(c.scores,[0,.5,-.5,1]);near(c.probs.reduce((s,x)=>s+x,0),1);
});
test('math renderer recognizes probability notation and new Greek variables',()=>{
 for(const raw of ['P(y|x)=P(x|y)*P(y)/P(x)','alpha=ln((1-epsilon)/epsilon)','H=-sum(p(y)*ln(p(y)))','E_COM=E_AV/M','delta_t(j)=b_j(O_t)*max(delta_1(i)*a_ij)']){
  assert.ok(parseStudyFormula(raw),raw);assert.equal(studyMathSpans(raw)[0]?.raw,raw);
 }
});
