import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {cloud} from './cloud';
import {db} from './db';
import {newUuid,timeoutSignal} from './compat';
import {blankNotes,validNotes,noteAck,noteKey,sameNotes,type NoteCache} from './note-domain';
import editor from './note-canvas.html?raw';
import './note-workspace.css';
type View={note:boolean,library:boolean,max:boolean};
const closed:View={note:false,library:false,max:false};
export function useNoteWorkspace(account:string){
 const frame=useRef<HTMLIFrameElement>(null),shell=useRef<HTMLDivElement>(null),[view,setView]=useState<View>(closed),[width,setWidth]=useState(40),[dragging,setDragging]=useState(false),[status,setStatus]=useState('Đang tải vở ghi…'),[loading,setLoading]=useState(false);
 const viewRef=useRef(closed),cached=useRef<NoteCache>({payload:blankNotes(),base:null,dirty:false,write:null}),ready=useRef(false),frameReady=useRef(false),wantOpen=useRef(false),alive=useRef(true),busy=useRef(false),blocked=useRef(false),writes=useRef<Promise<unknown>>(Promise.resolve()),timer=useRef<number>(),lastStatus=useRef(status);
 const requestedSave=useRef(0),savedSave=useRef(0);
 const isCloud=!!cloud&&account!=='local-preview';
 function send(type:string,extra:Record<string,unknown>={}){frame.current?.contentWindow?.postMessage({type,...extra},'*');}
 function report(s:string,failed=false){if(!failed&&savedSave.current<requestedSave.current)s='Đang lưu…';lastStatus.current=s;if(alive.current)setStatus(s);if(frameReady.current)send('note:status',{status:s,saveId:savedSave.current,failed});}
 function publish(){if(!ready.current||!frameReady.current)return;send('note:init',{payload:cached.current.payload});send('note:status',{status:lastStatus.current,saveId:savedSave.current});if(wantOpen.current){wantOpen.current=false;send('note:toggle');}if(alive.current)setLoading(false);}
 function saveCache(next:NoteCache){cached.current=next;const snapshot=JSON.parse(JSON.stringify(next)) as NoteCache;const task=writes.current.catch(()=>{}).then(()=>db.meta.put({key:noteKey(account),value:snapshot}));writes.current=task;void task.catch(()=>report('Chưa lưu được trên thiết bị',true));return task;}
 function schedule(){window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>void flush(),600);}
 async function flush(){
  if(!isCloud||!cloud||!ready.current||busy.current||blocked.current||!cached.current.dirty)return;
  if(!navigator.onLine){report('Offline · chờ đồng bộ');return;}
  busy.current=true;
  try{
   await writes.current;
   const snapshot=cached.current;if(!snapshot.write||!snapshot.dirty)return;
   const query=cloud.from('note_workspaces'),record={revision:snapshot.write,payload:snapshot.payload,updated_at:new Date().toISOString()};
   const result=snapshot.base===null?await query.insert({user_id:account,...record}).select('revision').abortSignal(timeoutSignal(15000)).maybeSingle():await query.update(record).eq('user_id',account).eq('revision',snapshot.base).select('revision').abortSignal(timeoutSignal(15000)).maybeSingle();
   if(result.error||result.data?.revision!==snapshot.write){
    const check=await cloud.from('note_workspaces').select('revision').eq('user_id',account).abortSignal(timeoutSignal(10000)).maybeSingle();
    if(check.error)throw check.error;
    if(check.data?.revision!==snapshot.write){
     if((check.data?.revision??null)!==snapshot.base){blocked.current=true;report('Xung đột · giữ bản cục bộ');return;}
     throw result.error??Error('Chưa lưu được vở ghi');
    }
   }
   const next=noteAck(cached.current,snapshot.write);await saveCache(next);report(next.dirty?'Đang lưu…':'Đã đồng bộ');
  }catch{report('Đã lưu cục bộ · chờ đồng bộ');}
  finally{busy.current=false;if(cached.current.dirty&&!blocked.current&&navigator.onLine&&alive.current){window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>void flush(),5000);}}
 }
 async function load(){
  try{const row=await db.meta.get(noteKey(account)),v=row?.value as NoteCache|undefined;if(v&&validNotes(v.payload))cached.current=v;}catch{report('Chưa đọc được bộ nhớ cục bộ');}
  if(!alive.current)return;
  if(isCloud&&cloud&&navigator.onLine&&!cached.current.dirty){
   try{const remote=await cloud.from('note_workspaces').select('revision,payload').eq('user_id',account).abortSignal(timeoutSignal(12000)).maybeSingle();if(remote.error)throw remote.error;
    if(remote.data){if(!validNotes(remote.data.payload))throw Error('Dữ liệu note không hợp lệ');await saveCache({payload:remote.data.payload,base:remote.data.revision,dirty:false,write:null});}
    report('Đã đồng bộ');
   }catch{report('Offline · bản cục bộ');}
  }else report(isCloud?(cached.current.dirty?'Chờ đồng bộ':'Offline · bản cục bộ'):'Đã lưu cục bộ');
  if(!alive.current)return;ready.current=true;publish();if(cached.current.dirty)void flush();
 }
 async function refreshAndOpen(){
  if(!cloud||!isCloud||!navigator.onLine||cached.current.dirty||busy.current){send('note:toggle');return;}
  busy.current=true;setLoading(true);
  try{const r=await cloud.from('note_workspaces').select('revision,payload').eq('user_id',account).abortSignal(timeoutSignal(7000)).maybeSingle();
   if(r.error)throw r.error;
   if(r.data&&r.data.revision!==cached.current.base&&!cached.current.dirty&&validNotes(r.data.payload)){await saveCache({payload:r.data.payload,base:r.data.revision,dirty:false,write:null});send('note:init',{payload:cached.current.payload});}
   report('Đã đồng bộ');
  }catch{report('Bản cục bộ · chưa đồng bộ');}
  finally{busy.current=false;if(alive.current){setLoading(false);send('note:toggle');}}
 }
 function toggle(){if(!ready.current||!frameReady.current){wantOpen.current=!wantOpen.current;setLoading(wantOpen.current);return;}if(!viewRef.current.note&&!viewRef.current.library){if(!busy.current)void refreshAndOpen();else if(cached.current.dirty)send('note:toggle');}else send('note:toggle');}
 useEffect(()=>{
  alive.current=true;
  const onMessage=(e:MessageEvent)=>{if(e.source!==frame.current?.contentWindow||!e.data||typeof e.data!=='object')return;const m=e.data;
   if(m.type==='note:ready'){if(!frameReady.current){frameReady.current=true;publish();}return;}
   if(!ready.current||!frameReady.current)return;
   if(m.type==='note:view'){const v={note:m.note===true,library:m.library===true,max:m.note===true&&m.max===true};viewRef.current=v;setView(v);if(!v.note&&!v.library)void flush();return;}
   if(m.type==='note:save'){
    const saveId=Number.isSafeInteger(m.saveId)&&m.saveId>0?m.saveId:0;requestedSave.current=Math.max(requestedSave.current,saveId);
    if(!validNotes(m.payload)){report('Note quá lớn hoặc không hợp lệ · chưa lưu',true);return;}
    const acknowledged=()=>{savedSave.current=Math.max(savedSave.current,saveId);report(blocked.current?'Xung đột · giữ bản cục bộ':isCloud?(cached.current.dirty?'Đã lưu cục bộ · chờ đồng bộ':'Đã đồng bộ'):'Đã lưu cục bộ');if(isCloud&&cached.current.dirty)schedule();};
    if(sameNotes(cached.current.payload,m.payload)){void writes.current.then(acknowledged).catch(()=>report('Chưa lưu được trên thiết bị',true));return;}
    const next={payload:m.payload,base:cached.current.base,dirty:isCloud,write:isCloud?newUuid():null};
    report('Đang lưu…');void saveCache(next).then(acknowledged).catch(()=>{});
   }
  };
  const outside=(e:PointerEvent)=>{if(viewRef.current.library&&!viewRef.current.note&&!(e.target instanceof Element&&e.target.closest('.notes-launch,.notes-host')))send('note:close-library');};
  const resume=()=>{if(cached.current.dirty)void flush();};
  window.addEventListener('message',onMessage);window.addEventListener('pointerdown',outside);window.addEventListener('online',resume);window.addEventListener('focus',resume);document.addEventListener('visibilitychange',resume);void load();send('note:hello');
  return()=>{alive.current=false;window.clearTimeout(timer.current);window.removeEventListener('message',onMessage);window.removeEventListener('pointerdown',outside);window.removeEventListener('online',resume);window.removeEventListener('focus',resume);document.removeEventListener('visibilitychange',resume);};
 },[account]);
 const open=view.note||view.library;
 return {view,width,shell,status,loading,toggle,style:{'--note-share':width+'%'} as CSSProperties,
  launch:<button className={'notes-launch'+(open?' active':'')} aria-label="Vở ghi cá nhân" aria-expanded={open} title={'Vở ghi · '+status} onClick={toggle}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M3 7h4M3 12h4M3 17h4M12 8h4M12 12h4"/></svg></button>,
  panel:<>{view.note&&!view.max&&<div className="notes-splitter" role="separator" aria-label="Độ rộng vở ghi" aria-orientation="vertical" aria-valuenow={width} aria-valuemin={25} aria-valuemax={75} tabIndex={0} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setWidth(v=>Math.max(25,Math.min(75,v+(e.key==='ArrowLeft'?5:-5))));}}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setDragging(true);}} onPointerMove={e=>{if(!e.currentTarget.hasPointerCapture(e.pointerId)||!shell.current)return;const r=shell.current.getBoundingClientRect();setWidth(Math.max(25,Math.min(75,(r.right-e.clientX)/r.width*100)));}} onPointerUp={()=>{setDragging(false);send('note:fit');}} onPointerCancel={()=>setDragging(false)} onLostPointerCapture={()=>setDragging(false)}/>}
  <div className={'notes-host '+(view.note?'notes-pane':view.library?'notes-library':'notes-hidden')+(dragging?' notes-dragging':'')}><iframe ref={frame} title="Vở ghi cá nhân" sandbox="allow-scripts" srcDoc={editor} onLoad={()=>send('note:hello')}/></div>{loading&&<div className="notes-loading" role="status">{status}</div>}</>};
}
