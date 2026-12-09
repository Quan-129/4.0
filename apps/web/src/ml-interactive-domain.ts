export const svmDemo=(b:number)=>({margin:Math.max(0,2-Math.abs(b)),feasible:Math.abs(b)<2});
export const lagrangeDemo=(u:number)=>({u,v:1-u,f:1-u*u-(1-u)*(1-u)});
export const kernelDemo=(x:number)=>({x,z:x*x,score:x*x-1});
export const slackDemo=(m:number,c:number)=>{const xi=Math.max(0,1-m);return {xi,penalty:c*xi,status:m<0?'Sai lớp':m===0?'Trên biên':m<1?'Đúng lớp, trong lề':m===1?'Chạm lề':'Ngoài lề'};};
export const pcaPoints:readonly (readonly [number,number])[]=[[-2.8,-2.2],[-2,-1.1],[-1,-1.3],[-.8,.15],[.8,-.15],[1,1.3],[2,1.1],[2.8,2.2]];
export function pcaProjection(angle:number){const a=angle*Math.PI/180,u=[Math.cos(a),Math.sin(a)] as const;const projected=pcaPoints.map(([x,y])=>{const q=x*u[0]+y*u[1];return {x,y,q,px:q*u[0],py:q*u[1]};});const variance=projected.reduce((n,p)=>n+p.q*p.q,0)/projected.length;return {u,projected,variance};}
export const pcaVariance=(m:number)=>{const eigen=[6,3,1],kept=eigen.slice(0,m).reduce((a,b)=>a+b,0);return {ratio:kept/10,error:10-kept};};
export function reconstructionDemo(angle:number){const a=angle*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a),q=3*ux+2*uy,x=1+q*ux,y=1+q*uy;return {q,x,y,error:(4-x)**2+(3-y)**2};}

export const ldaPoints=[{x:-2.5,y:-1.8,c:0},{x:-1.7,y:-.8,c:0},{x:-.8,y:-1.4,c:0},{x:-1,y:-.1,c:0},{x:.8,y:.6,c:1},{x:1.5,y:1.5,c:1},{x:2.5,y:1.1,c:1},{x:1.8,y:2,c:1}];
export function ldaProjection(angle:number){const a=angle*Math.PI/180,u=[Math.cos(a),Math.sin(a)] as const;const points=ldaPoints.map(p=>({...p,q:p.x*u[0]+p.y*u[1]})),means=[0,1].map(c=>points.filter(p=>p.c===c).reduce((s,p)=>s+p.q,0)/4);const within=points.reduce((s,p)=>s+(p.q-means[p.c])**2,0),between=(means[1]-means[0])**2;return {u,points,means,within,between,ratio:within>0?between/within:0};}
export function bootstrapDemo(n:number,draws:number[]){const counts=Array.from({length:n},(_,i)=>draws.filter(x=>x===i).length);return {counts,unique:counts.filter(x=>x>0).length,oob:counts.flatMap((x,i)=>x===0?[i+1]:[]),p0:(1-1/n)**n};}
export const committeeError=(m:number,rho:number)=> (1+(m-1)*rho)/m;
export function majorityProb(t:number,p:number){let sum=0;for(let k=Math.floor(t/2)+1;k<=t;k++){let choose=1;for(let i=1;i<=k;i++)choose*= (t-i+1)/i;sum+=choose*p**k*(1-p)**(t-k);}return sum;}
export const adaAlpha=(e:number)=>Math.log((1-e)/e);
export function adaWeights(w:number[],wrong:boolean[]){const total=w.reduce((s,x)=>s+x,0),e=w.reduce((s,x,i)=>s+(wrong[i]?x:0),0)/total;if(e<=0||e>=1)return null;const alpha=adaAlpha(e),raw=w.map((x,i)=>x*Math.exp(wrong[i]?alpha:0)),sum=raw.reduce((s,x)=>s+x,0);return {e,alpha,raw,weights:raw.map(x=>x/sum)};}
export const weightedVote=(w:number[],pred:number[])=>w.reduce((s,x,i)=>s+x*pred[i],0);
export function bayesPosterior(p:number,a:number,b:number){const high=p*a,low=(1-p)*b,total=high+low;return {high,low,total,posterior:total?high/total:0};}
export const softmaxDemo=(scores:number[])=>{const max=Math.max(...scores),e=scores.map(s=>Math.exp(s-max)),z=e.reduce((s,x)=>s+x,0);return e.map(x=>x/z);};
export const binaryEntropy=(p:number)=>[p,1-p].reduce((s,x)=>s-(x>0?x*Math.log(x):0),0);
export function hmmPaths(b1:number,b2:number){const a=[[.7,.3],[.4,.6]],first=[.3,.08],b=[b1,b2];const values=[0,1].flatMap(i=>[0,1].map(j=>({label:String(i+1)+'→'+String(j+1),value:first[i]*a[i][j]*b[j]})));const total=values.reduce((s,x)=>s+x.value,0),best=values.reduce((a,b)=>b.value>a.value?b:a);return {values,total,best};}
export function crfScores(penalty:number){const paths=[[0,0],[0,1],[1,0],[1,1]],scores=paths.map(([a,b])=>.5*a+b+penalty*(Number(a!==0)+Number(b!==a))),probs=softmaxDemo(scores);return {scores,probs};}
