import {newUuid} from './compat.ts';
export type Section='notes'|'exam'|'answer';
export type Asset={id:string,path:string,kind:'pdf_chunk'|'quiz_bundle',bytes:number,sha256:string,pageFrom?:number,pageTo?:number,section?:Section};
export type Manifest={schemaVersion:1,versionId:string,courseCode:string,dayNo:number,revision:number,kind:'standard'|'essay',sourceSha256:string,pageCount:number,questionCount:number,sections:Partial<Record<Section,{pageFrom:number,pageTo:number}>>,assets:Asset[]};
export type Course={code:string,title:string,kind:'standard'|'essay',days:Manifest[]};
export type Question={id:string,sourceId:string,ordinal:number,stem:string,options:{id:string,text:string}[],correctOptionId:string,explanation:string,example:string,keyword?:string|null};
export type Attempt={id:string,versionId:string,answers:Record<string,string>,index:number,completed:boolean,abandoned?:boolean,createdAt:number};
export type Reading={last:number,seen:number[]};
export type Progress={reading:Partial<Record<Section,Reading>>,essayDone:boolean,attempts:Attempt[]};
export const emptyProgress=():Progress=>({reading:{},essayDone:false,attempts:[]});
export function recordPage(p:Progress,s:Section,page:number):Progress{const old=p.reading[s];if(old?.last===page&&old.seen.includes(page))return p;return {...p,reading:{...p.reading,[s]:{last:page,seen:[...new Set([...(old?.seen??[]),page])].sort((a,b)=>a-b)}}};}
export function grade(a:Attempt,questions:Question[]){return questions.reduce((r,q)=>{const v=a.answers[q.id];if(v===undefined)r.unanswered++;else if(v===q.correctOptionId)r.correct++;else r.wrong++;return r;},{correct:0,wrong:0,unanswered:0});}
export function choose(a:Attempt,q:Question,option:string,questions:Question[]):Attempt{if(a.completed||a.abandoned||a.answers[q.id]!==undefined||!q.options.some(o=>o.id===option)||!questions.some(x=>x.id===q.id))return a;const next={...a,answers:{...a.answers,[q.id]:option}};return {...next,completed:grade(next,questions).unanswered===0};}
export function isDone(m:Manifest,p:Progress){return m.kind==='essay'?p.essayDone:(p.reading.notes?.seen.length??0)>=m.pageCount&&p.attempts.some(a=>a.completed);}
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
 for(const q of questions){const opt=old.answers[q.id];if(q.options.some(o=>o.id===opt))fresh.answers[q.id]=opt;}
 const first=questions.findIndex(q=>fresh.answers[q.id]===undefined);fresh.index=first<0?Math.max(0,questions.length-1):first;fresh.completed=first<0&&questions.length>0;return fresh;
}
