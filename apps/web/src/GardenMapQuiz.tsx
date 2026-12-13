import {useEffect,useMemo,useState} from 'react';
import type {GardenStore,Mode,Session} from './garden-store';
import {GardenEffortSettings,GardenModeCard,GardenHomeProgress} from './GardenStudyUI';
import {GardenForecastDialog} from './GardenForecast';
import {makeEffortPlan,type ReviewMode} from './garden-effort-domain';
import {lawMapQuizDomain,type MapQuizDomain} from './garden-map-quiz-domain';
export default function GardenMapQuiz({store,selected,onFocus,today,open,setOpen,domain=lawMapQuizDomain,scopeNote='Tiến độ độc lập với 164 lá Tab 1.'}:{store:GardenStore,selected:number,onFocus:(n:number)=>void,today:string,open:boolean,setOpen:(v:boolean)=>void,domain?:MapQuizDomain,scopeNote?:string}){
 const {mapQuestions,mapTopics,mapQuestionCount,mapById,mapDayPlan,mapTasks,mapOptionOrder,mapForecast,mapDailyTasks}=domain;
 const chapterCount=new Set(mapTopics.map(m=>m.chapter)).size;
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[finished,setFinished]=useState(false),[picked,setPicked]=useState<number|null>(null);
 const plan=store.effortPlan??makeEffortPlan(today,5,mapQuestionCount,0,'quick'),mode=plan.reviewMode??'quick',d=useMemo(()=>mapDayPlan(store.events,today,plan,mode),[domain,store.events,today,plan.deadline,mode]),s=store.session,t=s?.tasks[s.cursor],q=t?mapById.get(t.leafId):undefined,feedback=s?.feedback;
 const [effort,setEffort]=useState<number|null>(null);
 useEffect(()=>{setPicked(null)},[t?.id,s?.cursor,s?.started]);
 useEffect(()=>{if(open&&q)onFocus(q.map)},[open,q?.map]);
 const run=async(fn:()=>Promise<unknown>)=>{if(busy)return;setBusy(true);setError('');try{await fn()}catch(e){setError(String((e as {message?:string})?.message??e))}finally{setBusy(false)}};
 const applyPlan=(days:number,m:ReviewMode)=>run(()=>store.setEffortPlan(makeEffortPlan(today,days,mapQuestionCount-d.p.seen,Math.max(Date.now(),plan.updatedAt+1),m)));
 const start=(kind:Mode)=>run(async()=>{
  setFinished(false);const scope=kind==='map'?selected:0,old=store.sessions[kind];
  if(old&&old.cursor<old.tasks.length&&old.day===today&&old.mapScope=== (scope||undefined)&&(kind!=='daily'||old.effortRevision===plan.updatedAt)){
   await store.setSession({...old,paused:false});setOpen(true);return
  }
  if(!store.effortPlan)await store.setEffortPlan(plan);
  const seen=mapQuestions.filter(q=>d.p.h.get(q.id)!.seen).sort((a,b)=>{const x=d.p.h.get(a.id)!,y=d.p.h.get(b.id)!;return Number(y.weak)-Number(x.weak)||x.due.localeCompare(y.due)||x.level-y.level});
  const tasks=kind==='daily'?mapDailyTasks(d,d.target||plan.pace):kind==='map'?mapTasks(mapQuestions.filter(q=>q.map===scope)):mapTasks(seen);
  if(!tasks.length){setError(kind==='daily'?'Không còn câu phù hợp để học lúc này.':kind==='map'?'Hãy chọn một cây trong dropdown.':'Chưa có câu đã học để ôn.');return}
  const session:Session={tasks,cursor:0,day:today,started:Date.now(),mode:kind,mapScope:scope||undefined,effortRevision:plan.updatedAt};
  await store.setSession(session);setOpen(true)
 });
 const answer=(option:number)=>run(async()=>{if(!q||!s||feedback!==undefined)return;setPicked(option);await store.record(q.id,option===q.answer?'correct':'wrong',{...s,feedback:option===q.answer})});
 const next=()=>run(async()=>{if(!s||feedback===undefined)return;if(s.cursor+1>=s.tasks.length){if(s.mode==='review'){const seen=mapQuestions.filter(q=>d.p.h.get(q.id)!.seen).sort((a,b)=>Number(d.p.h.get(b.id)!.weak)-Number(d.p.h.get(a.id)!.weak)||d.p.h.get(a.id)!.level-d.p.h.get(b.id)!.level);await store.setSession({...s,tasks:mapTasks(seen),cursor:0,started:Date.now(),round:(s.round??0)+1,feedback:undefined})}else{await store.setSession({...s,cursor:s.tasks.length,feedback:undefined});setOpen(false);setFinished(true)}}else await store.setSession({...s,cursor:s.cursor+1,feedback:undefined})});
 const back=()=>run(async()=>{if(s)await store.setSession({...s,paused:true,pausedAt:Date.now()});setOpen(false)});
 const previewPlan=effort===null?plan:makeEffortPlan(today,effort,mapQuestionCount-d.p.seen,0,mode);
 const preview=useMemo(()=>mapDayPlan(store.events,today,previewPlan,mode),[domain,store.events,today,previewPlan.deadline,mode]);
 const forecast=useMemo(()=>mapForecast(store.events,today,previewPlan,mode),[domain,store.events,today,previewPlan.deadline,mode]);
 const counts=mapTopics.find(m=>m.n===selected);
 if(!store.ready)return <p role="status">Đang tải tiến độ Tab 2…</p>;
 if(open&&q&&s){const order=mapOptionOrder(q,s.started+s.cursor);return <div className="garden-map-quiz garden-panel-content"><div className="garden-step" data-map-quiz-cursor={s.cursor}><button className="garden-study-back" aria-label="Về chế độ học Tab 2" disabled={busy} onClick={back}>←</button><span>{s.mode==='review'?'Ôn không giới hạn · Vòng '+((s.round??0)+1):'Trắc nghiệm'} · {s.cursor+1}/{s.tasks.length} · {Math.floor(s.cursor*100/s.tasks.length)}%</span></div><div className="garden-lesson-meta"><small>Chương {q.chapter} · Cây {q.map} · {mapTopics[q.map-1].title}</small></div><div className="garden-game garden-game-choice"><div className="garden-game-hero"><span className="garden-game-icon" aria-hidden="true">◎</span><div><small>TRẮC NGHIỆM · {t?.phase==='new'?'HỌC MỚI':'ÔN TẬP'}</small><h3>{q.prompt}</h3><p>Chọn một đáp án đúng.</p></div><span className="garden-game-count">{s.cursor+1}/{s.tasks.length}</span></div><div className="garden-game-deck map-quiz-answers">{order.map((i,k)=><button key={i} disabled={busy||feedback!==undefined} className={'garden-game-card'+(feedback!==undefined&&i===q.answer?' correct':feedback===false&&i===picked?' wrong':'')} onClick={()=>answer(i)}><b>{'ABCD'[k]}</b><span>{q.options[i]}</span>{feedback!==undefined&&i===q.answer&&<em>✓</em>}{feedback===false&&i===picked&&i!==q.answer&&<em>×</em>}</button>)}</div></div>{error&&<p role="alert">{error}</p>}{feedback!==undefined&&<div className="garden-feedback" role="status"><strong>{feedback?'Chính xác!':'Chưa chính xác · ghi vào lịch ôn'}</strong><p><b>Đáp án:</b> {q.options[q.answer]}</p><p>{q.explanation}</p><small>Nguồn: {mapTopics[q.map-1].source}</small><button className="garden-primary" disabled={busy} onClick={next}>Đã hiểu – tiếp tục</button></div>}</div>}
 return <div className="garden-home map-quiz-home" aria-label="Chọn chế độ học"><div className="garden-home-head"><strong>Không gian học</strong><small>{d.p.complete}/{mapTopics.length} cây hoàn thành</small></div>
 {error&&<p role="alert">{error}</p>}{finished&&<small role="status">Đã hoàn thành phiên · Có thể học tiếp</small>}
 <details className="garden-scope-note"><summary>Phạm vi {mapTopics.length} cây · {chapterCount} chương</summary><small>{mapQuestionCount} câu trọng tâm, bốn lựa chọn và giải thích. {scopeNote}</small></details>
 <GardenHomeProgress count={d.p.seen} total={mapQuestionCount} due={d.p.due} unit="câu"/>
 <GardenEffortSettings days={d.days} draft={effort} dayLabel={effort!==null?effort+' ngày dự kiến':d.days+' ngày còn lại'} mode={mode} busy={busy} unit="câu" newDone={preview.newDone} newTarget={preview.target} reviewDone={preview.reviewDone} reviewTarget={preview.review.length} deferred={preview.deferred} deadline={'Hạn hoàn thành: '+previewPlan.deadline.split('-').reverse().join('/')} description={mode==='quick'?'Ưu tiên học mới · ôn tối đa 20% chỉ tiêu mới, ưu tiên câu yếu.':mode==='recommended'?'Ôn toàn bộ câu đến hạn và câu yếu.':'Ôn đến hạn và thêm câu sắp đến hạn.'} onDraft={setEffort} onMode={m=>run(()=>store.setEffortPlan({...plan,reviewMode:m,updatedAt:Math.max(Date.now(),plan.updatedAt+1)}))} onApply={()=>{if(effort!==null){void applyPlan(effort,mode);setEffort(null)}}}/>
 <div className="garden-mode-options"><GardenModeCard kind="daily" title="Chăm sóc cây" subtitle={d.complete?(d.remaining?'Đạt mục tiêu · Học mới vượt tiến độ':'Đạt mục tiêu · Tiếp tục ôn'):'Ôn cũ → Học mới'} left={'Mục tiêu ngày · ×'+d.cycle} percent={d.percent} cycle={d.cycle} fill={d.fill} disabled={busy} onClick={()=>start('daily')}/><GardenModeCard kind="review" title="Ôn không giới hạn" subtitle="Chỉ ôn kiến thức đã học" left="Trắc nghiệm → Giải thích" right="Yếu → Vững" disabled={busy||!d.p.seen} onClick={()=>start('review')}/><GardenModeCard kind="map" title="Luyện cây đang chọn" subtitle={counts?counts.title:'Chọn một trong '+mapTopics.length+' cây ở bên trái'} left="Trắc nghiệm riêng cây" right={counts?mapQuestions.filter(q=>q.map===selected).length+' câu':''} disabled={busy||!selected} onClick={()=>start('map')}/></div>
 <GardenForecastDialog data={forecast} today={today} daysLeft={preview.days} unit="câu" note="Học mới chia đều theo ngày; ôn theo chế độ đã chọn. Câu chưa ôn vẫn được giữ lại."/>
 </div>
}
