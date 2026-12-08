import {newUuid} from './compat.ts';
export type Section='notes'|'exam'|'answer';
export type Asset={id:string,path:string,kind:'pdf_chunk'|'quiz_bundle'|'comic_page'|'game_audio',bytes:number,sha256:string,pageFrom?:number,pageTo?:number,section?:Section};
export type ComicEpisode={id:string,title:string,topic:string,status:'ready'|'pending',pageIds:string[],conclusion?:Record<string,string>,storyboard?:string};
export type Manifest={schemaVersion:1,versionId:string,courseCode:string,dayNo:number,referenceTitle?:string,revision:number,kind:'standard'|'essay',sourceSha256:string,pageCount:number,questionCount:number,sections:Partial<Record<Section,{pageFrom:number,pageTo:number}>>,assets:Asset[],reviewCount?:number,comic?:{episodes:ComicEpisode[]}};
export type Course={code:string,title:string,kind:'standard'|'essay',days:Manifest[]};
export type Question={id:string,sourceId:string,ordinal:number,stem:string,options:{id:string,text:string}[],correctOptionId:string,explanation:string,example:string,keyword?:string|null};
export type Attempt={id:string,versionId:string,answers:Record<string,string>,index:number,completed:boolean,abandoned?:boolean,retryOf?:string,huntDay?:number,huntTargets?:string[],correctness?:Record<string,boolean>,createdAt:number};
export type Reading={last:number,seen:number[]};
export type Progress={reading:Partial<Record<Section,Reading>>,essayDone:boolean,attempts:Attempt[]};
export const emptyProgress=():Progress=>({reading:{},essayDone:false,attempts:[]});
export function recordPage(p:Progress,s:Section,page:number):Progress{const old=p.reading[s];if(old?.last===page&&old.seen.includes(page))return p;return {...p,reading:{...p.reading,[s]:{last:page,seen:[...new Set([...(old?.seen??[]),page])].sort((a,b)=>a-b)}}};}
export function grade(a:Attempt,questions:Question[]){return questions.reduce((r,q)=>{const v=a.answers[q.id];if(v===undefined)r.unanswered++;else if(v===q.correctOptionId)r.correct++;else r.wrong++;return r;},{correct:0,wrong:0,unanswered:0});}
export function choose(a:Attempt,q:Question,option:string,questions:Question[]):Attempt{if(a.completed||a.abandoned||a.answers[q.id]!==undefined||!q.options.some(o=>o.id===option)||!questions.some(x=>x.id===q.id))return a;const next={...a,answers:{...a.answers,[q.id]:option},correctness:{...a.correctness,[q.id]:option===q.correctOptionId}};return {...next,completed:grade(next,questions).unanswered===0};}
export function isDone(m:Manifest,p:Progress){return m.kind==='essay'?p.essayDone:(p.reading.notes?.seen.length??0)>=m.pageCount&&p.attempts.some(a=>a.huntDay===undefined&&a.completed&&Object.keys(a.answers).length>0&&Object.keys(a.answers).every(id=>a.correctness?.[id]===true));}
export function locate(m:Manifest,s:Section,page:number){const a=m.assets.find(a=>a.kind==='pdf_chunk'&&a.section===s&&page>=a.pageFrom!&&page<=a.pageTo!);if(!a)throw Error('Không tìm thấy trang PDF');return a;}
export function newAttempt(m:Manifest):Attempt{return {id:newUuid(),versionId:m.versionId,answers:{},index:0,completed:false,createdAt:Date.now()};}

/** Coverage counts unique answered questions, not attempts or correct answers.
 * Essay progress retains the existing self-reported whole-set completion flag. */
export function questionCoverage(m:Manifest,p:Progress):{answered:number,total:number}{
 const total=Math.max(0,m.questionCount);
 if(m.kind==='essay')return {answered:p.essayDone?total:0,total};
 const seen=new Set<string>();
 for(const attempt of p.attempts){
  if(attempt.versionId!==m.versionId)continue;
  for(const [id,option] of Object.entries(attempt.answers))if(['A','B','C','D'].includes(option))seen.add(id);
 }
 return {answered:Math.min(total,seen.size),total};
}
export function courseCoverage(c:Course,all:Record<string,Progress>){
 return c.days.reduce((sum,m)=>{const v=questionCoverage(m,all[m.versionId]??emptyProgress());return {answered:sum.answered+v.answered,total:sum.total+v.total};},{answered:0,total:0});
}

export function recoverAttempt(m:Manifest,old:Attempt,questions:Question[]):Attempt{
 const fresh=newAttempt(m);if(old.versionId!==m.versionId)return fresh;
 for(const q of questions){const opt=old.answers[q.id];if(q.options.some(o=>o.id===opt)){fresh.answers[q.id]=opt;(fresh.correctness??={})[q.id]=opt===q.correctOptionId;}}
 const first=questions.findIndex(q=>fresh.answers[q.id]===undefined);fresh.index=first<0?Math.max(0,questions.length-1):first;fresh.completed=first<0&&questions.length>0;return fresh;
}

