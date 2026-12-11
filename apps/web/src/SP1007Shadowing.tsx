import {useEffect,useRef,useState} from 'react';
import {cloud} from './cloud';
import {db} from './db';
import {newUuid,timeoutSignal} from './compat';
import {clusters,days,clustersForDay,clusterState,segmentProgress,typingFraction,matches,norm,type ShadowEvent,type EventKind,type Cluster} from './sp1007-shadowing-domain';
import DayPicker from './DayPicker';
import './sp1007-shadowing.css';

type Cache={remote:ShadowEvent[],pending:ShadowEvent[]};
const blank=():Cache=>({remote:[],pending:[]});
export function useShadowing(account:string){
 const key='shadowing:'+account;
 const [cache,setCache]=useState<Cache>(blank),[ready,setReady]=useState(false),[status,setStatus]=useState('Đang mở tiến độ…');
 const ref=useRef(cache),loaded=useRef(false),live=useRef(false),writes=useRef<Promise<unknown>>(Promise.resolve()),running=useRef<Promise<void>|null>(null);
 function update(fn:(c:Cache)=>Cache){const next=fn(ref.current);ref.current=next;if(live.current)setCache(next);writes.current=writes.current.catch(()=>{}).then(()=>db.meta.put({key,value:next}));void writes.current.catch(()=>{if(live.current)setStatus('Không lưu được trên thiết bị');});return writes.current;}
 function sync():Promise<void>{if(running.current)return running.current;if(!loaded.current||!cloud||!navigator.onLine||account==='local-preview')return Promise.resolve();
 const client=cloud;
 const run=async()=>{try{await writes.current;const auth=await client.auth.getUser();if(auth.error||auth.data.user?.id!==account)throw Error('Cần đăng nhập đúng tài khoản');const pending=[...ref.current.pending];for(let i=0;i<pending.length;i+=50){const payload=pending.slice(i,i+50).map(({created_at,...e})=>e);const res=await client.from('sp1007_shadowing_events').upsert(payload,{onConflict:'user_id,event_id',ignoreDuplicates:true}).abortSignal(timeoutSignal(15000));if(res.error)throw res.error;}
 const remote:ShadowEvent[]=[];for(let from=0;;from+=500){const res=await client.from('sp1007_shadowing_events').select('*').eq('user_id',account).order('created_at').order('event_id').range(from,from+499).abortSignal(timeoutSignal(15000));if(res.error)throw res.error;remote.push(...((res.data??[]) as ShadowEvent[]));if((res.data??[]).length<500)break;}
 if(!live.current)return;const ack=new Set(pending.map(e=>e.event_id));await update(c=>({remote,pending:c.pending.filter(e=>!ack.has(e.event_id))}));setStatus(ref.current.pending.length?'Còn dữ liệu chờ đồng bộ':'Đã đồng bộ');
 }catch(e){if(live.current)setStatus('Chưa đồng bộ · '+String((e as {message?:string})?.message??e));}};
 const task=run().finally(()=>{running.current=null;});running.current=task;return task;}
 useEffect(()=>{live.current=true;let active=true;void(async()=>{try{const old=(await db.meta.get(key))?.value as Cache|undefined;if(!active)return;ref.current=old??blank();setCache(ref.current);loaded.current=true;setReady(true);setStatus(cloud?'Đang đồng bộ…':'Lưu trên thiết bị');void sync();}catch(e){if(active)setStatus(String(e));}})();const f=()=>void sync();window.addEventListener('online',f);window.addEventListener('focus',f);const t=window.setInterval(f,15000);return()=>{active=false;live.current=false;loaded.current=false;clearInterval(t);window.removeEventListener('online',f);window.removeEventListener('focus',f);};},[account]);
 async function add(id:number,kind:EventKind,value:number){if(!loaded.current)throw Error('Đang mở dữ liệu');const event:ShadowEvent={user_id:account,event_id:newUuid(),cluster_id:id,kind,value};await update(c=>({...c,pending:[...c.pending,event]}));setStatus(cloud?'Đang chờ đồng bộ':'Đã lưu trên thiết bị');void sync();}
 async function flush(){await sync();if(ref.current.pending.length&&navigator.onLine)await sync();return cloud?ref.current.pending.length:0;}
 const seen=new Set(cache.remote.map(e=>e.event_id));const events=[...cache.remote,...cache.pending.filter(e=>!seen.has(e.event_id))];
 const state=(id:number)=>clusterState(events,id);
 return {ready,status,state,add,sync,flush,stars:clusters.filter(c=>state(c.id).star).length,done:clusters.filter(c=>state(c.id).completed).length};
}
export type ShadowStore=ReturnType<typeof useShadowing>;
export function shadowPickerDays(code:string,base:{dayNo:number,label?:string,done:boolean,answered:number,correct:number,total:number}[],store:ShadowStore){if(code!=='SP1007')return base;return [...base,...days.map((title,i)=>{const list=clustersForDay(111+i),done=list.filter(c=>store.state(c.id).completed).length,p=segmentProgress(list,store.state);return {dayNo:111+i,label:'Ngày 11.'+(i+1),detail:list.length?title+' · '+p.done+'/'+p.total+' đoạn · '+p.percent+'%':title+' · Chưa phát hành',done:list.length>0&&done===list.length,answered:0,correct:0,total:0};}),{dayNo:121,label:'★ Cụm đã đánh dấu sao',detail:store.stars+' cụm',done:false,answered:0,correct:0,total:0}];}
type Item={cluster:Cluster,index:number};
export default function SP1007Shadowing({day,store,navigate,exit,baseDays}:{day:number,store:ShadowStore,navigate:(n:number)=>void,exit:()=>void,baseDays:number[]}){
 const [replay,setReplay]=useState<Item[]|null>(null),[cursor,setCursor]=useState(0),[recordReplay,setRecordReplay]=useState(false),[raw,setRaw]=useState(''),[error,setError]=useState(''),[saving,setSaving]=useState(false);
 const input=useRef<HTMLTextAreaElement>(null),composing=useRef(false),lock=useRef(false);
 const starred=day===121,dayClusters=clustersForDay(day),available=dayClusters.length>0,selected=starred?clusters.filter(c=>store.state(c.id).star):dayClusters;
 const allItems=selected.flatMap(cluster=>cluster.parts.map((_,index)=>({cluster,index})));
 const outstanding=allItems.filter(x=>!store.state(x.cluster.id).completed&&!store.state(x.cluster.id).done.has(x.index));
 const queue=replay??(starred?[]:outstanding),item=queue[replay?cursor:0],target=item?.cluster.parts[item.index],completed=available&&dayClusters.every(c=>store.state(c.id).completed);
 const [activeKey,setActiveKey]=useState('');
 useEffect(()=>{const k=item?item.cluster.id+':'+item.index:'';if(k!==activeKey){setRaw('');setActiveKey(k);}},[item?.cluster.id,item?.index,activeKey]);
 function start(items:Item[],record=false){setRecordReplay(record);setReplay(items);setCursor(0);setRaw('');setError('');}
 async function change(value:string,isComposing=false){setRaw(value);if(!item||!target||composing.current||isComposing||lock.current||!matches(value,target.text))return;lock.current=true;setSaving(true);setError('');try{if(!replay||recordReplay&&!store.state(item.cluster.id).completed&&!store.state(item.cluster.id).done.has(item.index))await store.add(item.cluster.id,'segment',item.index);if(replay)setCursor(x=>x+1);setRaw('');}catch(e){setError(String(e));}finally{lock.current=false;setSaving(false);}}
 async function star(c:Cluster){try{await store.add(c.id,'star',store.state(c.id).star?0:1);}catch(e){setError(String(e));}}
 const menu=shadowPickerDays('SP1007',baseDays.map(n=>({dayNo:n,done:false,answered:0,correct:0,total:0})),store);
 const entered=Array.from(norm(raw));
 const doneCount=dayClusters.filter(c=>store.state(c.id).completed).length, dayLabel='Ngày 11.'+(day-110),dayProgress=segmentProgress(dayClusters,store.state);
 const fraction=item&&target&&activeKey===item.cluster.id+':'+item.index?typingFraction(raw,target.text):0;
 const preview=available&&item&&(!replay||recordReplay)&&!store.state(item.cluster.id).completed&&!store.state(item.cluster.id).done.has(item.index)?fraction:0;
 const livePercent=dayProgress.total?Math.floor((dayProgress.done+preview)/dayProgress.total*100):0;
 const currentProgress=item?segmentProgress([item.cluster],store.state):null;
 const currentStack=item?item.cluster.parts.map((_,index)=>({index,done:replay?replay.slice(0,cursor).some(x=>x.cluster.id===item.cluster.id&&x.index===index):!!currentProgress?.segments[index]?.done})):[];
 const reviewDone=replay?cursor:0;
 return <section className="shadowing-study">
 <header className="shadow-top"><button className="quiet" onClick={exit} aria-label="Quay lại">←</button><div><small>SP1007 · Luyện gõ</small><h1>{starred?'Cụm đã đánh dấu sao':'Ngày 11.'+(day-110)+' · '+days[day-111]}</h1></div><DayPicker days={menu} value={day} onChange={navigate}/></header>
 <div className="shadow-meta"><span>{starred?store.stars+' cụm đã lưu':available?dayProgress.done+'/'+dayProgress.total+' đoạn · '+doneCount+'/'+dayClusters.length+' cụm · '+livePercent+'%':'Chưa phát hành'}</span><span role="status">{store.status}</span><button className="quiet" onClick={()=>void store.sync()}>Đồng bộ</button></div>
 {available&&<progress aria-label={'Tiến độ '+dayLabel+' theo đoạn'} max={Math.max(1,dayProgress.total)} value={dayProgress.done+preview}/>}
 {!store.ready?<p>Đang mở dữ liệu…</p>:!available&&!starred?<div className="shadow-card"><p>Nội dung ngày này chưa được phát hành.</p><button onClick={()=>navigate(111)}>Về Ngày 11.1</button></div>:<>
 <div className="shadow-tabs">{selected.map(c=><div key={c.id} className={'shadow-tab'+(item?.cluster.id===c.id?' active':'')}><button onClick={()=>start(c.parts.map((_,index)=>({cluster:c,index})),!starred&&!store.state(c.id).completed)}><small>Cụm {c.id}{store.state(c.id).completed?' · ✓':''}</small><strong>{c.title}</strong><span className="shadow-stack" aria-hidden="true">{segmentProgress([c],store.state).segments.map(p=><i key={p.index} className={p.done?'done':item?.cluster.id===c.id&&item.index===p.index?'active':''} style={p.done?undefined:item?.cluster.id===c.id&&item.index===p.index&&preview>0?{background:'linear-gradient(to right,#a78bfa '+(preview*100)+'%,#7773 0)'}:undefined}/>)}</span><small>{segmentProgress([c],store.state).done}/{c.parts.length} đoạn</small></button><button className="shadow-star" aria-label={(store.state(c.id).star?'Bỏ sao ':'Đánh dấu sao ')+c.title} aria-pressed={store.state(c.id).star} onClick={()=>void star(c)}>{store.state(c.id).star?'★':'☆'}</button></div>)}</div>
 {starred&&!replay?<div className="shadow-card"><p>{selected.length?'Gõ lại các cụm đã lưu, theo thứ tự. Tiến độ ngày học chính không thay đổi.':'Chưa có cụm đánh dấu sao. Bấm ☆ khi học để lưu.'}</p>{selected.length>0&&<button className="primary" onClick={()=>start(allItems)}>Gõ lại tất cả</button>}</div>:!item||!target?<div className="shadow-card"><h2>{completed&&!replay?'✓ Đã hoàn thành '+dayLabel:'✓ Đã hoàn thành lượt gõ lại'}</h2>{completed&&!replay&&dayClusters.some(c=>store.state(c.id).selfReported)&&<p>Đã ghi nhận theo xác nhận của bạn. Không tạo số liệu tốc độ hoặc độ chính xác giả.</p>}<button className="primary" onClick={()=>start(allItems)}>Gõ lại {starred?'các cụm sao':dayLabel}</button>{!starred&&<button onClick={()=>navigate(121)}>★ Cụm đã đánh dấu sao</button>}</div>:<div className="shadow-card">
 <div className="shadow-meta"><small>{item.cluster.title} · Đoạn {item.index+1}/{item.cluster.parts.length}{replay?' · Gõ lại':''}</small><button className="shadow-star" aria-label="Đánh dấu sao cụm hiện tại" aria-pressed={store.state(item.cluster.id).star} onClick={()=>void star(item.cluster)}>{store.state(item.cluster.id).star?'★':'☆'}</button></div>
 <h2>{target.title}</h2><div className="shadow-grid">
 <div><div className="shadow-text" onClick={()=>input.current?.focus()} aria-hidden="true">{Array.from(target.text).map((ch,i)=>{const typed=entered[i];return <span key={i} className={typed===undefined?'':typed===norm(ch)?'correct':'wrong'}>{ch}</span>;})}</div>
 <textarea ref={input} aria-label={'Gõ lại: '+target.text} value={raw} rows={3} placeholder="Gõ lại đoạn văn ở trên…" autoCapitalize="off" autoCorrect="off" spellCheck={false} onCompositionStart={()=>{composing.current=true;}} onCompositionEnd={e=>{composing.current=false;void change(e.currentTarget.value);}} onChange={e=>void change(e.currentTarget.value,(e.nativeEvent as InputEvent).isComposing===true)} onPaste={e=>e.preventDefault()} onDrop={e=>e.preventDefault()}/>
 <div className="shadow-current-stack"><div className="shadow-meta"><small>{replay?'Tiến độ lượt gõ lại · '+reviewDone+'/'+replay.length+' đoạn':'Tiến độ cụm · '+currentStack.filter(x=>x.done).length+'/'+item.cluster.parts.length+' đoạn'}</small><small>{item.index+1}/{item.cluster.parts.length}</small></div><div className="shadow-stack" role="group" aria-label="Tiến độ từng đoạn trong cụm hiện tại">{currentStack.map(p=><span key={p.index} className={p.done?'done':p.index===item.index?'active':''} aria-label={'Đoạn '+(p.index+1)+(p.done?' đã hoàn thành':p.index===item.index?' đang gõ':' chưa hoàn thành')} aria-current={p.index===item.index?'step':undefined} style={!p.done&&p.index===item.index?{background:'linear-gradient(to right,#a78bfa55 '+(fraction*100)+'%,#7773 0)'}:undefined}>{p.done?'✓':p.index+1}</span>)}</div></div>
 <div className="shadow-meta"><small>{saving?'Đang lưu…':'Gõ đúng để tự chuyển đoạn'}</small><button className="quiet" onClick={()=>{setRaw('');input.current?.focus();}}>Gõ lại đoạn</button>{replay&&<button className="quiet" onClick={()=>{setReplay(null);setRaw('');}}>Thoát lượt gõ lại</button>}</div></div>
 <aside className={'shadow-visual'+(target.flow?' flow':'')} aria-label="Minh họa kiến thức">{target.visual.map(([a,b],i)=><div key={i}><strong>{a}</strong>{b&&<small>{b}</small>}</div>)}</aside>
 </div></div>}
 </>}{error&&<p role="alert">{error}</p>}
 </section>;
}
