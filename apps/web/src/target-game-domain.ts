import {choose,newAttempt,retryAttempt,roundQuestions,grade,type Manifest,type Progress,type Question} from './domain.ts';
import {learnedQuestionIds,type HuntItem} from './hunt-domain.ts';
export const THINK_MS=3000;
export function normalizeAnswer(s:string){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[^a-z0-9]/g,'');}
export function matchingPrefix(input:string,answer:string){const a=normalizeAnswer(input),b=normalizeAnswer(answer);let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;return i;}
export function answerMatches(input:string,answer:string){return !!normalizeAnswer(answer)&&normalizeAnswer(input)===normalizeAnswer(answer);}
export function remainingMs(deadline:number,now:number){return Math.max(0,Math.min(THINK_MS,deadline-now));}
export function isTimely(deadline:number,now:number){return now<deadline;}
export function voiceText(q:Question){return [q.stem,...q.options.map((o,i)=>`Đáp án ${['một','hai','ba','bốn'][i]}. ${o.text}`)].join('\n');}
export function ordinaryGameStage(p:Progress,questions:Question[]){
 const a=p.attempts.filter(v=>v.huntDay===undefined).slice(-1)[0];
 if(!a||a.abandoned)return {question:questions[0],done:false,mastered:0};
 const targets=roundQuestions(a,p.attempts,questions),g=grade(a,targets);
 if(!targets.length)return {question:undefined,done:false,mastered:0};
 return {question:a.completed?targets.find(q=>a.answers[q.id]!==q.correctOptionId):targets.find(q=>a.answers[q.id]===undefined),done:a.completed&&g.wrong===0&&g.unanswered===0,mastered:questions.length-g.wrong-g.unanswered};
}
/** A timeout is not an answer. Typing never creates a correct MCQ answer. */
export function recordGameChoice(p:Progress,m:Manifest,questions:Question[],q:Question,option:string|null):Progress{
 if(option===null||ordinaryGameStage(p,questions).question?.id!==q.id)return p;
 let a=p.attempts.filter(v=>v.huntDay===undefined).slice(-1)[0],attempts=p.attempts;
 if(!a||a.abandoned){a=newAttempt(m);attempts=[...attempts,a];}
 else if(a.completed){const next=retryAttempt(m,a,attempts,questions);if(!next)return p;a=next;attempts=[...attempts,a];}
 const next=choose(a,q,option,roundQuestions(a,attempts,questions));if(next===a)return p;
 return {...p,attempts:attempts.map(v=>v.id===a!.id?next:v)};
}
export function endlessPool(items:HuntItem[],all:Record<string,Progress>){return items.filter(i=>learnedQuestionIds(i.manifest,all[i.manifest.versionId]).has(i.q.id));}
export function randomEndless<T extends {q:{id:string}}>(items:T[],previous?:string,random=Math.random):T|undefined{
 const other=items.filter(i=>i.q.id!==previous),pool=other.length?other:items;return pool[Math.floor(random()*pool.length)];
}

/** Answers are accepted during narration, then strictly before the 3-second deadline. */
export function choiceWindow(phase:string,deadline:number,now:number):'open'|'expired'|'closed'{
 if(phase==='read')return 'open';
 if(phase==='choose')return isTimely(deadline,now)?'open':'expired';
 return 'closed';
}