/** Retry attempts contain ONLY the questions answered incorrectly in their parent. */
export function roundQuestions(a:Attempt,attempts:Attempt[],questions:Question[]):Question[]{
 if(!a.retryOf)return a.huntTargets?questions.filter(q=>a.huntTargets!.includes(q.id)):questions;
 const parent=attempts.find(v=>v.id===a.retryOf&&v.versionId===a.versionId&&v.completed);
 if(!parent)return [];
 return questions.filter(q=>parent.answers[q.id]!==undefined&&parent.answers[q.id]!==q.correctOptionId);
}
export function retryAttempt(m:Manifest,parent:Attempt,attempts:Attempt[],questions:Question[]):Attempt|null{
 const round=roundQuestions(parent,attempts,questions);
 const g=grade(parent,round);
 if(parent.versionId!==m.versionId||!parent.completed||parent.abandoned||!g.wrong||g.unanswered)return null;
 return {...newAttempt(m),retryOf:parent.id,...(parent.huntDay!==undefined?{huntDay:parent.huntDay}:{})};
}
export function roundRoot(a:Attempt,attempts:Attempt[]):{root:Attempt,round:number}{
 let root=a,round=1;const seen=new Set([a.id]);
 while(root.retryOf){const p=attempts.find(v=>v.id===root.retryOf&&v.versionId===a.versionId);if(!p||seen.has(p.id))break;seen.add(p.id);root=p;round++;}
 return {root,round};
}

/** Lifetime study points, derived from unique correctly answered MCQ IDs.
 * Server snapshots supply authoritative is_correct; offline answers are provisional.
 * Retakes and retry rounds cannot increase points for an already-correct question.
 * Completed self-marked essay sets earn one point per question in the manifest.
 * Unchecking essay completion revokes those points; no duplicate reward for rechecking. */
export function gachaPoints(all:Record<string,Progress>,catalog:Course[]=[]):number{
 const earned=new Set<string>();
 for(const [version,p] of Object.entries(all))for(const a of p.attempts){
  if(a.versionId!==version)continue;
  for(const [id,option] of Object.entries(a.answers))if(['A','B','C','D'].includes(option)&&a.correctness?.[id]===true)earned.add(id);
 }
 const essayDays=new Map<string,number>();
 for(const c of catalog)for(const m of c.days){
  if(m.kind==='essay'&&all[m.versionId]?.essayDone===true&&Number.isSafeInteger(m.questionCount)&&m.questionCount>0)essayDays.set(m.versionId,m.questionCount);
 }
 return earned.size+[...essayDays.values()].reduce((sum,n)=>sum+n,0);
}

/** Display these courses as read-only reference material, without practice or study tracking. */
export function notesOnlyCourse(code:string){return code==='CO3117'||code==='NMAI';}
export function referencePages(m:Manifest):{section:Section,page:number}[]{
 const sections:Section[]=m.sections.notes?['notes']:['exam','answer'];
 return sections.flatMap(section=>{const range=m.sections[section];return range?Array.from({length:Math.max(0,range.pageTo-range.pageFrom+1)},(_,i)=>({section,page:range.pageFrom+i})):[];});
}

/** Only actual published manifests appear; newly available versions need offline readiness checks. */
export function newCatalogVersions(previous:Course[],next:Course[]){const known=new Set(previous.flatMap(c=>c.days.map(m=>m.versionId)));return next.flatMap(c=>c.days).filter(m=>!known.has(m.versionId));}

/** Shared target-game eligibility: the four active practice courses, not read-only references. */
export function targetGameCourse(code:string){return ['SP1037','SP1007','IM1019','IM1025'].includes(code);}
export function targetGameDay(m:Manifest){return targetGameCourse(m.courseCode)&&m.kind==='standard'&&m.questionCount>0&&m.assets.some(a=>a.kind==='quiz_bundle');}

/** Day picker reflects first-pass ordinary practice, independent of note reading and retries.
 * Mastery is displayed separately; hunt-only answers never mark a day practiced. */
export function dayPracticeStatus(m:Manifest,p:Progress){
 const total=Math.max(0,m.questionCount),answeredIds=new Set<string>(),correctIds=new Set<string>();
 if(notesOnlyCourse(m.courseCode))return {answered:0,correct:0,total:0,done:false};
 if(m.kind==='essay')return {answered:p.essayDone?total:0,correct:p.essayDone?total:0,total,done:total>0&&p.essayDone};
 for(const a of p.attempts){
  if(a.versionId!==m.versionId||a.huntDay!==undefined||a.huntTargets!==undefined)continue;
  for(const [id,option] of Object.entries(a.answers))if(['A','B','C','D'].includes(option)){answeredIds.add(id);if(a.correctness?.[id]===true)correctIds.add(id);}
 }
 const answered=Math.min(total,answeredIds.size),correct=Math.min(answered,correctIds.size);
 return {answered,correct,total,done:total>0&&answered===total};
}

/** Optional reference title is used only for read-only courses. */
export function studyDayLabel(m:Manifest){return notesOnlyCourse(m.courseCode)&&m.referenceTitle?.trim()?m.referenceTitle.trim():'Ngày '+String(m.dayNo).padStart(2,'0');}
