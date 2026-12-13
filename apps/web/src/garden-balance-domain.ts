import {intervals,type Health} from './garden-domain.ts';
export type BalanceLeaf={id:string,health:Health};
export type BalancedDay={newCount:number,reviewIds:string[],reviewCost:number,work:number};
const cache=new Map<string,BalancedDay[]>();
export const reviewWeight=(h:Pick<Health,'weak'|'level'>)=>h.weak||h.level<2?2:1;
const diff=(a:string,b:string)=>Math.round((Date.parse(b)-Date.parse(a))/86400000);
/** Deterministic bounded search of integer new quotas. All mandatory recalls
 * occur on time. Only established leaves can move earlier, never later. */
export function balanceSchedule(items:BalanceLeaf[],today:string,days:number):BalancedDay[]{
 const n=Math.max(1,Math.min(15,days)),key=JSON.stringify([today,n,items.map(({id,health:h})=>[id,h.grown,h.level,h.weak,h.due])]);
 const prior=cache.get(key);if(prior)return prior;
 const seeds=items.map(({id,health:h})=>({id,grown:h.grown,level:h.level,weak:h.weak,due:h.due===null?-1:diff(today,h.due)}));
 const total=seeds.filter(x=>!x.grown).length;
 const equal=Array.from({length:n},(_,i)=>Math.floor(total/n)+(i<total%n?1:0));
 function simulate(q:number[],baseline?:BalancedDay[],cap=0){
  const state=seeds.map(x=>({...x})),fresh=state.filter(x=>!x.grown);let cursor=0;
  const rows:BalancedDay[]=[];
  for(let d=0;d<n;d++){
   const due=state.filter(x=>x.grown&&(x.weak||x.due<=d));
   let cost=due.reduce((sum,x)=>sum+reviewWeight(x),0);
   if(baseline){
    const early=state.filter(x=>x.grown&&!x.weak&&x.level>=2&&x.due>d&&x.due<n&&x.due-d<=(x.level>=3?2:1)&&baseline[x.due].work>cap).sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id));
    for(const x of early){const w=reviewWeight(x);if(cost+q[d]*3+w<=cap){due.push(x);cost+=w}}
   }
   for(const x of due){x.due=d+intervals[Math.min(x.level,4)];x.level=Math.min(5,x.level+1);x.weak=false}
   for(let i=0;i<q[d];i++){const x=fresh[cursor++];x.grown=true;x.level=1;x.weak=false;x.due=d+1}
   rows.push({newCount:q[d],reviewIds:due.map(x=>x.id),reviewCost:cost,work:cost+3*q[d]});
  }
  return rows;
 }
 const evaluate=(q:number[])=>{const raw=simulate(q);const cap=Math.ceil(raw.reduce((s,r)=>s+r.work,0)/n);const balanced=simulate(q,raw,cap);
  const score=(rs:BalancedDay[])=>Math.max(...rs.map(r=>r.work))**2*n*2+rs.reduce((s,r)=>s+r.work*r.work,0)+q[n-1]*12;
  return score(balanced)<=score(raw)?{rows:balanced,score:score(balanced)}:{rows:raw,score:score(raw)};
 };
 // Keep the last day at or below the mean new quota, and bound other
 // days to 175% of the mean. The uniform seed is always feasible.
 const average=Math.ceil(total/n),dailyCap=Math.ceil(total/n*1.75);
 const capFor=(d:number)=>d===n-1?average:dailyCap;
 let q=equal,best=evaluate(q);
 // Bounded coordinate descent; search all directions for short plans, and
 // use heaviest/lightest candidates for long plans. Every move conserves total.
 for(const step of [...new Set([Math.max(1,Math.ceil(total/n/4)),2,1])]){
  for(let pass=0;pass<12;pass++){
   let next=best,nextQ=q;
   const order=best.rows.map((r,i)=>({i,w:r.work})).sort((a,b)=>b.w-a.w||a.i-b.i);
   const donors=n<=7?order.map(x=>x.i):[...new Set([...order.slice(0,4).flatMap(x=>[x.i,Math.max(0,x.i-1)]),n-1])];
   const receivers=n<=7?order.map(x=>x.i):order.slice(-5).map(x=>x.i);
   for(const a of donors)for(const b of receivers){if(a===b||q[a]<step||q[b]+step>capFor(b))continue;const candidate=q.slice();candidate[a]-=step;candidate[b]+=step;const result=evaluate(candidate);if(result.score<next.score){next=result;nextQ=candidate}}
   if(nextQ===q)break;q=nextQ;best=next;
  }
 }
 if(cache.size>=64)cache.delete(cache.keys().next().value!);cache.set(key,best.rows);return best.rows;
}
