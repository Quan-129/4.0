import {choose,grade,newAttempt,retryAttempt,roundQuestions,targetGameDay,type Manifest,type Progress,type Question} from './domain.ts';
import {normalizeAnswer,matchingPrefix} from './target-game-domain.ts';
import {learnedQuestionIds,huntStage,dailyMastered,type HuntItem} from './hunt-domain.ts';
export const LEARN_THINK_MS=2000;
export const DANGER=.9;
export const START_FRONT=.38;
export const TARGET_SPACING=.14;
export function nextTargetFront(front:number,missed:boolean){return missed?START_FRONT:Math.max(START_FRONT,front-TARGET_SPACING);}
/** Convert forward progress into right-to-left screen coordinates. */
export function targetX(front:number,index:number){return 1-front+index*TARGET_SPACING;}
export const DEFAULT_SPEED=3;
export const MIN_SPEED=1;
export const MAX_SPEED=10;
export function clampSpeed(value:number){return Number.isFinite(value)?Math.max(MIN_SPEED,Math.min(MAX_SPEED,Math.round(value))):DEFAULT_SPEED;}
/** Constant progress per second, independent of narration, choice, or answer length. */
export function targetVelocity(level:number){return clampSpeed(level)*.002;}
export function moveFront(front:number,elapsedSeconds:number,level:number){return Math.min(DANGER,front+Math.max(0,elapsedSeconds)*targetVelocity(level));}
export function travelRemainingMs(front:number,level:number){return Math.max(0,(DANGER-front)/targetVelocity(level)*1000);}
export function shuffled<T>(items:T[],random=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
/** Endless rotating queue. A missed or hit target returns behind all other questions. */
export function rotateTargets<T>(queue:T[]):T[]{return queue.length?[...queue.slice(1),queue[0]]:[];}
export function shotDelta(input:string,answer:string,earned:number){const prefix=matchingPrefix(input,answer);return {prefix,earned:Math.max(earned,prefix),shots:Math.max(0,prefix-earned)};}
export function choiceStatus(phase:string,deadline:number,now:number){return phase==='read'?'open':phase==='choose'?(now<deadline?'open':'expired'):'closed';}
/** Share real MCQ choices with existing day attempts, allowing the game's random order.
 * Timeout/typing/misses are not answers. Do not create a new retake after mastery. */
export function recordLearningChoice(p:Progress,m:Manifest,questions:Question[],q:Question,option:string):Progress{
 if(!q.options.some(o=>o.id===option)||!questions.some(v=>v.id===q.id))return p;
 let a=p.attempts.filter(v=>v.versionId===m.versionId&&v.huntDay===undefined).at(-1),attempts=p.attempts;
 if(!a||a.abandoned){a=newAttempt(m);attempts=[...attempts,a];}
 else if(a.completed){const next=retryAttempt(m,a,attempts,questions);if(!next||!roundQuestions(next,attempts,questions).some(v=>v.id===q.id))return p;a=next;attempts=[...attempts,a];}
 const targets=roundQuestions(a,attempts,questions);if(a.answers[q.id]!==undefined||!targets.some(v=>v.id===q.id))return p;
 const result=choose(a,q,option,targets);if(result===a)return p;
 return {...p,attempts:attempts.map(v=>v.id===a!.id?result:v)};
}

/** Only a correct numbered choice permanently removes a day target. */
export type TargetOutcome='quick'|'typed'|'miss';
export function settleDayTarget<T>(queue:T[],outcome:TargetOutcome):T[]{return outcome==='quick'?queue.slice(1):rotateTargets(queue);}
export function canSkipToTyping(phase:string){return phase==='read'||phase==='choose';}

/** Discard stale asynchronous audio after a phase change, stop, pause, or next target. */
export function canPlayNarration(alive:boolean,requestedToken:number,currentToken:number,expectedPhase:'read'|'type',currentPhase:string){return alive&&requestedToken===currentToken&&expectedPhase===currentPhase;}

/** The shared arena differs only in whether correct choices remove or recycle targets. */
export function settleMovingTarget<T>(queue:T[],outcome:TargetOutcome,endless:boolean):T[]{return endless?rotateTargets(queue):settleDayTarget(queue,outcome);}
export type LearningQuestion=Question&{manifest:Manifest};
export function movingQuestions(m:Manifest,questions:Question[],all:Record<string,Progress>,endless:boolean):LearningQuestion[]{const learned=endless?learnedQuestionIds(m,all[m.versionId]):null;return questions.filter(q=>!learned||learned.has(q.id)).map(q=>({...q,manifest:m}));}

/** Use the existing hunt round as the authority, keeping the arena's rotated order for pending targets. */
export function movingHuntState(plan:LearningQuestion[],all:Record<string,Progress>,day:number,preferred:LearningQuestion[]=plan){
 const items:HuntItem[]=plan.map(q=>({manifest:q.manifest,q}));
 const stage=huntStage(items,all,day);
 const key=(q:LearningQuestion)=>q.manifest.versionId+':'+q.id;
 const pending=new Set(stage.pending.map(i=>i.manifest.versionId+':'+i.q.id));
 const queue=[...new Map([...preferred,...plan].filter(q=>pending.has(key(q))).map(q=>[key(q),q])).values()];
 return {stage,queue,mastered:dailyMastered([...new Set(plan.map(q=>q.manifest.versionId))],all,day,new Set(plan.map(q=>q.id)))};
}

/** Normal and endless games use only the selected published day; never fall back to another day. */
export function selectedGameDays(manifest:Manifest|undefined,all:Record<string,Progress>,endless:boolean):Manifest[]{
 if(!manifest||!targetGameDay(manifest))return [];
 return endless&&learnedQuestionIds(manifest,all[manifest.versionId]).size===0?[]:[manifest];
}

/** Freeze the choice clock without changing question phase; resume shifts the deadline by the paused duration. */
export function targetClock(now:number,pausedAt:number|null){return pausedAt??now;}
export function resumeTargetDeadline(deadline:number,pausedAt:number,now:number){return deadline+Math.max(0,now-pausedAt);}

/** Only a standalone Shift press toggles pause, not Shift used with letters or shortcuts. */
export function shiftPauseEvent(armed:boolean,event:{key:string,repeat?:boolean,ctrlKey?:boolean,metaKey?:boolean,altKey?:boolean,isComposing?:boolean},released:boolean,allowed:boolean):{armed:boolean,toggle:boolean}{
 if(!allowed||event.ctrlKey||event.metaKey||event.altKey||event.isComposing)return {armed:false,toggle:false};
 if(released)return event.key==='Shift'?{armed:false,toggle:armed}:{armed,toggle:false};
 return event.key==='Shift'?{armed:event.repeat?armed:true,toggle:false}:{armed:false,toggle:false};
}
/** Resume on actual newly entered letters/numbers, including mobile/IME, but not deletion or unchanged input. */
export function typingResumesMotion(previous:string,next:string):boolean{
 if(previous===next)return false;
 let start=0;while(start<previous.length&&start<next.length&&previous[start]===next[start])start++;
 let end=next.length,oldEnd=previous.length;
 while(end>start&&oldEnd>start&&previous[oldEnd-1]===next[end-1]){end--;oldEnd--;}
 return /[\p{L}\p{N}]/u.test(next.slice(start,end));
}
