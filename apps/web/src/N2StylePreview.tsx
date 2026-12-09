import {useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {N2_STYLES,n2PreviewParts,n2PreviewPosition,typingText,type Group,type N2Course,type Part} from './n2-domain';

export function Ruby({jp,furigana}:{jp:string;furigana?:string}){
 return <ruby>{jp}{furigana&&furigana!==jp&&<rt>{furigana}</rt>}</ruby>;
}
/** Same text, ruby layout and character highlighting in the actual lesson and the read-only preview. */
export function N2TypingDisplay({parts,good,entered,onClick,preview=false}:{parts:Part[];good:number;entered:number;onClick?:()=>void;preview?:boolean}){
 let offset=0;
 return <div className={'n2-type-display'+(preview?' n2-preview-display':' panel')} onClick={onClick}>{parts.map((p,j)=>{
  const start=offset;offset+=Array.from(p.text.normalize('NFC')).length+1;
  return <span key={j} className="n2-part">{p.jp&&<span className="n2-annotation"><Ruby jp={p.jp} furigana={p.furigana}/></span>}<span>{Array.from(p.text.normalize('NFC')+(j<parts.length-1?' ':'')).map((c,k)=><span key={k} className={start+k<good?'n2-good':start+k<entered?'n2-bad':start+k===entered?'n2-caret':''}>{c}</span>)}</span></span>;
 })}</div>;
}
const titleFor=(course:N2Course,i:number)=>i===2?(course==='grammar'?'Phân biệt và liên tưởng':'Giải mã Hán tự'):N2_STYLES[i];
const explanation=(course:N2Course,i:number)=>[
 course==='grammar'?'Gõ mẫu ngữ pháp, ý nghĩa và cách dùng.':'Gõ cách đọc, âm Hán Việt và nghĩa của từ.',
 'Gõ nguyên văn tình huống ngắn để nhớ kiến thức trong ngữ cảnh.',
 course==='grammar'?'Gõ đoạn phân biệt các mẫu dễ nhầm.':'Gõ liên tưởng Hán tự và ý nghĩa của từ ghép.',
 'Gõ đoạn hội thoại minh họa cách dùng trong đời sống.'
][i];
type Open={style:number;anchor:HTMLElement;pinned:boolean};
export function N2StyleOptions({group,course,styles,onChange}:{group:Group;course:N2Course;styles:boolean[];onChange:(i:number,checked:boolean)=>void}){
 const [open,setOpen]=useState<Open|null>(null),root=useRef<HTMLDivElement>(null),popup=useRef<HTMLDivElement>(null);
 const showTimer=useRef<number|undefined>(),hideTimer=useRef<number|undefined>(),id=useId();
 function clearTimers(){window.clearTimeout(showTimer.current);window.clearTimeout(hideTimer.current);}
 function close(restore=false){clearTimers();if(restore)open?.anchor.querySelector<HTMLButtonElement>('button')?.focus({preventScroll:true});setOpen(null);}
 function enter(i:number,anchor:HTMLElement){clearTimers();if(open?.pinned||open?.style===i)return;showTimer.current=window.setTimeout(()=>setOpen({style:i,anchor,pinned:false}),300);}
 function leave(){clearTimers();if(!open?.pinned)hideTimer.current=window.setTimeout(()=>setOpen(v=>v?.pinned?v:null),120);}
 function toggle(i:number,anchor:HTMLElement){clearTimers();setOpen(v=>v?.style===i&&v.pinned?null:{style:i,anchor,pinned:true});}
 useEffect(()=>()=>clearTimers(),[]);
 useEffect(()=>{
  const details=root.current?.closest('details');
  const collapsed=()=>{if(details&&!details.open){clearTimers();setOpen(null);}};
  details?.addEventListener('toggle',collapsed);return()=>details?.removeEventListener('toggle',collapsed);
 },[]);
 useEffect(()=>{
  if(!open)return;
  const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!open.anchor.contains(e.target)&&!popup.current?.contains(e.target))close();};
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();close(open.pinned);}};
  const scroll=(e:Event)=>{if(e.target instanceof Node&&popup.current?.contains(e.target))return;close();};
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key);window.addEventListener('scroll',scroll,true);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key);window.removeEventListener('scroll',scroll,true);};
 },[open]);
 useLayoutEffect(()=>{
  if(!open)return;
  const place=()=>{const el=popup.current;if(!el||!open.anchor.isConnected)return;const r=open.anchor.getBoundingClientRect(),p=el.getBoundingClientRect();const pos=n2PreviewPosition(r,p,{width:window.innerWidth,height:window.innerHeight});el.style.left=pos.left+'px';el.style.top=pos.top+'px';};
  place();window.addEventListener('resize',place);return()=>window.removeEventListener('resize',place);
 },[open]);
 const example=open?n2PreviewParts(group,open.style):[];
 return <div className="n2-options n2-preview-options" ref={root}>
 {N2_STYLES.map((_,i)=><div key={i} className="n2-style-option" onPointerEnter={e=>{if(e.pointerType==='mouse')enter(i,e.currentTarget);}} onPointerLeave={e=>{if(e.pointerType==='mouse')leave();}}>
  <label><input type="checkbox" checked={styles[i]} onChange={e=>onChange(i,e.target.checked)}/><span>{titleFor(course,i)}</span></label>
  <button type="button" className="n2-style-info" aria-label={'Xem trước '+titleFor(course,i)} aria-expanded={open?.style===i} aria-controls={open?.style===i?id:undefined} onClick={e=>toggle(i,e.currentTarget.parentElement!)}>ⓘ</button>
 </div>)}
 <small className="n2-preview-hint muted">Đã chọn {styles.filter(Boolean).length}/4 phong cách · Rê chuột hoặc bấm ⓘ để xem thử.</small>
 {open&&createPortal(<div id={id} ref={popup} role="region" aria-label={'Xem trước '+titleFor(course,open.style)} className="n2-style-popup" onPointerEnter={clearTimers} onPointerLeave={e=>{if(e.pointerType==='mouse')leave();}}>
  <div className="n2-popup-heading"><strong>Xem trước · {titleFor(course,open.style)}</strong><button type="button" className="quiet" aria-label="Đóng xem trước" onClick={()=>close(true)}>×</button></div>
  <small>{explanation(course,open.style)}</small>
  {example.length>0?<PreviewAnimation key={open.style+':'+typingText(example)} parts={example}/>:<p>Chưa có đoạn minh họa cho phong cách này.</p>}
  <small>Ví dụ từ cụm đang học · Không tính tiến độ</small>
 </div>,document.body)}
 </div>;
}
function PreviewAnimation({parts}:{parts:Part[]}){
 const length=Array.from(typingText(parts)).length;
 const [position,setPosition]=useState(0),[replay,setReplay]=useState(0),[reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const view=useRef<HTMLDivElement>(null);
 useEffect(()=>{const m=window.matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setReduced(m.matches);m.addEventListener('change',update);return()=>m.removeEventListener('change',update);},[]);
 useEffect(()=>{
  if(reduced){setPosition(length);return;}
  let pos=0,timer:number;let stopped=false;const step=Math.max(1,Math.ceil(length/240));
  setPosition(0);
  const tick=()=>{if(stopped)return;if(document.hidden){timer=window.setTimeout(tick,250);return;}pos=Math.min(length,pos+step);setPosition(pos);timer=window.setTimeout(pos>=length?restart:tick,pos>=length?1500:48);};
  const restart=()=>{if(stopped)return;pos=0;setPosition(0);timer=window.setTimeout(tick,350);};
  timer=window.setTimeout(tick,350);return()=>{stopped=true;window.clearTimeout(timer);};
 },[length,replay,reduced]);
 useLayoutEffect(()=>{
  const el=view.current;if(!el)return;if(position===0){el.scrollTop=0;return;}
  const caret=el.querySelector('.n2-caret');if(!caret)return;const r=caret.getBoundingClientRect(),v=el.getBoundingClientRect();if(r.bottom>v.bottom-12)el.scrollTop+=r.bottom-v.bottom+14;else if(r.top<v.top+4)el.scrollTop-=v.top-r.top+4;
 },[position]);
 return <><div className="n2-preview-view" ref={view}><N2TypingDisplay parts={parts} good={position} entered={position} preview/></div><progress aria-label="Tiến độ mô phỏng" value={position} max={Math.max(1,length)}/><div className="n2-popup-footer"><small>{reduced?'Hiển thị tĩnh':position===length?'✓ Gõ xong':'Đang mô phỏng gõ…'}</small><button className="quiet" type="button" onClick={()=>setReplay(n=>n+1)}>↻ Phát lại</button></div></>;
}
