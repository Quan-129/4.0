import type {DiagramNode,StudyDiagram} from './review-domain';
import {MathText} from './StudyMath';
import {layoutFamily,familyConnector} from './study-diagram-layout';

function FamilyTree({root}:{root:DiagramNode}){
 const {columns,depth,cells}=layoutFamily(root);
 return <div className="study-diagram-tree" role="group" aria-label="Cây gia đình theo thế hệ" tabIndex={0}>
  <div className="study-family-grid" style={{gridTemplateColumns:'repeat('+columns+', 164px)',gridTemplateRows:Array.from({length:depth*2+1},(_,i)=>i%2===0?'auto':'26px').join(' ')}}>
   {cells.map(c=><div className="study-family-cell" key={c.id} style={{gridColumn:(c.start+1)+' / span '+c.span,gridRow:c.depth*2+1}}><div className={'study-family-person'+(c.node.dead?' dead':'')}><strong>{c.node.name}</strong>{c.node.note&&<small>{c.node.note}</small>}</div></div>)}
   {cells.filter(c=>c.children.length>0).map(c=><svg key={c.id+'-lines'} className="study-family-connectors" style={{gridColumn:(c.start+1)+' / span '+c.span,gridRow:c.depth*2+2}} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{familyConnector(c).map((line,i)=><line key={i} {...line} vectorEffect="non-scaling-stroke"/>)}</svg>)}
  </div>
 </div>;
}
const fmt=(n:number)=>n.toLocaleString('vi-VN',{maximumFractionDigits:8});
function Diagram({d,math=false}:{d:StudyDiagram,math?:boolean}){
 if(d.kind==='tree')return <div className="study-diagram"><h4><MathText text={d.title} enabled={math}/></h4><FamilyTree root={d.root}/></div>;
 if(d.kind==='split'){const sum=d.values.reduce((n,v)=>n+v[1],0);return <div className="study-diagram"><h4>{d.title} · triệu đồng</h4><div className="study-diagram-bar" aria-hidden="true">{d.values.filter(([,value])=>value>0).map(([name,value],i)=><span key={i} style={{flexGrow:value/sum,flexBasis:0}}>{value/sum>.16?name:''}</span>)}</div><div className="study-split-table"><table aria-label={d.title}><tbody>{d.values.map(([name,value],i)=><tr key={i}><th scope="row">{name}</th><td>{fmt(value)}</td></tr>)}</tbody></table></div></div>;}
 if(d.kind==='flow')return <div className="study-diagram"><h4><MathText text={d.title} enabled={math}/></h4><ol className="study-timeline">{d.items.map((v,i)=><li key={i}>{i>0&&<span className="study-timeline-arrow" aria-hidden="true">→</span>}<span className="study-diagram-node"><MathText text={v} enabled={math}/></span></li>)}</ol></div>;
 return <div className="study-diagram"><h4><MathText text={d.title} enabled={math}/></h4><div className="study-diagram-group">{d.items.map((v,i)=><span key={i} className="study-diagram-node"><MathText text={v} enabled={math}/></span>)}</div></div>;
}
export default function StudyDiagrams({diagrams,math=false}:{diagrams?:StudyDiagram[],math?:boolean}){return diagrams?.length?<div className="study-diagrams" aria-label="Sơ đồ minh họa">{diagrams.map((d,i)=><Diagram key={i} d={d} math={math}/>)}</div>:null;}
