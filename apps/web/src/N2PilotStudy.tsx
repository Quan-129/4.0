import {n2LiveTelex} from './n2-live-telex';
import {followTypingCaret} from './typing-scroll';
import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {N2_STYLES,type Group,type Item,type N2Course,type Part} from './n2-domain';
import {pilotLayout,pilotMatch,pilotExample,pilotGroupRemaining,type Kind} from './n2-pilot-domain';
import {Ruby} from './N2StylePreview';
import {useN2Records} from './n2-store';
import {shuffled} from './moving-target-domain';
import {BubbleAudio} from './typing-bubble-audio';
import {useStudyPreferences} from './StudyPreferences';
import './n2-pilot.css';
type Shared={group:Group;ns:string;store:ReturnType<typeof useN2Records>;exit:()=>void;course:N2Course};
const name=(course:N2Course,s:number)=>s===2?(course==='grammar'?'Phân biệt và liên tưởng':'Giải mã Hán tự'):N2_STYLES[s];
const ch=(s:string)=>Array.from(s.normalize('NFC'));
const unit=(course:N2Course)=>course==='grammar'?'mẫu':'từ';
export function PilotSimulation({group,ns,store,exit,course}:Shared){
 const [idx,setIdx]=useState(()=>Math.max(0,group.items.findIndex(x=>!store.records[ns+':sim:'+x.id]))),[step,setStep]=useState(0),[done,setDone]=useState(false);
 const item=group.items[idx],grammar=course==='grammar',ex=pilotExample(item),titles=grammar?['Tình huống','Mẫu & nghĩa','Cấu trúc','Bản chất','Ví dụ']:['Ngữ cảnh','Từ & nghĩa','Liên tưởng','Ví dụ','Chốt cụm'];
 const linked=group.items.filter(i=>i.id!==item.id);
 function next(){if(done)return;if(step<4){setStep(s=>s+1);return;}store.record(ns+':sim:'+item.id);if(idx===group.items.length-1)setDone(true);else{setIdx(i=>i+1);setStep(0);}}
 function go(i:number){setIdx(i);setStep(0);setDone(false);}
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.code==='Space'&&!e.repeat&&!e.isComposing&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!(e.target instanceof HTMLElement&&e.target.closest('button,input,select,textarea'))){e.preventDefault();next();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[idx,step,done]);
 const situation=grammar?item.steps[2]:item.steps[1],timeline=grammar?({'g1-01':['Mở cửa phòng','Chuông báo vang lên'],'g1-02':['Sửa máy nhiều lần','Cuối cùng bỏ cuộc'],'g1-03':['Cân nhắc nhiều trường','Đi đến quyết định'],'g1-04':['Trời vừa tạnh','Mưa trở lại']} as Record<string,string[]>)[item.id]:[ex.jp,ex.v];
 const example=<div className="n2p-example"><small>{grammar?'05':'04'} · CÂU VÍ DỤ</small><div className="n2p-sentence"><Ruby jp={ex.jp} furigana={ex.f}/></div><div className="n2p-vi">{ex.v}</div></div>;
 return <section className="n2-study n2-pilot"><div className="study-heading"><button onClick={exit} aria-label="Về cụm">←</button><h1>Mô phỏng · {group.title}</h1></div>
 {done?<div className="panel">✓ Đã xem hết cụm. <button onClick={exit}>Về cụm</button> <button onClick={()=>go(0)}>Xem lại</button></div>:<div className="panel n2p-board">
 <div className="line wrap"><strong>{idx+1}/{group.items.length} {unit(course)} · Bước {step+1}/5</strong><select aria-label="Chọn mục học" value={idx} onChange={e=>go(Number(e.target.value))}>{group.items.map((x,i)=><option key={x.id} value={i}>{i+1}. {x.jp} · {x.meaning}</option>)}</select></div><progress value={step+1} max={5}/>
 <div className="n2p-steps">{titles.map((t,i)=><button key={t} disabled={i>step} className={i===step?'primary':i<step?'n2p-passed':''} onClick={()=>setStep(i)}>{i<step?'✓':i+1} · {t}</button>)}</div>
 <div className="n2p-board-grid"><aside className="n2p-identity"><div className={'n2p-hero '+(grammar?'grammar':'')}><Ruby jp={item.jp} furigana={item.furigana}/></div><div className="n2p-jp">{item.romaji}</div>{step>=1&&<><small>{item.hanviet}</small><strong className="n2p-vi">{item.meaning}</strong></>}<small>{item.source}</small></aside>
 <div className="n2p-content">
 <div className="n2p-scene"><small>01 · TÌNH HUỐNG GỢI NHỚ</small><p>{situation}</p>{timeline&&<div className="n2p-flowline"><div><small>Ngữ cảnh</small>{timeline[0]}</div><span>→</span><div><small>{grammar?'Diễn biến tiếp theo':'Ý nghĩa trong ngữ cảnh'}</small><b className={grammar?'n2p-jp':'n2p-vi'}>{timeline[1]}</b></div></div>}</div>
 {step>=1&&<div className="n2p-note"><small>02 · Ý NGHĨA</small><strong className="n2p-vi">{item.meaning}</strong><p>{grammar?item.steps[1]:item.steps[0]}</p></div>}
 {step>=2&&<div className="n2p-formula"><small>03 · {grammar?'CẤU TRÚC KẾT HỢP':'LIÊN TƯỞNG GHI NHỚ'}</small>{grammar?<strong className="n2p-jp">{item.steps[0]}</strong>:<><div className="n2p-diagram">{course==='kanji'&&item.source.match(/chữ ([^ ·]+)/)&&<><b>{item.source.match(/chữ ([^ ·]+)/)?.[1]}</b><span>→</span></>}<b>{item.jp}</b><span>→</span><strong>{item.hanviet||item.meaning}</strong></div><p>{item.steps[2]}</p></>}</div>}
 {step>=3&&(grammar?<div className="n2p-note"><small>04 · BẢN CHẤT VÀ PHÂN BIỆT</small><p>{item.steps[3]}</p></div>:example)}
 {step>=4&&(grammar?example:<div className="n2p-note"><small>05 · LIÊN KẾT TRONG CỤM</small><div className="n2p-cluster">{[item,...linked].map(x=><button key={x.id} className={x.id===item.id?'n2p-current':''} onClick={()=>go(group.items.findIndex(i=>i.id===x.id))}><b className="n2p-jp">{x.jp}</b> · {x.meaning}</button>)}</div></div>)}
 </div></div><div className="line wrap"><button disabled={idx===0&&step===0} onClick={()=>step>0?setStep(s=>s-1):go(idx-1)}>← Trước</button><small>Space · Tiếp theo</small><div className="actions wrap"><button className="quiet" onClick={()=>setStep(0)}>↻ Xem lại</button><button className="primary" onClick={next}>{step<4?'Tiếp theo →':'Hoàn thành '+unit(course)+' →'}</button></div></div></div>}</section>;
}
export function PilotTyping({group,ns,store,exit,course,styles}:Shared&{styles:number[]}){
 const [tasks]=useState(()=>shuffled(pilotGroupRemaining(group,ns,store.records,styles))),[task,setTask]=useState(0),[seg,setSeg]=useState(0),[input,setInput]=useState(''),[hint,setHint]=useState(false),[started,setStarted]=useState(0),[elapsed,setElapsed]=useState(0),[entered,setEntered]=useState(0),[errors,setErrors]=useState(0),[assisted,setAssisted]=useState(0);
 const t=tasks[task],layout=useMemo(()=>pilotLayout(t?.item.styles[t.style]??[],t?.style??0,t?.item.jp),[t]),active=layout.segments[seg],m=pilotMatch(input,active?.text??'',active?.kind??'vi');
 const field=useRef<HTMLInputElement>(null),board=useRef<HTMLDivElement>(null),composing=useRef(false),locked=useRef(false),settle=useRef<number|undefined>(),audio=useRef<BubbleAudio|null>(null),prefs=useStudyPreferences();
 const total=layout.segments.reduce((n,s)=>n+pilotMatch('',s.text,s.kind).total,0),done=layout.segments.slice(0,seg).reduce((n,s)=>n+pilotMatch('',s.text,s.kind).total,0)+m.common;
 useEffect(()=>{const a=new BubbleAudio();audio.current=a;return()=>{a.close();audio.current=null;clearTimeout(settle.current);};},[]);
 useEffect(()=>audio.current?.configure(prefs.values.typing_sound,prefs.values.typing_volume),[prefs.values.typing_sound,prefs.values.typing_volume]);
 useEffect(()=>{if(!started)return;const tick=window.setInterval(()=>setElapsed(performance.now()-started),250);return()=>clearInterval(tick);},[started]);
 useLayoutEffect(()=>{locked.current=false;field.current?.focus({preventScroll:true});},[seg,task]);
 useLayoutEffect(()=>{const el=board.current;followTypingCaret(el,el?.querySelector<HTMLElement>('.n2p-caret')??el?.querySelector<HTMLElement>('.n2p-segment-active')??null);},[seg,task,input]);
 function next(){if(!active||!t||locked.current)return;locked.current=true;clearTimeout(settle.current);setInput('');setHint(false);
  if(seg+1<layout.segments.length){setSeg(v=>v+1);return;}
  audio.current?.play('complete');store.record(ns+':type:'+t.item.id+':'+t.style);setTask(v=>v+1);setSeg(0);setStarted(0);setElapsed(0);setEntered(0);setErrors(0);setAssisted(0);
 }
 function change(v:string,help=false){if(!active||locked.current)return;clearTimeout(settle.current);const raw=v.normalize('NFC');v=composing.current||help?raw:n2LiveTelex(raw,active.kind,[active.text]);setInput(v);if(composing.current)return;const match=pilotMatch(v,active.text,active.kind),added=Math.max(v!==input&&raw!==input?1:0,ch(raw).length-ch(input).length);
  if(!started&&added)setStarted(performance.now());
  if(help)setAssisted(n=>n+Math.max(0,match.common-m.common));else{setEntered(n=>n+added);if(!match.valid)setErrors(n=>n+added);}
  if(added)audio.current?.play(help?'tab':match.valid?'correct':'wrong');
  // Allow final Telex tone/shape keys before advancing to the next segment.
  if(match.done){if(active.kind==='vi'&&!help&&!/[^\p{L}\p{N}]$/u.test(v))settle.current=window.setTimeout(next,550);else next();}
 }
 function fill(){if(!active)return;const a=ch(active.text);let end=m.good;while(end<a.length&&!/\s/.test(a[end]))end++;while(end<a.length&&/\s/.test(a[end]))end++;change(a.slice(0,end||a.length).join(''),true);field.current?.focus();}
 const reset=()=>{clearTimeout(settle.current);locked.current=false;setSeg(0);setInput('');setStarted(0);setElapsed(0);setEntered(0);setErrors(0);setAssisted(0);setHint(false);field.current?.focus();};
 return <section className="n2-study n2-pilot n2-follow-typing"><div className="study-heading"><button onClick={exit}>←</button><h1>Gõ để nhớ · {group.title}</h1></div>{!t?<div className="panel">✓ Hoàn thành các đoạn đã chọn. <button onClick={exit}>Về cụm</button></div>:<>
 <div className="line wrap"><strong>{name(course,t.style)} · {task+1}/{tasks.length} đoạn</strong><small>Chỉ cần bàn phím tiếng Anh</small></div>
 <div className="n2p-stats">{[['Tốc độ (WPM)',elapsed?Math.round(Math.max(0,done-assisted)/5/(elapsed/60000)):0],['Chính xác',(entered?Math.max(0,Math.round((entered-errors)/entered*100)):100)+'%'],['Đoạn hiện tại',Math.round(done/Math.max(1,total)*100)+'%']].map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div><progress value={done} max={Math.max(1,total)}/>
 <div className="panel n2p-current-strip"><div className="n2p-current-word"><small>{course==='grammar'?'Mẫu hiện tại':'Từ hiện tại'}</small><strong className="n2p-word"><Ruby jp={t.item.jp} furigana={t.item.furigana}/></strong><div><strong className="n2p-vi">{t.item.meaning}</strong><small>{t.item.hanviet}</small></div></div><div className="n2p-current-step"><div className="line"><strong>Bước {Math.min(seg+1,layout.segments.length)}/{layout.segments.length}</strong><small>{layout.rows.find(r=>r.segments.some(s=>s.index===active?.index))?.role??'Hoàn thành'}</small></div><progress aria-label="Tiến độ các bước gõ" value={seg} max={Math.max(1,layout.segments.length)}/><small>{active?.kind==='jp'?'Romaji · không Telex':'Tiếng Việt · Telex tự hiện dấu'}</small></div></div><div className="panel n2p-typing-board" data-style={t.style} ref={board}>
 <div className="n2p-rows">{layout.rows.map((r,j)=><div key={j} className={'n2p-row '+(r.segments.some(s=>s.index===active?.index)?'n2p-row-active':r.segments.every(s=>s.index<(active?.index??Infinity))?'n2p-row-done':'')}><small>{r.role}</small><div className="n2p-row-parts">{r.segments.map(s=>{const current=s.index===active?.index,finished=s.index<(active?.index??Infinity);return <span key={s.index} className={'n2p-segment '+(s.kind==='jp'?'n2p-segment-jp ':'')+(current?'n2p-segment-active ':'')+(finished?'n2p-segment-done ':'')+(current&&!m.valid?'n2p-segment-error':'')}>{s.jp?<><Ruby jp={s.jp} furigana={s.furigana}/>{current&&<span className="n2p-segment-bar" style={{width:100*m.common/Math.max(1,m.total)+'%'}}/>}</>:current?ch(s.text).map((c,i)=><span key={i} className={i<m.good?'n2p-vi':i===m.good?'n2p-caret '+(!m.valid?'n2p-error':''):''}>{c}</span>):s.text}</span>;})}</div></div>)}</div>
 <small><span className="n2p-jp">● Nhật đã gõ</span> · <span className="n2p-vi">● Việt đã gõ</span> · <span className="n2p-error">● Sai</span></small></div>
 <div className="panel n2p-dock"><div className="n2p-input-line"><span className={'n2p-mode '+(active?.kind==='vi'?'vi':'')}>{active?.kind==='jp'?'EN · ROMAJI':'EN · TIẾNG VIỆT'}</span><input ref={field} aria-label="Gõ phần đang được đánh dấu" autoComplete="off" spellCheck={false} autoCapitalize="off" className={!m.valid?'n2-wrong':''} value={input} placeholder={active?.kind==='jp'?'Gõ cách đọc Romaji…':'Gõ tiếng Việt · Telex tự hiện dấu…'} onCompositionStart={()=>{composing.current=true;clearTimeout(settle.current);}} onCompositionEnd={e=>{composing.current=false;change(e.currentTarget.value);}} onChange={e=>change(e.target.value)} onKeyDown={e=>{if(e.key==='Tab'&&!e.nativeEvent.isComposing){e.preventDefault();fill();}else if(e.key==='Enter'&&m.done){e.preventDefault();next();}}}/><button onClick={fill}>Tab · 1 từ</button></div>
 <small>{hint?'Gõ: '+active?.text:active?.kind==='jp'?'Gõ Romaji của chữ Nhật đang gạch chân.':'Gõ không dấu hoặc Telex; dấu bạn nhập hiện ngay. Con trỏ tự chuyển.'}</small><div className="line wrap"><button className="quiet" onClick={()=>{setHint(v=>!v);field.current?.focus();}}>Gợi ý cách gõ</button><button onClick={reset}>↻ Gõ lại đoạn</button></div></div></>}</section>;
}
