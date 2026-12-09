import {test} from 'node:test';import assert from 'node:assert/strict';
import {emptyProgress,type Manifest,type Question,type Progress} from '../apps/web/src/domain.ts';
import {normalizeAnswer,answerMatches,matchingPrefix,remainingMs,isTimely,choiceWindow,ordinaryGameStage,recordGameChoice,endlessPool,randomEndless,voiceText} from '../apps/web/src/target-game-domain.ts';
import {resolveVoiceAsset,toVoiceAsset,voiceMetaKey,type VoiceMetaEntry} from '../apps/web/src/game-voice-domain.ts';
const m:Manifest={schemaVersion:1,versionId:'v',courseCode:'SP1037',dayNo:1,revision:1,kind:'standard',sourceSha256:'',pageCount:1,questionCount:3,sections:{},assets:[{id:'asset',path:'quiz.json',kind:'quiz_bundle',bytes:1,sha256:''}]};
const qs:Question[]=Array.from({length:3},(_,i)=>({id:'q'+i,sourceId:'s'+i,ordinal:i+1,stem:'Câu '+i,options:[{id:'A',text:'Chủ nghĩa Mác – Lênin.'},{id:'B',text:'B'},{id:'C',text:'C'},{id:'D',text:'D'}],correctOptionId:'A',explanation:'',example:''}));
test('normalize Vietnamese pilot answers',()=>{assert.equal(normalizeAnswer('Chủ nghĩa Mác – Lênin.'),'chunghiamaclenin');assert.ok(answerMatches('chunghiamaclenin',qs[0].options[0].text));assert.equal(matchingPrefix('chunghix',qs[0].options[0].text),7);assert.ok(!answerMatches('',''));});
test('strict 3 second cutoff',()=>{assert.equal(remainingMs(4000,1000),3000);assert.equal(remainingMs(4000,4000),0);assert.ok(isTimely(4000,3999));assert.ok(!isTimely(4000,4000));});
test('timeout never creates an answer; wrong answer returns until correct choice',()=>{let p=emptyProgress();assert.equal(recordGameChoice(p,m,qs,qs[0],null),p);p=recordGameChoice(p,m,qs,qs[0],'B');p=recordGameChoice(p,m,qs,qs[1],'A');p=recordGameChoice(p,m,qs,qs[2],'A');assert.equal(ordinaryGameStage(p,qs).done,false);assert.equal(ordinaryGameStage(p,qs).question?.id,'q0');p=recordGameChoice(p,m,qs,qs[0],'C');assert.equal(ordinaryGameStage(p,qs).done,false);p=recordGameChoice(p,m,qs,qs[0],'A');assert.equal(ordinaryGameStage(p,qs).done,true);assert.equal(p.attempts.length,3);});
test('endless uses ordinary answered questions only and never stops on a nonempty pool',()=>{const p:Progress={...emptyProgress(),attempts:[{id:'a',versionId:'v',answers:{q0:'B',q1:'A'},index:0,createdAt:0,completed:false},{id:'h',versionId:'v',answers:{q2:'A'},index:0,createdAt:0,completed:true,huntDay:1,huntTargets:['q2']}]};const pool=endlessPool(qs.map(q=>({manifest:m,q})),{v:p});assert.deepEqual(pool.map(i=>i.q.id),['q0','q1']);let prev:string|undefined;for(let i=0;i<1000;i++){const next=randomEndless(pool,prev,()=>0)!;assert.notEqual(next.q.id,prev);prev=next.q.id;}assert.equal(randomEndless([pool[0]],'q0')?.q.id,'q0');assert.equal(randomEndless([]),undefined);});
test('narration includes original option order',()=>assert.equal(voiceText(qs[0]),'Câu 0\nĐáp án một. Chủ nghĩa Mác – Lênin.\nĐáp án hai. B\nĐáp án ba. C\nĐáp án bốn. D'));
test('offline voice metadata resolves matching version, question, and text checksum',()=>{
 const entries:VoiceMetaEntry[]=[{id:'a1',version_id:'v',question_id:'q0',object_key:'game-voice/v/q0.mp3',bytes:12345,sha256:'abc',text_sha256:'hash0'}];
 assert.equal(voiceMetaKey('u1','v'),'voice-meta:u1:v');
 const asset=resolveVoiceAsset(entries,'v',qs[0],'hash0');
 assert.deepEqual(asset,toVoiceAsset(entries[0]));
 assert.throws(()=>resolveVoiceAsset(entries,'v',qs[1],'hash0'),/Chưa có audio An/);
 assert.throws(()=>resolveVoiceAsset(entries,'v',qs[0],'wrong'),/không khớp văn bản/);
});

