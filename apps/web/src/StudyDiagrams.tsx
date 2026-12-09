import type {DiagramNode,StudyDiagram} from './review-domain';
function FamilyNode({node}:{node:DiagramNode}){return <li><span className={'study-diagram-node'+(node.dead?' dead':'')}>{node.name}{node.note&&<small>{node.note}</small>}</span>{node.children.length>0&&<ul>{node.children.map((c,i)=><FamilyNode key={i} node={c}/>)}</ul>}</li>;}
const fmt=(n:number)=>n.toLocaleString('vi-VN',{maximumFractionDigits:2});
function Diagram({d}:{d:StudyDiagram}){
 if(d.kind==='tree')return <div className="study-diagram"><h4>{d.title}</h4><div className="study-diagram-tree"><ul><FamilyNode node={d.root}/></ul></div></div>;
 if(d.kind==='split'){const sum=d.values.reduce((n,v)=>n+v[1],0);return <div className="study-diagram"><h4>{d.title} · triệu đồng</h4><div className="study-diagram-bar" aria-hidden="true">{d.values.map(([name,value],i)=><span key={i} style={{flexGrow:value/sum,flexBasis:0}}>{value/sum>.11?name:''}</span>)}</div><div className="study-diagram-legend">{d.values.map(([name,value],i)=><span key={i}>{name}: <b>{fmt(value)}</b></span>)}</div></div>;}
 return <div className="study-diagram"><h4>{d.title}</h4><div className="study-diagram-flow">{d.items.map((v,i)=><span key={i} className="study-diagram-flow">{i>0&&d.kind==='flow'&&<span aria-hidden="true">→</span>}<span className="study-diagram-node">{v}</span></span>)}</div></div>;
}
export default function StudyDiagrams({diagrams}:{diagrams?:StudyDiagram[]}){return diagrams?.length?<div aria-label="Sơ đồ minh họa">{diagrams.map((d,i)=><Diagram key={i} d={d}/>)}</div>:null;}
