import type {MindPlan,MindNode,MindTask} from './mindmap-domain';
export const REVIEW_CODE='SP1007_REVIEW';
export const reviewDay=(course:string,day:number)=>course==='SP1007'&&day===6;
export type SimStep={title:string,text:string,formula?:string,visual?:string[]};
export type SimLesson={kind:'theory'|'exercise',title:string,intro:string,refs:number[],steps:SimStep[]};
export type ReviewRef={nodeId:string,lesson:number,sourceRefs:number[]};
type Obj=Record<string,unknown>;
function obj(v:unknown):Obj{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Dữ liệu không hợp lệ');return v as Obj;}
function arr(v:unknown,max:number,min=1):unknown[]{if(!Array.isArray(v)||v.length<min||v.length>max)throw Error('Danh sách không hợp lệ');return v;}
function str(v:unknown,max=4000):string{if(typeof v!=='string'||!v.trim()||v!==v.trim()||v.normalize('NFC')!==v||v.length>max)throw Error('Văn bản không hợp lệ');return v;}
function num(v:unknown,min:number,max:number):number{if(typeof v!=='number'||!Number.isInteger(v)||v<min||v>max)throw Error('Chỉ số không hợp lệ');return v;}
function refs(v:unknown){return arr(v,78).map(x=>num(x,1,78));}
export function parseReviewPack(value:unknown){
 const p=obj(value);if(p.schema_version!=='review-1.0'||p.course!=='SP1007'||p.day!==6)throw Error('Chọn gói ôn thi SP1007 Ngày 06');
 const passages=arr(p.passages,200).map(x=>str(x)),raw=obj(p.plan);if(raw.version!=='1.0'||!Array.isArray(raw.originals)||raw.originals.length)throw Error('Sai phiên bản ôn thi');
 const nodes:MindNode[]=arr(raw.nodes,200).map(x=>{const n=obj(x);return {id:str(n.id,100),parent_id:n.parent_id===null?null:str(n.parent_id,100),title:str(n.title,200),kind:str(n.kind,100),prepare:str(n.prepare),order:num(n.order,0,200),depth:num(n.depth,1,10)};});
 const ids=new Set(nodes.map(n=>n.id)),root=nodes.filter(n=>n.parent_id===null);if(ids.size!==nodes.length||root.length!==1||root[0].depth!==1)throw Error('Sai gốc cây');
 for(const n of nodes){if(n.parent_id!==null&&nodes.find(p=>p.id===n.parent_id)?.depth!==n.depth-1)throw Error('Sai tầng cây');}
 const max=Math.max(...nodes.map(n=>n.depth)),tasks:MindTask[]=arr(raw.tasks,200).map(x=>{const t=obj(x),kind=t.kind;if(kind!=='node'&&kind!=='level'&&kind!=='day')throw Error('Sai loại nhiệm vụ');return {id:str(t.id,100),kind,depth:num(t.depth,1,max),title:str(t.title,200),start:num(t.start,0,passages.length-1),end:num(t.end,1,passages.length),...(kind==='node'?{nodeId:str(t.nodeId,100)}:{})};});
 let at=0;for(const t of tasks){if(t.start!==at||t.end<=t.start)throw Error('Sai thứ tự đoạn');at=t.end;}if(at!==passages.length||new Set(tasks.map(t=>t.id)).size!==tasks.length)throw Error('Thiếu đoạn');
 const expected=Array.from({length:max},(_,i)=>i+1).flatMap(depth=>[...nodes.filter(n=>n.depth===depth).map(n=>({kind:'node',depth,nodeId:n.id})),{kind:'level',depth,nodeId:undefined}]);expected.push({kind:'day',depth:max,nodeId:undefined});
 if(tasks.length!==expected.length||tasks.some((t,i)=>t.kind!==expected[i].kind||t.depth!==expected[i].depth||t.nodeId!==expected[i].nodeId))throw Error('Sai thứ tự mở tầng');
 const simulation:SimLesson[]=arr(raw.simulation,100).map(x=>{const l=obj(x),kind=l.kind;if(kind!=='theory'&&kind!=='exercise')throw Error('Sai loại mô phỏng');return {kind,title:str(l.title,200),intro:str(l.intro),refs:refs(l.refs),steps:arr(l.steps,50).map(x=>{const s=obj(x);return {title:str(s.title,200),text:str(s.text),...(s.formula!==undefined?{formula:str(s.formula)}:{}),...(s.visual!==undefined?{visual:arr(s.visual,20,0).map(v=>str(v,500))}:{})};})};});
 if(simulation.length!==25||simulation.reduce((n,l)=>n+l.steps.length,0)!==113||new Set(simulation.flatMap(l=>l.refs)).size!==78)throw Error('Thiếu bài hoặc đoạn nguồn');
 const reviewRefs:ReviewRef[]=arr(raw.reviewRefs,100).map(x=>{const r=obj(x),nodeId=str(r.nodeId,100),lesson=num(r.lesson,1,simulation.length),sourceRefs=refs(r.sourceRefs);if(!ids.has(nodeId)||JSON.stringify(sourceRefs)!==JSON.stringify(simulation[lesson-1].refs))throw Error('Sai liên kết bài ôn');return {nodeId,lesson,sourceRefs};});
 if(reviewRefs.length!==simulation.length||new Set(reviewRefs.map(r=>r.lesson)).size!==simulation.length||new Set(reviewRefs.map(r=>r.nodeId)).size!==reviewRefs.length)throw Error('Thiếu liên kết mô phỏng');
 const plan:MindPlan={version:'1.0',title:str(raw.title,200),nodes,tasks,originals:[],simulation,reviewRefs};
 if(new TextEncoder().encode(JSON.stringify(plan)).length>190000||new TextEncoder().encode(JSON.stringify(passages)).length>190000)throw Error('Gói quá lớn');
 return {passages,plan};
}
export function isReviewPack(value:unknown){return (value as {schema_version?:unknown}|null)?.schema_version==='review-1.0';}