test('early choices are open during narration, even before a countdown exists',()=>{
 assert.equal(choiceWindow('read',0,50000),'open');
 assert.equal(choiceWindow('choose',53000,50000),'open');
 assert.equal(choiceWindow('choose',53000,52999),'open');
 assert.equal(choiceWindow('choose',53000,53000),'expired');
 assert.equal(choiceWindow('choose',53000,54000),'expired');
 for(const phase of ['ready','paused','type','hit','saving','save-error'])assert.equal(choiceWindow(phase,53000,50000),'closed');
});

import {LEARN_THINK_MS,DANGER,START_FRONT,TARGET_SPACING,nextTargetFront,targetX,DEFAULT_SPEED,clampSpeed,targetVelocity,moveFront,travelRemainingMs,shuffled,rotateTargets,shotDelta,choiceStatus,recordLearningChoice} from '../apps/web/src/moving-target-domain.ts';
test('moving targets use strict 2 seconds but accept early answers',()=>{assert.equal(LEARN_THINK_MS,2000);assert.equal(choiceStatus('read',0,999999),'open');assert.equal(choiceStatus('choose',3000,2999),'open');assert.equal(choiceStatus('choose',3000,3000),'expired');assert.equal(choiceStatus('type',3000,1000),'closed');});
test('endless queue rotates every target including misses without dropping any',()=>{let q=shuffled([1,2,3,4],()=>0);assert.equal(new Set(q).size,4);const first=q[0];q=rotateTargets(q);assert.notEqual(q[0],first);assert.equal(q[3],first);for(let i=0;i<3;i++)q=rotateTargets(q);assert.equal(q[0],first);assert.deepEqual(rotateTargets([1]),[1]);});
test('one bullet per newly correct character, backspace cannot farm bullets',()=>{let s=shotDelta('chu','Chủ nghĩa',0);assert.equal(s.shots,3);s=shotDelta('ch', 'Chủ nghĩa',s.earned);assert.equal(s.shots,0);s=shotDelta('chun', 'Chủ nghĩa',s.earned);assert.equal(s.shots,1);assert.equal(shotDelta('chux','Chủ nghĩa',4).shots,0);});
test('moving game shares unordered regular choices without restarting mastered rounds',()=>{let p=emptyProgress();p=recordLearningChoice(p,m,qs,qs[2],'A');p=recordLearningChoice(p,m,qs,qs[0],'B');p=recordLearningChoice(p,m,qs,qs[1],'A');assert.equal(p.attempts[0].completed,true);assert.equal(recordLearningChoice(p,m,qs,qs[2],'A'),p);p=recordLearningChoice(p,m,qs,qs[0],'A');assert.equal(p.attempts.length,2);assert.equal(ordinaryGameStage(p,qs).done,true);assert.equal(recordLearningChoice(p,m,qs,qs[1],'A'),p);});

