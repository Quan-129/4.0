export const svmDemo=(b:number)=>({margin:Math.max(0,2-Math.abs(b)),feasible:Math.abs(b)<2});
export const lagrangeDemo=(u:number)=>({u,v:1-u,f:1-u*u-(1-u)*(1-u)});
export const kernelDemo=(x:number)=>({x,z:x*x,score:x*x-1});
export const slackDemo=(m:number,c:number)=>{const xi=Math.max(0,1-m);return {xi,penalty:c*xi,status:m<0?'Sai lớp':m===0?'Trên biên':m<1?'Đúng lớp, trong lề':m===1?'Chạm lề':'Ngoài lề'};};
export const pcaPoints:readonly (readonly [number,number])[]=[[-2.8,-2.2],[-2,-1.1],[-1,-1.3],[-.8,.15],[.8,-.15],[1,1.3],[2,1.1],[2.8,2.2]];
export function pcaProjection(angle:number){const a=angle*Math.PI/180,u=[Math.cos(a),Math.sin(a)] as const;const projected=pcaPoints.map(([x,y])=>{const q=x*u[0]+y*u[1];return {x,y,q,px:q*u[0],py:q*u[1]};});const variance=projected.reduce((n,p)=>n+p.q*p.q,0)/projected.length;return {u,projected,variance};}
export const pcaVariance=(m:number)=>{const eigen=[6,3,1],kept=eigen.slice(0,m).reduce((a,b)=>a+b,0);return {ratio:kept/10,error:10-kept};};
export function reconstructionDemo(angle:number){const a=angle*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a),q=3*ux+2*uy,x=1+q*ux,y=1+q*uy;return {q,x,y,error:(4-x)**2+(3-y)**2};}
