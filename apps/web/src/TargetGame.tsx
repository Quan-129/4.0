import {useEffect,useRef,useState} from 'react';
import {getAsset} from './db';
import {type Manifest,type Question} from './domain';
import {normalizeAnswer,matchingPrefix,answerMatches,remainingMs,isTimely,THINK_MS} from './target-game-domain';
type GameManifest=Manifest&{gameVoice?:Record<string,string>}; // question ID -> verified MP3 asset ID
type Phase='ready'|'read'|'choose'|'type'|'hit'|'done'|'paused';
export default function TargetGame({manifest:m,exit}:{manifest:GameManifest,exit:()=>void}){
 const [questions,setQuestions]=useState<Question[]>([]),[error,setError]=useState(''),[loading,setLoading]=useState(true),[reload,setReload]=useState(0);
 const [index,setIndex]=useState(0),[phase,setPhase]=useState<Phase>('ready'),[ms,setMs]=useState(THINK_MS),[input,setInput]=useState(''),[reason,setReason]=useState(''),[quick,setQuick]=useState(0),[typed,setTyped]=useState(0),[silent,setSilent]=useState(false);
 const phaseRef=useRef<Phase>('ready'),deadline=useRef(0),audio=useRef<HTMLAudioElement|null>(null),url=useRef(''),generation=useRef(0),composing=useRef(false),lastPrefix=useRef(0),[pulse,setPulse]=useState(0);
 const q=questions[index],correct=q?.options.find(o=>o.id===q.correctOptionId)?.text??'';
 const voiceAsset=q&&m.gameVoice?.[q.id]?m.assets.find(a=>a.id===m.gameVoice?.[q.id]):undefined;
 const voiceReady=questions.length>0&&questions.every(v=>m.gameVoice?.[v.id]&&m.assets.some(a=>a.id===m.gameVoice?.[v.id]));
 function transition(p:Phase){phaseRef.current=p;setPhase(p);}
 function stop(){generation.current++;if(audio.current){audio.current.pause();audio.current.onended=null;audio.current.onerror=null;audio.current=null;}if(url.current){URL.revokeObjectURL(url.current);url.current='';}}
 useEffect(()=>{let live=true;setLoading(true);setError('');const asset=m.assets.find(a=>a.kind==='quiz_bundle');if(!asset){setError('Không có bộ câu hỏi trắc nghiệm.');setLoading(false);return;}
  void getAsset(m,asset).then(b=>b.text()).then(s=>{const v=JSON.parse(s);if(v.versionId!==m.versionId||!Array.isArray(v.questions)||v.questions.length!==m.questionCount||!v.questions.every((x:Question)=>x.options.length===4&&x.options.some(o=>o.id===x.correctOptionId&&normalizeAnswer(o.text))))throw Error('Bộ câu hỏi không hợp lệ');if(live)setQuestions(v.questions);}).catch(e=>{if(live)setError(String(e));}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};
 },[m.versionId,reload]);
 useEffect(()=>()=>stop(),[]);
 function beginChoice(){if(phaseRef.current!=='read')return;deadline.current=performance.now()+THINK_MS;setMs(THINK_MS);transition('choose');}
 async function readQuestion(){if(!q||!['ready','paused'].includes(phaseRef.current))return;stop();setError('');setInput('');setMs(THINK_MS);lastPrefix.current=0;transition('read');if(silent||!voiceReady)return;
  if(!voiceAsset){setError('Chưa có audio An cho câu này.');transition('paused');return;}
  const token=generation.current;try{const b=await getAsset(m,voiceAsset);if(token!==generation.current)return;url.current=URL.createObjectURL(b);const a=new Audio(url.current);audio.current=a;a.onended=()=>{if(token===generation.current){stop();beginChoice();}};a.onerror=()=>{if(token===generation.current){stop();setError('Không phát được audio An.');transition('paused');}};await a.play();}catch(e){if(token===generation.current){stop();setError('Không phát được audio An: '+String(e));transition('paused');}}
 }
 function fail(message:string){if(phaseRef.current!=='choose')return;setReason(message);setInput('');lastPrefix.current=0;transition('type');}
 function hit(mode:'quick'|'typed'){if(mode==='quick')setQuick(v=>v+1);else setTyped(v=>v+1);setPulse(v=>v+1);transition('hit');}
 function choose(n:number){if(phaseRef.current!=='choose'||!q)return;if(!isTimely(deadline.current,performance.now())){fail('Hết 3 giây');return;}if(q.options[n]?.id===q.correctOptionId)hit('quick');else fail('Chọn sai');}
 useEffect(()=>{if(phase!=='choose')return;const tick=()=>{const t=remainingMs(deadline.current,performance.now());setMs(t);if(t===0)fail('Hết 3 giây');};const id=window.setInterval(tick,30);return()=>clearInterval(id);},[phase,index]);
 useEffect(()=>{if(phase!=='choose')return;const key=(e:KeyboardEvent)=>{if(!e.repeat&&/^[1-4]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();choose(Number(e.key)-1);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[phase,index,q]);
 useEffect(()=>{if(phase!=='hit')return;const id=window.setTimeout(()=>{if(index+1>=questions.length)transition('done');else{setIndex(i=>i+1);transition('ready');}},420);return()=>clearTimeout(id);},[phase,index,questions.length]);
 useEffect(()=>{const hide=()=>{if(document.hidden&&['read','choose','type'].includes(phaseRef.current)){stop();transition('paused');}};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide);},[]);
 // Start successive questions automatically after a correct shot, but require explicit first gesture.
 useEffect(()=>{if(index>0&&phase==='ready')void readQuestion();},[index,phase]);
 function typeValue(value:string){if(phaseRef.current!=='type')return;setInput(value);if(composing.current)return;const n=matchingPrefix(value,correct);if(n>lastPrefix.current){lastPrefix.current=n;setPulse(v=>v+1);}if(answerMatches(value,correct))hit('typed');}
 const expected=Array.from(normalizeAnswer(correct)),prefix=matchingPrefix(input,correct);
 return <section className="target-game"><div className="study-heading"><button className="quiet" onClick={()=>{stop();exit();}}>←</button><h1>Gõ bắn · Ngày {m.dayNo}</h1><span>{Math.min(index+1,questions.length)}/{questions.length}</span></div>
 {loading?<p role="status">Đang mở câu hỏi…</p>:!questions.length?<div className="panel" role="alert">{error||'Chưa có câu hỏi'} <button onClick={()=>setReload(x=>x+1)}>Thử lại</button></div>:phase==='done'?<div className="panel"><h2>Hoàn thành {questions.length}/{questions.length} mục tiêu</h2><p>Đúng trong 3 giây: {quick} · Gõ lại: {typed}</p><button onClick={()=>{setIndex(0);setQuick(0);setTyped(0);transition('ready');}}>Chơi lại</button><button onClick={exit}>Về bài học</button></div>:<>
 <div className="target-arena" aria-hidden="true"><div className="target-grid"/><div className={'target-orb '+(phase==='hit'?'target-hit':'')} style={{top:phase==='choose'?String(8+65*(1-ms/THINK_MS))+'%':phase==='type'?'73%':'8%'}}><span>◎</span></div><div className="target-base">▲</div>{pulse>0&&<div key={pulse} className="target-beam"/>}<span className="target-counter">{phase==='choose'?(ms/1000).toFixed(1)+'s':phase==='read'?'Đọc câu hỏi':phase==='type'?'Gõ đáp án':phase==='hit'?'Trúng mục tiêu!':'Sẵn sàng'}</span></div>
 <div className="target-question panel">{error&&<p role="alert">{error}</p>}
 {phase==='ready'||phase==='paused'?<><h2>{phase==='paused'?'Đã tạm dừng':'Sẵn sàng'}</h2><p>{voiceReady?'Có audio An cho bộ câu hỏi này.':'Chưa có audio An cho đầy đủ bộ câu hỏi. Có thể chơi bản thử không âm thanh.'}</p><label><input type="checkbox" checked={silent} onChange={e=>setSilent(e.target.checked)}/> Chơi không âm thanh</label><button className="primary" disabled={!silent&&!voiceReady} onClick={()=>void readQuestion()}>{phase==='paused'?'Đọc lại câu':'Bắt đầu'}</button></>:<>
 <h2 className="target-stem">{q?.stem}</h2>
 {phase==='type'?<div><b className="bad">{reason} · Gõ lại đáp án đúng</b><p>{correct}</p><div className="target-typing" aria-label="Đáp án chuẩn hóa">{expected.map((ch,i)=><span key={i} className={i<prefix?'good':i<normalizeAnswer(input).length?'bad':''}>{ch}</span>)}</div><input aria-label="Gõ đáp án không dấu không cách" value={input} onChange={e=>typeValue(e.target.value)} onCompositionStart={()=>{composing.current=true;}} onCompositionEnd={e=>{composing.current=false;typeValue(e.currentTarget.value);}} onPaste={e=>e.preventDefault()} onDrop={e=>e.preventDefault()} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="go dap an..."/><small>{prefix}/{expected.length} ký tự đúng · Tự gõ, không dán</small></div>:<><div className="target-options">{q?.options.map((o,i)=><button key={o.id} disabled={phase!=='choose'} onClick={()=>choose(i)}><strong>{i+1}</strong><span>{o.text}</span></button>)}</div>{phase==='read'&&(silent||!voiceReady)&&<button className="primary" onClick={beginChoice}>Đã đọc · Bắt đầu 3 giây</button>}{phase==='read'&&!silent&&voiceReady&&<small>Nghe hết câu hỏi và bốn lựa chọn, sau đó có 3 giây để chọn.</small>}</>}
 </>}
 <div className="line"><small>Trúng nhanh: {quick} · Gõ đúng: {typed}</small>{['read','choose','type'].includes(phase)&&<button onClick={()=>{stop();transition('paused');}}>Tạm dừng</button>}</div>
 </div></>}
 </section>;
}
