// Stage-major practice: every word is visited before the next stage.
export type GuidedFlow={step:number;queue:number[];passed:number;total:number};
export function startGuided(total:number):GuidedFlow{return {step:1,queue:Array.from({length:total},(_,i)=>i),passed:0,total}}
export function advanceGuided(s:GuidedFlow,correct=true):GuidedFlow{
 if(s.step>5||!s.queue.length)return s;
 const [current,...rest]=s.queue;
 if(!correct)return {...s,queue:[...rest,current]};
 if(rest.length)return {...s,queue:rest,passed:s.passed+1};
 const step=s.step+1;return {...s,step,passed:0,queue:step>5?[]:Array.from({length:s.total},(_,i)=>i)};
}
export function guidedPercent(s:GuidedFlow){return s.total?Math.min(100,Math.floor(((s.step-1)*s.total+s.passed)/(5*s.total)*100)):0}
