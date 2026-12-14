import {useId} from 'react';
import type {TutorBlock,TutorVisual} from './tutor-blocks.mjs';
const labels:Record<TutorBlock['type'],string>={tree:'Sơ đồ tư duy',table:'Bảng so sánh',steps:'Quy trình',chart:'Biểu đồ',formula:'Công thức',mistakes:'Lỗi dễ mắc',remember:'Ghi nhớ'};
const format=(v:number)=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:6}).format(v);
function Chart({b}:{b:Extract<TutorBlock,{type:'chart'}>}){
 const lo=Math.min(0,...b.points.map(p=>p.value)),hi=Math.max(0,...b.points.map(p=>p.value)),span=hi-lo||1,zero=(0-lo)/span*100;
 const id=useId();
 if(b.kind==='line'){
 const width=480,height=178,left=60,right=18,top=18,bottom=35,w=width-left-right,h=height-top-bottom;
 const x=(i:number)=>left+i*w/Math.max(1,b.points.length-1),y=(n:number)=>top+(hi-n)/span*h;
 return <><div className="tutor-chart-scroll"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={id}><title id={id}>{b.title||'Biểu đồ đường'} {b.unit}</title>{[0,.25,.5,.75,1].map(k=>{const value=lo+k*span;return <g key={k}><line x1={left} x2={width-right} y1={y(value)} y2={y(value)} stroke="currentColor" opacity=".14"/><text x={left-7} y={y(value)+4} textAnchor="end" fontSize="10" fill="currentColor">{format(value)}</text></g>})}<polyline points={b.points.map((p,i)=>x(i)+','+y(p.value)).join(' ')} stroke="#79d9b2" strokeWidth="2.6" fill="none"/>{b.points.map((p,i)=><g key={i}><circle cx={x(i)} cy={y(p.value)} r="4" fill="#79d9b2"><title>{p.label}: {format(p.value)} {b.unit}</title></circle><text x={x(i)} y={height-10} textAnchor={i===0?'start':i===b.points.length-1?'end':'middle'} fill="currentColor" fontSize="10">{p.label.slice(0,12)}</text></g>)}</svg></div><div className="tutor-chart-values">{b.points.map((p,i)=><span key={i}>{p.label}: <b>{format(p.value)} {b.unit}</b></span>)}</div></>
 }
 return <div role="img" aria-label={(b.title||'Biểu đồ thanh')+': '+b.points.map(p=>p.label+' '+format(p.value)+' '+b.unit).join(', ')} className="tutor-bars">{b.points.map((p,i)=>{const start=(Math.min(0,p.value)-lo)/span*100,size=Math.abs(p.value)/span*100;return <div key={i} className="tutor-bar-row"><div className="tutor-bar-label"><span>{p.label}</span><b>{format(p.value)} {b.unit}</b></div><div className="tutor-bar-track"><i className="tutor-bar-zero" style={{left:zero+'%'}}/><i className={'tutor-bar-fill'+(p.value<0?' negative':'')} style={{left:start+'%',width:size+'%'}}/></div></div>})}</div>
}
function Block({b}:{b:TutorBlock}){
 return <section className={'tutor-block tutor-block-'+b.type} aria-label={b.title||labels[b.type]}><div className="tutor-block-heading"><small>{labels[b.type]}</small>{b.title&&<strong>{b.title}</strong>}</div>
 {b.type==='tree'&&<div className="tutor-tree"><div className="tutor-tree-root">{b.root}</div><div className="tutor-tree-branches">{b.branches.map((x,i)=><div key={i} className="tutor-tree-branch"><b>{x.label}</b>{x.leaves.length>0&&<ul>{x.leaves.map((v,j)=><li key={j}>{v}</li>)}</ul>}</div>)}</div></div>}
 {b.type==='table'&&<div className="tutor-table-scroll" tabIndex={0}><table><thead><tr>{b.headers.map((v,i)=><th key={i} scope="col">{v}</th>)}</tr></thead><tbody>{b.rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>}
 {b.type==='steps'&&<ol className="tutor-steps">{b.items.map((x,i)=><li key={i}><span>{i+1}</span><div><b>{x.label}</b>{x.detail&&<p>{x.detail}</p>}</div></li>)}</ol>}
 {b.type==='chart'&&<><Chart b={b}/>{b.note&&<p className="tutor-block-note">{b.note}</p>}</>}
 {b.type==='formula'&&<><div className="tutor-formula">{b.expression}</div>{b.symbols.length>0&&<dl className="tutor-symbols">{b.symbols.map((s,i)=><div key={i}><dt>{s.label}</dt><dd>{s.detail}</dd></div>)}</dl>}{b.note&&<p className="tutor-block-note">{b.note}</p>}</>}
 {(b.type==='mistakes'||b.type==='remember')&&<ul className="tutor-checks">{b.items.map((x,i)=><li key={i}><span aria-hidden="true">{b.type==='mistakes'?'!':'✓'}</span>{x}</li>)}</ul>}
 </section>
}
export default function TutorVisualAnswer({visual,fallback}:{visual?:TutorVisual;fallback:string}){
 if(!visual||!visual.blocks.length)return <div className="tutor-plain">{visual?.summary||fallback}</div>;
 return <div className="tutor-visual-answer">{visual.summary&&<p className="tutor-summary">{visual.summary}</p>}{visual.blocks.map((b,i)=><Block key={i} b={b}/>)}</div>
}
