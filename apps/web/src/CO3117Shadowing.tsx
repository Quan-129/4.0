import {useEffect,useRef,useState} from 'react';
import {cloud} from './cloud';
import {db} from './db';
import {newUuid,timeoutSignal} from './compat';
import {clusters,days,clustersForDay,clusterState,segmentProgress,segmentStarValue,starredSegments,starredItems,shadowItemKey,adjacentShadowItem,chooseShadowItem,matches,norm,type ShadowEvent,type EventKind,type Cluster} from './co3117-shadowing-domain';
import DayPicker from './DayPicker';
import {MathText} from './StudyMath';
import {a4Topics,a4Copy} from './co3117-a4-examples';
import {visibleCount,dueReviews,reviewValue,exerciseDays,coDayLabel,a4Sections,type Part} from './co3117-shadowing-domain';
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
 async function add(id:number,kind:EventKind,value:number){if(!loaded.current)throw Error('Đang mở dữ liệu');const event:ShadowEvent={user_id:account,event_id:newUuid(),cluster_id:id,kind,value,studied_at:new Date().toISOString()};await update(c=>({...c,pending:[...c.pending,event]}));setStatus(cloud?'Đang chờ đồng bộ':'Đã lưu trên thiết bị');void sync();}
 async function flush(){await sync();if(ref.current.pending.length&&navigator.onLine)await sync();return cloud?ref.current.pending.length:0;}
 const seen=new Set(cache.remote.map(e=>e.event_id));const events=[...cache.remote,...cache.pending.filter(e=>!seen.has(e.event_id))];
 const state=(id:number)=>clusterState(events,id);
 const partStars=(c:Cluster)=>starredSegments(events,c);return {ready,status,state,add,sync,flush,partStars,due:dueReviews(events),stars:starredItems(clusters,partStars).length,legacyStars:clusters.filter(c=>state(c.id).star),done:clusters.filter(c=>state(c.id).completed).length};
}
export type ShadowStore=ReturnType<typeof useShadowing>;
export function shadowPickerDays(code:string,base:{dayNo:number,label?:string,done:boolean,answered:number,correct:number,total:number}[],store:ShadowStore){if(code!=='CO3117')return base;const entry=(n:number,title:string)=>{const list=clustersForDay(n),p=segmentProgress(list,store.state);return {dayNo:n,label:coDayLabel(n),detail:list.length?title+' · '+p.done+'/'+p.total+' đoạn · '+p.percent+'%':title+' · Chưa phát hành',done:list.length>0&&p.done===p.total,answered:0,correct:0,total:0};};return [...base,...days.map((title,i)=>{const list=clustersForDay(111+i),done=list.filter(c=>store.state(c.id).completed).length,p=segmentProgress(list,store.state);return {dayNo:111+i,label:'Ngày 11.'+(i+1),detail:list.length?title+' · '+p.done+'/'+p.total+' đoạn · '+p.percent+'%':title+' · Chưa phát hành',done:list.length>0&&done===list.length,answered:0,correct:0,total:0};}),{dayNo:121,label:'★ Đoạn đã đánh dấu sao',detail:starredItems(clusters.filter(c=>c.day<131),store.partStars).length+' đoạn',done:false,answered:0,correct:0,total:0},...exerciseDays.map((title,i)=>entry(131+i,title)),{dayNo:141,label:'★ Đoạn sao Ngày 12',detail:starredItems(clusters.filter(c=>c.day>=131),store.partStars).length+' đoạn',done:false,answered:0,correct:0,total:0},{dayNo:142,label:'Vở A4 mang thi',detail:'10/10 dạng · có ví dụ',done:false,answered:0,correct:0,total:0}];}
type Item={cluster:Cluster,index:number};
export default function CO3117Shadowing({day,store,navigate,exit,baseDays}:{day:number,store:ShadowStore,navigate:(n:number)=>void,exit:()=>void,baseDays:number[]}){
 const [replay,setReplay]=useState<Item[]|null>(null),[cursor,setCursor]=useState(0),[selectedKey,setSelectedKey]=useState<string|null>(null),[reviewed,setReviewed]=useState<Set<string>>(()=>new Set()),[raw,setRaw]=useState(''),[error,setError]=useState(''),[saving,setSaving]=useState(false),[reviewMode,setReviewMode]=useState(false),[practiceOpen,setPracticeOpen]=useState(false);
 const input=useRef<HTMLTextAreaElement>(null),composing=useRef(false),lock=useRef(false),drafts=useRef(new Map<string,string>());
 const track12=day>=131,starred=day===121||day===141,trackClusters=clusters.filter(c=>track12?c.day>=131:c.day<131),due=store.due.filter(d=>track12?d.cluster.day>=131:d.cluster.day<131),dayClusters=clustersForDay(day),available=dayClusters.length>0,selected=starred?trackClusters.filter(c=>store.partStars(c).size>0):dayClusters;
 const allItems=starred?starredItems(trackClusters,store.partStars):selected.flatMap(cluster=>cluster.parts.map((_,index)=>({cluster,index})));
 const replaying=starred||reviewMode;const item=replaying?replay?.[cursor]:chooseShadowItem(allItems,selectedKey,store.state),target=item?.cluster.parts[item.index],completed=available&&dayClusters.every(c=>store.state(c.id).completed);
 const navItems=replaying?(replay??allItems):allItems;const previous=item?adjacentShadowItem(navItems,item,-1):undefined,next=item?adjacentShadowItem(navItems,item,1):undefined;
 const [activeKey,setActiveKey]=useState('');
 useEffect(()=>{const k=item?shadowItemKey(item):'';if(k!==activeKey){setRaw(drafts.current.get(k)??'');setActiveKey(k);setPracticeOpen(false);}},[item?.cluster.id,item?.index,activeKey]);
 function jump(to:Item){if(lock.current||composing.current)return;const key=shadowItemKey(to);if(replaying){const i=navItems.findIndex(x=>shadowItemKey(x)===key);if(i<0)return;setReplay(navItems);setCursor(i);}else{setSelectedKey(key);}setRaw(drafts.current.get(key)??'');setError('');}
 function start(items:Item[]){if(lock.current||composing.current||!items.length)return;if(starred){setReviewed(new Set());setReplay(items);setCursor(0);setRaw(drafts.current.get(shadowItemKey(items[0]))??'');setError('');}else jump(items[0]);}
 function startDue(){if(lock.current||composing.current)return;const unique=new Map<string,Item>();for(const d of due)unique.set(shadowItemKey(d),{cluster:d.cluster,index:d.index});const list=[...unique.values()];if(!list.length)return;setReviewMode(true);setReplay(list);setReviewed(new Set());setCursor(0);setRaw('');setError('');}
 function resetDraft(){if(item)drafts.current.delete(shadowItemKey(item));setRaw('');input.current?.focus();}
 async function change(value:string,isComposing=false,confirmVisual=false){if(!item||!target||lock.current)return;const key=shadowItemKey(item);setRaw(value);drafts.current.set(key,value);if(composing.current||isComposing||!matches(value,target.text)||(target.table||item.cluster.day>=131)&&!confirmVisual)return;lock.current=true;setSaving(true);setError('');try{if(!target.table&&item.cluster.day<131)await new Promise<void>(resolve=>window.setTimeout(resolve,450));if(!replaying&&!store.state(item.cluster.id).completed&&!store.state(item.cluster.id).done.has(item.index))await store.add(item.cluster.id,'segment',item.index);if(reviewMode){for(const d of store.due.filter(d=>d.cluster.id===item.cluster.id&&d.index===item.index))await store.add(d.cluster.id,'review_segment',reviewValue(d.index,d.interval));}drafts.current.delete(key);if(replaying){setReviewed(old=>new Set([...old,key]));setCursor(x=>x+1);}else if(selectedKey!==null)setSelectedKey(next?shadowItemKey(next):null);setRaw('');}catch(e){setError(String(e));}finally{lock.current=false;setSaving(false);}}
 async function star(c:Cluster,index:number){try{await store.add(c.id,'segment_star',segmentStarValue(index,!store.partStars(c).has(index)));}catch(e){setError(String(e));}}
 async function clearLegacy(c:Cluster){try{await store.add(c.id,'star',0);}catch(e){setError(String(e));}}
 const menu=shadowPickerDays('CO3117',baseDays.map(n=>({dayNo:n,done:false,answered:0,correct:0,total:0})),store);
 const entered=Array.from(norm(raw));
 const doneCount=dayClusters.filter(c=>store.state(c.id).completed).length, dayLabel=coDayLabel(day),dayProgress=segmentProgress(dayClusters,store.state);
 const currentProgress=item?segmentProgress([item.cluster],store.state):null;
 const currentStack=item?item.cluster.parts.map((_,index)=>({index,done:replay?reviewed.has(shadowItemKey({cluster:item.cluster,index})):!!currentProgress?.segments[index]?.done})):[];
 const reviewDone=replay?replay.filter(x=>reviewed.has(shadowItemKey(x))).length:0;
 return <section className="shadowing-study co3117-shadowing">
 <header className="co3117-compact-header">
 <div className="co3117-heading-row">
 <button type="button" className="quiet co3117-back" onClick={exit} aria-label="Quay lại">←</button>
 <div className="co3117-heading-text"><h1 title={starred?dayLabel:day===142?'Vở A4 mang thi':dayLabel+' · '+(track12?exerciseDays[day-131]:days[day-111])}>{starred?dayLabel:day===142?'Vở A4 mang thi':(track12?exerciseDays[day-131]:days[day-111])}</h1></div>
 <div className="co3117-heading-actions"><DayPicker days={menu} value={day} onChange={navigate}/>{day>=131&&day<=140&&<button type="button" className="co3117-mini-action co3117-a4-link" onClick={()=>{try{sessionStorage.setItem('co3117-a4-topic',String(day-130));}catch{}navigate(142);}} title="Mở bản chép A4" aria-label="Mở bản chép A4">A4 <span aria-hidden="true">↗</span></button>}</div>
 </div>
 <div className="co3117-status-row">
 <div className="co3117-day-progress">
 {available?<><span className="co3117-progress-label" title={doneCount+'/'+dayClusters.length+' cụm hoàn thành'}><b>{dayProgress.done}/{dayProgress.total}</b> đoạn <span className="co3117-progress-percent">· {dayProgress.percent}%</span></span><progress aria-label={'Tiến độ '+dayLabel+' theo đoạn'} max={Math.max(1,dayProgress.total)} value={dayProgress.done}/></>:<small>{day===142?'10/10 dạng':starred?allItems.length+' đoạn đã lưu':'Chưa phát hành'}</small>}
 </div>
 <div className="co3117-status-actions">
 {available&&store.ready&&!reviewMode&&<button type="button" className={'co3117-mini-action co3117-review-link'+(due.length?' due':'')} disabled={saving||!due.length} onClick={startDue} title={'Ôn cách quãng 1–3–7 ngày · '+due.length+' lượt đến hạn'} aria-label={due.length?'Ôn đến hạn · '+due.length+' lượt':'Ôn cách quãng · không có lượt đến hạn'}><span aria-hidden="true">◷</span> Ôn {due.length}</button>}
 {reviewMode&&<button type="button" className="co3117-mini-action co3117-review-link due" title={'Ôn cách quãng · '+reviewDone+'/'+(replay?.length??0)+' đoạn'} disabled={saving} onClick={()=>{setReviewMode(false);setReplay(null);setRaw('');}}>Ôn {reviewDone}/{replay?.length??0} · Thoát</button>}
 <button type="button" className={'co3117-mini-action co3117-sync'+(store.status==='Đã đồng bộ'?' synced':'')} onClick={()=>void store.sync()} title={store.status+' · Bấm để đồng bộ'} aria-label={'Đồng bộ · '+store.status}><span aria-hidden="true">{store.status==='Đã đồng bộ'?'✓':'↻'}</span><span role="status" className="co3117-sync-text">{store.status==='Đã đồng bộ'?'Đã đồng bộ':store.status.includes('chờ')?'Chờ đồng bộ':store.status==='Lưu trên thiết bị'||store.status==='Đã lưu trên thiết bị'?'Trên máy':store.status.startsWith('Không lưu')?'Lỗi lưu':!store.ready?'Đang mở':store.status.startsWith('Đang')?'Đang đồng bộ':'Chưa đồng bộ'}<span className="co3117-sr-only"> · {store.status}</span></span></button>
 </div>
 </div>
 </header>
 {day===142?<A4Sheet/>:!store.ready?<p>Đang mở dữ liệu…</p>:!available&&!starred?<div className="shadow-card"><p>Nội dung ngày này chưa được phát hành.</p><button onClick={()=>navigate(track12?131:111)}>Về {track12?'Ngày 12.1':'Ngày 11.1'}</button></div>:<>
 {!starred&&selected.length>0&&<ClusterRail clusters={selected} item={item} store={store} saving={saving} jump={jump} track12={track12}/>}
 {starred&&!replay?<div className="shadow-card"><p>{allItems.length?'Chỉ gõ lại các đoạn nhỏ đã lưu. Tiến độ học chính không thay đổi.':'Chưa có đoạn đánh dấu sao. Bấm ☆ khi đang gõ để lưu.'}</p>{allItems.length>0&&<button className="primary" onClick={()=>start(allItems)}>Gõ lại tất cả · {allItems.length} đoạn</button>}{allItems.map(({cluster,index})=><div className="shadow-saved-row" key={cluster.id+':'+index}><button className="quiet" onClick={()=>start([{cluster,index}])}><small>{coDayLabel(cluster.day)} · {cluster.title} · Đoạn {index+1}</small><strong>{cluster.parts[index].title}</strong></button><button className="shadow-star" aria-label={'Bỏ sao '+cluster.parts[index].title} aria-pressed={true} onClick={()=>void star(cluster,index)}>★</button></div>)}{!track12&&store.legacyStars.length>0&&<details className="shadow-legacy"><summary>Dấu sao cũ ({store.legacyStars.length} cụm lớn) · chọn lại từng đoạn</summary><p>Dấu sao cũ không ghi rõ đoạn nào. Chọn các đoạn cần giữ, rồi bỏ dấu sao cũ; chúng không tự động vào lượt gõ lại.</p>{store.legacyStars.map(c=><div key={c.id} className="shadow-legacy-group"><div className="shadow-meta"><strong>Cụm {c.id} · {c.title}</strong><button className="quiet" onClick={()=>void clearLegacy(c)}>Bỏ dấu sao cũ</button></div>{c.parts.map((p,index)=><div key={index} className="shadow-saved-row"><span>{index+1}. {p.title}</span><button className="shadow-star" aria-label={(store.partStars(c).has(index)?'Bỏ sao ':'Đánh dấu sao ')+p.title} aria-pressed={store.partStars(c).has(index)} onClick={()=>void star(c,index)}>{store.partStars(c).has(index)?'★':'☆'}</button></div>)}</div>)}</details>}</div>:!item||!target?<div className="shadow-card"><h2>{completed&&!replay?'✓ Đã hoàn thành '+dayLabel:starred&&replay&&reviewDone<replay.length?'Kết thúc lượt gõ · '+reviewDone+'/'+replay.length+' đoạn đã gõ':'✓ Đã hoàn thành lượt gõ lại'}</h2>{completed&&!replay&&dayClusters.some(c=>store.state(c.id).selfReported)&&<p>Đã ghi nhận theo xác nhận của bạn. Không tạo số liệu tốc độ hoặc độ chính xác giả.</p>}<button className="primary" onClick={()=>{if(reviewMode){setReviewMode(false);setReplay(null);setRaw('');}else start(allItems);}}>{reviewMode?'Quay lại bài học':'Gõ lại '+(starred?'các đoạn sao':dayLabel)}</button>{!starred&&<button onClick={()=>navigate(track12?141:121)}>★ Đoạn đã đánh dấu sao</button>}</div>:<div className="shadow-card">
 <div className="shadow-meta"><small>{item.cluster.title} · Đoạn {item.index+1}/{item.cluster.parts.length}{starred||selectedKey!==null&&store.state(item.cluster.id).completed?' · Xem / gõ lại':''}</small><button className="shadow-star" aria-label={(store.partStars(item.cluster).has(item.index)?'Bỏ sao ':'Đánh dấu sao ')+'đoạn hiện tại'} aria-pressed={store.partStars(item.cluster).has(item.index)} onMouseDown={e=>e.preventDefault()} onClick={()=>void star(item.cluster,item.index)}>{store.partStars(item.cluster).has(item.index)?'★':'☆'}</button></div>
 <h2>{target.title}</h2>{target.question&&<div className="co3117-question"><strong>Đề cho gì?</strong><p>{target.question}</p></div>}{target.practice&&!practiceOpen?<div className="co3117-question"><p>Thử giải bằng tay trước, rồi mở sườn giải để luyện gõ. Không tính điểm hay thêm quiz.</p><button className="primary" onClick={()=>setPracticeOpen(true)}>Mở lời giải và luyện gõ</button></div>:<div className="shadow-grid">
 <div><div className="shadow-text" onClick={()=>input.current?.focus()} aria-hidden="true">{Array.from(target.text).map((ch,i)=>{const typed=entered[i];return <span key={i} className={typed===undefined?'':typed===norm(ch)?'correct':'wrong'}>{ch}</span>;})}</div>
 <textarea ref={input} aria-label={'Gõ lại: '+target.text} value={raw} rows={3} placeholder="Gõ lại đoạn văn ở trên…" autoCapitalize="off" autoCorrect="off" spellCheck={false} onCompositionStart={()=>{composing.current=true;}} onCompositionEnd={e=>{composing.current=false;void change(e.currentTarget.value);}} onChange={e=>void change(e.currentTarget.value,(e.nativeEvent as InputEvent).isComposing===true)} onPaste={e=>e.preventDefault()} onDrop={e=>e.preventDefault()}/>
 {(target.table||item.cluster.day>=131)&&matches(raw,target.text)&&<button className="primary" disabled={saving} onClick={()=>void change(raw,false,true)}>Đã xem lời giải · Tiếp tục →</button>}
 <div className="shadow-current-stack"><div className="shadow-meta"><small>{replay?'Tiến độ lượt gõ lại · '+reviewDone+'/'+replay.length+' đoạn':'Tiến độ cụm · '+currentStack.filter(x=>x.done).length+'/'+item.cluster.parts.length+' đoạn'}</small><small>{item.index+1}/{item.cluster.parts.length}</small></div><div className="shadow-stack" role="group" aria-label="Tiến độ từng đoạn trong cụm hiện tại">{currentStack.map(p=><button type="button" key={p.index} className={'shadow-step'+(p.done?' done':'')+(p.index===item.index?' active':'')} disabled={saving||starred&&!store.partStars(item.cluster).has(p.index)} title={item.cluster.parts[p.index].title} aria-label={'Mở đoạn '+(p.index+1)+': '+item.cluster.parts[p.index].title+(p.done?' · đã hoàn thành':'')} aria-current={p.index===item.index?'step':undefined} onClick={()=>jump({cluster:item.cluster,index:p.index})}>{p.done?'✓':p.index+1}{store.partStars(item.cluster).has(p.index)&&<b className="shadow-stack-star" aria-label="Đã đánh sao">★</b>}</button>)}</div></div>
 <div className="shadow-meta"><small>{saving?'Đang lưu…':'Chọn đoạn bất kỳ · Gõ đúng để tự chuyển'}</small><button className="quiet" disabled={saving||!previous} onClick={()=>previous&&jump(previous)}>← Trước</button><button className="quiet" disabled={saving||!next} onClick={()=>next&&jump(next)}>Tiếp →</button><button className="quiet" disabled={saving} onClick={resetDraft}>Gõ lại đoạn</button>{!starred&&selectedKey!==null&&!completed&&<button className="quiet" disabled={saving} onClick={()=>{setSelectedKey(null);setError('');}}>Tiếp tục phần chưa học</button>}{replay&&<button className="quiet" disabled={saving} onClick={()=>{setReviewMode(false);setReplay(null);setRaw('');}}>Thoát lượt gõ lại</button>}</div></div>
 <Visual part={target} raw={raw}/>
 </div>}</div>}
 </>}{error&&<p role="alert">{error}</p>}
 </section>;
}

