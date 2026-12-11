import {useEffect,useRef,useState} from 'react';
import {cloud} from './cloud';
import {db} from './db';
import {newUuid,timeoutSignal} from './compat';
import {clusters,days,clustersForDay,clusterState,segmentProgress,segmentStarValue,starredSegments,starredItems,shadowItemKey,adjacentShadowItem,chooseShadowItem,matches,norm,type ShadowEvent,type EventKind,type Cluster} from './im1025-shadowing-domain';
import DayPicker from './DayPicker';
import {MathText} from './StudyMath';
import {visibleCount,dueReviews,reviewValue,schedule,type Part} from './im1025-shadowing-domain';
import './co3117-shadowing.css';
import './im1025-shadowing.css';
import './sp1007-shadowing.css';

type Cache={remote:ShadowEvent[],pending:ShadowEvent[]};
const blank=():Cache=>({remote:[],pending:[]});
export function useShadowing(account:string){
 const key='im1025-shadowing-v1:'+account;
 const [cache,setCache]=useState<Cache>(blank),[ready,setReady]=useState(false),[status,setStatus]=useState('Đang mở tiến độ…');
 const ref=useRef(cache),loaded=useRef(false),live=useRef(false),writes=useRef<Promise<unknown>>(Promise.resolve()),running=useRef<Promise<void>|null>(null);
 function update(fn:(c:Cache)=>Cache){writes.current=writes.current.catch(()=>{}).then(async()=>{const next=await db.transaction('rw',db.meta,async()=>{const current=(await db.meta.get(key))?.value as Cache|undefined;const result=fn(current??blank());await db.meta.put({key,value:result});return result;});ref.current=next;if(live.current)setCache(next);});void writes.current.catch(()=>{if(live.current)setStatus('Không lưu được trên thiết bị');});return writes.current;}
 function sync():Promise<void>{if(running.current)return running.current;if(!loaded.current||!cloud||!navigator.onLine||account==='local-preview')return Promise.resolve();
 const client=cloud;
 const run=async()=>{try{await writes.current;const latest=(await db.meta.get(key))?.value as Cache|undefined;if(latest){ref.current=latest;if(live.current)setCache(latest);}const auth=await client.auth.getUser();if(auth.error||auth.data.user?.id!==account)throw Error('Cần đăng nhập đúng tài khoản');const pending=[...ref.current.pending];for(let i=0;i<pending.length;i+=50){const payload=pending.slice(i,i+50).map(({created_at,...e})=>e);const res=await client.from('im1025_shadowing_events').upsert(payload,{onConflict:'user_id,event_id',ignoreDuplicates:true}).abortSignal(timeoutSignal(15000));if(res.error)throw res.error;}
 const remote:ShadowEvent[]=[];for(let from=0;;from+=500){const res=await client.from('im1025_shadowing_events').select('*').eq('user_id',account).order('created_at').order('event_id').range(from,from+499).abortSignal(timeoutSignal(15000));if(res.error)throw res.error;remote.push(...((res.data??[]) as ShadowEvent[]));if((res.data??[]).length<500)break;}
 if(!live.current)return;const ack=new Set(pending.map(e=>e.event_id));await update(c=>({remote,pending:c.pending.filter(e=>!ack.has(e.event_id))}));setStatus(ref.current.pending.length?'Còn dữ liệu chờ đồng bộ':'Đã đồng bộ');
 }catch(e){if(live.current)setStatus('Chưa đồng bộ · '+String((e as {message?:string})?.message??e));}};
 const task=run().finally(()=>{running.current=null;});running.current=task;return task;}
 useEffect(()=>{live.current=true;let active=true;void(async()=>{try{const old=(await db.meta.get(key))?.value as Cache|undefined;if(!active)return;ref.current=old??blank();setCache(ref.current);loaded.current=true;setReady(true);setStatus(cloud?'Đang đồng bộ…':'Lưu trên thiết bị');void sync();}catch(e){if(active)setStatus(String(e));}})();const f=()=>{void sync();};window.addEventListener('online',f);window.addEventListener('focus',f);const t=window.setInterval(f,15000);return()=>{active=false;live.current=false;loaded.current=false;clearInterval(t);window.removeEventListener('online',f);window.removeEventListener('focus',f);};},[account]);
 async function add(id:number,kind:EventKind,value:number){if(!loaded.current)throw Error('Đang mở dữ liệu');const event:ShadowEvent={user_id:account,event_id:newUuid(),cluster_id:id,kind,value,studied_at:new Date().toISOString()};await update(c=>({...c,pending:[...c.pending,event]}));setStatus(cloud?'Đang chờ đồng bộ':'Đã lưu trên thiết bị');void sync();}
 async function flush(){await sync();if(ref.current.pending.length&&navigator.onLine)await sync();return cloud?ref.current.pending.length:0;}
 const seen=new Set(cache.remote.map(e=>e.event_id));const events=[...cache.remote,...cache.pending.filter(e=>!seen.has(e.event_id))];
 const state=(id:number)=>clusterState(events,id);
 const partStars=(c:Cluster)=>starredSegments(events,c);return {account,ready,status,state,add,sync,flush,partStars,due:dueReviews(events),stars:starredItems(clusters,partStars).length,legacyStars:clusters.filter(c=>state(c.id).star),done:clusters.filter(c=>state(c.id).completed).length};
}
export type ShadowStore=ReturnType<typeof useShadowing>;
export function shadowPickerDays(code:string,base:{dayNo:number,label?:string,done:boolean,answered:number,correct:number,total:number}[],store:ShadowStore){if(code!=='IM1025')return base;return [...base,...days.map((title,i)=>{const list=clustersForDay(111+i),done=list.filter(c=>store.state(c.id).completed).length,p=segmentProgress(list,store.state);return {dayNo:111+i,label:'Ngày 11.'+(i+1),detail:list.length?title+' · '+p.done+'/'+p.total+' đoạn · '+p.percent+'%':title+' · Chưa phát hành',done:list.length>0&&done===list.length,answered:0,correct:0,total:0};}),{dayNo:121,label:'★ Đoạn đã đánh dấu sao',detail:store.stars+' đoạn'+(store.legacyStars.length?' · Có sao cũ':''),done:false,answered:0,correct:0,total:0}];}
type Item={cluster:Cluster,index:number};
export default function IM1025Shadowing({day,store,navigate,exit,baseDays}:{day:number,store:ShadowStore,navigate:(n:number)=>void,exit:()=>void,baseDays:number[]}){
 const [replay,setReplay]=useState<Item[]|null>(null),[cursor,setCursor]=useState(0),[selectedKey,setSelectedKey]=useState<string|null>(null),[reviewed,setReviewed]=useState<Set<string>>(()=>new Set()),[raw,setRaw]=useState(''),[error,setError]=useState(''),[saving,setSaving]=useState(false),[reviewMode,setReviewMode]=useState(false);
 const input=useRef<HTMLTextAreaElement>(null),composing=useRef(false),lock=useRef(false),drafts=useRef(new Map<string,string>());
 const starred=day===121,dayClusters=clustersForDay(day),available=dayClusters.length>0,selected=starred?clusters.filter(c=>store.partStars(c).size>0):dayClusters;
 const allItems=starred?starredItems(clusters,store.partStars):selected.flatMap(cluster=>cluster.parts.map((_,index)=>({cluster,index})));
 const replaying=starred||reviewMode;const item=replaying?replay?.[cursor]:chooseShadowItem(allItems,selectedKey,store.state),target=item?.cluster.parts[item.index],completed=available&&dayClusters.every(c=>store.state(c.id).completed);
 const navItems=replaying?(replay??allItems):allItems;const previous=item?adjacentShadowItem(navItems,item,-1):undefined,next=item?adjacentShadowItem(navItems,item,1):undefined;
 const [activeKey,setActiveKey]=useState('');
 useEffect(()=>{const k=item?shadowItemKey(item):'';if(k!==activeKey){setRaw(drafts.current.get(k)??'');setActiveKey(k);}},[item?.cluster.id,item?.index,activeKey]);
 function jump(to:Item){if(lock.current||composing.current)return;const key=shadowItemKey(to);if(replaying){const i=navItems.findIndex(x=>shadowItemKey(x)===key);if(i<0)return;setReplay(navItems);setCursor(i);}else{setSelectedKey(key);}setRaw(drafts.current.get(key)??'');setError('');}
 function start(items:Item[]){if(lock.current||composing.current||!items.length)return;if(starred){setReviewed(new Set());setReplay(items);setCursor(0);setRaw(drafts.current.get(shadowItemKey(items[0]))??'');setError('');}else jump(items[0]);}
 function startDue(){if(lock.current||composing.current)return;const unique=new Map<string,Item>();for(const d of store.due)unique.set(shadowItemKey(d),{cluster:d.cluster,index:d.index});const list=[...unique.values()];if(!list.length)return;setReviewMode(true);setReplay(list);setReviewed(new Set());setCursor(0);setRaw('');setError('');}
 function resetDraft(){if(item)drafts.current.delete(shadowItemKey(item));setRaw('');input.current?.focus();}
 async function change(value:string,isComposing=false){if(!item||!target||lock.current)return;const key=shadowItemKey(item);setRaw(value);drafts.current.set(key,value);if(composing.current||isComposing||!matches(value,target.text)||false)return;lock.current=true;setSaving(true);setError('');try{await new Promise<void>(resolve=>window.setTimeout(resolve,250));if(!replaying&&!store.state(item.cluster.id).completed&&!store.state(item.cluster.id).done.has(item.index))await store.add(item.cluster.id,'segment',item.index);if(reviewMode){for(const d of store.due.filter(d=>d.cluster.id===item.cluster.id&&d.index===item.index))await store.add(d.cluster.id,'review_segment',reviewValue(d.index,d.interval));}drafts.current.delete(key);if(replaying){setReviewed(old=>new Set([...old,key]));setCursor(x=>x+1);}else if(selectedKey!==null)setSelectedKey(next?shadowItemKey(next):null);setRaw('');}catch(e){setError(String(e));}finally{lock.current=false;setSaving(false);input.current?.focus();}}
 async function star(c:Cluster,index:number){try{await store.add(c.id,'segment_star',segmentStarValue(index,!store.partStars(c).has(index)));}catch(e){setError(String(e));}}
 async function clearLegacy(c:Cluster){try{await store.add(c.id,'star',0);}catch(e){setError(String(e));}}
 const menu=shadowPickerDays('IM1025',baseDays.map(n=>({dayNo:n,done:false,answered:0,correct:0,total:0})),store);
 const entered=Array.from(norm(raw));
 const doneCount=dayClusters.filter(c=>store.state(c.id).completed).length, dayLabel='Ngày 11.'+(day-110),dayProgress=segmentProgress(dayClusters,store.state);
 const currentProgress=item?segmentProgress([item.cluster],store.state):null;
 const currentStack=item?item.cluster.parts.map((_,index)=>({index,done:replay?reviewed.has(shadowItemKey({cluster:item.cluster,index})):!!currentProgress?.segments[index]?.done})):[];
 const reviewDone=replay?replay.filter(x=>reviewed.has(shadowItemKey(x))).length:0;
 return <section className="shadowing-study co3117-shadowing im1025-shadowing">
 <header className="shadow-top"><button className="quiet" onClick={exit} aria-label="Quay lại">←</button><div><small>IM1025 · Luyện gõ</small><h1>{starred?'Đoạn đã đánh dấu sao':'Ngày 11.'+(day-110)+' · '+days[day-111]}</h1></div><DayPicker days={menu} value={day} onChange={navigate}/></header>
 <div className="shadow-meta"><span>{starred?store.stars+' đoạn đã lưu':available?dayProgress.done+'/'+dayProgress.total+' đoạn · '+doneCount+'/'+dayClusters.length+' cụm · '+dayProgress.percent+'%':'Chưa phát hành'}</span><span role="status">{store.status}</span><button className="quiet" onClick={()=>void store.sync()}>Đồng bộ</button></div>
 {available&&store.ready&&!reviewMode&&<div className="shadow-meta"><small>Ôn cách quãng: sau 1, 3, 7 ngày · {store.due.length} lượt đến hạn</small>{store.due.length>0&&<button className="quiet" disabled={saving} onClick={startDue}>Ôn đến hạn</button>}</div>}
 {reviewMode&&<div className="shadow-meta"><small>Ôn cách quãng · {reviewDone}/{replay?.length??0} đoạn</small><button className="quiet" disabled={saving} onClick={()=>{setReviewMode(false);setReplay(null);setRaw('');}}>Thoát ôn</button></div>}
 {available&&<progress aria-label={'Tiến độ '+dayLabel+' theo đoạn'} max={Math.max(1,dayProgress.total)} value={dayProgress.done}/>}
 {!store.ready?<p>Đang mở dữ liệu…</p>:!available&&!starred?<div className="shadow-card"><p>Nội dung ngày này chưa được phát hành.</p><button onClick={()=>navigate(111)}>Về Ngày 11.1</button></div>:<>
 {!starred&&<div className="shadow-tabs">{selected.map(c=><div key={c.id} className={'shadow-tab'+(item?.cluster.id===c.id?' active':'')}><button disabled={saving} onClick={()=>jump({cluster:c,index:0})}><small>Cụm {c.id}{store.state(c.id).completed?' · ✓':''}</small><strong>{c.title}</strong><span className="shadow-stack" aria-hidden="true">{segmentProgress([c],store.state).segments.map(p=><i key={p.index} className={p.done?'done':item?.cluster.id===c.id&&item.index===p.index?'active':''}/>)}</span><small>{segmentProgress([c],store.state).done}/{c.parts.length} đoạn {store.partStars(c).size>0&&<span className="shadow-star-count"> · ★ {store.partStars(c).size}</span>}</small></button></div>)}</div>}
 {starred&&!replay?<div className="shadow-card"><p>{allItems.length?'Chỉ gõ lại các đoạn nhỏ đã lưu. Tiến độ học chính không thay đổi.':'Chưa có đoạn đánh dấu sao. Bấm ☆ khi đang gõ để lưu.'}</p>{allItems.length>0&&<button className="primary" onClick={()=>start(allItems)}>Gõ lại tất cả · {allItems.length} đoạn</button>}{allItems.map(({cluster,index})=><div className="shadow-saved-row" key={cluster.id+':'+index}><button className="quiet" onClick={()=>start([{cluster,index}])}><small>Ngày 11.{cluster.day-110} · Cụm {cluster.id} · Đoạn {index+1}</small><strong>{cluster.parts[index].title}</strong></button><button className="shadow-star" aria-label={'Bỏ sao '+cluster.parts[index].title} aria-pressed={true} onClick={()=>void star(cluster,index)}>★</button></div>)}{store.legacyStars.length>0&&<details className="shadow-legacy"><summary>Dấu sao cũ ({store.legacyStars.length} cụm lớn) · chọn lại từng đoạn</summary><p>Dấu sao cũ không ghi rõ đoạn nào. Chọn các đoạn cần giữ, rồi bỏ dấu sao cũ; chúng không tự động vào lượt gõ lại.</p>{store.legacyStars.map(c=><div key={c.id} className="shadow-legacy-group"><div className="shadow-meta"><strong>Cụm {c.id} · {c.title}</strong><button className="quiet" onClick={()=>void clearLegacy(c)}>Bỏ dấu sao cũ</button></div>{c.parts.map((p,index)=><div key={index} className="shadow-saved-row"><span>{index+1}. {p.title}</span><button className="shadow-star" aria-label={(store.partStars(c).has(index)?'Bỏ sao ':'Đánh dấu sao ')+p.title} aria-pressed={store.partStars(c).has(index)} onClick={()=>void star(c,index)}>{store.partStars(c).has(index)?'★':'☆'}</button></div>)}</div>)}</details>}</div>:!item||!target?<div className="shadow-card"><h2>{completed&&!replay?'✓ Đã hoàn thành '+dayLabel:starred&&replay&&reviewDone<replay.length?'Kết thúc lượt gõ · '+reviewDone+'/'+replay.length+' đoạn đã gõ':'✓ Đã hoàn thành lượt gõ lại'}</h2>{completed&&!replay&&dayClusters.some(c=>store.state(c.id).selfReported)&&<p>Đã ghi nhận theo xác nhận của bạn. Không tạo số liệu tốc độ hoặc độ chính xác giả.</p>}<button className="primary" onClick={()=>{if(reviewMode){setReviewMode(false);setReplay(null);setRaw('');}else start(allItems);}}>{reviewMode?'Quay lại bài học':'Gõ lại '+(starred?'các đoạn sao':dayLabel)}</button>{!starred&&<button onClick={()=>navigate(121)}>★ Đoạn đã đánh dấu sao</button>}</div>:<div className="shadow-card">
 <div className="shadow-meta"><small>{item.cluster.title} · Đoạn {item.index+1}/{item.cluster.parts.length}{starred||selectedKey!==null&&store.state(item.cluster.id).completed?' · Xem / gõ lại':''}</small><button className="shadow-star" aria-label={(store.partStars(item.cluster).has(item.index)?'Bỏ sao ':'Đánh dấu sao ')+'đoạn hiện tại'} aria-pressed={store.partStars(item.cluster).has(item.index)} onMouseDown={e=>e.preventDefault()} onClick={()=>void star(item.cluster,item.index)}>{store.partStars(item.cluster).has(item.index)?'★':'☆'}</button></div>
 <h2>{target.title}</h2><div className="shadow-grid">
 <div><div className="shadow-text" onClick={()=>input.current?.focus()} aria-hidden="true">{Array.from(target.text).map((ch,i)=>{const typed=entered[i];return <span key={i} className={typed===undefined?'':typed===norm(ch)?'correct':'wrong'}>{ch}</span>;})}</div>
 <textarea ref={input} aria-label={'Gõ lại: '+target.text} value={raw} rows={3} placeholder="Gõ lại đoạn văn ở trên…" autoCapitalize="off" autoCorrect="off" spellCheck={false} onCompositionStart={()=>{composing.current=true;}} onCompositionEnd={e=>{composing.current=false;void change(e.currentTarget.value);}} onChange={e=>void change(e.currentTarget.value,(e.nativeEvent as InputEvent).isComposing===true)} onPaste={e=>e.preventDefault()} onDrop={e=>e.preventDefault()}/>
 
 <div className="shadow-current-stack"><div className="shadow-meta"><small>{replay?'Tiến độ lượt gõ lại · '+reviewDone+'/'+replay.length+' đoạn':'Tiến độ cụm · '+currentStack.filter(x=>x.done).length+'/'+item.cluster.parts.length+' đoạn'}</small><small>{item.index+1}/{item.cluster.parts.length}</small></div><div className="shadow-stack" role="group" aria-label="Tiến độ từng đoạn trong cụm hiện tại">{currentStack.map(p=><button type="button" key={p.index} className={'shadow-step'+(p.done?' done':'')+(p.index===item.index?' active':'')} disabled={saving||replaying&&!navItems.some(x=>x.cluster.id===item.cluster.id&&x.index===p.index)} title={item.cluster.parts[p.index].title} aria-label={'Mở đoạn '+(p.index+1)+': '+item.cluster.parts[p.index].title+(p.done?' · đã hoàn thành':'')} aria-current={p.index===item.index?'step':undefined} onClick={()=>jump({cluster:item.cluster,index:p.index})}>{p.done?'✓':p.index+1}{store.partStars(item.cluster).has(p.index)&&<b className="shadow-stack-star" aria-label="Đã đánh sao">★</b>}</button>)}</div></div>
 <div className="shadow-meta"><small>{saving?'Đang lưu…':'Chọn đoạn bất kỳ · Gõ đúng để tự chuyển'}</small><button className="quiet" disabled={saving||!previous} onClick={()=>previous&&jump(previous)}>← Trước</button><button className="quiet" disabled={saving||!next} onClick={()=>next&&jump(next)}>Tiếp →</button><button className="quiet" disabled={saving} onClick={resetDraft}>Gõ lại đoạn</button>{!starred&&selectedKey!==null&&!completed&&<button className="quiet" disabled={saving} onClick={()=>{setSelectedKey(null);setError('');}}>Tiếp tục phần chưa học</button>}{replay&&<button className="quiet" disabled={saving} onClick={()=>{setReviewMode(false);setReplay(null);setRaw('');}}>Thoát lượt gõ lại</button>}</div></div>
 <Visual part={target} raw={raw}/>
 </div></div>}
 </>}{error&&<p role="alert">{error}</p>}
 </section>;
}


