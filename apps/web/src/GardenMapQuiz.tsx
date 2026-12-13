import {useEffect,useMemo,useState} from 'react';
import type {GardenStore,Mode,Session} from './garden-store';
import {plusDays} from './garden-domain';
import {makeEffortPlan,type ReviewMode} from './garden-effort-domain';
import {mapQuestions,mapTopics} from './sp1007-map-questions';
import {mapById,mapDayPlan,mapTasks,mapOptionOrder} from './garden-map-quiz-domain';
export default function GardenMapQuiz({store,selected,onFocus,today}:{store:GardenStore,selected:number,onFocus:(n:number)=>void,today:string}){
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[finished,setFinished]=useState(false),[picked,setPicked]=useState<number|null>(null);
 const plan=store.effortPlan??makeEffortPlan(today,5,180,0,'quick'),mode=plan.reviewMode??'quick',d=useMemo(()=>mapDayPlan(store.events,today,plan,mode),[store.events,today,plan.deadline,mode]),s=store.session,t=s?.tasks[s.cursor],q=t?mapById.get(t.leafId):undefined,feedback=s?.feedback;
 const [effort,setEffort]=useState<number|null>(null);
 useEffect(()=>{setPicked(null)},[t?.id,s?.cursor,s?.started]);
 useEffect(()=>{if(open&&q)onFocus(q.map)},[open,q?.map]);
 const run=async(fn:()=>Promise<unknown>)=>{if(busy)return;setBusy(true);setError('');try{await fn()}catch(e){setError(String((e as {message?:string})?.message??e))}finally{setBusy(false)}};
 const applyPlan=(days:number,m:ReviewMode)=>run(()=>store.setEffortPlan(makeEffortPlan(today,days,180-d.p.seen,Math.max(Date.now(),plan.updatedAt+1),m)));
 const start=(kind:Mode)=>run(async()=>{
  setFinished(false);const scope=kind==='map'?selected:0,old=store.sessions[kind];
  if(old&&old.cursor<old.tasks.length&&old.day===today&&old.mapScope=== (scope||undefined)&&(kind!=='daily'||old.effortRevision===plan.updatedAt)){
   await store.setSession({...old,paused:false});setOpen(true);return
  }
  if(!store.effortPlan)await store.setEffortPlan(plan);
  const seen=mapQuestions.filter(q=>d.p.h.get(q.id)!.seen).sort((a,b)=>{const x=d.p.h.get(a.id)!,y=d.p.h.get(b.id)!;return Number(y.weak)-Number(x.weak)||x.due.localeCompare(y.due)||x.level-y.level});
  const tasks=kind==='daily'?[...mapTasks(d.reviewPending),...mapTasks(d.newPending,'new')]:kind==='map'?mapTasks(mapQuestions.filter(q=>q.map===scope)):mapTasks(seen);
  if(!tasks.length){setError(kind==='daily'?'Đã xong mục tiêu hôm nay. Có thể luyện riêng hoặc ôn không giới hạn.':kind==='map'?'Hãy chọn một cây trong dropdown.':'Chưa có câu đã học để ôn.');return}
  const session:Session={tasks,cursor:0,day:today,started:Date.now(),mode:kind,mapScope:scope||undefined,effortRevision:plan.updatedAt};
  await store.setSession(session);setOpen(true)
 });
 const answer=(option:number)=>run(async()=>{if(!q||!s||feedback!==undefined)return;setPicked(option);await store.record(q.id,option===q.answer?'correct':'wrong',{...s,feedback:option===q.answer})});
 const next=()=>run(async()=>{if(!s||feedback===undefined)return;if(s.cursor+1>=s.tasks.length){if(s.mode==='review'){const seen=mapQuestions.filter(q=>d.p.h.get(q.id)!.seen).sort((a,b)=>Number(d.p.h.get(b.id)!.weak)-Number(d.p.h.get(a.id)!.weak)||d.p.h.get(a.id)!.level-d.p.h.get(b.id)!.level);await store.setSession({...s,tasks:mapTasks(seen),cursor:0,started:Date.now(),round:(s.round??0)+1,feedback:undefined})}else{await store.setSession({...s,cursor:s.tasks.length,feedback:undefined});setOpen(false);setFinished(true)}}else await store.setSession({...s,cursor:s.cursor+1,feedback:undefined})});
 const back=()=>run(async()=>{if(s)await store.setSession({...s,paused:true,pausedAt:Date.now()});setOpen(false)});
 const dayCount=effort??d.days;
 const counts=mapTopics.find(m=>m.n===selected);
 if(!store.ready)return <p role="status">Đang tải tiến độ Tab 2…</p>;
 if(open&&q&&s){const order=mapOptionOrder(q,s.started+s.cursor);return <div className="garden-map-quiz"><div className="garden-step" data-map-quiz-cursor={s.cursor}><button className="garden-study-back" aria-label="Về chế độ học Tab 2" disabled={busy} onClick={back}>←</button><span>{s.mode==='review'?'Ôn không giới hạn · Vòng '+((s.round??0)+1):'Trắc nghiệm'} · {s.cursor+1}/{s.tasks.length} · {Math.floor(s.cursor*100/s.tasks.length)}%</span></div><small>Cây {q.map} · {mapTopics[q.map-1].title}</small><h2>{q.prompt}</h2><div className="map-quiz-answers">{order.map((i,k)=><button key={i} disabled={busy||feedback!==undefined} className={feedback!==undefined&&i===q.answer?'correct':feedback===false&&i===picked?'wrong':''} onClick={()=>answer(i)}><b>{'ABCD'[k]}</b><span>{q.options[i]}</span></button>)}</div>{error&&<p role="alert">{error}</p>}{feedback!==undefined&&<div className="garden-feedback" role="status"><strong>{feedback?'Chính xác!':'Chưa chính xác · ghi vào lịch ôn'}</strong><p><b>Đáp án:</b> {q.options[q.answer]}</p><p>{q.explanation}</p><small>Nguồn: {mapTopics[q.map-1].source}</small><button className="garden-primary" disabled={busy} onClick={next}>Đã hiểu – tiếp tục</button></div>}</div>}
 return <div className="garden-home map-quiz-home"><div className="garden-home-head"><strong>Không gian học · Tab 2</strong><small>{store.status}</small></div><div className="map-quiz-metrics"><span>{d.p.seen}/180 câu đã học</span><span>{d.p.due} cần ôn</span><span>{d.p.complete}/36 cây hoàn thành</span></div><div className="map-quiz-track"><i style={{width:(d.p.seen/180*100)+'%'}}/></div>
 <section className="map-quiz-effort"><div className="map-quiz-metrics"><strong>Mức nỗ lực</strong><b>{dayCount} ngày còn lại</b></div><input aria-label="Số ngày hoàn thành Tab 2" type="range" min={1} max={15} value={16-dayCount} onChange={e=>setEffort(16-Number(e.target.value))} onPointerUp={()=>{if(effort!==null){void applyPlan(effort,mode);setEffort(null)}}} onKeyUp={()=>{if(effort!==null){void applyPlan(effort,mode);setEffort(null)}}} disabled={busy}/><div className="map-quiz-metrics"><small>Thoải mái · 15 ngày</small><small>Tăng tốc · 1 ngày</small></div><div className="garden-review-intensity">{(['quick','recommended','intensive'] as const).map((m,i)=><button key={m} aria-pressed={mode===m} disabled={busy} onClick={()=>applyPlan(dayCount,m)}>{['Ôn nhanh','Đề xuất','Ôn nhiều'][i]}</button>)}</div><small>{mode==='quick'?'Ưu tiên học mới · ôn tối đa 20% chỉ tiêu mới, ưu tiên câu yếu.':mode==='recommended'?'Ôn toàn bộ câu đến hạn và câu yếu.':'Ôn đến hạn và thêm câu sắp đến hạn.'}</small><div className="map-quiz-metrics map-quiz-daily"><div><small>Học mới hôm nay</small><strong>{d.newDone}/{d.target} câu</strong></div><div><small>Ôn cũ hôm nay</small><strong>{d.reviewDone}/{d.review.length} câu</strong></div></div><small>{d.deferred} câu đến hạn chưa xếp hôm nay · vẫn giữ để ôn sau.</small><small>Hạn hoàn thành: {plan.deadline.split('-').reverse().join('/')}</small></section>
 {finished&&<small role="status">Đã hoàn thành phiên.</small>}{error&&<p role="alert">{error}</p>}
 <button className="map-quiz-mode" disabled={busy} onClick={()=>start('daily')}><span>🌱 Chăm sóc cây</span><small>Ôn cũ → học mới · {d.percent}% mục tiêu ngày</small></button>
 <button className="map-quiz-mode" disabled={busy||!selected} onClick={()=>start('map')}><span>◎ Luyện cây đang chọn</span><small>{counts?selected+' · '+counts.title:'Chọn một trong 36 cây ở bên trái'}</small></button>
 <button className="map-quiz-mode" disabled={busy} onClick={()=>start('review')}><span>∞ Ôn không giới hạn</span><small>Chỉ ôn câu đã học · yếu → vững</small></button>
 <details className="map-quiz-forecast"><summary>Lịch học sắp tới</summary>{Array.from({length:Math.min(15,d.days)},(_,i)=>{const rem=Math.max(0,180-d.p.seen-Math.max(0,d.target-d.newDone)*Number(i>0));const per=i===0?Math.max(0,d.target-d.newDone):Math.max(0,Math.floor(rem/Math.max(1,d.days-1))+(i<=rem%Math.max(1,d.days-1)?1:0));return <div key={i}><span>{plusDays(today,i).split('-').reverse().join('/')}</span><span>{per} câu mới dự kiến</span></div>})}<small>Số câu ôn sẽ tính lại theo kết quả học.</small></details><small>Tiến độ Tab 2 độc lập với 164 lá ở Tab 1. Một cây hoàn thành khi toàn bộ câu của cây có đáp án đúng gần nhất.</small></div>
}