test('a miss resets all three horizontal targets to their initial positions, without losing the queue',()=>{const old=[1,2,3,4];const next=rotateTargets(old);assert.deepEqual(next,[2,3,4,1]);const front=nextTargetFront(DANGER,true);assert.equal(front,START_FRONT);for(let i=0;i<3;i++){assert.equal(targetX(front,i),targetX(START_FRONT,i));assert.ok(targetX(front,i)>1-DANGER);assert.ok(targetX(front,i)<1);}assert.equal(nextTargetFront(.8,false),.8-TARGET_SPACING);assert.equal(nextTargetFront(.4,false),START_FRONT);});
test('same constant speed across frames; slider changes future movement only',()=>{
 const speed=DEFAULT_SPEED;
 const a=moveFront(START_FRONT,10,speed);
 let b=START_FRONT;for(let i=0;i<100;i++)b=moveFront(b,.1,speed);
 assert.ok(Math.abs(a-b)<1e-9);
 assert.ok(Math.abs(a-START_FRONT-10*targetVelocity(speed))<1e-9);
 assert.ok(moveFront(a,1,10)>moveFront(a,1,1));
 assert.equal(moveFront(.89,100,speed),DANGER);
 assert.equal(moveFront(a,0,10),a);
 assert.equal(clampSpeed(-1),1);assert.equal(clampSpeed(99),10);assert.equal(clampSpeed(NaN),DEFAULT_SPEED);
 assert.ok(Math.abs(travelRemainingMs(START_FRONT,speed)/1000-86.6666666667)<1e-6);
 assert.equal(travelRemainingMs(DANGER,speed),0);
 assert.equal(LEARN_THINK_MS,2000);
});

test('right-to-left progress approaches the left danger line, with followers behind',()=>{assert.ok(targetX(.7,0)<targetX(.4,0));assert.ok(targetX(.4,1)>targetX(.4,0));assert.ok(Math.abs(targetX(DANGER,0)-(1-DANGER))<1e-10);});

import {settleDayTarget,canSkipToTyping} from '../apps/web/src/moving-target-domain.ts';
test('daily learning only removes targets after a correct choice and stops at zero',()=>{let q=[1,2,3];q=settleDayTarget(q,'typed');assert.deepEqual(q,[2,3,1]);q=settleDayTarget(q,'miss');assert.deepEqual(q,[3,1,2]);q=settleDayTarget(q,'quick');assert.deepEqual(q,[1,2]);q=settleDayTarget(q,'quick');assert.deepEqual(q,[2]);assert.deepEqual(settleDayTarget(q,'typed'),[2]);assert.deepEqual(settleDayTarget(q,'miss'),[2]);assert.deepEqual(settleDayTarget(q,'quick'),[]);});
test('Space can reveal typing only during narration or choice, never during typing or completion',()=>{assert.ok(canSkipToTyping('read'));assert.ok(canSkipToTyping('choose'));for(const p of ['ready','paused','type','hit','miss','done'])assert.equal(canSkipToTyping(p),false);});

import {canPlayNarration} from '../apps/web/src/moving-target-domain.ts';
test('typing narration may replay once in typing, stale narration cannot start or change the phase',()=>{assert.equal(canPlayNarration(true,2,2,'type','type'),true);assert.equal(canPlayNarration(true,2,2,'read','read'),true);assert.equal(canPlayNarration(true,1,2,'read','type'),false);assert.equal(canPlayNarration(true,2,3,'type','type'),false);for(const p of ['ready','read','choose','hit','miss','paused','done'])assert.equal(canPlayNarration(true,2,2,'type',p),false);assert.equal(canPlayNarration(false,2,2,'type','type'),false);});

import {settleMovingTarget,movingQuestions,selectedGameDays} from '../apps/web/src/moving-target-domain.ts';
test('shared moving arena removes correct day targets but endless always recycles',()=>{let day=[1,2,3],infinite=[1,2,3];for(let i=0;i<3;i++){day=settleMovingTarget(day,'quick',false);infinite=settleMovingTarget(infinite,'quick',true);}assert.deepEqual(day,[]);assert.deepEqual(infinite,[1,2,3]);for(let i=0;i<100;i++)infinite=settleMovingTarget(infinite,i%2?'typed':'miss',true);assert.equal(infinite.length,3);assert.deepEqual(settleMovingTarget([1],'quick',true),[1]);});
test('shared arena uses full day pool or learned-only selected-day pool and preserves source manifest',()=>{const p:Progress={...emptyProgress(),attempts:[{id:'a',versionId:'v',answers:{q0:'B',q1:'A'},index:0,createdAt:0,completed:false},{id:'h',versionId:'v',answers:{q2:'A'},index:0,createdAt:0,completed:true,huntDay:1,huntTargets:['q2']}]};assert.deepEqual(movingQuestions(m,qs,{v:p},false).map(q=>q.id),['q0','q1','q2']);const pool=movingQuestions(m,qs,{v:p},true);assert.deepEqual(pool.map(q=>q.id),['q0','q1']);assert.ok(pool.every(q=>q.manifest===m));assert.deepEqual(movingQuestions(m,qs,{},true),[]);});

