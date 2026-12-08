import TypingExplanation from './TypingExplanation';
import {useEffect,useRef,useState} from 'react';
import {getAsset} from './db';
import {emptyProgress,newAttempt,type Course,type Manifest,type Progress,type Question} from './domain';
import {huntDay,huntSelection,huntStage,huntAttemptId,answerHunt,learnedQuestionIds,type HuntItem} from './hunt-domain';
import {normalizeAnswer,matchingPrefix,answerMatches,remainingMs,choiceWindow,THINK_MS,ordinaryGameStage,recordGameChoice,endlessPool,randomEndless} from './target-game-domain';
import {loadGameVoice} from './game-voice';
import {unlockNarration,stopNarration,prepareNarration,playPreparedNarration,isPlaybackBlocked} from './narration-player';
import {targetClock,resumeTargetDeadline,shiftPauseEvent,typingResumesMotion} from './moving-target-domain';
type Mode='day'|'hunt'|'endless';
type Phase='ready'|'read'|'choose'|'type'|'hit'|'saving'|'paused'|'save-error';
type Props={course:Course,manifest?:Manifest,mode:Mode,all:Record<string,Progress>,account:string,save:(m:Manifest,fn:(p:Progress)=>Progress)=>Promise<void>,exit:()=>void};
function TargetShot({item,onAnswer,exit,caption,silent,setSilent,autoStart}:{item:HuntItem,onAnswer:(option:string|null)=>Promise<void>,exit:()=>void,caption:string,silent:boolean,setSilent:(v:boolean)=>void,autoStart:boolean}){
 const m=item.manifest,q=item.q,correct=q.options.find(o=>o.id===q.correctOptionId)?.text??'';
 const [phase,setPhase]=useState<Phase>('ready'),[ms,setMs]=useState(THINK_MS),[input,setInput]=useState(''),[reason,setReason]=useState(''),[error,setError]=useState(''),[pulse,setPulse]=useState(0);
 const [motionPaused,setMotionPaused]=useState(false),pausedAt=useRef<number|null>(null);
 const phaseRef=useRef<Phase>('ready'),deadline=useRef(0),voiceOwner=useRef(Symbol('legacy-voice')),[voiceRetry,setVoiceRetry]=useState<'play'|'load'|null>(null),generation=useRef(0),composing=useRef(false),lastPrefix=useRef(0),selected=useRef<string|null>(null),alive=useRef(true),inputRef=useRef<HTMLInputElement>(null);
 function transition(p:Phase){phaseRef.current=p;setPhase(p);}
 function stop(){generation.current++;stopNarration(voiceOwner.current);}
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;stop();};},[]);
 function beginChoice(){if(phaseRef.current!=='read')return;stop();setVoiceRetry(null);setError('');deadline.current=targetClock(performance.now(),pausedAt.current)+THINK_MS;setMs(THINK_MS);transition('choose');}
 async function speakCurrent(){
 const token=generation.current,key=voiceOwner.current,active=()=>token===generation.current&&alive.current&&phaseRef.current==='read';
 const failed=()=>{if(active()){stop();setVoiceRetry('load');setError('Không tải hoặc phát được giọng An. Thử lại âm thanh.');}};
 try{const b=await loadGameVoice(m,q);if(!active())return;prepareNarration(key,b,()=>{if(active())beginChoice();},failed);
 try{await playPreparedNarration(key);if(active()){setVoiceRetry(null);setError('');}}catch(e){if(active()){if(isPlaybackBlocked(e)){setVoiceRetry('play');setError('Chạm Bật giọng An để cho phép phát tiếng.');}else failed();}}}catch{failed();}
 }
 async function readQuestion(){if(!['ready','paused'].includes(phaseRef.current))return;pausedAt.current=null;setMotionPaused(false);stop();setVoiceRetry(null);setError('');setInput('');setMs(THINK_MS);lastPrefix.current=0;composing.current=false;selected.current=null;transition('read');if(silent)return;await speakCurrent();}
 function retryVoice(){if(phaseRef.current!=='read')return;const token=generation.current;if(voiceRetry==='play'){void playPreparedNarration(voiceOwner.current).then(()=>{if(token===generation.current&&alive.current&&phaseRef.current==='read'){setVoiceRetry(null);setError('');}}).catch(e=>{if(token===generation.current&&alive.current&&phaseRef.current==='read'){setVoiceRetry(isPlaybackBlocked(e)?'play':'load');setError('Chưa phát được giọng An. Thử lại.');}});return;}stop();unlockNarration();setVoiceRetry(null);setError('');void speakCurrent();}
 useEffect(()=>{if(autoStart)void readQuestion();},[]);
 function fail(message:string,option:string|null){const current=phaseRef.current;if(current!=='choose'&&(current!=='read'||option===null))return;stop();setVoiceRetry(null);setError('');selected.current=option;setReason(message);setInput('');lastPrefix.current=0;transition('type');}
 function hit(){setPulse(v=>v+1);transition('hit');}
 function chooseOption(n:number){const window=choiceWindow(phaseRef.current,deadline.current,targetClock(performance.now(),pausedAt.current));if(window==='closed')return;if(window==='expired'){fail('Hết 3 giây',null);return;}const option=q.options[n]?.id;if(!option)return;selected.current=option;if(option===q.correctOptionId){stop();setVoiceRetry(null);setError('');hit();}else fail('Chọn sai',option);}
 useEffect(()=>{if(phase!=='choose')return;const id=window.setInterval(()=>{if(pausedAt.current!==null)return;const t=remainingMs(deadline.current,performance.now());setMs(t);if(t===0)fail('Hết 3 giây',null);},30);return()=>clearInterval(id);},[phase]);
 useEffect(()=>{let shiftArmed=false;
  const allowed=(e:KeyboardEvent)=>{const target=e.target;const editable=target instanceof HTMLElement&&(target.matches('input,textarea,select,[contenteditable=true]')||target.isContentEditable);return (!editable||target===inputRef.current)&&['read','choose','type'].includes(phaseRef.current);};
  const key=(e:KeyboardEvent)=>{shiftArmed=shiftPauseEvent(shiftArmed,e,false,allowed(e)).armed;if((phaseRef.current==='read'||phaseRef.current==='choose')&&!e.repeat&&/^[1-4]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&allowed(e)){e.preventDefault();chooseOption(Number(e.key)-1);}};
  const up=(e:KeyboardEvent)=>{const result=shiftPauseEvent(shiftArmed,e,true,allowed(e));shiftArmed=result.armed;if(result.toggle){e.preventDefault();if(pausedAt.current===null)pause();else resume();}};
  const blur=()=>{shiftArmed=false;};window.addEventListener('keydown',key);window.addEventListener('keyup',up);window.addEventListener('blur',blur);return()=>{window.removeEventListener('keydown',key);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);};
 },[q]);
 async function commit(){if(!['hit','save-error'].includes(phaseRef.current))return;transition('saving');try{await onAnswer(selected.current);}catch(e){if(alive.current){setError('Không lưu được: '+String(e));transition('save-error');}}}
 useEffect(()=>{if(phase!=='hit')return;const id=window.setTimeout(()=>void commit(),420);return()=>clearTimeout(id);},[phase]);
 function pause(){if(pausedAt.current!==null||!['read','choose','type'].includes(phaseRef.current))return;pausedAt.current=performance.now();setMotionPaused(true);if(phaseRef.current==='choose')setMs(remainingMs(deadline.current,pausedAt.current));if(phaseRef.current==='type')inputRef.current?.focus({preventScroll:true});}
 function resume(){const at=pausedAt.current;if(at===null)return;if(phaseRef.current==='choose')deadline.current=resumeTargetDeadline(deadline.current,at,performance.now());pausedAt.current=null;setMotionPaused(false);if(phaseRef.current==='type')inputRef.current?.focus({preventScroll:true});}
 useEffect(()=>{const hide=()=>{if(document.hidden)pause();};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide);},[]);
 useEffect(()=>{if(phase==='type')inputRef.current?.focus();},[phase]);
 function typeValue(value:string){if(phaseRef.current!=='type')return;if(pausedAt.current!==null&&typingResumesMotion(input,value))resume();setInput(value);if(composing.current)return;const n=matchingPrefix(value,correct);if(n>lastPrefix.current){lastPrefix.current=n;setPulse(v=>v+1);}if(answerMatches(value,correct))hit();}
 const expected=Array.from(normalizeAnswer(correct)),prefix=matchingPrefix(input,correct);
 return <section className={'target-game'+(phase==='type'?' game-typing':'')}><div className="study-heading"><button className="quiet" disabled={phase==='saving'} onClick={()=>{stop();exit();}}>←</button><h1>Gõ bắn</h1><small>{caption}</small>{['read','choose','type'].includes(phase)&&<button className={'target-pause-button'+(motionPaused?' target-pause-on':'')} aria-pressed={motionPaused} aria-keyshortcuts="Shift" title="Shift: tạm dừng / tiếp tục" onClick={()=>motionPaused?resume():pause()}>{motionPaused?'▶ Tiếp tục':'Ⅱ Tạm dừng'}<span className="desktop-key-hint"> · Shift</span></button>}</div>
 <div className="target-arena" aria-hidden="true"><div className="target-grid"/><div className={'target-orb '+(phase==='hit'?'target-hit':'')} style={{top:phase==='choose'?String(8+65*(1-ms/THINK_MS))+'%':phase==='type'?'73%':'8%'}}><span>◎</span></div><div className="target-base">▲</div>{pulse>0&&<div key={pulse} className="target-beam"/>}<span className="target-counter">{motionPaused&&['read','choose','type'].includes(phase)?'Ⅱ Mục tiêu đang dừng':phase==='choose'?(ms/1000).toFixed(1)+'s':phase==='read'?'Đọc câu hỏi':phase==='type'?'Gõ đáp án':phase==='hit'?'Trúng mục tiêu!':phase==='saving'?'Đang lưu':'Sẵn sàng'}</span></div>
 <div className="target-question panel">{error&&<p role="alert">{error}</p>}{phase==='read'&&voiceRetry&&<button className="voice-retry" onClick={retryVoice}>🔊 {voiceRetry==='play'?'Bật giọng An':'Thử lại giọng An'}</button>}
 {phase==='ready'||phase==='paused'?<><h2>{phase==='paused'?'Đã tạm dừng':'Sẵn sàng'}</h2><p>Giọng An đọc nếu có audio đúng phiên bản. Nếu chưa có, có thể chơi không âm thanh.</p><label><input type="checkbox" checked={silent} onChange={e=>setSilent(e.target.checked)}/> Chơi không âm thanh</label><button className="primary" onClick={()=>{if(!silent)unlockNarration();void readQuestion();}}>{phase==='paused'?'Đọc lại câu':'Bắt đầu'}</button></>:phase==='save-error'?<button onClick={()=>void commit()}>Thử lưu lại</button>:<>
 <h2 className="target-stem">{q.stem}</h2>
 {phase==='type'?<div><b className="bad">{reason} · Gõ lại đáp án đúng</b><p>{correct}</p><div className="target-typing">{expected.map((ch,i)=><span key={i} className={i<prefix?'good':i<normalizeAnswer(input).length?'bad':''}>{ch}</span>)}</div><input ref={inputRef} className="game-answer-input" inputMode="text" enterKeyHint="done" aria-label="Gõ đáp án không dấu không cách" value={input} onChange={e=>typeValue(e.target.value)} onCompositionStart={()=>{composing.current=true;}} onCompositionEnd={e=>{composing.current=false;typeValue(e.currentTarget.value);}} onPaste={e=>e.preventDefault()} onDrop={e=>e.preventDefault()} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="go dap an..."/><small>{prefix}/{expected.length} ký tự đúng · Gõ lại không tính là chọn đúng</small><TypingExplanation question={q}/></div>:<><div className="target-options">{q.options.map((o,i)=><button key={o.id} disabled={phase!=='read'&&phase!=='choose'} onClick={()=>chooseOption(i)}><strong>{i+1}</strong><span>{o.text}</span></button>)}</div>{phase==='read'&&(silent||voiceRetry!==null)&&<button className="primary" onClick={beginChoice}>Bắt đầu đếm 3 giây (hoặc chọn ngay)</button>}{phase==='read'&&!silent&&<small>Có thể chọn ngay bằng phím 1–4 hoặc chạm đáp án. Nếu chưa chọn, còn 3 giây sau khi An đọc xong.</small>}</>}
 </>}
 <div className="line"><small>Chọn đúng mới hoàn thành câu</small></div>
 </div></section>;
}
export default function TargetGame({course,manifest,mode,all,account,save,exit}:Props){
 const [pool,setPool]=useState<HuntItem[]>([]),[error,setError]=useState(''),[loading,setLoading]=useState(true),[loadedKey,setLoadedKey]=useState<string|null>(null),[reload,setReload]=useState(0),[serial,setSerial]=useState(0),[silent,setSilent]=useState(false),[last,setLast]=useState<string|undefined>(),[endlessId,setEndlessId]=useState<string|undefined>(),[quick,setQuick]=useState(0),[repairs,setRepairs]=useState(0);
 const [day]=useState(huntDay);
 const selection=huntSelection(course.days,all,account,course.code,day);
 const versions=new Set(selection.targets.map(t=>t.manifest.versionId));
 const manifests=mode==='day'?(manifest?[manifest]:[]):course.days.filter(m=>m.kind==='standard'&&(mode==='hunt'?versions.has(m.versionId):learnedQuestionIds(m,all[m.versionId]).size>0));
 const key=manifests.map(m=>m.versionId).join(',');
 useEffect(()=>{let live=true;setLoading(true);setLoadedKey(null);setError('');setPool([]);Promise.all(manifests.map(async m=>{const a=m.assets.find(a=>a.kind==='quiz_bundle');if(!a)throw Error('Thiếu quiz bundle ngày '+m.dayNo);const b=JSON.parse(await (await getAsset(m,a,true)).text());if(b.versionId!==m.versionId||!Array.isArray(b.questions)||b.questions.length!==m.questionCount||!b.questions.every((q:Question)=>q.options.length===4&&q.options.some(o=>o.id===q.correctOptionId&&normalizeAnswer(o.text))))throw Error('Sai dữ liệu câu hỏi');return (b.questions as Question[]).map(q=>({manifest:m,q}));})).then(v=>{if(live){setPool(v.flat());setLoadedKey(key);}}).catch(e=>{if(live)setError(String(e));}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[key,reload]);
 const regular=mode==='day'&&manifest?ordinaryGameStage(all[manifest.versionId]??emptyProgress(),pool.map(i=>i.q)):undefined;
 const plan=selection.targets.flatMap(t=>pool.filter(i=>i.manifest.versionId===t.manifest.versionId&&i.q.id===t.questionId));
 const hunt=huntStage(plan,all,day),eligible=endlessPool(pool,all);
 useEffect(()=>{if(mode==='endless'&&!eligible.some(i=>i.q.id===endlessId))setEndlessId(randomEndless(eligible,last)?.q.id);},[mode,eligible.map(i=>i.q.id).join(','),endlessId]);
 const item=mode==='day'?pool.find(i=>i.q.id===regular?.question?.id):mode==='hunt'?hunt.pending[0]:eligible.find(i=>i.q.id===endlessId);
 const done=mode==='day'?regular?.done:mode==='hunt'?plan.length>0&&hunt.done:false;
 const caption=mode==='day'?`Ngày ${manifest?.dayNo} · ${regular?.mastered??0}/${pool.length} đúng`:mode==='hunt'?`Gacha · vòng ${hunt.round}`:`Vô hạn · ${quick} đúng · ${repairs} sửa sai`;
 const commit=async(option:string|null)=>{if(!item)throw Error('Không có câu hỏi');const correct=option===item.q.correctOptionId;
  if(mode==='day'&&option!==null){await save(item.manifest,p=>recordGameChoice(p,item.manifest,pool.map(i=>i.q),item.q,option));}
  if(mode==='hunt'&&option!==null){if(huntDay()!==day)throw Error('Đã sang ngày mới. Mở lại Săn Gacha.');const g=hunt.groups.find(g=>g.manifest.versionId===item.manifest.versionId);if(!g)throw Error('Lượt săn đã đổi');const id=g.attempt?.id??await huntAttemptId(account,g.manifest.versionId,day,g.parent?.id);await save(g.manifest,p=>answerHunt(p,g,day,id,item.q,option));}
  if(correct){setQuick(x=>x+1);if(mode==='endless'){setLast(item.q.id);setEndlessId(randomEndless(eligible,item.q.id)?.q.id);}}else setRepairs(x=>x+1);
  // A timeout leaves the current unanswered question pending. A wrong choice is recorded as wrong, then enters the ordinary retry round. Endless repeats the same question after every repair.
  setSerial(x=>x+1);
 };
 if(loading||loadedKey!==key&&!error)return <div className="panel">Đang mở học liệu… <button onClick={exit}>Quay lại</button></div>;
 if(error)return <div className="panel" role="alert">{error}<button onClick={()=>setReload(x=>x+1)}>Thử lại</button><button onClick={exit}>Quay lại</button></div>;
 if(mode==='hunt'&&plan.length!==selection.targets.length)return <div className="panel">Chưa tải đủ câu hỏi của lượt săn.<button onClick={exit}>Quay lại</button></div>;
 if(done)return <div className="panel"><h2>✓ Đã chọn đúng toàn bộ câu hỏi</h2><p>Đúng nhanh phiên này: {quick} · Sửa sai: {repairs}</p>{mode==='day'&&manifest&&<button onClick={()=>void save(manifest,p=>({...p,attempts:[...p.attempts,newAttempt(manifest)]})).catch(e=>setError(String(e)))}>Làm lại toàn bộ</button>}<button onClick={exit}>Quay lại</button></div>;
 if(mode==='endless'&&eligible.length>0&&!item)return <div className="panel">Đang chọn câu ôn… <button onClick={exit}>Quay lại</button></div>;
 if(!item)return <div className="panel"><h2>{mode==='endless'||mode==='hunt'?'Chưa có câu đã học phù hợp':'Chưa có câu hỏi'}</h2><p>Hãy hoàn thành thêm câu hỏi trong bài học hoặc đồng bộ tiến độ.</p><button onClick={exit}>Quay lại</button></div>;
 return <TargetShot key={item.manifest.versionId+':'+item.q.id+':'+serial} item={item} onAnswer={commit} exit={exit} caption={caption} silent={silent} setSilent={setSilent} autoStart={serial>0}/>;
}
