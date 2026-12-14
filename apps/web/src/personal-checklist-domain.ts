// Generic private checklist schema. No personal treatment plan is bundled.
export type Task={id:string;time:string;section:string;title:string;kind?:'med'|'care'|'epi';drug?:string;before:string[];during:string[];after:string[]};
export type Plan={version:1;title:string;subtitle:string;timezone:string;days:{date:string;goal:string;tasks:string[]}[];tasks:Task[];medications:{id:string;name:string;total:number}[];warning:string[];confirmLabel:string;epiLabel:string;dayNotice:string;noteHint:string;settingsHint:string;prescription:string[];references:{title:string;url:string}[];contact:{label:string;url:string}};
export type Value=boolean|string|{times:Record<string,string>;confirmed:boolean};
export type Values=Record<string,Value>;
export type Entry={value:Value;revision:number};
export type Pending={value:Value;base:number;conflict?:boolean};
export type Journal={rows:Record<string,Entry>;pending:Record<string,Pending>};
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const text=(v:unknown,n=4000):v is string=>typeof v==='string'&&v.length<=n;
const strs=(v:unknown,n=20):v is string[]=>Array.isArray(v)&&v.length<=n&&v.every(x=>text(x));
const id=(x:unknown):x is string=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(x);
const time=(x:unknown):x is string=>typeof x==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(x);
const date=(x:unknown):x is string=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
export function validatePlan(raw:unknown):Plan{
 if(!object(raw)||JSON.stringify(raw).length>120000||raw.version!==1||raw.timezone!=='Asia/Ho_Chi_Minh'||!['title','subtitle','confirmLabel','epiLabel','dayNotice','noteHint','settingsHint'].every(k=>text(raw[k]))||!strs(raw.warning)||!strs(raw.prescription)||!Array.isArray(raw.tasks)||!raw.tasks.length||raw.tasks.length>40||!Array.isArray(raw.days)||!raw.days.length||raw.days.length>90||!Array.isArray(raw.medications)||raw.medications.length>12||!Array.isArray(raw.references)||raw.references.length>15||!object(raw.contact)||!text(raw.contact.label)||typeof raw.contact.url!=='string'||!/^tel:\+?[\d -]{3,24}$/.test(raw.contact.url))throw Error('Tệp kế hoạch không hợp lệ.');
 const ids=new Set<string>();for(const t of raw.tasks){if(!object(t)||!id(t.id)||ids.has(t.id)||!text(t.title,300)||!text(t.time,60)||!text(t.section,80)||![undefined,'med','care','epi'].includes(t.kind as string|undefined)||!strs(t.before)||!strs(t.during)||!strs(t.after)||(!t.before.length&&!t.during.length&&!t.after.length)||(t.kind==='med'&&!id(t.drug)))throw Error('Công việc không hợp lệ.');ids.add(t.id)}
 const meds=new Set<string>();for(const m of raw.medications){if(!object(m)||!id(m.id)||meds.has(m.id)||!text(m.name,100)||typeof m.total!=='number'||!Number.isInteger(m.total)||m.total<1||m.total>10000)throw Error('Số lượng không hợp lệ.');meds.add(m.id)}
 const plan=raw as unknown as Plan;
 for(const t of plan.tasks)if(t.kind==='med'&&!meds.has(t.drug!))throw Error('Mã thuốc không khớp.');
 for(let n=0;n<plan.days.length;n++){const d=plan.days[n];if(!object(d)||!date(d.date)||!text(d.goal)||!Array.isArray(d.tasks)||!d.tasks.length||new Set(d.tasks).size!==d.tasks.length||!d.tasks.every(t=>ids.has(t))||(n>0&&Date.parse(d.date)-Date.parse(plan.days[n-1].date)!==86400000))throw Error('Ngày hoặc công việc không hợp lệ.')}
 for(const m of plan.medications){const count=plan.days.reduce((s,d)=>s+plan.tasks.filter(t=>t.kind==='med'&&t.drug===m.id&&d.tasks.includes(t.id)).length,0);if(count!==m.total)throw Error('Số liều không khớp tổng kế hoạch.')}
 for(const r of plan.references)if(!object(r)||!text(r.title,300)||typeof r.url!=='string'||!/^https:\/\//.test(r.url)||r.url.length>1000)throw Error('Liên kết không hợp lệ.');
 return plan;
}
export const blankJournal=():Journal=>({rows:{},pending:{}});
export const taskFor=(p:Plan,d:number,t:string)=>p.days[d]?.tasks.includes(t)?p.tasks.find(x=>x.id===t):undefined;
export const dayTasks=(p:Plan,d:number)=>p.days[d].tasks.map(t=>p.tasks.find(x=>x.id===t)!);
export function calendarDate(p:Plan,now=new Date()){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:p.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const part=(type:string)=>parts.find(x=>x.type===type)!.value;return part('year')+'-'+part('month')+'-'+part('day')}
export function calendarStatus(p:Plan,now=new Date()){const date=calendarDate(p,now),offset=Math.round((Date.parse(date)-Date.parse(p.days[0].date))/86400000);return {date,index:Math.max(0,Math.min(p.days.length-1,offset)),phase:offset<0?'before' as const:offset>=p.days.length?'after' as const:'active' as const}}
export const todayIndex=(p:Plan,now=new Date())=>calendarStatus(p,now).index;
export const outcomeOptions=(t:Task)=>t.kind==='med'?['','taken','skipped']:t.kind==='epi'?['','applied','paused']:t.kind==='care'?['','done','skipped']:[];
export const scheduleDefault=()=>({times:{} as Record<string,string>,confirmed:false});
export function validValue(p:Plan,key:string,value:unknown):value is Value{
 if(key==='light'||key==='epiAllowed')return typeof value==='boolean';
 if(key==='schedule'){return object(value)&&typeof value.confirmed==='boolean'&&object(value.times)&&Object.entries(value.times).every(([k,v])=>p.tasks.some(t=>t.id===k&&time(t.time))&&time(v))}
 const m=key.match(/^(check|outcome|note):(0|[1-9]\d*)(?::([A-Za-z0-9_-]+))?(?::(0|[1-9]\d*))?$/);if(!m)return false;const [,type,num,tid,step]=m,d=Number(num);if(d>=p.days.length)return false;
 if(type==='note')return !tid&&!step&&text(value,8000);
 if(type==='check'&&tid==='goal')return !step&&typeof value==='boolean';
 const t=taskFor(p,d,tid);if(!t)return false;
 if(type==='outcome')return step===undefined&&typeof value==='string'&&outcomeOptions(t).includes(value);
 return type==='check'&&step!==undefined&&Number(step)<t.before.length+t.during.length+t.after.length&&typeof value==='boolean';
}
export function validateJournal(p:Plan,raw:unknown):Journal{
 if(!object(raw)||!object(raw.rows)||!object(raw.pending))throw Error('Bộ nhớ không hợp lệ');
 const j=blankJournal();for(const [k,v] of Object.entries(raw.rows)){if(!object(v)||!validValue(p,k,v.value)||!Number.isInteger(v.revision)||Number(v.revision)<1)throw Error('Dữ liệu đã lưu không hợp lệ');j.rows[k]={value:v.value,revision:Number(v.revision)}}
 for(const [k,v] of Object.entries(raw.pending)){if(!object(v)||!validValue(p,k,v.value)||!Number.isInteger(v.base)||Number(v.base)<0)throw Error('Dữ liệu chờ không hợp lệ');j.pending[k]={value:v.value,base:Number(v.base),conflict:v.conflict===true}}
 return j
}
export const valuesOf=(j:Journal):Values=>({...Object.fromEntries(Object.entries(j.rows).map(([k,v])=>[k,v.value])),...Object.fromEntries(Object.entries(j.pending).map(([k,v])=>[k,v.value]))});
export const equal=(a:unknown,b:unknown):boolean=>{if(a===b)return true;if(!object(a)||!object(b))return false;const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]))};
export function updateJournal(p:Plan,j:Journal,key:string,value:Value):Journal{
 if(!validValue(p,key,value))throw Error('Giá trị không hợp lệ.');
 const pending={...j.pending};if(!pending[key]&&equal(j.rows[key]?.value,value))delete pending[key];else pending[key]={value,base:pending[key]?.base??j.rows[key]?.revision??0,conflict:pending[key]?.conflict};return {...j,pending}
}
export function reconcile(j:Journal,rows:Journal['rows']):Journal{
 const pending={...j.pending};for(const [k,v] of Object.entries(pending)){const row=rows[k];if(equal(row?.value,v.value))delete pending[k];else pending[k]={...v,conflict:(row?.revision??0)!==v.base}}
 return {rows,pending};
}
export const checkKey=(d:number,t:string,i?:number)=>'check:'+d+':'+t+(i===undefined?'':':'+i);
export const outcomeKey=(d:number,t:string)=>'outcome:'+d+':'+t;
export function dayCount(p:Plan,v:Values,d:number){const tasks=dayTasks(p,d);return {done:tasks.filter(t=>t.kind?!!v[outcomeKey(d,t.id)]:[...t.before,...t.during,...t.after].every((_,i)=>v[checkKey(d,t.id,i)]===true)).length+Number(v[checkKey(d,'goal')]===true),total:tasks.length+1}}
export function stats(p:Plan,v:Values){let done=0,total=0;const used:Record<string,number>={};for(let d=0;d<p.days.length;d++){const c=dayCount(p,v,d);done+=c.done;total+=c.total;for(const t of dayTasks(p,d))if(t.kind==='med'&&v[outcomeKey(d,t.id)]==='taken')used[t.drug!]=(used[t.drug!]??0)+1}return {done,total,meds:p.medications.map(m=>({...m,used:used[m.id]??0,remaining:m.total-(used[m.id]??0)}))}}
export function backup(p:Plan,v:Values){const checks:Record<string,boolean>={},outcomes:Record<string,string>={},notes:Record<string,string>={};for(const [k,x] of Object.entries(v)){if(!validValue(p,k,x))continue;if(k.startsWith('check:'))checks[k.slice(6)]=x as boolean;if(k.startsWith('outcome:'))outcomes[k.slice(8)]=x as string;if(k.startsWith('note:'))notes[k.slice(5)]=x as string}const schedule=(v.schedule??scheduleDefault()) as ReturnType<typeof scheduleDefault>;return {version:1,checks,outcomes,notes,times:schedule.times,confirmed:schedule.confirmed,epiAllowed:v.epiAllowed===true,light:v.light===true}}
export function readBackup(p:Plan,raw:unknown):Values{if(!object(raw)||raw.version!==1||JSON.stringify(raw).length>200000||!object(raw.checks)||!object(raw.outcomes)||!object(raw.notes)||!object(raw.times)||typeof raw.confirmed!=='boolean'||typeof raw.epiAllowed!=='boolean'||typeof raw.light!=='boolean')throw Error('Sao lưu không hợp lệ.');const v:Record<string,unknown>={schedule:{times:raw.times,confirmed:raw.confirmed},epiAllowed:raw.epiAllowed,light:raw.light};for(const [prefix,source] of [['check:',raw.checks],['outcome:',raw.outcomes],['note:',raw.notes]] as const)for(const [k,x] of Object.entries(source))v[prefix+k]=x;for(const [k,x] of Object.entries(v))if(!validValue(p,k,x))throw Error('Khóa hoặc trạng thái sao lưu không hợp lệ.');return v as Values}
export const emptyValue=(key:string):Value=>key==='schedule'?scheduleDefault():key.startsWith('check:')||key==='epiAllowed'||key==='light'?false:'';