import {targetGameCourse,targetGameDay} from '../apps/web/src/domain.ts';
test('all four practice courses share game routes and offline audio eligibility; reference courses stay read-only',()=>{
 for(const code of ['SP1037','SP1007','IM1019','IM1025']){
  assert.equal(targetGameCourse(code),true);
  for(const dayNo of [1,6,8,9])assert.equal(targetGameDay({...m,courseCode:code,dayNo}),true);
 }
 for(const code of ['CO3117','NMAI','unknown']){assert.equal(targetGameCourse(code),false);assert.equal(targetGameDay({...m,courseCode:code}),false);}
 assert.equal(targetGameDay({...m,kind:'essay'}),false);
 assert.equal(targetGameDay({...m,questionCount:0}),false);
 assert.equal(targetGameDay({...m,assets:[]}),false);
});

test('endless day selection never leaks into other learned days or other courses',()=>{const day2:Manifest={...m,versionId:'v2',dayNo:2};const other:Manifest={...m,versionId:'other',courseCode:'SP1007',dayNo:1};const p=(v:string,id:string):Progress=>({...emptyProgress(),attempts:[{id:'a'+v,versionId:v,answers:{[id]:'B'},index:0,createdAt:0,completed:false}]});const all={v:p('v','q0'),v2:p('v2','q1'),other:p('other','q2')};assert.deepEqual(selectedGameDays(m,all,true),[m]);assert.deepEqual(selectedGameDays(day2,all,true),[day2]);assert.deepEqual(selectedGameDays(other,all,true),[other]);assert.deepEqual(movingQuestions(day2,qs,all,true).map(q=>q.id),['q1']);assert.deepEqual(selectedGameDays(day2,{v:all.v},true),[]);assert.deepEqual(selectedGameDays(undefined,all,true),[]);assert.deepEqual(selectedGameDays(day2,{},false),[day2]);assert.deepEqual(selectedGameDays({...m,courseCode:'CO3117'},all,true),[]);});

test('typing displays the current source explanation and example below the input in both game arenas',async()=>{const {readFileSync}=await import('node:fs');const src=(name:string)=>readFileSync(new URL('../apps/web/src/'+name,import.meta.url),'utf8');for(const name of ['MovingTargetGame.tsx','TargetGame.tsx']){const code=src(name);const phase=code.indexOf("{phase==='type'?");assert.ok(phase>=0);const field=code.indexOf('aria-label="Gõ đáp án không dấu không cách"',phase);const explanation=code.indexOf('<TypingExplanation question={q}/>',field);assert.ok(field>phase&&explanation>field);}const component=src('TypingExplanation.tsx');assert.ok(component.includes('question.explanation?.trim()'));assert.ok(component.includes('question.example?.trim()'));});

