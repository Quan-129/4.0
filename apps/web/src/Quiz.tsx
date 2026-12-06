import {useEffect,useRef,useState} from 'react';
import {getAsset} from './db';
import {choose,grade,newAttempt,recoverAttempt,retryAttempt,roundQuestions,roundRoot,gachaPoints,type Manifest,type Question,type Progress,type Attempt} from './domain';
export default function Quiz({manifest,progress,update}:{manifest:Manifest,progress:Progress,update:(fn:(p:Progress)=>Progress)=>Promise<void>}){
 const body=useRef<HTMLDivElement>(null),feedback=useRef<HTMLDivElement>(null),busyRef=useRef(false);
 const [questions,setQuestions]=useState<Question[]>([]),[err,setErr]=useState(''),[retry,setRetry]=useState(0);
 const [showResult,setShowResult]=useState(false),[saving,setSaving]=useState(false);
 const ordinary=progress.attempts.filter(v=>v.huntDay===undefined);const a=ordinary[ordinary.length-1];
 const targets=a?roundQuestions(a,progress.attempts,questions):questions;
 const index=Math.max(0,Math.min(a?.index??0,Math.max(0,targets.length-1)));
 const q=targets[index];
 useEffect(()=>{let alive=true;setQuestions([]);setErr('');const asset=manifest.assets.find(x=>x.kind==='quiz_bundle');if(!asset){setErr('Thiếu dữ liệu câu hỏi');return;}getAsset(manifest,asset).then(b=>b.text()).then(t=>{const data=JSON.parse(t);if(data.versionId!==manifest.versionId||data.questions.length!==manifest.questionCount)throw Error('Sai phiên bản câu hỏi');if(alive)setQuestions(data.questions);}).catch(e=>{if(alive)setErr(String(e));});return()=>{alive=false;};},[manifest.versionId,retry]);
 useEffect(()=>{body.current?.scrollTo({top:0});},[index,a?.id]);
 useEffect(()=>{setShowResult(false);},[a?.id]);
 const change=async(fn:(p:Progress)=>Progress)=>{if(busyRef.current)return;busyRef.current=true;setSaving(true);try{await update(fn);}catch(e){setErr('Không lưu được: '+String(e));}finally{busyRef.current=false;setSaving(false);}};
 const modify=(fn:(v:Attempt)=>Attempt)=>change(p=>{const current=p.attempts.filter(v=>v.huntDay===undefined).slice(-1)[0];if(!current||current.id!==a?.id)return p;return {...p,attempts:p.attempts.map(v=>v.id===current.id?fn(current):v)};});
 const start=()=>{if(a&&!a.abandoned&&(!a.completed||grade(a,targets).wrong>0)&&!confirm('Bắt đầu lại toàn bộ câu hỏi? Lịch sử cũ vẫn được giữ.'))return;setShowResult(false);void change(p=>({...p,attempts:[...p.attempts.map(v=>v.huntDay!==undefined||v.completed||v.abandoned?v:{...v,abandoned:true}),newAttempt(manifest)]}));};
 const previous=ordinary.filter(v=>v.abandoned&&!v.completed&&!v.retryOf&&Object.keys(v.answers).length>0).sort((x,y)=>Object.keys(y.answers).length-Object.keys(x.answers).length)[0];
 const canRecover=!!previous&&(!a||a.abandoned||(!a.retryOf&&!a.completed&&Object.keys(a.answers).length<Object.keys(previous.answers).length));
 const recover=()=>{if(!previous||!confirm('Khôi phục đáp án của lượt làm dở vào lượt mới? Lịch sử cũ vẫn được giữ.'))return;setShowResult(false);void change(p=>({...p,attempts:[...p.attempts.map(v=>v.huntDay!==undefined||v.completed||v.abandoned?v:{...v,abandoned:true}),recoverAttempt(manifest,previous,questions)]}));};
 if(err)return <div role="alert" className="panel">{err} <button onClick={()=>setRetry(v=>v+1)}>Thử lại</button></div>;
 if(!questions.length)return <p role="status">Đang tải câu hỏi…</p>;
 if(!a||a.abandoned)return <div className="panel"><h2>{questions.length} câu trắc nghiệm</h2><p>Làm hết lượt đầu, sau đó ôn lại các câu sai cho đến khi đúng hết.</p><button className="primary" disabled={saving} onClick={start}>Bắt đầu luyện tập</button>{canRecover&&<button disabled={saving} onClick={recover}>Tiếp tục lượt cũ ({Object.keys(previous!.answers).length}/{questions.length} câu)</button>}</div>;
 if(!q)return <div role="alert" className="panel">Chưa tải đủ lịch sử lượt ôn. Hãy đồng bộ tài khoản và mở lại bài học.<button onClick={()=>setRetry(v=>v+1)}>Thử lại</button></div>;
 const score=grade(a,targets),answered=score.correct+score.wrong;
 const {root,round}=roundRoot(a,progress.attempts),initial=grade(root,questions);
 const remaining=score.wrong+score.unanswered;
 const mastered=questions.length-remaining;
 const finished=a.completed&&score.unanswered===0&&score.wrong===0;
 const selected=a.answers[q.id];const dayPoints=gachaPoints({[manifest.versionId]:progress});
 const next=()=>{if(saving)return;if(a.completed&&score.unanswered===0){if(score.wrong===0){setShowResult(true);return;}
   void change(p=>{const current=p.attempts.filter(v=>v.huntDay===undefined).slice(-1)[0];if(!current||current.id!==a.id)return p;const nextRound=retryAttempt(manifest,current,p.attempts,questions);return nextRound?{...p,attempts:[...p.attempts,nextRound]}:p;});return;}
  if(index<targets.length-1){void modify(v=>({...v,index:index+1}));return;}
  const missing=targets.findIndex(item=>a.answers[item.id]===undefined);if(missing>=0)void modify(v=>({...v,index:missing}));
 };
 if(finished&&showResult)return <div className="panel result"><span className="eyebrow">HOÀN THÀNH · ĐÚNG HẾT</span><h2>{questions.length}/{questions.length} câu đã làm đúng</h2><p>Lượt đầu: {initial.correct}/{questions.length} đúng · {initial.wrong} sai</p><p>Đã ôn {round-1} vòng câu sai.</p><p className="gacha-inline">✦ {dayPoints} điểm Gacha tích lũy cho ngày này</p><div className="actions"><button onClick={()=>setShowResult(false)}>Xem lại lượt cuối</button><button className="primary" onClick={start} disabled={saving}>Làm lại toàn bộ</button></div></div>;
 return <section className="quiz panel">
 <div className="line"><b>{round===1?'Câu '+(index+1)+'/'+targets.length:'Ôn sai · Vòng '+(round-1)+' · '+(index+1)+'/'+targets.length}</b><span className="muted">Đúng {mastered}/{questions.length}</span></div>
 <progress max={questions.length} value={mastered} aria-label="Số câu đã làm đúng"/>
 <div className="line quiz-round-status"><small className="gacha-inline" title="Điểm tích lũy từ các câu đúng của ngày này">✦ {dayPoints} Gacha</small><small>Đã làm {answered}/{targets.length} · Sai {score.wrong}</small></div>
 <div className="quiz-body" ref={body}><h2 className="stem">{q.stem}</h2>{q.options.map(o=><button key={o.id} disabled={selected!==undefined||saving||a.completed} className={'option '+(selected!==undefined?(o.id===q.correctOptionId?'correct':o.id===selected?'wrong':''):'')} onClick={()=>void modify(v=>choose(v,q,o.id,targets))}><span className="letter">{o.id}</span><span>{o.text}</span>{selected!==undefined&&o.id===q.correctOptionId&&<span aria-label="Đáp án đúng">✓</span>}{selected===o.id&&o.id!==q.correctOptionId&&<span aria-label="Đáp án sai">✕</span>}</button>)}
 {selected!==undefined&&<div className="feedback" ref={feedback} role="status"><b className={selected===q.correctOptionId?'good':'bad'}>{selected===q.correctOptionId?'✓ Chính xác!':'✕ Chưa đúng. Đáp án: '+q.correctOptionId+' · Câu này sẽ được ôn lại cuối vòng.'}</b><h3>Giải thích</h3><p>{q.explanation}</p><h3>Ví dụ</h3><p>{q.example}</p></div>}</div>
 <div className="quiz-footer"><div className="actions"><button disabled={index===0||saving} onClick={()=>void modify(v=>({...v,index:index-1}))}>← Trước</button><button className="primary" disabled={saving} onClick={next}>{a.completed&&score.unanswered===0?(score.wrong?'Ôn '+score.wrong+' câu sai →':'Xem kết quả'):index<targets.length-1?'Tiếp →':'Câu chưa làm'}</button></div>
 <div className="quiz-jump"><label>Đến câu <select aria-label="Chọn câu hỏi trong vòng" value={index} disabled={saving} onChange={e=>void modify(v=>({...v,index:Number(e.target.value)}))}>{targets.map((item,i)=><option key={item.id} value={i}>{i+1} {a.answers[item.id]===undefined?'':a.answers[item.id]===item.correctOptionId?'✓':'✕'}</option>)}</select></label>{selected!==undefined&&<button onClick={()=>feedback.current?.scrollIntoView({block:'start',behavior:'auto'})}>Giải thích ↓</button>}</div>{canRecover&&<button disabled={saving} onClick={recover}>Tiếp tục lượt cũ ({Object.keys(previous!.answers).length}/{questions.length})</button>}<button className="quiet" onClick={start} disabled={saving}>Làm lại toàn bộ</button></div></section>;
}
