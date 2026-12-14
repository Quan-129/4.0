import {useEffect,useMemo,useRef,useState} from 'react';
import NotebookCanvas from './NotebookCanvas';
import {fields,kanjiTiles,type Lesson,type Word} from './kanji-garden-domain';
import {matches,normalize} from './n2-domain';
import {advanceGuided,guidedPercent,startGuided} from './kanji-guided-flow';
import type {TutorContext} from './tutor-context';
import './project-tree-lesson.css';
import './kanji-garden.css';
const stages=['Nhìn và ghi nhớ','Tự tái hiện','Ghép chữ','Cách đọc','Nhận diện ngược'];
export function kanjiLessonContext(m:Lesson,step:number,word?:Word):TutorContext{
 const w=word?.item;return {key:'N2KANJI:lesson:'+m.n+':'+step+':'+(w?.id??'all'),course:'N2KANJI',title:m.title+' · '+(stages[step-1]??'Hoàn thành'),source:w?.source??m.source,knowledge:(w?[w]:m.words.map(x=>x.item)).map(i=>i.jp+' · '+fields.map(([f,l])=>l+': '+i[f]).join(' · ')).join('\n').slice(0,2600)};
}
function choices(w:Word,bank:Word[],field:'jp'|'furigana'|'romaji'){
 const target=w.item[field],valid=new Set(bank.filter(x=>field==='jp'?normalize(x.item.meaning)===normalize(w.item.meaning)&&normalize(x.item.furigana)===normalize(w.item.furigana):x.item.jp===w.item.jp).map(x=>normalize(x.item[field])));
 const values=[target];for(const other of bank){const v=other.item[field];if(!valid.has(normalize(v))&&!values.some(x=>normalize(x)===normalize(v)))values.push(v);if(values.length===4)break}
 // Stable mixed positions, different for each word and field.
 let seed=Array.from(w.item.id+field).reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0),0)>>>0;
 for(let j=values.length-1;j>0;j--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const k=seed%(j+1);[values[j],values[k]]=[values[k],values[j]]}return values;
}
export default function KanjiTreeLesson({m,setStep,onClose,onQuiz,onWord}:{m:Lesson;step:number;setStep:(n:number)=>void;onClose:()=>void;onQuiz:()=>void;onWord:(w:Word|undefined)=>void}){
 const [flow,setFlow]=useState(()=>startGuided(m.words.length)),[reveal,setReveal]=useState(false),[tiles,setTiles]=useState<number[]>([]),[kana,setKana]=useState(''),[feedback,setFeedback]=useState<boolean|null>(null),[round,setRound]=useState(0);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null),locked=useRef(false),primary=useRef<HTMLButtonElement>(null),finishCalled=useRef(false);
 const step=flow.step,w=m.words[flow.queue[0]??0],i=w.item;
 const pool=useMemo(()=>kanjiTiles(w,m.words),[w,m.words]),kanaOptions=useMemo(()=>choices(w,m.words,'furigana'),[w,m.words]),romajiOptions=useMemo(()=>choices(w,m.words,'romaji'),[w,m.words]),reverse=useMemo(()=>choices(w,m.words,'jp'),[w,m.words]);
 const percent=guidedPercent(flow);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 useEffect(()=>{setStep(step);onWord(step<=5?w:undefined);if(step>5&&!finishCalled.current){finishCalled.current=true;onQuiz()}},[step,w]);
 useEffect(()=>{if(step<=2&&matchMedia('(pointer:fine)').matches)primary.current?.focus({preventScroll:true})},[round,step,reveal]);
 function clear(){setReveal(false);setTiles([]);setKana('');setFeedback(null);locked.current=false;setRound(v=>v+1)}
 function advance(ok=true){setFlow(s=>advanceGuided(s,ok));clear()}
 function submit(ok:boolean){if(locked.current)return;locked.current=true;setFeedback(ok);timer.current=setTimeout(()=>{timer.current=null;advance(ok)},ok?420:2400)}
 function addTile(id:number){if(locked.current||tiles.includes(id))return;const next=[...tiles,id];setTiles(next);if(next.length===Array.from(i.jp).length)submit(next.map(k=>pool.find(t=>t.id===k)?.c??'').join('')===i.jp)}
 function selectKana(v:string){if(locked.current||kana)return;if(!matches(v,[i.furigana])){submit(false);return}setKana(v)}
 function selectRomaji(v:string){if(!kana||locked.current)return;submit(matches(v,[i.romaji]))}
 const four=<div className="kanji-guided-fields">{fields.map(([f,label])=><div key={f}><small>{label}</small><strong>{i[f]}</strong></div>)}</div>;
 return <article className="project-tree-lesson kanji-tree-lesson kanji-guided" aria-label={'Học '+m.title} data-kanji-lesson={m.n} data-kanji-step={step} data-kanji-word={i.id}><div className="tree-lesson-top"><div className="tree-lesson-title"><span>{m.n+59}</span><div><small>漢字 · HỌC TỰ ĐỘNG</small><h2>{m.title} · {m.words.length} mục</h2></div><strong className="kanji-guided-percent">{percent}%</strong></div><div className="kanji-guided-track" role="progressbar" aria-label="Tiến độ học cả cây" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><i style={{width:percent+'%'}}/></div><nav className="kanji-guided-stages" aria-label="Năm bước học Hán tự">{stages.map((s,j)=><span key={s} aria-current={step===j+1?'step':undefined} data-done={step>j+1} title={s}>{step>j+1?'✓':j+1}<small>{s}</small></span>)}</nav></div>
 <NotebookCanvas resetKey={m.n+':guided'}><div className="kanji-notebook kanji-guided-page">
 <section className="kanji-practice"><div className="kanji-guided-caption">GIAI ĐOẠN {Math.min(5,step)} · {stages[step-1]?.toUpperCase()??'HOÀN THÀNH'}<small>{Math.min(flow.passed+1,flow.total)}/{flow.total} từ</small></div>
 {step===1?<><div className="kanji-guided-glyph" lang="ja">{i.jp}</div>{four}<button ref={primary} className="garden-primary kanji-guided-primary" onClick={()=>advance()}>Đã nhớ – tiếp tục</button></>:step===2?<><div className="kanji-guided-glyph" lang="ja">{i.jp}</div><p>Tự nhớ bốn trường trước khi xem đáp án.</p>{reveal?four:<div className="kanji-guided-fields hidden-fields">{fields.map(([,label])=><div key={label}><small>{label}</small><strong>••••</strong></div>)}</div>}{reveal?<div className="kanji-guided-actions"><button onClick={()=>advance(false)}>Chưa nhớ · ôn lại</button><button ref={primary} className="garden-primary" onClick={()=>advance()}>Đã nhớ – tiếp tục</button></div>:<button ref={primary} className="garden-primary kanji-guided-primary" onClick={()=>setReveal(true)}>Hiện đáp án</button>}</>:step===3?<><div className="kanji-practice-cue">{i.furigana}<small>{i.hanviet} · {i.meaning}</small></div><p>Chọn chữ theo đúng thứ tự.</p><div className="kanji-assembled">{tiles.map(id=><button type="button" key={id} disabled={feedback!==null} onClick={()=>setTiles(v=>v.filter(x=>x!==id))}>{pool.find(x=>x.id===id)?.c}</button>)}{!tiles.length&&<span>＿</span>}</div><div className="kanji-tiles">{pool.map(t=><button type="button" key={t.id} disabled={feedback!==null||tiles.includes(t.id)} onClick={()=>addTile(t.id)}>{t.c}</button>)}</div></>:step===4?<><div className="kanji-guided-glyph" lang="ja">{i.jp}</div><p>{kana?'Chọn Romaji tương ứng.':'Chọn Kana tương ứng.'}</p>{kana&&<small className="kanji-selected-kana">✓ {kana}</small>}<div key={kana?'romaji':'kana'} className="kanji-guided-options" aria-label={kana?'Chọn Romaji':'Chọn Kana'}>{(kana?romajiOptions:kanaOptions).map(v=><button type="button" key={v} disabled={feedback!==null} onClick={()=>kana?selectRomaji(v):selectKana(v)}>{v}</button>)}</div></>:step===5?<><div className="kanji-practice-cue">{i.meaning}<small>{i.hanviet} · {i.furigana}</small></div><p>Chọn chữ Nhật tương ứng.</p><div className="kanji-guided-options">{reverse.map(v=><button type="button" key={v} disabled={feedback!==null} onClick={()=>submit(v===i.jp)}>{v}</button>)}</div></>:<p>Đã học hết bài. Đang mở Quiz…</p>}
 {step>=3&&step<=5&&<>{feedback!==null?<div role="status" className={'kanji-practice-feedback '+(feedback?'good':'bad')}><b>{feedback?'Chính xác!':'Chưa đúng · từ này sẽ quay lại'}</b>{!feedback&&<p>{i.jp} · {i.furigana} · {i.romaji} · {i.hanviet} · {i.meaning}</p>}</div>:<button type="button" className="kanji-guided-hint" onClick={()=>submit(false)}>Chưa nhớ · xem đáp án</button>}</>}
 </section></div></NotebookCanvas><div className="tree-lesson-footer"><small className="tree-lesson-footer-note" title="Tự chuyển lượt · sai sẽ học lại · Quiz mới làm sáng lá.">Chỉ Quiz tính tiến độ.</small><div className="kanji-footer-actions"><button type="button" onClick={onQuiz}>Luyện Quiz ngay</button><button className="tree-lesson-close" type="button" onClick={onClose}>Đóng</button></div></div></article>
}
