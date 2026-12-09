import type {DiagramNode} from './review-domain';

export type FamilyCell={node:DiagramNode;start:number;span:number;depth:number;id:string;children:FamilyCell[]};
export function layoutFamily(root:DiagramNode){
 const cells:FamilyCell[]=[];
 function visit(node:DiagramNode,start:number,depth:number,id:string):FamilyCell{
  let cursor=start;
  const cell:FamilyCell={node,start,span:1,depth,id,children:[]};
  cells.push(cell);
  for(const [i,child] of node.children.entries()){
   const c=visit(child,cursor,depth+1,id+'-'+i);cell.children.push(c);cursor+=c.span;
  }
  cell.span=Math.max(1,cursor-start);
  return cell;
 }
 const top=visit(root,0,0,'root');
 return {columns:top.span,depth:Math.max(...cells.map(c=>c.depth)),cells};
}
export function familyConnector(cell:FamilyCell){
 const center=50;
 const children=cell.children.map(c=>(c.start-cell.start+c.span/2)/cell.span*100);
 if(!children.length)return [];
 return [
  {x1:center,y1:0,x2:center,y2:50},
  {x1:Math.min(center,...children),y1:50,x2:Math.max(center,...children),y2:50},
  ...children.map(x=>({x1:x,y1:50,x2:x,y2:100}))
 ];
}