import {targetClock,resumeTargetDeadline} from '../apps/web/src/moving-target-domain.ts';
test('in-place pause freezes the choice clock and restores its remaining time',()=>{const pausedAt=1200,deadline=3000;assert.equal(targetClock(10000,pausedAt),1200);assert.equal(choiceStatus('choose',deadline,targetClock(10000,pausedAt)),'open');const resumed=resumeTargetDeadline(deadline,pausedAt,10000);assert.equal(resumed-10000,1800);assert.equal(choiceStatus('choose',resumed,11799),'open');assert.equal(choiceStatus('choose',resumed,11800),'expired');assert.equal(targetClock(1234,null),1234);const duringPauseDeadline=targetClock(5000,pausedAt)+LEARN_THINK_MS;assert.equal(resumeTargetDeadline(duringPauseDeadline,pausedAt,10000)-10000,LEARN_THINK_MS);});
test('manual pause does not reset phase, typing input, or narration',async()=>{const {readFileSync}=await import('node:fs');for(const name of ['MovingTargetGame.tsx','TargetGame.tsx']){const code=readFileSync(new URL('../apps/web/src/'+name,import.meta.url),'utf8');const pause=code.slice(code.indexOf('function pause(){'),code.indexOf('function resume(){'));assert.ok(pause.includes('pausedAt.current=performance.now()'));assert.ok(!pause.includes('transition('));assert.ok(!pause.includes('stopVoice('));assert.ok(!pause.includes('stop()'));assert.ok(!pause.includes('setInput('));} });

import {shiftPauseEvent,typingResumesMotion} from '../apps/web/src/moving-target-domain.ts';
test('standalone Shift toggles once; Shift combos, repeat, unrelated inputs and IME do not toggle',()=>{const down=shiftPauseEvent(false,{key:'Shift'},false,true);assert.deepEqual(down,{armed:true,toggle:false});assert.deepEqual(shiftPauseEvent(down.armed,{key:'Shift',repeat:true},false,true),down);assert.deepEqual(shiftPauseEvent(down.armed,{key:'Shift'},true,true),{armed:false,toggle:true});const combo=shiftPauseEvent(down.armed,{key:'A'},false,true);assert.equal(shiftPauseEvent(combo.armed,{key:'Shift'},true,true).toggle,false);assert.equal(shiftPauseEvent(true,{key:'Shift'},true,false).toggle,false);assert.equal(shiftPauseEvent(true,{key:'Shift',isComposing:true},true,true).toggle,false);});
test('typing resumes for a real insertion or replacement, not deletion or unchanged value',()=>{assert.ok(typingResumesMotion('','a'));assert.ok(typingResumesMotion('abc','abcd'));assert.ok(typingResumesMotion('abc','aXbc'));assert.ok(typingResumesMotion('abc','aĐc'));assert.ok(typingResumesMotion('','2'));assert.ok(!typingResumesMotion('abc','ab'));assert.ok(!typingResumesMotion('abc','abc'));assert.ok(!typingResumesMotion('abc','abc '));});
test('both arenas wire typing resume before processing the answer',async()=>{const {readFileSync}=await import('node:fs');for(const name of ['MovingTargetGame.tsx','TargetGame.tsx']){const src=readFileSync(new URL('../apps/web/src/'+name,import.meta.url),'utf8');assert.ok(src.includes('if(pausedAt.current!==null&&typingResumesMotion(input,value))resume();'));assert.ok(src.includes('shiftPauseEvent(shiftArmed,e,true,allowed(e))'));}});

test('mobile narration uses one reusable media element, unlocked on Start and retried from a direct gesture',async()=>{const {readFileSync}=await import('node:fs');const source=(name:string)=>readFileSync(new URL('../apps/web/src/'+name,import.meta.url),'utf8');const player=source('narration-player.ts');assert.equal((player.match(/new Audio\(/g)||[]).length,1);assert.ok(player.includes('a.src=source'));assert.ok(player.includes('NotAllowedError'));for(const name of ['MovingTargetGame.tsx','TargetGame.tsx']){const code=source(name);assert.ok(!code.includes('new Audio('));assert.ok(code.includes('unlockNarration();'));assert.ok(code.includes('playPreparedNarration(voiceOwner.current)'));assert.ok(code.includes('Bật giọng An'));assert.ok(code.includes('stopNarration(voiceOwner.current)'));}});

// N2 uses the same horizontal target geometry; include its independent mastery/reveal regressions in LMS CI.
import './n2-domain.test.ts';
