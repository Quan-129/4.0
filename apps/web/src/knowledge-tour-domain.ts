import type {MindNode} from './mindmap-domain';
import type {Box} from './knowledge-camera';
export type TourMode='semantic'|'bfs'|'dfs';
export const tourModes:TourMode[]=['semantic','bfs','dfs'];
export const tourNames:Record<TourMode,string>={semantic:'Theo màu',bfs:'BFS · Chiều rộng',dfs:'DFS · Chiều sâu'};
export const tourDescriptions:Record<TourMode,string>={semantic:'Xem nút chính, rồi các lá tím, vàng, xanh trực tiếp của nút đó. Sau đó sang nút chính tiếp theo theo chiều rộng.',bfs:'Đi hết các nút cùng tầng trước khi xuống tầng tiếp theo.',dfs:'Đi sâu hết một nhánh trước khi quay lại nhánh kế tiếp.'};
export const semanticKinds=['recap-key','recap-trap','recap-note'];
export type TourStep={ids:string[];title:string;kind:string};
export function buildTour(nodes:MindNode[],mode:TourMode,enabled:string[]=semanticKinds):TourStep[]{
 const children=new Map<string|null,MindNode[]>();
 for(const n of nodes){const a=children.get(n.parent_id)??[];a.push(n);children.set(n.parent_id,a);}
 for(const a of children.values())a.sort((a,b)=>a.order-b.order);
 const out:TourStep[]=[],seen=new Set<string>();
 const isLeaf=(n:MindNode)=>semanticKinds.includes(n.kind);
 const allowed=(n:MindNode)=>!isLeaf(n)||enabled.includes(n.kind);
 const visit=(n:MindNode)=>{if(seen.has(n.id))return false;seen.add(n.id);if(allowed(n))out.push({ids:[n.id],title:n.title,kind:n.kind});return true;};
 if(mode==='dfs'){
  const walk=(n:MindNode)=>{if(!visit(n))return;for(const c of children.get(n.id)??[])walk(c);};
  for(const root of children.get(null)??[])walk(root);
 }else{
  const q=[...(children.get(null)??[])];
  for(let i=0;i<q.length;i++){const n=q[i];if(!visit(n))continue;const cs=children.get(n.id)??[];
   if(mode==='semantic'){
    for(const k of semanticKinds)for(const c of cs.filter(x=>x.kind===k))visit(c);
    q.push(...cs.filter(c=>!isLeaf(c)));
   }else q.push(...cs);
  }
 }
 if(out.length)out.push({ids:[],title:'Toàn cây · Hoàn tất lượt ôn',kind:'overview'});
 return out;
}
export function tourBounds(boxes:Box[]):Box|undefined{
 if(!boxes.length)return;
 const x=Math.min(...boxes.map(b=>b.x)),y=Math.min(...boxes.map(b=>b.y));
 return {x:x-28,y:y-24,width:Math.max(...boxes.map(b=>b.x+b.width))-x+56,height:Math.max(...boxes.map(b=>b.y+b.height))-y+48};
}
export const tourIndex=(i:number,n:number)=>Math.max(0,Math.min(Math.max(0,n-1),i));

/** Reading time includes the camera move; keep long notes on screen longer. */
export function tourDelay(text:string,speed:number){const words=text.trim().split(/\s+/u).filter(Boolean).length;const s=Number.isFinite(speed)?Math.max(.5,Math.min(2.5,speed)):1;return Math.round(Math.min(14000,Math.max(3000,1200+words*180))/s);}
