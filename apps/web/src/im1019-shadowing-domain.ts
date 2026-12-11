export const DAYS=['Đại cương Marketing','Môi trường và thông tin','Hành vi mua','Hành vi mua và STP','Cạnh tranh và sản phẩm','Thương hiệu, NPD và PLC','Giá','Phân phối','Truyền thông','Tổng hợp 4P'];
export const STAGES=[1,3,7] as const;
export type Stage=typeof STAGES[number];
export type Part={id:string,title:string,text:string,reviewText?:string,matchMode:'vi_text'|'math_exact',visual:{type:'flow'|'compare',alt:string,data:{nodes?:string[],columns?:string[],rows?:string[][]}},sources:{file:string,page:number}[],lo:string[]};
export type Pack={course:'IM1019',day:number,version:string,clusters:{id:string,title:string,parts:Part[]}[]};
export type Item={key:string,clusterId:string,clusterTitle:string,day:number,version:string,part:Part};
export type Event={event_id:string,user_id:string,version:string,part_key:string,kind:'complete'|'star'|'review',value:number,client_at:string,seq?:number};
export type Journal={remote:Event[],pending:Event[],drafts:Record<string,string>};
export const blank=():Journal=>({remote:[],pending:[],drafts:{}});
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const txt=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0;
const id=(v:unknown)=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
const texts=(v:unknown):v is string[]=>Array.isArray(v)&&v.length>0&&v.every(txt);
export function validPack(v:unknown):v is Pack {
 if(!obj(v)||v.course!=='IM1019'||!Number.isInteger(v.day)||Number(v.day)<111||Number(v.day)>120||!id(v.version)||!Array.isArray(v.clusters)||!v.clusters.length)return false;
 const clusterIds=new Set<unknown>();
 for(const c of v.clusters){if(!obj(c)||!id(c.id)||clusterIds.has(c.id)||!txt(c.title)||!Array.isArray(c.parts)||!c.parts.length)return false;clusterIds.add(c.id);const partIds=new Set<unknown>();
  for(const p of c.parts){if(!obj(p)||!id(p.id)||partIds.has(p.id)||!txt(p.title)||!txt(p.text)||p.text.length>5000||(p.reviewText!==undefined&&(!txt(p.reviewText)||p.reviewText.length>500))||!['vi_text','math_exact'].includes(String(p.matchMode))||!obj(p.visual)||!txt(p.visual.alt)||!obj(p.visual.data)||!texts(p.lo)||!p.lo.every(l=>['LO1.1','LO1.2','LO4.1','LO4.2','LO2.1','LO2.2','LO3.1','LO3.2'].includes(l))||!Array.isArray(p.sources)||!p.sources.length||!p.sources.every(s=>obj(s)&&txt(s.file)&&Number.isInteger(s.page)&&Number(s.page)>0))return false;
   const data=p.visual.data;if(p.visual.type==='flow'){if(!texts(data.nodes))return false;}else if(p.visual.type==='compare'){if(!Array.isArray(data.rows)||!data.rows.length||!data.rows.every(r=>Array.isArray(r)&&r.length===2&&r.every(txt)))return false;}else return false;partIds.add(p.id);
  }
 }
 return true;
}
export const items=(packs:Pack[]):Item[]=>packs.flatMap(p=>p.clusters.flatMap(c=>c.parts.map(part=>({key:p.version+':'+c.id+':'+part.id,version:p.version,day:p.day,clusterId:c.id,clusterTitle:c.title,part}))));
export const norm=(s:string)=>s.normalize('NFC').toLocaleLowerCase('vi');
export const matches=(a:string,b:string,mode:Part['matchMode']='vi_text')=>mode==='math_exact'?a.normalize('NFC')===b.normalize('NFC'):norm(a)===norm(b);
export function events(j:Journal){const remote=[...j.remote].sort((a,b)=>(a.seq??0)-(b.seq??0));const ids=new Set(remote.map(e=>e.event_id));return [...remote,...j.pending.filter(e=>!ids.has(e.event_id))];}
export function project(j:Journal){const done:Record<string,string>={},stars:Record<string,boolean>={},reviewed:Record<string,boolean>={};for(const e of events(j)){if(e.kind==='complete'&&Number.isFinite(Date.parse(e.client_at))){if(!done[e.part_key]||Date.parse(e.client_at)<Date.parse(done[e.part_key]))done[e.part_key]=e.client_at;}else if(e.kind==='star')stars[e.part_key]=e.value===1;else if(e.kind==='review')reviewed[e.part_key+':'+e.value]=true;}return {done,stars,reviewed};}
export function reconcile(j:Journal,remote:Event[]){const merged=[...new Map([...j.remote,...remote].map(e=>[e.event_id,e])).values()];const ids=new Set(merged.map(e=>e.event_id));return {...j,remote:merged,pending:j.pending.filter(e=>!ids.has(e.event_id))};}
// Calendar dates in Vietnam (UTC+07:00), including actual offline completion date.
export const calendarDay=(s:string)=>Math.floor((Date.parse(s)+7*3600000)/86400000);
export function dueReviews(list:Item[],state:ReturnType<typeof project>,now:string){return list.flatMap(item=>{const done=state.done[item.key];if(!done||!item.part.reviewText)return [];const stage=STAGES.find(n=>!state.reviewed[item.key+':'+n]&&calendarDay(now)>=calendarDay(done)+n);return stage?[{item,stage,due:calendarDay(done)+stage}]:[];}).sort((a,b)=>a.due-b.due||a.item.key.localeCompare(b.item.key));}
export function progress(list:Item[],state:ReturnType<typeof project>){const done=list.filter(i=>!!state.done[i.key]).length;return {done,total:list.length,percent:list.length?Math.floor(done/list.length*100):0};}

// Soft review-session budget, not a release gate or a learning lock.
export function reviewBatch<T extends {item:Item}>(due:T[],budget=145){let used=0;const out:T[]=[];for(const r of due){const n=(r.item.part.reviewText??r.item.part.text).trim().split(/\s+/).length;if(out.length&&used+n>budget)break;out.push(r);used+=n;}return out;}