function Visual({part,raw}:{part:Part,raw:string}){
 const n=visibleCount(part,raw),complete=n===part.visual.length;
 const g=part.chart,calc=g?schedule(g.tasks):null;
 const shown=new Set(g?[...g.known,...(complete?g.active:[])]:[]);
 const max=calc?.duration??1,scale=480/max;
 return <aside className="co3117-visual" aria-label="Trực quan theo đoạn gõ">
 <small className="muted">{part.source}</small>
 {part.math&&<div className="im1025-math"><MathText text={part.math}/></div>}
 {g&&calc&&<>
 <details open><summary>Dữ kiện · tuần</summary><div className="co3117-table-wrap"><table><thead><tr><th>CV</th><th>Trước</th><th>t</th><th>ES</th><th>EF</th></tr></thead><tbody>{calc.rows.map(r=><tr key={r.id} className={g.active.includes(r.id)?'im1025-active-row':''}><td>{r.id}</td><td>{r.before.join(', ')||'—'}</td><td>{r.t}</td><td>{shown.has(r.id)?r.es:'·'}</td><td>{shown.has(r.id)?r.ef:'·'}</td></tr>)}</tbody></table></div></details>
 <div className="im1025-chart-scroll" tabIndex={0}><svg viewBox={'0 0 530 '+(calc.rows.length*25+46)} role="img" aria-label="Gantt lịch bắt đầu sớm, đơn vị tuần">
 {Array.from({length:max+1},(_,i)=><g key={i}><line x1={30+i*scale} x2={30+i*scale} y1="12" y2={calc.rows.length*25+20} stroke="currentColor" opacity=".14"/>{(max<15||i%2===0||i===max)&&<text x={30+i*scale} y={calc.rows.length*25+37} fontSize="10" textAnchor="middle" fill="currentColor">{i}</text>}</g>)}
 {calc.rows.map((r,i)=><g key={r.id}><text x="7" y={i*25+29} fill="currentColor" fontSize="12">{r.id}</text>{shown.has(r.id)&&<><rect x={30+r.es*scale} y={i*25+15} width={r.t*scale} height="18" rx="3" fill={g.active.includes(r.id)?'#d8b4fe':'#60a5fa'}/><text x={30+(r.es+r.t/2)*scale} y={i*25+28} fill="#111827" textAnchor="middle" fontSize="10">{r.t}</text></>}</g>)}
 {g.marker!==undefined&&<line x1={30+g.marker*scale} x2={30+g.marker*scale} y1="4" y2={calc.rows.length*25+20} stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 3"/>}
 </svg></div>
 {complete&&g.marker!==undefined&&<small>Mốc đánh giá: {g.marker} tuần</small>}
 </>}
 {part.visual.map(([a,b],i)=><div key={i} className={'co3117-visual-step'+(i<n?' visible':' locked')}><strong>{i<n?a:'Bước '+(i+1)+' · chờ gõ'}</strong>{i<n&&<small><MathText text={b}/></small>}</div>)}
 <small>{complete?'Đã hiện bước tính.':'Gõ đúng để mở phần hình tương ứng.'}</small>
 </aside>;
}
