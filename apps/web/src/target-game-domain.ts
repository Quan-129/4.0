/** Normalize Vietnamese typing while preserving mathematical operators and punctuation. */
export function normalizeAnswer(s:string){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/\s+/g,'');}
export function matchingPrefix(input:string,answer:string){const a=Array.from(normalizeAnswer(input)),b=Array.from(normalizeAnswer(answer));let n=0;while(n<a.length&&n<b.length&&a[n]===b[n])n++;return n;}
export function answerMatches(input:string,answer:string){return normalizeAnswer(answer).length>0&&normalizeAnswer(input)===normalizeAnswer(answer);}
export const THINK_MS=3000;
export function remainingMs(deadline:number,now:number){return Math.max(0,Math.min(THINK_MS,deadline-now));}
export function isTimely(deadline:number,now:number){return now<deadline;}
