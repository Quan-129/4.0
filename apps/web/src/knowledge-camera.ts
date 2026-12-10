import type {MindNode} from './mindmap-domain';
export type Point={x:number,y:number};
export type Size={width:number,height:number};
export type Camera={x:number,y:number,scale:number};
export type Box=Point&Size;
export type LayoutNode=MindNode&Box&{lines:string[]};
const WIDTH=220,XGAP=66,YGAP=16;
export function wrapNodeTitle(title:string){const lines:string[]=[];let line='';for(const word of title.split(/\s+/u)){const parts=Array.from(word);while(parts.length>23){if(line){lines.push(line);line='';}lines.push(parts.splice(0,23).join(''));}const rest=parts.join('');if(!rest)continue;if(Array.from(line+' '+rest).length>23&&line){lines.push(line);line=rest;}else line=line?line+' '+rest:rest;}if(line)lines.push(line);return lines.length?lines:[''];}
/** Stable left-to-right tree. Sibling subtrees occupy disjoint vertical intervals. */
export function layoutKnowledge(nodes:MindNode[]){
 const byParent=new Map<string|null,MindNode[]>();for(const n of nodes){const a=byParent.get(n.parent_id)??[];a.push(n);byParent.set(n.parent_id,a);}
 for(const a of byParent.values())a.sort((a,b)=>a.order-b.order);
 const sizes=new Map<string,{height:number,lines:string[],span:number}>(),placed:LayoutNode[]=[];
 function measure(n:MindNode):number{const lines=wrapNodeTitle(n.title),height=Math.max(62,24+lines.length*20),children=byParent.get(n.id)??[],sum=children.reduce((s,c)=>s+measure(c),0)+Math.max(0,children.length-1)*YGAP,span=Math.max(height,sum);sizes.set(n.id,{height,lines,span});return span;}
 function place(n:MindNode,top:number){const s=sizes.get(n.id)!;placed.push({...n,x:(n.depth-1)*(WIDTH+XGAP),y:top+(s.span-s.height)/2,width:WIDTH,height:s.height,lines:s.lines});const children=byParent.get(n.id)??[],total=children.reduce((sum,c)=>sum+sizes.get(c.id)!.span,0)+Math.max(0,children.length-1)*YGAP;let y=top+(s.span-total)/2;for(const c of children){place(c,y);y+=sizes.get(c.id)!.span+YGAP;}}
 let height=0;for(const n of byParent.get(null)??[]){measure(n);place(n,height);height+=sizes.get(n.id)!.span+YGAP;}
 const width=Math.max(1,...placed.map(n=>n.x+n.width));return {nodes:placed,bounds:{x:0,y:0,width,height:Math.max(1,height-YGAP)}};
}
export function fitCamera(bounds:Box,view:Size,padding=20,maxScale=1.25):Camera{const scale=Math.max(.001,Math.min(maxScale,Math.max(1,view.width-2*padding)/Math.max(1,bounds.width),Math.max(1,view.height-2*padding)/Math.max(1,bounds.height)));return {scale,x:(view.width-bounds.width*scale)/2-bounds.x*scale,y:(view.height-bounds.height*scale)/2-bounds.y*scale};}
export function zoomCamera(c:Camera,point:Point,factor:number,min=.015,max=4):Camera{const scale=Math.max(Math.min(min,max),Math.min(max,c.scale*factor));return {scale,x:point.x-(point.x-c.x)*scale/c.scale,y:point.y-(point.y-c.y)*scale/c.scale};}
export function gestureCamera(c:Camera,previous:Point,current:Point,factor=1,min=.015):Camera{const z=zoomCamera(c,previous,factor,min);return {...z,x:z.x+current.x-previous.x,y:z.y+current.y-previous.y};}
export function measurePointers(points:Point[]){if(!points.length)return null;if(points.length===1)return {...points[0],distance:0};const [a,b]=points;return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)};}

/** Recap focus uses a calm 90% zoom, fitting down only for very small viewports. */
export function fitRecapNodeCamera(bounds:Box,view:Size):Camera{return fitCamera(bounds,view,24,.9);}
