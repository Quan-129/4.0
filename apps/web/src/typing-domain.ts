export const typingCourses=['SP1037','SP1007','IM1019','IM1025','CO3117'];
export const typingCourse=(code:string)=>typingCourses.includes(code);
import type {MindPlan} from './mindmap-domain';
export type Material={id:string,user_id:string,course_code:string,day_no:number,passages:string[],source_sha256:string,mindmap?:MindPlan|null};
export type Draft={user_id:string,material_id:string,device_id:string,ordinal:number,draft_text:string,correct_keys:number,total_keys:number,active_ms:number,assisted_chars?:number,updated_at:string};
export type Result={user_id:string,material_id:string,ordinal:number,submitted_text:string,correct_keys:number,total_keys:number,active_ms:number,assisted_chars?:number};
export const chars=(s:string)=>Array.from(s.normalize('NFC'));
export const dayKey=(code:string,day:number)=>code+':'+day;
/** CO3117 typing material covers ten days independently of read-only PDF publication. */
export function typingDayNumbers(code:string,manifestDays:number[]){return code==='CO3117'?Array.from({length:10},(_,i)=>i+1):typingCourse(code)?[...new Set(manifestDays.filter(n=>Number.isInteger(n)&&n>=1&&n<=365))].sort((a,b)=>a-b):[];}
export function courseDayNumbers(code:string,manifestDays:number[]){return [...new Set([...manifestDays,...typingDayNumbers(code,manifestDays),...(code==='IM1025'?[11]:[])])].sort((a,b)=>a-b);}
export function parseTypingBatch(value:unknown,allowed:Record<string,number[]>){
 const packs=value&&typeof value==='object'&&Array.isArray((value as {packs?:unknown}).packs)?(value as {packs:unknown[]}).packs:[value];
 if(!packs.length||packs.length>typingCourses.length)throw Error('Số môn không hợp lệ');
 const seen=new Set<string>();return packs.map(v=>{const code=(v as {course?:unknown}|null)?.course;if(typeof code!=='string'||!typingCourse(code)||!allowed[code]?.length||seen.has(code))throw Error('Môn không hợp lệ hoặc bị trùng: '+String(code));seen.add(code);return {course:code,days:parseTypingPack(v,code,allowed[code])};});
}
export function matchingPrefix(a:string,b:string){const x=chars(a),y=chars(b);let n=0;while(n<x.length&&n<y.length&&x[n]===y[n])n++;return n;}
/** Recovery keeps the correct prefix; never changes the source or marks a passage complete. */
export function typingMismatch(raw:string,target:string){const a=chars(raw),b=chars(target),prefix=matchingPrefix(raw,target);return {prefix,hasError:prefix<a.length,expected:b[prefix],actual:a[prefix],correctPrefix:b.slice(0,prefix).join('')};}
/** One press fills the rest of a whitespace-delimited word and its separator. Never overwrites an error. */
export function completeTypingWord(raw:string,target:string){
 const a=chars(raw),b=chars(target);if(a.length>=b.length||matchingPrefix(raw,target)!==a.length)return null;
 let end=a.length;
 while(end<b.length&&!/\s/u.test(b[end]))end++;
 while(end<b.length&&/\s/u.test(b[end]))end++;
 return {text:b.slice(0,end).join(''),added:end-a.length};
}
export function typingSymbol(c:string|undefined){return c===undefined?'hết đoạn':c===' '?'khoảng trắng':c==='\n'?'xuống dòng':c==='\u00a0'?'khoảng trắng không ngắt':c==='–'?'– (gạch ngang dài)':c==='—'?'— (gạch ngang dài)':c;}
export function typingDelta(old:string,next:string,target:string){const a=chars(old),b=chars(next),t=chars(target);let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;let x=a.length,y=b.length;while(x>i&&y>i&&a[x-1]===b[y-1]){x--;y--;}let correct=0;for(let k=i;k<y;k++)if(b[k]===t[k])correct++;return {correct,total:y-i};}
/** Show IME preedit immediately; only committed characters are persisted/scored. */
export function typingPreview(draft:Draft,raw:string,ordinal:number){return draft.ordinal===ordinal?{...draft,draft_text:raw.normalize('NFC')}:draft;}
export function exactMatch(a:string,b:string){return a.normalize('NFC')===b.normalize('NFC');}
export function activeInterval(previous:number|null,now:number){return previous===null?0:Math.round(Math.max(0,Math.min(15000,now-previous)));}
export function scoreTyping(wpm:number,accuracy:number,progress:number){return Math.round(1e-8+100*10*(.5*Math.min(100,Math.max(0,accuracy))/100+.3*Math.min(1,Math.max(0,wpm)/50)+.2*Math.min(100,Math.max(0,progress))/100))/100;}
export function typingStats(m:Material|undefined,results:Result[],drafts:Draft[]){
 const ps=m?.passages??[],total=ps.reduce((s,p)=>s+chars(p).length,0),done=new Map<number,Result>();
 if(m)for(const r of results)if(r.material_id===m.id&&ps[r.ordinal]!==undefined&&exactMatch(r.submitted_text,ps[r.ordinal]))done.set(r.ordinal,r);
 const ordinal=ps.findIndex((_,i)=>!done.has(i)),draft=ordinal<0?undefined:drafts.filter(d=>d.material_id===m?.id&&d.ordinal===ordinal).sort((a,b)=>b.updated_at.localeCompare(a.updated_at))[0];
 let completedChars=0,correct=0,typed=0,ms=0,manualChars=0,assisted=0;for(const r of done.values()){const n=chars(r.submitted_text).length,h=r.assisted_chars??0;completedChars+=n;assisted+=h;manualChars+=Math.max(0,n-h);correct+=r.correct_keys-h;typed+=r.total_keys-h;ms+=r.active_ms;}
 const prefix=draft?matchingPrefix(draft.draft_text,ps[ordinal]):0;
 if(draft){const h=draft.assisted_chars??0;assisted+=h;manualChars+=Math.max(0,prefix-h);correct+=draft.correct_keys-h;typed+=draft.total_keys-h;ms+=draft.active_ms;}
 const covered=completedChars+prefix,progress=total?100*covered/total:0,accuracy=typed?100*correct/typed:0,wpm=ms?12000*manualChars/ms:0;
 return {total,covered,completedChars,assisted,manualChars,completed:done.size,totalPassages:ps.length,ordinal,draft,progress,accuracy,wpm,ms,done:!!total&&done.size===ps.length,score:scoreTyping(wpm,accuracy,progress)};
}
export function parseTypingPack(value:unknown,course:string,allowed:number[]){if(!typingCourse(course)||!value||typeof value!=='object')throw Error('Gói không hợp lệ');const v=value as {course?:unknown,days?:unknown};if(v.course!==course||!Array.isArray(v.days)||!v.days.length||v.days.length>40)throw Error('Sai mã môn hoặc số ngày');const seen=new Set<number>();return v.days.map((d:unknown)=>{if(!d||typeof d!=='object')throw Error('Ngày không hợp lệ');const {day,passages}=d as {day:number,passages:unknown};if(!Number.isInteger(day)||!allowed.includes(day)||seen.has(day)||!Array.isArray(passages)||passages.length<1||passages.length>200||!passages.every(p=>typeof p==='string'&&p.trim()===p&&p.length>0&&chars(p).length<=4000))throw Error('Sai nội dung ngày '+day);seen.add(day);const normalized=(passages as string[]).map(p=>p.normalize('NFC'));if(new TextEncoder().encode(JSON.stringify(normalized)).length>190000)throw Error('Ngày quá lớn');return {day,passages:normalized};});}