function Visual({part,raw}:{part:Part,raw:string}){
 const n=visibleCount(part,raw),complete=n===part.visual.length;
 return <aside className="co3117-visual" aria-label="Trực quan theo đoạn gõ">
 <small className="muted">{part.source.startsWith('V3')?part.source:'NaiveBayes.pdf · '+part.source}</small>
 {part.diagram&&['email','emailK','chain','rain','scoresAB','scoresTennis','scoresTH'].includes(part.diagram)&&<ExerciseDiagram kind={part.diagram} n={n} complete={complete}/>}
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
 {part.table&&n>0&&<div className="co3117-table-wrap"><table><thead><tr>{part.table.headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{part.table.rows.filter((r,i)=>part.question?complete||i<Math.ceil(part.table!.rows.length/2):complete||!['Điểm','Hậu nghiệm'].includes(r[0])).map((r,i)=><tr key={i} className={r.at(-1)==='Yes'?'yes':r.at(-1)==='No'?'no':''}>{r.map((v,j)=><td key={j}>{!complete&&part.table?.headers[j]==='Điểm mới'?'—':v}</td>)}</tr>)}</tbody></table></div>}
 <small className="muted">{complete?'Đã hiện đầy đủ bước tính. Có thể chọn lại đoạn để xem.':'Gõ đúng từng ý để mở sơ đồ, công thức và số liệu.'}</small>
 </aside>;
}

function A4Sheet(){
 const [topicId,setTopicId]=useState(()=>{try{const n=Number(sessionStorage.getItem('co3117-a4-topic'));return n>=1&&n<=10?n:1;}catch{return 1;}});
 const [worked,setWorked]=useState(true),[copied,setCopied]=useState('');
 const topic=a4Topics.find(t=>t.id===topicId)??a4Topics[0];
 function select(id:number){setTopicId(id);setCopied('');try{sessionStorage.setItem('co3117-a4-topic',String(id));}catch{}}
 async function copy(all=false){try{await navigator.clipboard.writeText((all?a4Topics:[topic]).map(t=>a4Copy(t,worked)).join('\n\n'));setCopied('Đã sao chép '+(all?'10 dạng.':'dạng này.'));}catch{setCopied('Không thể sao chép tự động. Hãy bôi đen nội dung.');}}
 return <div className="co3117-a4 co3117-a4-worked">
 <div className="co3117-a4-toolbar"><label>Dạng <select aria-label="Chọn dạng A4" value={topicId} onChange={e=>select(Number(e.target.value))}>{a4Topics.map(t=><option key={t.id} value={t.id}>{String(t.id).padStart(2,'0')} · {t.title}</option>)}</select></label><div className="co3117-a4-modes" role="group" aria-label="Mức chi tiết"><button type="button" aria-pressed={worked} onClick={()=>{setWorked(true);setCopied('');}}>Có ví dụ</button><button type="button" aria-pressed={!worked} onClick={()=>{setWorked(false);setCopied('');}}>Cô đọng</button></div></div>
 <div className="co3117-a4-pager"><button disabled={topicId===1} onClick={()=>select(topicId-1)}>← Dạng trước</button><small>{topicId}/10 · Chương {topic.chapter}</small><button disabled={topicId===10} onClick={()=>select(topicId+1)}>Dạng tiếp →</button></div>
 <h2>{String(topic.id).padStart(2,'0')} · {topic.title}</h2><p><strong>Nhận diện:</strong> {topic.recognize}</p>
 <section><h3>Công thức và sườn giải</h3>{topic.formulas.map(l=><p key={l}><MathText text={l}/></p>)}</section>
 {topicId===1&&<details><summary>Công thức bổ sung của Dạng 01</summary>{a4Sections.map(s=><section key={s.title}><h3>{s.title}</h3>{s.lines.map(l=><p key={l}><MathText text={l}/></p>)}</section>)}</details>}
 {worked&&topic.examples.map(e=><section className="co3117-a4-example" key={e.title}><h3>{e.title}</h3><p><strong>Đề:</strong> {e.question}</p>{e.steps.map(s=><div className="co3117-a4-step" key={s.title}><h4>{s.title}</h4>{s.lines.map((l,i)=><p key={i}><MathText text={l}/></p>)}</div>)}<p className="co3117-a4-result"><strong>Kết luận:</strong> {e.result}</p></section>)}
 <section><h3>Lưu ý khi thi</h3>{topic.checks.map(l=><p key={l}>• {l}</p>)}</section>
 <div className="co3117-a4-toolbar"><button onClick={()=>void copy()}>Sao chép dạng này</button><button onClick={()=>void copy(true)}>Sao chép cả 10 dạng</button><small role="status">{copied}</small></div>
 <p className="co3117-a4-note">Nguồn: Vở tự luyện V3, TH-01–TH-10 (tr.40–49, 61–70); ví dụ BN từ Vở học hiểu V3 bài 01.5. Đây là bài mẫu luyện tập, chưa dàn thành đúng 4 mặt A4. Chỉ chép ví dụ thế số nếu quy định thi cho phép; dùng chế độ Cô đọng nếu chỉ được chép lý thuyết.</p>
 </div>;
}
function ExerciseDiagram({kind,n,complete}:{kind:NonNullable<Part['diagram']>,n:number,complete:boolean}){
 if(kind==='email'||kind==='emailK')return <svg viewBox="0 0 340 230" role="img" aria-label="100 email, 20 rác 80 thường, 16 rác và 8 thường có K" style={{maxHeight:230}}>
 {Array.from({length:100},(_,i)=>{const hasK=i<16||i>=20&&i<28;return <rect key={i} x={10+(i%10)*18} y={12+Math.floor(i/10)*18} width="15" height="15" rx="2" fill={i<20?'#e6a23c':'#60a5fa'} opacity={n===0?.18:kind==='emailK'&&!hasK?.15:1}/>;})}
 <g opacity={n>0?1:.25} fontSize="12" fill="currentColor"><text x="200" y="25">20 thư rác</text><text x="200" y="55">80 thư thường</text>{kind==='emailK'&&<><text x="200" y="91">16 rác có K</text><text x="200" y="112">8 thường có K</text>{complete&&<text x="200" y="145">24 thư có K</text>}</>}</g><text x="10" y="218" fontSize="11" fill="currentColor">{kind==='emailK'?'Ô đậm = có K; ô nhạt = không K':'Cam = rác; xanh = thường'}</text></svg>;
 if(kind==='chain'||kind==='rain')return <svg viewBox="0 0 340 150" role="img" aria-label={kind==='chain'?'Mạng chuỗi M đến U đến T':'Hai nhánh mưa và không mưa'}>
 {kind==='chain'?<>{['Mưa M','Đường ướt U','Trượt T'].map((s,i)=><g key={s} opacity={n>0?1:.2}><rect x={8+i*113} y="45" width="96" height="42" rx="6" stroke="#a78bfa" fill="#a78bfa16"/><text x={56+i*113} y="70" textAnchor="middle" fontSize="11" fill="currentColor">{s}</text>{i<2&&<path d={'M'+(104+i*113)+' 66 h17 l-5 -4 m5 4 l-5 4'} fill="none" stroke="#a78bfa"/>}</g>)}<text x="170" y="115" textAnchor="middle" fontSize="12" fill="currentColor" opacity={complete?1:.2}>Nhân các factor theo tập cha</text></>:<>{[['Mưa 0.3','× 0.9','Ướt 0.27'],['Không mưa 0.7','× 0.2','Ướt 0.14']].map((a,i)=><g key={i} opacity={n>0?1:.2}>{a.map((s,j)=><text key={s} x={j===0?75:j===1?175:270} y={35+i*55} fontSize="12" textAnchor="middle" fill="currentColor" opacity={j===2&&!complete?.2:1}>{s}</text>)}<path d={'M132 '+(40+i*55)+' H225'} stroke="#a78bfa" strokeDasharray="4 3"/></g>)}<text x="170" y="145" textAnchor="middle" fontSize="12" fill="#4ade80" opacity={complete?1:.15}>0.27 + 0.14 = 0.41</text></>}
 </svg>;
 const [labels,points]=kind==='scoresAB'?[['A','B'],[.126,.064]]:kind==='scoresTennis'?[['Yes','No'],[.005291005291,.020571428571]]:[['Rác','Thường'],[.15,.015]];
 const scale=Math.max(...points);
 return <svg viewBox="0 0 340 135" role="img" aria-label="So sánh điểm hai lớp">{points.map((p,i)=><g key={i} opacity={n>0?1:.15}><text x="8" y={36+i*50} fontSize="12" fill="currentColor">{labels[i]}</text><rect x="75" y={18+i*50} width={210*p/scale} height="25" rx="4" fill={p===scale?'#4ade80':'#60a5fa'}/><text x="330" y={35+i*50} textAnchor="end" fontSize="12" fill="currentColor">{p.toPrecision(4)}</text></g>)}<text x="170" y="128" textAnchor="middle" fontSize="11" fill="currentColor" opacity={complete?1:.2}>Điểm chưa chuẩn hóa</text></svg>;
}

function ClusterRail({clusters:list,item,store,saving,jump,track12}:{clusters:Cluster[],item:Item|undefined,store:ShadowStore,saving:boolean,jump:(item:Item)=>void,track12:boolean}){
 const rail=useRef<HTMLDivElement>(null);
 const [edges,setEdges]=useState({left:false,right:false});
 const activeId=item?.cluster.id;
 function updateEdges(){const el=rail.current;if(!el)return;const left=el.scrollLeft>2,right=el.scrollLeft+el.clientWidth<el.scrollWidth-2;setEdges(old=>old.left===left&&old.right===right?old:{left,right});}
 useEffect(()=>{const el=rail.current;if(!el)return;updateEdges();const ro=new ResizeObserver(updateEdges);ro.observe(el);return()=>ro.disconnect();},[list.length]);
 useEffect(()=>{const el=rail.current,active=el?.querySelector<HTMLElement>('.shadow-tab.active');if(!el||!active)return;const a=active.getBoundingClientRect(),b=el.getBoundingClientRect();if(a.left<b.left||a.right>b.right)el.scrollTo({left:el.scrollLeft+a.left-b.left-(el.clientWidth-a.width)/2,behavior:'auto'});updateEdges();},[activeId,list.length]);
 function move(direction:number){const el=rail.current;if(!el)return;el.scrollBy({left:direction*Math.max(160,el.clientWidth*.7),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
 return <div className="co3117-cluster-nav">
 <button type="button" className="quiet co3117-rail-arrow" aria-label="Cuộn cụm sang trái" disabled={!edges.left} onClick={()=>move(-1)}>‹</button>
 <div ref={rail} className="shadow-tabs co3117-cluster-rail" role="group" aria-label="Chọn cụm học, cuộn ngang" onScroll={updateEdges}>
 {list.map((c,i)=>{const p=segmentProgress([c],store.state),stars=store.partStars(c).size,active=activeId===c.id;return <div key={c.id} className={'shadow-tab'+(active?' active':'')}><button type="button" disabled={saving} aria-current={active?'true':undefined} title={c.title} onClick={()=>jump({cluster:c,index:0})}><small>Cụm {track12?i+1:c.id}{store.state(c.id).completed?' · ✓':''} · {p.done}/{c.parts.length}{stars>0&&<span className="shadow-star-count"> · ★ {stars}</span>}</small><strong>{c.title}</strong><span className="shadow-stack" aria-hidden="true">{p.segments.map(s=><i key={s.index} className={s.done?'done':active&&item?.index===s.index?'active':''}/>)}</span></button></div>;})}
 </div>
 <button type="button" className="quiet co3117-rail-arrow" aria-label="Cuộn cụm sang phải" disabled={!edges.right} onClick={()=>move(1)}>›</button>
 </div>;
}
