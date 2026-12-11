import {useEffect,useRef,useState} from 'react';
import {cloud} from './cloud';
import {db} from './db';
import {newUuid,timeoutSignal} from './compat';
import {clusters,days,clustersForDay,clusterState,segmentProgress,segmentStarValue,starredSegments,starredItems,shadowItemKey,adjacentShadowItem,chooseShadowItem,matches,norm,type ShadowEvent,type EventKind,type Cluster} from './co3117-shadowing-domain';
import DayPicker from './DayPicker';
import {MathText} from './StudyMath';
import {visibleCount,type Part} from './co3117-shadowing-domain';
import './co3117-shadowing.css';
import './sp1007-shadowing.css';

type Cache={remote:ShadowEvent[],pending:ShadowEvent[]};
const blank=():Cache=>({remote:[],pending:[]});
export function useShadowing(account:string){
 const key='co3117-shadowing-v1:'+account;
 const [cache,setCache]=useState<Cache>(blank),[ready,setReady]=useState(false),[status,setStatus]=useState('Đang mở tiến độ…');
 const ref=useRef(cache),loaded=useRef(false),live=useRef(false),writes=useRef<Promise<unknown>>(Promise.resolve()),running=useRef<Promise<void>|null>(null);
 function update(fn:(c:Cache)=>Cache){const next=fn(ref.current);ref.current=next;if(live.current)setCache(next);writes.current=writes.current.catch(()=>{}).then(()=>db.meta.put({key,value:next}));void writes.current.catch(()=>{if(live.current)setStatus('Không lưu được trên thiết bị');});return writes.current;}
 function sync():Promise<void>{if(running.current)return running.current;if(!loaded.current||!cloud||!navigator.onLine||account==='local-preview')return Promise.resolve();
 const client=cloud;
 const run=async()=>{try{await writes.current;const auth=await client.auth.getUser();if(auth.error||auth.data.user?.id!==account)throw Error('Cần đăng nhập đúng tài khoản');const pending=[...ref.current.pending];for(let i=0;i<pending.length;i+=50){const payload=pending.slice(i,i+50).map(({created_at,...e})=>e);const res=await client.from('co3117_shadowing_events').upsert(payload,{onConflict:'user_id,event_id',ignoreDuplicates:true}).abortSignal(timeoutSignal(15000));if(res.error)throw res.error;}
 const remote:ShadowEvent[]=[];for(let from=0;;from+=500){const res=await client.from('co3117_shadowing_events').select('*').eq('user_id',account).order('created_at').order('event_id').range(from,from+499).abortSignal(timeoutSignal(15000));if(res.error)throw res.error;remote.push(...((res.data??[]) as ShadowEvent[]));if((res.data??[]).length<500)break;}
 if(!live.current)return;const ack=new Set(pending.map(e=>e.event_id));await update(c=>({remote,pending:c.pending.filter(e=>!ack.has(e.event_id))}));setStatus(ref.current.pending.length?'Còn dữ liệu chờ đồng bộ':'Đã đồng bộ');
 }catch(e){if(live.current)setStatus('Chưa đồng bộ · '+String((e as {message?:string})?.message??e));}};
 const task=run().finally(()=>{running.current=null;});running.current=task;return task;}
 useEffect(()=>{live.current=true;let active=true;void(async()=>{try{const old=(await db.meta.get(key))?.value as Cache|undefined;if(!active)return;ref.current=old??blank();setCache(ref.current);loaded.current=true;setReady(true);setStatus(cloud?'Đang đồng bộ…':'Lưu trên thiết bị');void sync();}catch(e){if(active)setStatus(String(e));}})();const f=()=>void sync();window.addEventListener('online',f);window.addEventListener('focus',f);const t=window.setInterval(f,15000);return()=>{active=false;live.current=false;loaded.current=false;clearInterval(t);window.removeEventListener('online',f);window.removeEventListener('focus',f);};},[account]);
 async function add(id:number,kind:EventKind,value:number){if(!loaded.current)throw Error('Đang mở dữ liệu');const event:ShadowEvent={user_id:account,event_id:newUuid(),cluster_id:id,kind,value};await update(c=>({...c,pending:[...c.pending,event]}));setStatus(cloud?'Đang chờ đồng bộ':'Đã lưu trên thiết bị');void sync();}
 async function flush(){await sync();if(ref.current.pending.length&&navigator.onLine)await sync();return cloud?ref.current.pending.length:0;}
 const seen=new Set(cache.remote.map(e=>e.event_id));const events=[...cache.remote,...cache.pending.filter(e=>!seen.has(e.event_id))];
 const state=(id:number)=>clusterState(events,id);
 const partStars=(c:Cluster)=>starredSegments(events,c);return {ready,status,state,add,sync,flush,partStars,stars:starredItems(clusters,partStars).length,legacyStars:clusters.filter(c=>state(c.id).star),done:clusters.filter(c=>state(c.id).completed).length};
}
export type ShadowStore=ReturnType<typeof useShadowing>;
export function shadowPickerDays(code:string,base:{dayNo:number,label?:string,done:boolean,answered:number,correct:number,total:number}[],store:ShadowStore){if(code!=='CO3117')return base;return [...base,...days.map((title,i)=>{const list=clustersForDay(111+i),done=list.filter(c=>store.state(c.id).completed).length,p=segmentProgress(list,store.state);return {dayNo:111+i,label:'Ngày 11.'+(i+1),detail:list.length?title+' · '+p.done+'/'+p.total+' đoạn · '+p.percent+'%':title+' · Chưa phát hành',done:list.length>0&&done===list.length,answered:0,correct:0,total:0};}),{dayNo:121,label:'★ Đoạn đã đánh dấu sao',detail:store.stars+' đoạn'+(store.legacyStars.length?' · Có sao cũ':''),done:false,answered:0,correct:0,total:0}];}
type Item={cluster:Cluster,index:number};
export default function CO3117Shadowing({day,store,navigate,exit,baseDays}:{day:number,store:ShadowStore,navigate:(n:number)=>void,exit:()=>void,baseDays:number[]}){
 const [replay,setReplay]=useState<Item[]|null>(null),[cursor,setCursor]=useState(0),[selectedKey,setSelectedKey]=useState<string|null>(null),[reviewed,setReviewed]=useState<Set<string>>(()=>new Set()),[raw,setRaw]=useState(''),[error,setError]=useState(''),[saving,setSaving]=useState(false);
 const input=useRef<HTMLTextAreaElement>(null),composing=useRef(false),lock=useRef(false),drafts=useRef(new Map<string,string>());
 const starred=day===121,dayClusters=clustersForDay(day),available=dayClusters.length>0,selected=starred?clusters.filter(c=>store.partStars(c).size>0):dayClusters;
 const allItems=starred?starredItems(clusters,store.partStars):selected.flatMap(cluster=>cluster.parts.map((_,index)=>({cluster,index})));
 const item=starred?replay?.[cursor]:chooseShadowItem(allItems,selectedKey,store.state),target=item?.cluster.parts[item.index],completed=available&&dayClusters.every(c=>store.state(c.id).completed);
 const previous=item?adjacentShadowItem(allItems,item,-1):undefined,next=item?adjacentShadowItem(allItems,item,1):undefined;
 const [activeKey,setActiveKey]=useState('');
 useEffect(()=>{const k=item?shadowItemKey(item):'';if(k!==activeKey){setRaw(drafts.current.get(k)??'');setActiveKey(k);}},[item?.cluster.id,item?.index,activeKey]);
 function jump(to:Item){if(lock.current||composing.current)return;const key=shadowItemKey(to);if(starred){const i=allItems.findIndex(x=>shadowItemKey(x)===key);if(i<0)return;setReplay(allItems);setCursor(i);}else{setSelectedKey(key);}setRaw(drafts.current.get(key)??'');setError('');}
 function start(items:Item[]){if(lock.current||composing.current||!items.length)return;if(starred){setReviewed(new Set());setReplay(items);setCursor(0);setRaw(drafts.current.get(shadowItemKey(items[0]))??'');setError('');}else jump(items[0]);}
 function resetDraft(){if(item)drafts.current.delete(shadowItemKey(item));setRaw('');input.current?.focus();}
 async function change(value:string,isComposing=false){if(!item||!target||lock.current)return;const key=shadowItemKey(item);setRaw(value);drafts.current.set(key,value);if(composing.current||isComposing||!matches(value,target.text))return;lock.current=true;setSaving(true);setError('');try{await new Promise<void>(resolve=>window.setTimeout(resolve,1000));if(!starred&&!store.state(item.cluster.id).completed&&!store.state(item.cluster.id).done.has(item.index))await store.add(item.cluster.id,'segment',item.index);drafts.current.delete(key);if(starred){setReviewed(old=>new Set([...old,key]));setCursor(x=>x+1);}else if(selectedKey!==null)setSelectedKey(next?shadowItemKey(next):null);setRaw('');}catch(e){setError(String(e));}finally{lock.current=false;setSaving(false);}}
 async function star(c:Cluster,index:number){try{await store.add(c.id,'segment_star',segmentStarValue(index,!store.partStars(c).has(index)));}catch(e){setError(String(e));}}
 async function clearLegacy(c:Cluster){try{await store.add(c.id,'star',0);}catch(e){setError(String(e));}}
 const menu=shadowPickerDays('CO3117',baseDays.map(n=>({dayNo:n,done:false,answered:0,correct:0,total:0})),store);
 const entered=Array.from(norm(raw));
 const doneCount=dayClusters.filter(c=>store.state(c.id).completed).length, dayLabel='Ngày 11.'+(day-110),dayProgress=segmentProgress(dayClusters,store.state);
 const currentProgress=item?segmentProgress([item.cluster],store.state):null;
 const currentStack=item?item.cluster.parts.map((_,index)=>({index,done:replay?reviewed.has(shadowItemKey({cluster:item.cluster,index})):!!currentProgress?.segments[index]?.done})):[];
 const reviewDone=replay?replay.filter(x=>reviewed.has(shadowItemKey(x))).length:0;
 return <section className="shadowing-study co3117-shadowing">
 <header className="shadow-top"><button className="quiet" onClick={exit} aria-label="Quay lại">←</button><div><small>CO3117 · Luyện gõ</small><h1>{starred?'Đoạn đã đánh dấu sao':'Ngày 11.'+(day-110)+' · '+days[day-111]}</h1></div><DayPicker days={menu} value={day} onChange={navigate}/></header>
 <div className="shadow-meta"><span>{starred?store.stars+' đoạn đã lưu':available?dayProgress.done+'/'+dayProgress.total+' đoạn · '+doneCount+'/'+dayClusters.length+' cụm · '+dayProgress.percent+'%':'Chưa phát hành'}</span><span role="status">{store.status}</span><button className="quiet" onClick={()=>void store.sync()}>Đồng bộ</button></div>
 {available&&<progress aria-label={'Tiến độ '+dayLabel+' theo đoạn'} max={Math.max(1,dayProgress.total)} value={dayProgress.done}/>}
 {!store.ready?<p>Đang mở dữ liệu…</p>:!available&&!starred?<div className="shadow-card"><p>Nội dung ngày này chưa được phát hành.</p><button onClick={()=>navigate(111)}>Về Ngày 11.1</button></div>:<>
 {!starred&&<div className="shadow-tabs">{selected.map(c=><div key={c.id} className={'shadow-tab'+(item?.cluster.id===c.id?' active':'')}><button disabled={saving} onClick={()=>jump({cluster:c,index:0})}><small>Cụm {c.id}{store.state(c.id).completed?' · ✓':''}</small><strong>{c.title}</strong><span className="shadow-stack" aria-hidden="true">{segmentProgress([c],store.state).segments.map(p=><i key={p.index} className={p.done?'done':item?.cluster.id===c.id&&item.index===p.index?'active':''}/>)}</span><small>{segmentProgress([c],store.state).done}/{c.parts.length} đoạn {store.partStars(c).size>0&&<span className="shadow-star-count"> · ★ {store.partStars(c).size}</span>}</small></button></div>)}</div>}
 {starred&&!replay?<div className="shadow-card"><p>{allItems.length?'Chỉ gõ lại các đoạn nhỏ đã lưu. Tiến độ học chính không thay đổi.':'Chưa có đoạn đánh dấu sao. Bấm ☆ khi đang gõ để lưu.'}</p>{allItems.length>0&&<button className="primary" onClick={()=>start(allItems)}>Gõ lại tất cả · {allItems.length} đoạn</button>}{allItems.map(({cluster,index})=><div className="shadow-saved-row" key={cluster.id+':'+index}><button className="quiet" onClick={()=>start([{cluster,index}])}><small>Ngày 11.{cluster.day-110} · Cụm {cluster.id} · Đoạn {index+1}</small><strong>{cluster.parts[index].title}</strong></button><button className="shadow-star" aria-label={'Bỏ sao '+cluster.parts[index].title} aria-pressed={true} onClick={()=>void star(cluster,index)}>★</button></div>)}{store.legacyStars.length>0&&<details className="shadow-legacy"><summary>Dấu sao cũ ({store.legacyStars.length} cụm lớn) · chọn lại từng đoạn</summary><p>Dấu sao cũ không ghi rõ đoạn nào. Chọn các đoạn cần giữ, rồi bỏ dấu sao cũ; chúng không tự động vào lượt gõ lại.</p>{store.legacyStars.map(c=><div key={c.id} className="shadow-legacy-group"><div className="shadow-meta"><strong>Cụm {c.id} · {c.title}</strong><button className="quiet" onClick={()=>void clearLegacy(c)}>Bỏ dấu sao cũ</button></div>{c.parts.map((p,index)=><div key={index} className="shadow-saved-row"><span>{index+1}. {p.title}</span><button className="shadow-star" aria-label={(store.partStars(c).has(index)?'Bỏ sao ':'Đánh dấu sao ')+p.title} aria-pressed={store.partStars(c).has(index)} onClick={()=>void star(c,index)}>{store.partStars(c).has(index)?'★':'☆'}</button></div>)}</div>)}</details>}</div>:!item||!target?<div className="shadow-card"><h2>{completed&&!replay?'✓ Đã hoàn thành '+dayLabel:starred&&replay&&reviewDone<replay.length?'Kết thúc lượt gõ · '+reviewDone+'/'+replay.length+' đoạn đã gõ':'✓ Đã hoàn thành lượt gõ lại'}</h2>{completed&&!replay&&dayClusters.some(c=>store.state(c.id).selfReported)&&<p>Đã ghi nhận theo xác nhận của bạn. Không tạo số liệu tốc độ hoặc độ chính xác giả.</p>}<button className="primary" onClick={()=>start(allItems)}>Gõ lại {starred?'các đoạn sao':dayLabel}</button>{!starred&&<button onClick={()=>navigate(121)}>★ Đoạn đã đánh dấu sao</button>}</div>:<div className="shadow-card">
 <div className="shadow-meta"><small>{item.cluster.title} · Đoạn {item.index+1}/{item.cluster.parts.length}{starred||selectedKey!==null&&store.state(item.cluster.id).completed?' · Xem / gõ lại':''}</small><button className="shadow-star" aria-label={(store.partStars(item.cluster).has(item.index)?'Bỏ sao ':'Đánh dấu sao ')+'đoạn hiện tại'} aria-pressed={store.partStars(item.cluster).has(item.index)} onMouseDown={e=>e.preventDefault()} onClick={()=>void star(item.cluster,item.index)}>{store.partStars(item.cluster).has(item.index)?'★':'☆'}</button></div>
 <h2>{target.title}</h2><div className="shadow-grid">
 <div><div className="shadow-text" onClick={()=>input.current?.focus()} aria-hidden="true">{Array.from(target.text).map((ch,i)=>{const typed=entered[i];return <span key={i} className={typed===undefined?'':typed===norm(ch)?'correct':'wrong'}>{ch}</span>;})}</div>
 <textarea ref={input} aria-label={'Gõ lại: '+target.text} value={raw} rows={3} placeholder="Gõ lại đoạn văn ở trên…" autoCapitalize="off" autoCorrect="off" spellCheck={false} onCompositionStart={()=>{composing.current=true;}} onCompositionEnd={e=>{composing.current=false;void change(e.currentTarget.value);}} onChange={e=>void change(e.currentTarget.value,(e.nativeEvent as InputEvent).isComposing===true)} onPaste={e=>e.preventDefault()} onDrop={e=>e.preventDefault()}/>
 <div className="shadow-current-stack"><div className="shadow-meta"><small>{replay?'Tiến độ lượt gõ lại · '+reviewDone+'/'+replay.length+' đoạn':'Tiến độ cụm · '+currentStack.filter(x=>x.done).length+'/'+item.cluster.parts.length+' đoạn'}</small><small>{item.index+1}/{item.cluster.parts.length}</small></div><div className="shadow-stack" role="group" aria-label="Tiến độ từng đoạn trong cụm hiện tại">{currentStack.map(p=><button type="button" key={p.index} className={'shadow-step'+(p.done?' done':'')+(p.index===item.index?' active':'')} disabled={saving||starred&&!store.partStars(item.cluster).has(p.index)} title={item.cluster.parts[p.index].title} aria-label={'Mở đoạn '+(p.index+1)+': '+item.cluster.parts[p.index].title+(p.done?' · đã hoàn thành':'')} aria-current={p.index===item.index?'step':undefined} onClick={()=>jump({cluster:item.cluster,index:p.index})}>{p.done?'✓':p.index+1}{store.partStars(item.cluster).has(p.index)&&<b className="shadow-stack-star" aria-label="Đã đánh sao">★</b>}</button>)}</div></div>
 <div className="shadow-meta"><small>{saving?'Đang lưu…':'Chọn đoạn bất kỳ · Gõ đúng để tự chuyển'}</small><button className="quiet" disabled={saving||!previous} onClick={()=>previous&&jump(previous)}>← Trước</button><button className="quiet" disabled={saving||!next} onClick={()=>next&&jump(next)}>Tiếp →</button><button className="quiet" disabled={saving} onClick={resetDraft}>Gõ lại đoạn</button>{!starred&&selectedKey!==null&&!completed&&<button className="quiet" disabled={saving} onClick={()=>{setSelectedKey(null);setError('');}}>Tiếp tục phần chưa học</button>}{replay&&<button className="quiet" disabled={saving} onClick={()=>{setReplay(null);setRaw('');}}>Thoát lượt gõ lại</button>}</div></div>
 <Visual part={target} raw={raw}/>
 </div></div>}
 </>}{error&&<p role="alert">{error}</p>}
 </section>;
}

