import type {Material,Result} from './typing-domain';
import type {SimLesson,ReviewRef,PracticeQuestion,SimulationDiagram} from './review-domain';
export const MINDMAP_COURSE='SP1007_MAP';
export type MindNode={id:string,parent_id:string|null,order:number,title:string,kind:string,prepare:string,depth:number};
export type MindTask={id:string,kind:'node'|'level'|'day',depth:number,nodeId?:string,title:string,start:number,end:number};
export type MindPlan={version:'1.0',title:string,nodes:MindNode[],tasks:MindTask[],originals:{ordinal:number,index:number,sha256:string}[],simulation?:SimLesson[],reviewRefs?:ReviewRef[],practice?:PracticeQuestion[],simulationDiagrams?:SimulationDiagram[]};
type Obj=Record<string,unknown>;
const obj=(v:unknown):Obj=>{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Dữ liệu cây không hợp lệ');return v as Obj;};
const arr=(v:unknown,max:number)=>{if(!Array.isArray(v)||!v.length||v.length>max)throw Error('Danh sách cây không hợp lệ');return v as unknown[];};
const str=(v:unknown,max:number)=>{if(typeof v!=='string'||!v.trim()||v.trim()!==v||v.normalize('NFC')!==v||v.length>max)throw Error('Văn bản cây không hợp lệ');return v;};
const int=(v:unknown,min:number,max:number)=>{if(typeof v!=='number'||!Number.isInteger(v)||v<min||v>max)throw Error('Chỉ số cây không hợp lệ');return v;};
export const mindmapSourceCounts:Record<string,number[]>={SP1007:[54,56,57,69,66,78,69,101,58,62],SP1037:[40,42,43,37,39,37,41,42,40,44],IM1019:[43,46,52,47,51,52,57,51,53,56],IM1025:[46,39,47,42,43,46,44,47,46,50],CO3117:[28,27,27,30,24,26,23,21,48,49]};
export function mindmapCourse(course:string){return Object.prototype.hasOwnProperty.call(mindmapSourceCounts,course);}
export function mindmapCode(course:string){return course+'_MAP';}
export function isMindmapPack(value:unknown){const p=value as {schema_version?:unknown,packs?:unknown}|null;return p?.schema_version==='1.0'||(Array.isArray(p?.packs)&&p.packs.some(x=>x?.schema_version==='1.0'));}
export function parseMindmapBatch(value:unknown,onlyCourse?:string){const p=obj(value),packs=Array.isArray(p.packs)?arr(p.packs,5):[p],seen=new Set<string>();return packs.map(v=>{const q=obj(v),course=str(q.course,20);if(!mindmapCourse(course)||seen.has(course)||(onlyCourse&&course!==onlyCourse))throw Error('Sai hoặc trùng môn '+course);seen.add(course);return {course,days:parseMindmapPack(q)};});}
export async function sha256Text(s:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');}
/** Validate structure and derive the immutable BFS task order from the authored JSON, never execute uploaded HTML. */
export function parseMindmapPack(value:unknown){
 const p=obj(value),course=str(p.course,20);if(p.schema_version!=='1.0'||!mindmapCourse(course)||p.status!=='full')throw Error('Cần gói cây tri thức full schema 1.0');const expected=mindmapSourceCounts[course];
 const days=arr(p.days,10),seenDays=new Set<number>(),blockIds=new Set<string>();if(days.length!==10)throw Error('Cần đủ 10 ngày');
 return days.map(v=>{const d=obj(v),day=int(d.day,1,10),title=str(d.title,200),root=str(d.root_id,100);if(seenDays.has(day))throw Error('Trùng ngày');seenDays.add(day);
 const raw=arr(d.nodes,200),byId=new Map<string,{node:MindNode,blocks:unknown[]}>(),orders=new Set<string>();
 for(const item of raw){const n=obj(item),id=str(n.id,100),parent=n.parent_id===null?null:str(n.parent_id,100),order=int(n.order,0,200),k=JSON.stringify([parent,order]);if(byId.has(id)||orders.has(k))throw Error('Trùng nút hoặc thứ tự');orders.add(k);byId.set(id,{node:{id,parent_id:parent,order,title:str(n.title,200),kind:str(n.kind,100),prepare:n.prepare==null?'':str(n.prepare,4000),depth:0},blocks:arr(n.blocks,200)});}
 const first=byId.get(root);if(!first||first.node.parent_id!==null||[...byId.values()].filter(x=>x.node.parent_id===null).length!==1)throw Error('Sai gốc cây');
 first.node.depth=1;const bfs=[first],visited=new Set([root]);for(const x of bfs){for(const c of [...byId.values()].filter(n=>n.node.parent_id===x.node.id).sort((a,b)=>a.node.order-b.node.order)){if(visited.has(c.node.id)||x.node.depth>=40)throw Error('Cây có vòng hoặc quá sâu');visited.add(c.node.id);c.node.depth=x.node.depth+1;bfs.push(c);}}
 if(bfs.length!==raw.length)throw Error('Cây không liên thông');const max=bfs[bfs.length-1].node.depth,levels=new Map<number,unknown[]>();
 for(const x of arr(d.level_summaries,40)){const l=obj(x),depth=int(l.depth,1,max);if(levels.has(depth))throw Error('Trùng kết luận cấp');levels.set(depth,arr(l.blocks,200));}if(levels.size!==max)throw Error('Thiếu kết luận cấp');
 const passages:string[]=[],tasks:MindTask[]=[],originals:MindPlan['originals']=[],indices=new Set<number>();
 function add(task:Omit<MindTask,'start'|'end'>,blocks:unknown[]){const start=passages.length;for(const x of blocks){const b=obj(x),id=str(b.id,100),text=str(b.text,4000);if(blockIds.has(id))throw Error('Trùng block');blockIds.add(id);const refs=arr(b.source_refs,500).map(r=>{const a=obj(r),index=int(a.index,0,expected[day-1]-1),sha256=str(a.sha256,64);if(a.day!==day||!/^[0-9a-f]{64}$/.test(sha256))throw Error('Sai tham chiếu nguồn');return {index,sha256};});
 if(b.origin==='original'){if(task.kind!=='node'||refs.length!==1||indices.has(refs[0].index))throw Error('Trùng hoặc sai original');indices.add(refs[0].index);originals.push({ordinal:passages.length,...refs[0]});}else if(b.origin!=='editorial')throw Error('Sai origin');passages.push(text);}
 tasks.push({...task,start,end:passages.length});}
 for(let depth=1;depth<=max;depth++){for(const x of bfs.filter(n=>n.node.depth===depth))add({id:x.node.id,kind:'node',depth,nodeId:x.node.id,title:x.node.title},x.blocks);add({id:'level:'+depth,kind:'level',depth,title:'Kết luận cấp '+depth},levels.get(depth)!);}
 add({id:'day-summary',kind:'day',depth:max,title:'Tổng kết ngày'},arr(d.day_summary,200));
 if(indices.size!==expected[day-1]||passages.length>200||new TextEncoder().encode(JSON.stringify(passages)).length>190000)throw Error('Thiếu đoạn gốc hoặc ngày quá lớn');
 const plan:MindPlan={version:'1.0',title,nodes:bfs.map(x=>x.node),tasks,originals};return {day,passages,plan};
 }).sort((a,b)=>a.day-b.day);
}
export function taskAt(plan:MindPlan,ordinal:number){return plan.tasks.find(t=>ordinal>=t.start&&ordinal<t.end);}
export function nodePath(plan:MindPlan,id:string|undefined){const result:MindNode[]=[];let n=plan.nodes.find(x=>x.id===id);while(n&&result.length<plan.nodes.length){result.unshift(n);n=plan.nodes.find(x=>x.id===n?.parent_id);}return result;}
export function visibleNodes(plan:MindPlan,ordinal:number){const task=taskAt(plan,ordinal);return plan.nodes.filter(n=>!task||n.depth<=task.depth);}
export function copiedOriginalResults(old:Material|undefined,next:Material,results:Result[]):Result[]{
 if(!old||!next.mindmap||old.user_id!==next.user_id||old.day_no!==next.day_no||!mindmapCourse(old.course_code)||next.course_code!==mindmapCode(old.course_code))return [];
 const oldResults=new Map(results.filter(r=>r.material_id===old.id&&r.user_id===next.user_id).map(r=>[r.ordinal,r]));
 const newResults=new Set(results.filter(r=>r.material_id===next.id).map(r=>r.ordinal));
 return next.mindmap.originals.flatMap(o=>{const r=oldResults.get(o.index),text=next.passages[o.ordinal];return r&&!newResults.has(o.ordinal)&&old.passages[o.index]===text&&r.submitted_text===text?[{...r,material_id:next.id,ordinal:o.ordinal}]:[];});
}
