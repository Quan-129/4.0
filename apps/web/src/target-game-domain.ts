/** Normalize Vietnamese typing while preserving mathematical operators and punctuation. */
export function normalizeAnswer(s:string){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/\s+/g,'');}
export function matchingPrefix(input:string,answer:string){const a=Array.from(normalizeAnswer(input)),b=Array.from(normalizeAnswer(answer));let n=0;while(n<a.length&&n<b.length&&a[n]===b[n])n++;return n;}
export function answerMatches(input:string,answer:string){return normalizeAnswer(answer).length>0&&normalizeAnswer(input)===normalizeAnswer(answer);}
export const THINK_MS=3000;
export function remainingMs(deadline:number,now:number){return Math.max(0,Math.min(THINK_MS,deadline-now));}
export function isTimely(deadline:number,now:number){return now<deadline;}

import {choose,newAttempt,retryAttempt,roundQuestions,grade,type Manifest,type Progress,type Question} from './domain.ts';
import {learnedQuestionIds,type HuntItem} from './hunt-domain.ts';
export function ordinaryGameStage(p:Progress,questions:Question[]){
 const a=p.attempts.filter(v=>v.huntDay===undefined).slice(-1)[0];
 if(!a||a.abandoned)return {question:questions[0],done:false,mastered:0};
 const targets=roundQuestions(a,p.attempts,questions),g=grade(a,targets);
 if(!targets.length)return {question:undefined,done:false,mastered:0};
 const mastered=questions.length-g.wrong-g.unanswered;
 return {question:a.completed?targets.find(q=>a.answers[q.id]!==q.correctOptionId):targets.find(q=>a.answers[q.id]===undefined),done:a.completed&&g.wrong===0&&g.unanswered===0,mastered};
}
export function recordGameChoice(p:Progress,m:Manifest,questions:Question[],q:Question,option:string):Progress{
 let a=p.attempts.filter(v=>v.huntDay===undefined).slice(-1)[0],attempts=p.attempts;
 if(!a||a.abandoned){a=newAttempt(m);attempts=[...attempts,a];}
 else if(a.completed){const next=retryAttempt(m,a,attempts,questions);if(!next)return p;a=next;attempts=[...attempts,a];}
 const targets=roundQuestions(a,attempts,questions);
 const next=choose(a,q,option,targets);if(next===a)return p;
 return {...p,attempts:attempts.map(v=>v.id===a!.id?next:v)};
}
export function endlessPool(items:HuntItem[],all:Record<string,Progress>){
 return items.filter(i=>learnedQuestionIds(i.manifest,all[i.manifest.versionId]).has(i.q.id));
}
export function randomEndless<T extends {q:{id:string}}>(items:T[],previous?:string,random=Math.random):T|undefined{
 const other=items.filter(i=>i.q.id!==previous),pool=other.length?other:items;
 return pool[Math.floor(random()*pool.length)];
}