function Visual({part,raw}:{part:Part,raw:string}){
 const n=visibleCount(part,raw),complete=n===part.visual.length;
 return <aside className="co3117-visual" aria-label="Trực quan theo đoạn gõ">
 <small className="muted">NaiveBayes.pdf · {part.source}</small>
 {part.diagram==='network'&&<svg viewBox="0 0 320 126" role="img" aria-label="Biến lớp và các đặc trưng">
 <g opacity={n>0?1:.18}><rect x="110" y="5" width="100" height="35" rx="8" fill="#6852a6"/><text x="160" y="27" textAnchor="middle" fill="white">C · Lớp</text></g>
 {[40,120,200,280].map((x,i)=><g key={x} opacity={complete?1:.16}><path d={'M160 40 L'+x+' 85'} stroke="#a78bfa" strokeWidth="2" fill="none"/><path d={'M'+(x-4)+' 78 L'+x+' 85 L'+(x+4)+' 78'} stroke="#a78bfa" fill="none"/><rect x={x-31} y="86" width="62" height="32" rx="6" fill="#1e4057"/><text x={x} y="106" fill="white" textAnchor="middle">X{i+1}</text></g>)}
 </svg>}
 {part.diagram==='gaussian'&&<svg viewBox="0 0 320 130" role="img" aria-label="Minh họa phân phối Gaussian">
 <path d="M10 109 H310" stroke="currentColor" opacity=".5"/>
 <path d={Array.from({length:121},(_,i)=>{const x=10+i*2.5,z=(x-160)/40;return (i?'L':'M')+x+' '+(109-95*Math.exp(-z*z/2));}).join(' ')} fill="none" stroke="#a78bfa" strokeWidth="2.5" opacity={n>0?1:.15}/>
 <path d="M160 14 V109" stroke="#4ade80" strokeDasharray="4 3" opacity={complete?1:.15}/><text x="160" y="124" fill="currentColor" textAnchor="middle">μ</text>
 </svg>}
 {part.visual.map(([a,b],i)=><div className={'co3117-visual-step'+(i<n?' visible':' locked')} key={i}><strong>{i<n?<MathText text={a}/>:('Bước '+(i+1)+' · chờ gõ')}</strong>{i<n&&<small><MathText text={b}/></small>}</div>)}
 {part.table&&complete&&<div className="co3117-table-wrap"><table><thead><tr>{part.table.headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{part.table.rows.map((r,i)=><tr key={i} className={r.at(-1)==='Yes'?'yes':r.at(-1)==='No'?'no':''}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>}
 <small className="muted">{complete?'Đã hiện đầy đủ bước tính. Có thể chọn lại đoạn để xem.':'Gõ đúng từng ý để mở sơ đồ, công thức và số liệu.'}</small>
 </aside>;
}
