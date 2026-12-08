import TypingExplanation from './TypingExplanation';
import {useEffect,useRef,useState} from 'react';
import {getAsset,allProgress} from './db';
import {targetGameDay,type Course,type Manifest,type Progress,type Question} from './domain';
import {loadGameVoice} from './game-voice';
import {useStudyPreferences} from './StudyPreferences';
import {huntDay,huntSelection,huntAttemptId,answerHunt} from './hunt-domain';
import {normalizeAnswer,answerMatches} from './target-game-domain';
import {LEARN_THINK_MS,DANGER,START_FRONT,nextTargetFront,targetX,DEFAULT_SPEED,MIN_SPEED,MAX_SPEED,clampSpeed,moveFront,travelRemainingMs,shuffled,rotateTargets,settleMovingTarget,movingQuestions,selectedGameDays,movingHuntState,canSkipToTyping,canPlayNarration,targetClock,resumeTargetDeadline,shiftPauseEvent,typingResumesMotion,shotDelta,choiceStatus,recordLearningChoice,type LearningQuestion,type TargetOutcome} from './moving-target-domain';
type Props={manifest?:Manifest,course:Course,all:Record<string,Progress>,endless:boolean,hunt?:boolean,account?:string,save:(m:Manifest,fn:(p:Progress)=>Progress)=>Promise<void>,exit:()=>void};
type HuntContext={day:number,account:string,initialAll:Record<string,Progress>};
type ArenaProps=Pick<Props,'save'|'exit'|'endless'>&{questions:LearningQuestion[],dayNo?:number,huntContext?:HuntContext};
type Phase='ready'|'read'|'choose'|'type'|'hit'|'miss'|'done'|'saving'|'save-error';
type Bullet={x:number,y:number,born:number};
const laneY=(n:number)=>((n%3)+.5)/3;
export default function MovingTargetGame({manifest,course,all,endless,hunt=false,account='local-preview',save,exit}:Props){
 const [huntDate]=useState(huntDay);
 const [questions,setQuestions]=useState<LearningQuestion[]>([]),[loadError,setLoadError]=useState(''),[retry,setRetry]=useState(0),[loading,setLoading]=useState(true);
 // Freeze the loaded question pool for this session; background sync must not restart the arena.
 useEffect(()=>{let live=true;setLoading(true);setLoadError('');setQuestions([]);
  const selection=hunt?huntSelection(course.days,all,account,course.code,huntDate):null;
  const days=selection?course.days.filter(m=>targetGameDay(m)&&selection.targets.some(t=>t.manifest.versionId===m.versionId)):selectedGameDays(manifest,all,endless);
  void Promise.all(days.map(async m=>{
   const a=m.assets.find(a=>a.kind==='quiz_bundle');if(!a)throw Error('Không có bộ câu hỏi ngày '+m.dayNo);
   const v=JSON.parse(await (await getAsset(m,a,true)).text());
   if(v.versionId!==m.versionId||!Array.isArray(v.questions)||v.questions.length!==m.questionCount||!v.questions.every((q:Question)=>q.options.length===4&&q.options.some(o=>o.id===q.correctOptionId&&normalizeAnswer(o.text))))throw Error('Bộ câu hỏi không hợp lệ');
   return selection?movingQuestions(m,v.questions,all,false).filter(q=>selection.targets.some(t=>t.manifest.versionId===m.versionId&&t.questionId===q.id)):movingQuestions(m,v.questions,all,endless);
  })).then(v=>{const loaded=v.flat();if(selection&&loaded.length!==selection.targets.length)throw Error('Thiếu câu hỏi trong lượt săn hôm nay.');if(live)setQuestions(loaded);}).catch(e=>{if(live)setLoadError(String(e));}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};
 },[course.code,manifest?.versionId,endless,hunt,account,huntDate,retry]);
 return loading?<div className="panel">Đang mở học liệu… <button onClick={exit}>Quay lại</button></div>:loadError||!questions.length?<div className="panel" role="alert">{loadError||(hunt?'Chưa có lượt săn phù hợp hôm nay. Hãy học thêm trong Trắc nghiệm.':endless?'Ngày '+(manifest?.dayNo??'đang chọn')+' chưa có câu đã học. Hãy học mục tiêu hoặc làm trắc nghiệm của chính ngày này trước.':'Chưa có câu hỏi')} <button onClick={()=>setRetry(x=>x+1)}>Thử lại</button><button onClick={exit}>Quay lại</button></div>:<Arena key={hunt?course.code+':hunt:'+huntDate:endless?manifest?.versionId+':endless':manifest?.versionId} dayNo={manifest?.dayNo} endless={endless} huntContext={hunt?{day:huntDate,account,initialAll:all}:undefined} questions={questions} save={save} exit={exit}/>;
}
function Arena({dayNo,endless,questions,save,exit,huntContext}:ArenaProps){
 const initialHunt=huntContext?movingHuntState(questions,huntContext.initialAll,huntContext.day):null;
 const [huntMastered,setHuntMastered]=useState(initialHunt?.mastered??0);
 const [queue,setQueue]=useState(()=>shuffled(initialHunt?.queue??questions)),queueRef=useRef(queue),[phase,setPhase]=useState<Phase>(()=>initialHunt&&!initialHunt.queue.length?(initialHunt.stage.done?'done':'save-error'):'ready'),phaseRef=useRef<Phase>(phase);
 const [silent,setSilent]=useState(false),silentRef=useRef(false),[manual,setManual]=useState(false),[notice,setNotice]=useState(''),[saveError,setSaveError]=useState(''),[input,setInput]=useState(''),[prefix,setPrefix]=useState(0),[remaining,setRemaining]=useState(0),[stats,setStats]=useState({quick:0,typed:0,miss:0,shots:0}),[reason,setReason]=useState('');
 const prefs=useStudyPreferences(),speed=prefs.values.target_speed,speedRef=useRef(speed),[settings,setSettings]=useState(false);speedRef.current=speed;
 function changeSpeed(value:number){const level=clampSpeed(value);speedRef.current=level;prefs.set('target_speed',level);if(phaseRef.current==='type')setRemaining(travelRemainingMs(front.current,level));}
 const canvas=useRef<HTMLCanvasElement>(null),field=useRef<HTMLInputElement>(null),audio=useRef<HTMLAudioElement|null>(null),url=useRef(''),token=useRef(0),alive=useRef(true),composing=useRef(false);
 const [motionPaused,setMotionPaused]=useState(false),pausedAt=useRef<number|null>(null);
 const front=useRef(START_FRONT),deadline=useRef(0),serial=useRef(0),earned=useRef(0),bullets=useRef<Bullet[]>([]),lastUi=useRef(0),nextAt=useRef(0),outcome=useRef<TargetOutcome>('miss');
 const q=queue[0]??questions[0],correct=q.options.find(o=>o.id===q.correctOptionId)!.text,expected=normalizeAnswer(correct);
 function transition(p:Phase){phaseRef.current=p;setPhase(p);}
 function stopVoice(){token.current++;const a=audio.current;if(a){a.onended=null;a.onerror=null;a.onplaying=null;a.pause();audio.current=null;}if(url.current){URL.revokeObjectURL(url.current);url.current='';}}
 function beginChoice(){if(phaseRef.current!=='read')return;stopVoice();setManual(false);deadline.current=targetClock(performance.now(),pausedAt.current)+LEARN_THINK_MS;setRemaining(LEARN_THINK_MS);transition('choose');}
 async function speak(question:LearningQuestion,forPhase:'read'|'type'='read'){
  const id=token.current;
  const active=()=>canPlayNarration(alive.current,id,token.current,forPhase,phaseRef.current);
  const failed=()=>{if(!active())return;stopVoice();if(forPhase==='read'){setNotice('Audio An chưa sẵn sàng. Chọn ngay hoặc bắt đầu 2 giây sau khi đọc.');setManual(true);}else setNotice('Không phát được audio đọc lại. Bạn vẫn có thể gõ tiếp.');};
  try{
   const b=await loadGameVoice(question.manifest,question);if(!active())return;
   url.current=URL.createObjectURL(b);const a=new Audio(url.current);audio.current=a;
   a.onended=()=>{if(!active())return;if(forPhase==='read')beginChoice();else stopVoice();};
   a.onerror=failed;await a.play();
  }catch{failed();}
 }
 function activate(question:LearningQuestion){stopVoice();setNotice('');setInput('');setPrefix(0);setReason('');setManual(silentRef.current);earned.current=0;composing.current=false;transition('read');if(!silentRef.current)void speak(question);}
 function fire(count:number){if(count<=0)return;const now=performance.now();for(let i=0;i<count;i++)bullets.current.push({x:targetX(front.current,0),y:laneY(serial.current),born:now+i*12});setStats(s=>({...s,shots:s.shots+count}));}
 function finish(kind:TargetOutcome){if(!['read','choose','type','saving'].includes(phaseRef.current))return;stopVoice();outcome.current=kind;if(kind==='miss')front.current=DANGER;setStats(s=>({...s,[kind]:s[kind]+1}));nextAt.current=performance.now()+(kind==='miss'?400:260);transition(kind==='miss'?'miss':'hit');}
 function reveal(message:string){if(!['read','choose','saving'].includes(phaseRef.current))return;stopVoice();setReason(message);setInput('');setPrefix(0);earned.current=0;setRemaining(travelRemainingMs(front.current,speedRef.current));setNotice('');transition('type');if(!silentRef.current)void speak(queueRef.current[0],'type');}
 function huntError(e:unknown){if(!alive.current)return;stopVoice();setSaveError(String(e));transition('save-error');}
 function checkHuntDay(){if(huntContext&&huntDay()!==huntContext.day)throw Error('Đã sang ngày mới. Hãy mở lại Săn Gacha.');}
 async function submitHunt(question:LearningQuestion,optionId:string){
  if(!huntContext)return;
  stopVoice();transition('saving');setSaveError('');
  try{
   checkHuntDay();const current=await allProgress();if(!alive.current)return;
   const st=movingHuntState(questions,current,huntContext.day);
   const g=st.stage.groups.find(g=>g.manifest.versionId===question.manifest.versionId);
   if(!g||!st.queue.some(q=>q.id===question.id&&q.manifest.versionId===question.manifest.versionId))throw Error('Lượt săn đã thay đổi. Hãy mở lại để tiếp tục.');
   const id=g.attempt?.id??await huntAttemptId(huntContext.account,g.manifest.versionId,huntContext.day,g.parent?.id);
   checkHuntDay();if(!alive.current)return;
   await save(g.manifest,p=>{
    checkHuntDay();
    const latest=movingHuntState(questions,{...current,[g.manifest.versionId]:p},huntContext.day);
    const group=latest.stage.groups.find(v=>v.manifest.versionId===g.manifest.versionId);
    if(!group||group.parent?.id!==g.parent?.id||(group.attempt&&group.attempt.id!==id)||!latest.queue.some(q=>q.id===question.id&&q.manifest.versionId===g.manifest.versionId))throw Error('Lượt săn đã đổi khi đồng bộ. Hãy mở lại.');
    const next=answerHunt(p,group,huntContext.day,id,question,optionId);
    if(next===p)throw Error('Không ghi được đáp án săn Gacha. Hãy mở lại.');
    return next;
   });
   if(!alive.current)return;
   if(optionId===question.correctOptionId){fire(1);finish('quick');}else reveal('Chọn sai');
  }catch(e){huntError(e);}
 }
 function select(n:number){const status=choiceStatus(phaseRef.current,deadline.current,targetClock(performance.now(),pausedAt.current));if(status==='closed')return;if(status==='expired'){reveal('Hết 2 giây');return;}const question=queueRef.current[0],option=question.options[n];if(!option)return;if(huntContext){void submitHunt(question,option.id);return;}if(!endless)void save(question.manifest,p=>recordLearningChoice(p,question.manifest,questions,question,option.id)).catch(e=>{if(alive.current)setSaveError('Không lưu được lựa chọn: '+String(e));});if(option.id===question.correctOptionId){fire(1);finish('quick');}else reveal('Chọn sai');}
 function applyNext(next:LearningQuestion[],missed:boolean){queueRef.current=next;setQueue(next);if(!next.length){stopVoice();bullets.current=[];transition('done');return;}serial.current++;front.current=nextTargetFront(front.current,missed);if(missed)bullets.current=[];activate(next[0]);}
 async function advanceHunt(missed:boolean){if(!huntContext)return;transition('saving');try{checkHuntDay();const all=await allProgress();if(!alive.current)return;checkHuntDay();const next=movingHuntState(questions,all,huntContext.day,rotateTargets(queueRef.current));setHuntMastered(next.mastered);if(!next.queue.length&&!next.stage.done)throw Error('Chưa đồng bộ đủ dữ liệu vòng săn. Hãy mở lại.');applyNext(next.queue,missed);}catch(e){huntError(e);}}
 function advance(){const missed=outcome.current==='miss';if(huntContext){void advanceHunt(missed);return;}applyNext(settleMovingTarget(queueRef.current,outcome.current,endless),missed);}
 function pause(){if(pausedAt.current!==null||!['read','choose','type'].includes(phaseRef.current))return;pausedAt.current=performance.now();setMotionPaused(true);if(phaseRef.current==='choose')setRemaining(Math.max(0,deadline.current-pausedAt.current));if(phaseRef.current==='type')field.current?.focus({preventScroll:true});}
 function resume(){const at=pausedAt.current;if(at===null)return;const now=performance.now();if(phaseRef.current==='choose')deadline.current=resumeTargetDeadline(deadline.current,at,now);pausedAt.current=null;setMotionPaused(false);if(phaseRef.current==='type')field.current?.focus({preventScroll:true});}
 function togglePause(){if(pausedAt.current===null)pause();else resume();}
 function updateInput(value:string){if(phaseRef.current!=='type')return;if(pausedAt.current!==null&&typingResumesMotion(input,value))resume();if(front.current>=DANGER){finish('miss');return;}setInput(value);if(composing.current)return;const question=queueRef.current[0],answer=question.options.find(o=>o.id===question.correctOptionId)!.text;const delta=shotDelta(value,answer,earned.current);earned.current=delta.earned;setPrefix(delta.prefix);fire(delta.shots);if(answerMatches(value,answer))finish('typed');}
 useEffect(()=>{if(phase==='type')field.current?.focus({preventScroll:true});},[phase,q.id]);
 useEffect(()=>{let shiftArmed=false;
  const allowed=(e:KeyboardEvent)=>{const target=e.target;const editable=target instanceof HTMLElement&&(target.matches('input,textarea,select,[contenteditable=true]')||target.isContentEditable);return (!editable||target===field.current)&&(['read','choose','type'].includes(phaseRef.current)||pausedAt.current!==null&&['hit','miss','saving'].includes(phaseRef.current));};
  const key=(e:KeyboardEvent)=>{shiftArmed=shiftPauseEvent(shiftArmed,e,false,allowed(e)).armed;if(e.key==='Shift'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||!canSkipToTyping(phaseRef.current))return;const target=e.target;if(target instanceof HTMLElement&&(target.matches('input,textarea,select,[contenteditable=true]')||target.isContentEditable))return;if(/^[1-4]$/.test(e.key)){e.preventDefault();select(Number(e.key)-1);}else if(e.code==='Space'||e.key===' '){e.preventDefault();reveal('Bỏ qua để gõ');}};
  const up=(e:KeyboardEvent)=>{const result=shiftPauseEvent(shiftArmed,e,true,allowed(e));shiftArmed=result.armed;if(result.toggle){e.preventDefault();togglePause();}};
  const blur=()=>{shiftArmed=false;};window.addEventListener('keydown',key);window.addEventListener('keyup',up);window.addEventListener('blur',blur);return()=>{window.removeEventListener('keydown',key);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);};
 },[]);
 useEffect(()=>{alive.current=true;let raf=0,last=performance.now();const hide=()=>{if(document.hidden)pause();};document.addEventListener('visibilitychange',hide);
  const frame=(now:number)=>{const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;const p=phaseRef.current;
   if(huntContext&&['read','choose','type'].includes(p)&&huntDay()!==huntContext.day){huntError('Đã sang ngày mới. Hãy mở lại Săn Gacha.');}else if(pausedAt.current===null&&(p==='read'||p==='choose'||p==='type')){front.current=moveFront(front.current,dt,speedRef.current);if(front.current>=DANGER)finish('miss');else if(p==='choose'&&now>=deadline.current)reveal('Hết 2 giây');else if(now-lastUi.current>80){lastUi.current=now;if(p==='choose')setRemaining(Math.max(0,deadline.current-now));else if(p==='type')setRemaining(travelRemainingMs(front.current,speedRef.current));}}
   if((p==='hit'||p==='miss')&&now>=nextAt.current)advance();
   const c=canvas.current,ctx=c?.getContext('2d');if(c&&ctx){const w=c.clientWidth,h=c.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1);if(w&&h){if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#171326';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#3c2d55';for(let i=1;i<3;i++){ctx.beginPath();ctx.moveTo(0,h*i/3);ctx.lineTo(w,h*i/3);ctx.stroke();}
    ctx.setLineDash([5,5]);ctx.strokeStyle='#fa927a';ctx.beginPath();ctx.moveTo(w*(1-DANGER),0);ctx.lineTo(w*(1-DANGER),h);ctx.stroke();ctx.setLineDash([]);ctx.font='10px system-ui';ctx.fillStyle='#f5b7aa';ctx.textAlign='left';ctx.fillText('VẠCH NGUY HIỂM',w*(1-DANGER)+6,h-6);
    const current=phaseRef.current;for(let i=Math.min(3,queueRef.current.length)-1;i>=0;i--){const x=w*targetX(front.current,i),y=h*laneY(serial.current+i);if(x>w+25)continue;if(i===0&&current==='hit'){ctx.strokeStyle='#e9d5ff';ctx.lineWidth=2;for(let k=0;k<8;k++){const a=k*Math.PI/4;ctx.beginPath();ctx.moveTo(x+8*Math.cos(a),y+8*Math.sin(a));ctx.lineTo(x+27*Math.cos(a),y+27*Math.sin(a));ctx.stroke();}continue;}const r=Math.min(19,Math.max(9,h*.09),w*.037);ctx.fillStyle=i===0?(current==='miss'?'#b94a50':'#a78bfa'):'#51416d';ctx.strokeStyle=i===0?'#e9d5ff':'#82709e';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();ctx.stroke();ctx.fillStyle=i===0?'#171326':'#e9d5ff';ctx.font='bold 16px system-ui';ctx.textAlign='center';ctx.fillText(i===0?'?':String(i+1),x,y+5);ctx.textAlign='left';if(i===0&&current==='type'){const total=normalizeAnswer(queueRef.current[0].options.find(o=>o.id===queueRef.current[0].correctOptionId)!.text).length;ctx.fillStyle='#433653';ctx.fillRect(x-22,y+r+4,44,4);ctx.fillStyle='#a78bfa';ctx.fillRect(x-22,y+r+4,44*Math.max(0,1-earned.current/Math.max(1,total)),4);}}
    bullets.current=bullets.current.filter(b=>now-b.born<220);ctx.strokeStyle='#f0d7ff';ctx.lineWidth=3;for(const b of bullets.current){if(now<b.born)continue;const p=Math.min(1,(now-b.born)/220),x=w*(.03+(b.x-.03)*p),y=h*(.5+(b.y-.5)*p);ctx.beginPath();ctx.moveTo(x-7,y);ctx.lineTo(x,y);ctx.stroke();}
    ctx.fillStyle='#c4a8ff';ctx.beginPath();ctx.moveTo(18,h/2);ctx.lineTo(3,h/2-10);ctx.lineTo(3,h/2+10);ctx.closePath();ctx.fill();
   }}raf=requestAnimationFrame(frame);
  };raf=requestAnimationFrame(frame);return()=>{alive.current=false;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',hide);stopVoice();};},[]);
 return <section className="target-game moving-game"><div className="study-heading"><button className="quiet" aria-label="Quay lại" onClick={()=>{stopVoice();exit();}}>←</button><h1>{huntContext?'✦ Săn Gacha · Học mục tiêu':endless?'Gõ bắn vô hạn · Ngày '+dayNo:'Học mục tiêu · Ngày '+dayNo}</h1><small>{endless?'∞ · '+questions.length+' câu đã học':(huntContext?huntMastered:questions.length-queue.length)+'/'+questions.length+' mục tiêu'}</small>{(['read','choose','type'].includes(phase)||motionPaused&&['hit','miss','saving'].includes(phase))&&<button className={'target-pause-button'+(motionPaused?' target-pause-on':'')} aria-pressed={motionPaused} aria-keyshortcuts="Shift" title="Shift: tạm dừng / tiếp tục" onClick={togglePause}>{motionPaused?'▶ Tiếp tục':'Ⅱ Tạm dừng'} · Shift</button>}<button aria-expanded={settings} onClick={()=>setSettings(v=>!v)}>⚙ Cài đặt</button></div>
 {settings&&<div className="moving-settings"><label htmlFor="moving-speed">Tốc độ mục tiêu <b>{speed}/10</b></label><div className="moving-speed-row"><small>Chậm</small><input id="moving-speed" type="range" min={MIN_SPEED} max={MAX_SPEED} step={1} value={speed} onChange={e=>changeSpeed(Number(e.target.value))}/><small>Nhanh</small></div><small>Khoảng {Math.round(travelRemainingMs(START_FRONT,speed)/1000)} giây từ vị trí ban đầu tới vạch · Lưu theo tài khoản</small><button onClick={()=>changeSpeed(DEFAULT_SPEED)}>Về mặc định</button></div>}
 {!endless&&<progress value={huntContext?huntMastered:questions.length-queue.length} max={questions.length} aria-label="Mục tiêu đã chọn đúng"/>}<div className="moving-stats"><span>{endless?'Bộ câu':'Còn'} <b>{huntContext?questions.length-huntMastered:queue.length}</b></span><span>Trúng nhanh <b>{stats.quick}</b></span><span>Gõ hạ <b>{stats.typed}</b></span><span>Lọt <b>{stats.miss}</b></span><span>Đạn <b>{stats.shots}</b></span></div>
 <div className="moving-arena"><canvas ref={canvas} aria-hidden="true"/><span className="target-counter">{motionPaused&&['read','choose','type'].includes(phase)?'Ⅱ Đang dừng · Shift để chạy':phase==='read'?'Đang đọc · chọn ngay':phase==='choose'?(remaining/1000).toFixed(1)+'s':phase==='type'?'Tới vạch: '+(remaining/1000).toFixed(1)+'s':phase==='hit'?'Trúng!':phase==='done'?'Hoàn thành':phase==='saving'?'Đang lưu':phase==='save-error'?'Cần mở lại':phase==='miss'?'Lọt mục tiêu' :'Sẵn sàng'}</span></div>
 <div className="target-question panel">{saveError&&<p role="alert">{saveError}</p>}{notice&&<small role="status">{notice}</small>}
 {phase==='done'?<div className="result"><h2>✓ Hoàn thành {questions.length}/{questions.length} mục tiêu</h2><p>Bạn đã chọn đúng tất cả câu bằng 1–4. Gõ hạ: {stats.typed} · Lọt: {stats.miss} · Đạn: {stats.shots}.</p><button className="primary" onClick={exit}>{huntContext?'Về Săn Gacha':'Về bài học'}</button></div>:phase==='saving'?<p role="status">Đang lưu tiến độ săn…</p>:phase==='save-error'?<div role="alert"><p>{saveError||'Chưa đồng bộ đủ dữ liệu vòng săn.'}</p><button className="primary" onClick={exit}>Về Săn Gacha để mở lại</button></div>:phase==='ready'?<><h2>Học liên tục với nhiều mục tiêu</h2><p>Chọn 1–4 trong lúc An đọc hoặc trong 2 giây tiếp theo; nhấn Space để gõ ngay. Nhấn Shift để dừng hoặc chạy lại; nhập chữ trong ô gõ sẽ tự chạy lại. {huntContext?'Săn các câu đã học được chọn cho hôm nay; chọn đúng mới hoàn thành và câu sai được ôn lại. Gõ đúng không tính điểm.':endless?'Ôn liên tục các câu đã học của ngày đang chọn; không trộn câu từ ngày khác và không có điều kiện dừng.':'Chỉ hoàn thành khi tất cả câu đã được chọn đúng bằng số. Gõ đúng chỉ hạ tạm thời, câu sẽ quay lại.'} Mục tiêu chạy đều từ phải sang trái theo tốc độ trong Cài đặt. Sai/hết 2 giây: gõ đáp án trước khi mục tiêu chạm vạch bên trái. Không có giới hạn gõ riêng theo độ dài đáp án. Nếu lọt, các mục tiêu còn lại trở về vị trí xuất phát và câu bị lọt quay lại sau.</p><label><input type="checkbox" checked={silent} onChange={e=>{silentRef.current=e.target.checked;setSilent(e.target.checked);}}/> Chơi không âm thanh</label><button className="primary" onClick={()=>{try{checkHuntDay();activate(queueRef.current[0]);}catch(e){huntError(e);}}}>Bắt đầu</button></>:<><h2 className="target-stem">{q.stem}</h2>{phase==='type'?<><b className="bad">{reason} · Gõ để hạ mục tiêu</b><p>{correct}</p><div className="target-typing">{Array.from(expected).map((ch,i)=><span key={i} className={i<prefix?'good':i<normalizeAnswer(input).length?'bad':''}>{ch}</span>)}</div><input ref={field} value={input} aria-label="Gõ đáp án không dấu không cách" onChange={e=>updateInput(e.target.value)} onCompositionStart={()=>{composing.current=true;}} onCompositionEnd={e=>{composing.current=false;updateInput(e.currentTarget.value);}} onPaste={e=>e.preventDefault()} onDrop={e=>e.preventDefault()} autoComplete="off" autoCapitalize="off" spellCheck={false}/><small>{prefix}/{expected.length} · Mỗi ký tự mới đúng bắn một viên</small><TypingExplanation question={q}/></>:phase==='miss'?<p className="bad" role="status">Mục tiêu chạm vạch! Đưa các mục tiêu còn lại về vị trí ban đầu. Câu này sẽ quay lại sau.</p>:phase==='hit'?<p className="good" role="status">{outcome.current==='quick'?(endless?'Đã hạ mục tiêu · Tiếp tục ôn!':'Đã loại mục tiêu!'):'Hạ tạm thời · Câu sẽ quay lại'}</p>:<><div className="target-options">{q.options.map((o,i)=><button key={o.id} onClick={()=>select(i)}><strong>{i+1}</strong><span>{o.text}</span></button>)}</div>{phase==='read'&&manual&&<button onClick={beginChoice}>Đã đọc · Bắt đầu 2 giây</button>}{canSkipToTyping(phase)&&<button className="primary" onClick={()=>reveal('Bỏ qua để gõ')}>Space · Gõ ngay</button>}</>}
 </>}
 </div></section>;
}
