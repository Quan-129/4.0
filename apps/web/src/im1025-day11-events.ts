import {empty,type Saved} from './im1025-day11-domain.ts';
export type StudyEvent={id:string,stamp:string,epoch:string,key:string,value:unknown};
export type Journal={events:StudyEvent[],pending:StudyEvent[],device:string,last:number};
export const blankJournal=():Journal=>({events:[],pending:[],device:'',last:0});
export function mergeEvents(a:StudyEvent[],b:StudyEvent[]){return [...new Map([...a,...b].map(e=>[e.id,e])).values()].sort((a,b)=>a.stamp.localeCompare(b.stamp)||a.id.localeCompare(b.id));}
export function epochOf(events:StudyEvent[]){return mergeEvents([],events).filter(e=>e.key==='reset').at(-1)?.id??'initial';}
export function projectEvents(events:StudyEvent[]):Saved{const state=empty(),epoch=epochOf(events);for(const e of mergeEvents([],events)){if(e.epoch!==epoch||e.key==='reset')continue;const k=e.key;
 if(k.startsWith('value:')&&typeof e.value==='string')state.values[k.slice(6)]=e.value;
 else if(k.startsWith('done:')&&typeof e.value==='boolean')state.done[k.slice(5)]=e.value;
 else if(k.startsWith('quiz:')&&(e.value===null||Number.isInteger(e.value))){if(e.value===null)delete state.quiz[k.slice(5)];else state.quiz[k.slice(5)]=e.value as number;}
 else if(k.startsWith('examAnswer:')&&Number.isInteger(e.value)){const parts=k.split(':');if(state.exam&&parts[1]===state.exam.id)state.examAnswers[parts[2]]=e.value as number;}
 else if(k==='exam'&&e.value&&typeof e.value==='object'){state.exam=e.value as Saved['exam'];state.examAnswers={};}
 else if(k==='examSubmitted'&&state.exam&&e.value&&typeof e.value==='object'){const v=e.value as {id:string,time:number};if(v.id===state.exam.id)state.exam.submitted=v.time;}
 else if(k==='position'&&e.value&&typeof e.value==='object'){const v=e.value as {lesson:number,step:number};if(Number.isInteger(v.lesson)&&Number.isInteger(v.step)&&v.lesson>=0&&v.step>=0){state.lesson=v.lesson;state.step=v.step;}}
 }return state;}
export function acknowledge(current:Journal,sent:StudyEvent[],remote:StudyEvent[]):Journal{const ids=new Set(sent.map(e=>e.id));return {...current,events:mergeEvents(current.events,remote),pending:current.pending.filter(e=>!ids.has(e.id))};}
export function makeEvent(j:Journal,key:string,value:unknown,id:string,now:number):StudyEvent{const t=Math.max(now,j.last+1,...j.events.map(e=>(Number(e.stamp.slice(0,15))||0)+1));return {id,stamp:String(t).padStart(15,'0')+':'+j.device+':'+id,epoch:epochOf(j.events),key,value};}
