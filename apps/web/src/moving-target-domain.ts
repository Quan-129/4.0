import {choose,grade,newAttempt,retryAttempt,roundQuestions,type Manifest,type Progress,type Question} from './domain.ts';
import {normalizeAnswer,matchingPrefix} from './target-game-domain.ts';
export const LEARN_THINK_MS=2000;
export const DANGER=.9;
export const START_FRONT=.38;
export const TARGET_SPACING=.14;
export function nextTargetFront(front:number,missed:boolean){return missed?START_FRONT:Math.max(START_FRONT,front-TARGET_SPACING);}
/** Convert forward progress into right-to-left screen coordinates. */
export function targetX(front:number,index:number){return 1-front+index*TARGET_SPACING;}
export function typingMs(answer:string){return Math.max(6500,Math.min(55000,3500+normalizeAnswer(answer).length*350));}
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
