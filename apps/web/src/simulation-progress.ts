import type {Material} from './typing-domain';
import {REVIEW_CODE,practiceCode,practiceDay} from './review-domain.ts';
export type SimulationPosition={lesson:number,step:number,seen:number[]};
export const simulationKey=(m:Material)=>'simulation:'+m.user_id+':'+m.id;
export function parseSimulationPosition(raw:unknown,stepCounts:number[]):SimulationPosition{
 const v=raw&&typeof raw==='object'?raw as Partial<SimulationPosition>:{};
 const seen=Array.isArray(v.seen)?[...new Set(v.seen.filter(n=>Number.isInteger(n)&&n>=0&&n<stepCounts.length))]:[];
 const lesson=typeof v.lesson==='number'&&Number.isInteger(v.lesson)&&v.lesson>=0&&v.lesson<stepCounts.length?v.lesson:0;
 const step=typeof v.step==='number'&&Number.isInteger(v.step)&&v.step>=0&&v.step<=(stepCounts[lesson]??0)?v.step:0;
 return {lesson,step,seen};
}
export function readSimulationPosition(m:Material,storage?:Pick<Storage,'getItem'>):SimulationPosition{
 const counts=(m.mindmap?.simulation??[]).map(l=>l.steps.length);
 try{return parseSimulationPosition(JSON.parse((storage??localStorage).getItem(simulationKey(m))??'null'),counts);}
 catch{return parseSimulationPosition(null,counts);}
}
export function simulationMaterial(course:string,day:number,byDay:Record<string,Material>){
 if(!practiceDay(course,day))return undefined;
 return course==='SP1007'&&day===6?byDay[REVIEW_CODE+':6']??byDay[practiceCode(course)+':6']:byDay[practiceCode(course)+':'+day];
}
export function simulationStats(m:Material|undefined,read=readSimulationPosition){
 const total=m?.mindmap?.simulation?.length??0;
 const completed=m&&total?parseSimulationPosition(read(m),(m.mindmap?.simulation??[]).map(l=>l.steps.length)).seen.length:0;
 return {completed,total,done:total>0&&completed===total};
}
export function courseSimulationStats(course:string,days:number[],byDay:Record<string,Material>,read=readSimulationPosition){
 const eligible=[...new Set(days.filter(d=>practiceDay(course,d)))];
 let completed=0,total=0,availableDays=0,completedDays=0;
 for(const day of eligible){const s=simulationStats(simulationMaterial(course,day,byDay),read);completed+=s.completed;total+=s.total;if(s.total)availableDays++;if(s.done)completedDays++;}
 return {completed,total,availableDays,completedDays,eligibleDays:eligible.length};
}
