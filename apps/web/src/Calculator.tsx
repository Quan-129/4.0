import {useEffect,useId,useRef,useState,type FormEvent} from 'react';
import {createPortal} from 'react-dom';
import {calculate,type Calculation} from './calculator-domain';
import './calculator.css';
export default function Calculator(){
 const [open,setOpen]=useState(false),[expression,setExpression]=useState(''),[result,setResult]=useState<{expression:string;answer:Calculation}|null>(null),[error,setError]=useState('');
 const trigger=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null),id=useId();
 const [position,setPosition]=useState({left:8,top:64,maxHeight:400});
 function close(restore=false){setOpen(false);if(restore)trigger.current?.focus();}
 useEffect(()=>{if(!open)return;
  const place=()=>{const v=window.visualViewport,top=v?.offsetTop??0,height=v?.height??window.innerHeight,width=document.documentElement.clientWidth,rect=trigger.current?.getBoundingClientRect(),h=Math.min(panel.current?.offsetHeight??300,height-16),w=Math.min(360,width-16);setPosition({left:Math.max(8,Math.min((rect?.right??width)-w,width-w-8)),top:Math.max(top+8,Math.min((rect?.bottom??56)+10,top+height-h-8)),maxHeight:height-16});};
  const outside=(e:PointerEvent)=>{if(!panel.current?.contains(e.target as Node)&&!trigger.current?.contains(e.target as Node))close();};
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);}};
  input.current?.focus();place();const resize=new ResizeObserver(place);if(panel.current)resize.observe(panel.current);window.addEventListener('resize',place);window.visualViewport?.addEventListener('resize',place);window.visualViewport?.addEventListener('scroll',place);document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape,true);
  return()=>{resize.disconnect();window.removeEventListener('resize',place);window.visualViewport?.removeEventListener('resize',place);window.visualViewport?.removeEventListener('scroll',place);document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape,true);};
 },[open]);
 function submit(e:FormEvent){e.preventDefault();try{const answer=calculate(expression);setResult({expression,answer});setError('');}catch(e){setError((e as Error).message);setResult(null);}}
 function insert(text:string){const el=input.current,start=el?.selectionStart??expression.length,end=el?.selectionEnd??start;setExpression(expression.slice(0,start)+text+expression.slice(end));setError('');requestAnimationFrame(()=>{el?.focus();el?.setSelectionRange(start+text.length,start+text.length);});}
 return <><button ref={trigger} type="button" className={'calculator-launch'+(open?' active':'')} aria-label="Máy tính nhanh" title="Máy tính nhanh" aria-expanded={open} aria-controls={open?id:undefined} onClick={()=>open?close():setOpen(true)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="3"/><path d="M8 7h8M8 11h1M12 11h1M16 11h.1M8 15h1M12 15h1M16 15v3M8 18h1M12 18h1" strokeLinecap="round"/></svg></button>{open&&createPortal(<div ref={panel} id={id} role="dialog" aria-label="Máy tính nhanh" className="calculator-panel" style={position} onKeyDown={e=>e.stopPropagation()} onKeyUp={e=>e.stopPropagation()}>
 <div className="calculator-heading"><div><strong>Máy tính</strong><span>Tính nhanh · tìm x</span></div><button type="button" aria-label="Đóng máy tính" onClick={()=>close(true)}>×</button></div>
 <form onSubmit={submit}><label htmlFor={id+'-input'} className="calculator-label">Biểu thức hoặc phương trình</label><div className="calculator-entry"><input ref={input} id={id+'-input'} value={expression} onChange={e=>{setExpression(e.target.value);setError('');}} placeholder="2*(x + 3) = 14" autoComplete="off" autoCapitalize="off" spellCheck={false} inputMode="text" enterKeyHint="go" maxLength={512} aria-invalid={!!error} aria-describedby={id+'-help'+(error?' '+id+'-error':'')} onKeyDown={e=>{if(e.key==='Enter'&&(e.nativeEvent.isComposing||e.keyCode===229))e.preventDefault();}}/><button type="submit" aria-label="Tính kết quả" title="Enter">↵</button></div></form>
 <div className="calculator-result" role="status" aria-live="polite" aria-atomic="true">{error?<span id={id+'-error'} className="calculator-error">{error}</span>:result?<><span className="calculator-expression">{result.expression}</span><strong>{result.answer.text}</strong></>:<span className="calculator-empty">Gõ phép tính, nhấn Enter.</span>}</div>
 <div className="calculator-tools"><div>{['(',')','x','='].map(symbol=><button key={symbol} type="button" aria-label={'Chèn '+symbol} onPointerDown={e=>e.preventDefault()} onClick={()=>insert(symbol)}>{symbol}</button>)}</div><button type="button" className="calculator-clear" disabled={!expression&&!result&&!error} onClick={()=>{setExpression('');setResult(null);setError('');input.current?.focus();}}>Xóa</button></div>
 <p id={id+'-help'} className="calculator-help">+ − * / · ngoặc ( ) · x² nhập x^2<br/>Tìm x bậc 1–2: nhập hai vế với dấu =.</p>
 </div>,document.body)}</>;
}
