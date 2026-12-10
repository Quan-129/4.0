import type {MindPlan,MindNode} from './mindmap-domain';
import type {Material} from './typing-domain';
export const recapKinds=['recap-key','recap-trap','recap-note'] as const;
export const recapLabels:Record<string,string>={'recap-key':'Từ khóa','recap-trap':'Bẫy / dễ nhầm','recap-note':'Lưu ý'};
const unique=(xs:string[])=>[...new Set(xs.map(s=>s.trim()).filter(Boolean))];
const preview=(s:string,max=85)=>{const a=Array.from(s.trim().replace(/\s+/g,' '));if(a.length<=max)return a.join('');const cut=a.slice(0,max-1).join(''),i=cut.lastIndexOf(' ');return (i>max*.65?cut.slice(0,i):cut)+'…';};
// Preserve actual sentences; do not manufacture a trap from an unrelated question.
const trapSignal=/(?:^|[\s;:,(])(?:không|chỉ|trừ|ngoại lệ|phân biệt|dễ nhầm|nhầm|lưu ý|sai|cẩn thận|tránh|đừng|khác với|nếu|thay vì|bẫy)(?=$|[\s;:,.!?])/iu;
export function recapTraps(texts:string[]){return unique(texts.flatMap(t=>t.split(/\n+|(?<=[.!?])\s+/u)).filter(s=>trapSignal.test(s.trim())));}
export function makeRecapPlan(material:Material,plan:MindPlan):MindPlan{
 const nodes=plan.nodes.map(n=>({...n})),root=nodes.find(n=>n.parent_id===null);
 if(!root)return {...plan,tasks:[]};
 const children=new Map<string,number>();
 for(const n of nodes)if(n.parent_id)children.set(n.parent_id,Math.max(children.get(n.parent_id)??0,n.order+1));
 const add=(parent:MindNode,kind:string,title:string,detail:string)=>{const order=children.get(parent.id)??0;children.set(parent.id,order+1);const n:MindNode={id:'recap:'+parent.id+':'+order,parent_id:parent.id,order,depth:parent.depth+1,title,kind,prepare:detail};nodes.push(n);return n;};
 function leaves(parent:MindNode,keywords:string[],notes:string[],traps:string[],refs:string){
  const key=unique(keywords),note=unique(notes),trap=unique(traps);
  const detail=(xs:string[])=>xs.join('\n\n')+(refs?'\n\n'+refs:'');
  if(key.length)add(parent,'recap-key',preview(key.join(' · ')),detail(key));
  if(trap.length)add(parent,'recap-trap',preview(trap.join(' · ')),detail(trap));
  else add(parent,'recap-trap','Chưa có bẫy riêng trong học liệu','Học liệu của mục này chưa nêu rõ bẫy hoặc điểm dễ nhầm. Không tự bổ sung đáp án ngoài nguồn.');
  if(note.length)add(parent,'recap-note',preview(note[0]),detail(note));
 }
 if(plan.practice?.length){
  for(const q of plan.practice){
   const parent=nodes.find(n=>n.id==='practice:question:'+q.id);if(!parent)continue;
   const parts=q.labels.map((label,i)=>({label,text:material.passages[q.start+i]??''}));
   const answers=parts.filter((p,i)=>i>0&&p.label!=='Giải thích'&&p.label!=='Mẹo nhớ').map(p=>p.text);
   const explanations=parts.filter(p=>p.label==='Giải thích').map(p=>p.text);
   const memos=parts.filter(p=>p.label==='Mẹo nhớ').map(p=>p.text);
   const refs='Tham chiếu học liệu ngày '+material.day_no+' · Đoạn '+q.refs.join(', ');
   parent.prepare=parts.map(p=>p.label+': '+p.text).join('\n\n')+'\n\n'+refs;
   leaves(parent,memos.length?memos:answers,[...answers,...explanations],recapTraps([...answers,...explanations,...memos]),refs);
  }
 }else{
  for(const t of plan.tasks){
   const texts=material.passages.slice(t.start,t.end).filter(Boolean);if(!texts.length)continue;
   const parent=t.kind==='node'?nodes.find(n=>n.id===t.nodeId):add(root,'recap-topic',t.title,texts.join('\n\n'));
   if(!parent)continue;
   const refs='Học liệu ngày '+material.day_no+' · Đoạn '+(t.start+1)+'–'+t.end;
   parent.prepare=unique([parent.prepare,...texts]).join('\n\n')+'\n\n'+refs;
   // Authored conclusion/summary passages are preferable to invented keyword phrases.
   leaves(parent,[texts.at(-1)!],texts,recapTraps(texts),refs);
  }
 }
 return {...plan,title:plan.title.replace(/ · Gõ vận dụng$/,'')+' · Cây tổng kết',nodes,tasks:[]};
}
export function filterRecap(plan:MindPlan,branch:string,kind:string):MindPlan{
 const root=plan.nodes.find(n=>n.parent_id===null);if(!root)return plan;
 const ids=new Set<string>([root.id]);
 if(!branch)for(const n of plan.nodes)ids.add(n.id);
 else{
  const allowed=new Set([branch]);let more=true;
  while(more){more=false;for(const n of plan.nodes)if(n.parent_id&&allowed.has(n.parent_id)&&!allowed.has(n.id)){allowed.add(n.id);more=true;}}
  for(const id of allowed)ids.add(id);
  let n=plan.nodes.find(n=>n.id===branch);while(n?.parent_id){ids.add(n.parent_id);n=plan.nodes.find(x=>x.id===n?.parent_id);}
 }
 const nodes=plan.nodes.filter(n=>ids.has(n.id)&&(!kind||!recapKinds.some(k=>k===n.kind)||n.kind===kind));
 return {...plan,nodes};
}
