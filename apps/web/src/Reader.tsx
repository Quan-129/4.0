import {useEffect,useRef,useState} from 'react';
import type {PDFDocumentLoadingTask,PDFDocumentProxy,RenderTask} from 'pdfjs-dist';
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import {getAsset} from './db';
import {locate,type Manifest,type Section} from './domain';
import {pdfGesturePage,pdfGestureZoom} from './mobile-domain';
let pdfLibrary:Promise<typeof import('pdfjs-dist')>|undefined;
function loadPdf(){return pdfLibrary??(pdfLibrary=import('pdfjs-dist/legacy/build/pdf.mjs').then(lib=>{if(!lib||typeof lib.getDocument!=='function'||!lib.GlobalWorkerOptions)throw Error('Không tải được thư viện PDF. Chuyển sang trình đọc dự phòng.');lib.GlobalWorkerOptions.workerSrc=worker;return lib;}).catch(e=>{pdfLibrary=undefined;throw e;}));}
type Loaded={key:string,doc:PDFDocumentProxy};
export default function Reader({manifest,section,page,onPage,onSeen,pager}:{manifest:Manifest,section:Section,page:number,onPage:(n:number)=>void,onSeen:(n:number)=>void,pager?:{page:number,total:number,onPage:(n:number)=>void}}){
 const range=manifest.sections[section]!;
 const visiblePage=pager?.page??page-range.pageFrom+1,totalPages=pager?.total??range.pageTo-range.pageFrom+1;
 const goPage=(n:number)=>pager?pager.onPage(n):onPage(range.pageFrom+n-1);
 const asset=locate(manifest,section,page);
 const key=manifest.versionId+':'+asset.id;
 const canvas=useRef<HTMLCanvasElement>(null),stage=useRef<HTMLDivElement>(null),scroll=useRef<HTMLDivElement>(null);
 const seen=useRef(onSeen);seen.current=onSeen;
 const lastSeen=useRef(''),lastDrawn=useRef('');
 const [size,setSize]=useState({w:0,h:0});
 const [fit,setFit]=useState<'page'|'width'>(()=>matchMedia('(max-width:700px) and (orientation:portrait)').matches?'width':'page');
 const [zoom,setZoom]=useState(1),[dark,setDark]=useState(false);
 const [focusMode,setFocusMode]=useState(false);
 const previousView=useRef<{fit:'page'|'width',zoom:number}>({fit:'page',zoom:1});
 const readerRef=useRef<HTMLElement>(null),readButton=useRef<HTMLButtonElement>(null);
 const closeReading=()=>{setFocusMode(false);setFit(previousView.current.fit);setZoom(previousView.current.zoom);requestAnimationFrame(()=>readButton.current?.focus());};
 const toggleReading=()=>{if(focusMode){closeReading();return;}previousView.current={fit,zoom};setFit('width');setZoom(1);setFocusMode(true);};
 useEffect(()=>{if(!focusMode)return;const el=readerRef.current;if(!el)return;readButton.current?.focus();const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();closeReading();return;}if(e.key!=='Tab')return;const controls=Array.from(el.querySelectorAll<HTMLElement>('button:not(:disabled),select:not(:disabled),[tabindex="0"]'));const first=controls[0],last=controls[controls.length-1];if(!first||!last)return;if(e.shiftKey&&(document.activeElement===first||!el.contains(document.activeElement))){e.preventDefault();last.focus();}else if(!e.shiftKey&&(document.activeElement===last||!el.contains(document.activeElement))){e.preventDefault();first.focus();}};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[focusMode]);
 const [loaded,setLoaded]=useState<Loaded|null>(null),[drawn,setDrawn]=useState('');
 const [loadError,setLoadError]=useState(''),[renderError,setRenderError]=useState('');
 const [retry,setRetry]=useState(0);
 const [native,setNative]=useState(false),[nativeUrl,setNativeUrl]=useState(''),[nativeError,setNativeError]=useState('');
 const [nativeBusy,setNativeBusy]=useState(false);
 useEffect(()=>{if(!native)return;let live=true;let url='';const controller=new AbortController();setNativeUrl('');setNativeError('');setNativeBusy(true);getAsset(manifest,asset,false,controller.signal).then(blob=>{if(!live)return;url=URL.createObjectURL(new Blob([blob],{type:'application/pdf'}));setNativeUrl(url);}).catch(e=>{if(live)setNativeError(String(e));}).finally(()=>{if(live)setNativeBusy(false);});return()=>{live=false;controller.abort();if(url)URL.revokeObjectURL(url);};},[native,key,retry]);
 const target=key+':'+page;
 useEffect(()=>{
   const el=stage.current;if(!el)return;let raf=0;
   const measure=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const w=Math.max(0,Math.floor(el.clientWidth-28)),h=Math.max(0,Math.floor(el.clientHeight-16));setSize(old=>Math.abs(old.w-w)<=1&&Math.abs(old.h-h)<=1?old:{w,h});});};
   const observer=typeof ResizeObserver==='function'?new ResizeObserver(measure):null;observer?.observe(el);window.addEventListener('resize',measure);window.visualViewport?.addEventListener('resize',measure);measure();
   return()=>{observer?.disconnect();window.removeEventListener('resize',measure);window.visualViewport?.removeEventListener('resize',measure);cancelAnimationFrame(raf);};
 },[]);
 // Fetch and parse a chunk only when it changes; zoom and page changes within it reuse the document.
 useEffect(()=>{
   if(native)return;
   let live=true;let task:PDFDocumentLoadingTask|undefined;
   const controller=new AbortController();setLoadError('');setLoaded(null);
   const timeout=setTimeout(()=>{if(live){live=false;controller.abort();void task?.destroy().catch(()=>{});setLoadError('Mở PDF quá thời gian. Hãy thử lại.');}},20000);
   (async()=>{const b=await getAsset(manifest,asset,false,controller.signal);if(!live)return;
    const bytes=new Uint8Array(await b.arrayBuffer());if(!live)return;
    const lib=await loadPdf();if(!live)return;
    task=lib.getDocument({data:bytes,isEvalSupported:false,disableFontFace:false,useSystemFonts:true,isOffscreenCanvasSupported:false,isImageDecoderSupported:false});
    const doc=await task.promise;if(live){clearTimeout(timeout);setLoaded({key,doc});}
   })().catch(e=>{if(live){clearTimeout(timeout);setLoadError(e instanceof Error?e.message:String(e));}});
   return()=>{live=false;clearTimeout(timeout);controller.abort();void task?.destroy().catch(()=>{});};
 },[key,retry,native]);
 // Render into an offscreen canvas, then replace the visible pixels in one operation.
 useEffect(()=>{
   if(native||!loaded||loaded.key!==key||size.w<1||size.h<1)return;
   let live=true;let render:RenderTask|undefined;let buffer:HTMLCanvasElement|undefined;
   setRenderError('');
   const timeout=setTimeout(()=>{if(live){live=false;render?.cancel();setRenderError('Trang PDF xử lý quá lâu. Hãy thử lại.');}},20000);
   (async()=>{
    const pdfPage=await loaded.doc.getPage(page-asset.pageFrom!+1);if(!live)return;
    const base=pdfPage.getViewport({scale:1});
    const fitScale=fit==='page'?Math.min(size.w/base.width,size.h/base.height):size.w/base.width;
    const viewport=pdfPage.getViewport({scale:Math.max(.05,Math.min(3,fitScale*zoom))});
    const dpr=Math.min(2,window.devicePixelRatio||1,Math.sqrt(8000000/(viewport.width*viewport.height)));
    buffer=document.createElement('canvas');buffer.width=Math.ceil(viewport.width*dpr);buffer.height=Math.ceil(viewport.height*dpr);
    const ctx=buffer.getContext('2d');if(!ctx)throw Error('Thiết bị không hỗ trợ canvas');
    render=pdfPage.render({canvasContext:ctx,viewport,transform:[dpr,0,0,dpr,0,0]});await render.promise;
    if(!live||!canvas.current)return;
    const c=canvas.current;c.width=buffer.width;c.height=buffer.height;c.style.width=viewport.width+'px';c.style.height=viewport.height+'px';
    const visible=c.getContext('2d');if(!visible)throw Error('Không mở được khung PDF');
    visible.drawImage(buffer,0,0);
    if(lastDrawn.current!==target){scroll.current?.scrollTo({top:0,left:0});lastDrawn.current=target;}
    setDrawn(target);clearTimeout(timeout);
    if(lastSeen.current!==target){lastSeen.current=target;seen.current(page);}
   })().catch(e=>{if(live){clearTimeout(timeout);setRenderError(e instanceof Error?e.message:String(e));}}).finally(()=>{if(buffer){buffer.width=0;buffer.height=0;}});
   return()=>{live=false;clearTimeout(timeout);render?.cancel();};
 },[loaded,key,target,page,size.w,size.h,fit,zoom,retry,native]);
 const error=loadError||renderError;
 useEffect(()=>{if(error&&!native)setNative(true);},[error,native]);
 const busy=!native&&drawn!==target&&!error;
 // A single horizontal swipe changes page only when the PDF cannot pan horizontally.
 // Pinch is committed once on release to avoid repeated expensive PDF renders.
 useEffect(()=>{const el=scroll.current;if(!el||native)return;let start:{x:number,y:number}|null=null,baseDistance=0,lastDistance=0,pinched=false;
  const distance=(t:TouchList)=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  const begin=(e:TouchEvent)=>{if(e.touches.length===2){baseDistance=distance(e.touches);lastDistance=baseDistance;pinched=true;start=null;}else if(e.touches.length===1&&!pinched){start={x:e.touches[0].clientX,y:e.touches[0].clientY};}};
  const move=(e:TouchEvent)=>{if(e.touches.length===2){if(!baseDistance){baseDistance=distance(e.touches);pinched=true;start=null;}lastDistance=distance(e.touches);if(e.cancelable)e.preventDefault();}};
  const end=(e:TouchEvent)=>{if(e.touches.length>0)return;if(pinched){const z=pdfGestureZoom(zoom,baseDistance,lastDistance);if(z!==zoom)setZoom(z);}else if(start&&e.changedTouches.length===1){const t=e.changedTouches[0];const next=pdfGesturePage(visiblePage,totalPages,t.clientX-start.x,t.clientY-start.y,el.scrollWidth>el.clientWidth+5);if(next!==visiblePage)goPage(next);}start=null;baseDistance=0;lastDistance=0;pinched=false;};
  const cancel=()=>{start=null;baseDistance=0;lastDistance=0;pinched=false;};
  el.addEventListener('touchstart',begin,{passive:true});el.addEventListener('touchmove',move,{passive:false});el.addEventListener('touchend',end);el.addEventListener('touchcancel',cancel);return()=>{el.removeEventListener('touchstart',begin);el.removeEventListener('touchmove',move);el.removeEventListener('touchend',end);el.removeEventListener('touchcancel',cancel);};
 },[native,visiblePage,totalPages,zoom,manifest.versionId,section]);
 const changeFit=()=>{setFit(v=>v==='page'?'width':'page');setZoom(1);};
 return <section ref={readerRef} className={'reader'+(focusMode?' reader-focus':'')} role={focusMode?'dialog':undefined} aria-modal={focusMode?true:undefined} aria-label={focusMode?'Chế độ đọc toàn màn hình':undefined}>
  <div className="toolbar reader-tools"><button ref={readButton} className="read-mode-button primary" onClick={toggleReading} aria-pressed={focusMode} title={focusMode?'Thoát chế độ đọc (Esc)':'Mở chế độ đọc toàn màn hình'}><span aria-hidden="true">{focusMode?'↙':'⛶'}</span> {focusMode?'Thoát đọc':'Đọc'}</button><button onClick={changeFit} aria-label="Đổi chế độ vừa trang">{fit==='page'?'Vừa trang':'Vừa ngang'}</button><div className="zoom-tools"><button onClick={()=>setZoom(v=>Math.max(.75,v-.25))} aria-label="Thu nhỏ">−</button><button onClick={()=>setZoom(1)} aria-label="Đặt lại độ phóng">{Math.round(zoom*100)}%</button><button onClick={()=>setZoom(v=>Math.min(2.5,v+.25))} aria-label="Phóng to">+</button></div><button onClick={()=>setNative(true)} disabled={native} aria-label="Mở PDF dự phòng">PDF ↗</button><button onClick={()=>setDark(v=>!v)} aria-pressed={dark}>{dark?'Giấy gốc':'Giấy tối'}</button></div>
  <div className="pdf-stage" ref={stage}><div className={'pdf-frame'+(!native?' pdf-touch-gestures':'')} ref={scroll}><canvas ref={canvas} aria-label="Trang PDF đang hiển thị" style={{visibility:drawn&&!native?'visible':'hidden',display:native?'none':'block'}} className={dark?'paper-dark':''}/>{native&&<div className="native-pdf panel"><h2>Mở PDF bằng trình đọc của thiết bị</h2><p>Trang {asset.pageFrom}–{asset.pageTo}. Có thể mở hoặc tải cụm PDF gốc ngay cả khi trình đọc tích hợp không tương thích.</p>{nativeBusy?<p role="status">Đang chuẩn bị PDF…</p>:nativeError?<p role="alert">{nativeError}</p>:nativeUrl?<div className="actions"><a className="primary native-link" href={nativeUrl} target="_blank" rel="noopener noreferrer">Mở PDF ↗</a><a className="native-link" href={nativeUrl} download={manifest.courseCode+'-ngay-'+manifest.dayNo+'-trang-'+asset.pageFrom+'.pdf'}>Tải PDF</a></div>:null}<button onClick={()=>{setNative(false);setLoadError('');setRenderError('');setDrawn('');setRetry(v=>v+1);}}>Thử trình đọc tích hợp</button>{nativeError&&<button onClick={()=>setRetry(v=>v+1)}>Tải lại PDF</button>}</div>}</div>
   {busy&&<div className="pdf-overlay" role="status">Đang mở trang {visiblePage}…</div>}
   {error&&!native&&<div className="pdf-overlay" role="alert">{error}<button onClick={()=>{setRenderError('');setLoadError('');setDrawn('');setRetry(v=>v+1);}}>Thử lại</button></div>}
  </div>
  <div className="reader-pager"><button disabled={visiblePage===1} onClick={()=>goPage(visiblePage-1)} aria-label="Trang trước">← Trước</button><label><select aria-label="Chọn trang PDF" value={visiblePage} onChange={e=>goPage(Number(e.target.value))}>{Array.from({length:totalPages},(_,i)=><option key={i} value={i+1}>{i+1}</option>)}</select> / {totalPages}</label><button className="primary" disabled={visiblePage===totalPages} onClick={()=>goPage(visiblePage+1)} aria-label="Trang sau">Tiếp →</button></div>
 </section>;
}
