import {useMemo,useState} from 'react';
import KnowledgeMap from './KnowledgeMap';
import {makeRecapPlan,filterRecap,recapKinds,recapLabels} from './knowledge-recap-domain';
import type {MindPlan} from './mindmap-domain';
import type {Material,Result} from './typing-domain';
export default function KnowledgeRecap({m,plan,results,ordinal}:{m:Material;plan:MindPlan;results:Result[];ordinal:number}){
 const full=useMemo(()=>makeRecapPlan(m,plan),[m.id,m.source_sha256,plan]);
 const [branch,setBranch]=useState(''),[kind,setKind]=useState('');
 const root=full.nodes.find(n=>n.parent_id===null);
 const filtered=useMemo(()=>filterRecap(full,branch,kind),[full,branch,kind]);
 const branches=full.nodes.filter(n=>n.parent_id===root?.id&&!recapKinds.some(k=>k===n.kind));
 return <div className="knowledge-recap"><div className="line wrap recap-filters"><strong>✓ Cây tổng kết ngày {String(m.day_no).padStart(2,'0')}</strong><div className="actions wrap"><select aria-label="Lọc chủ đề" value={branch} onChange={e=>setBranch(e.target.value)}><option value="">Tất cả chủ đề</option>{branches.map(n=><option key={n.id} value={n.id}>{n.title}</option>)}</select><select aria-label="Lọc loại kiến thức" value={kind} onChange={e=>setKind(e.target.value)}><option value="">Tất cả nội dung</option>{recapKinds.map(k=><option key={k} value={k}>{recapLabels[k]}</option>)}</select></div></div><div className="recap-legend"><span className="recap-key">● Từ khóa</span><span className="recap-trap">● Bẫy / dễ nhầm</span><span className="recap-note">● Lưu ý</span><small>Trích từ học liệu đã học</small></div><KnowledgeMap key={branch+':'+kind} m={{...m,mindmap:filtered}} results={results} ordinal={ordinal} start={()=>{}} recap/></div>;
}
