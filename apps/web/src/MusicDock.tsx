import {useEffect,useRef,useState} from 'react';
import {cloud} from './cloud';
import {useStudyPreferences} from './StudyPreferences';
import {trackFromLink,trackKey,playlistSource,nextAudioIndex,directAudioUrl,privateMusicBucket,validMusicPath,musicFileTitle,moveTrack,validVideoId,playingTrack,type Playlist,type Track} from './music-domain';
import {timeoutSignal,newUuid} from './compat';
type Player={destroy:()=>void,pauseVideo:()=>void,playVideo:()=>void,loadPlaylist:(ids:string[],index:number,startSeconds:number)=>void,setLoop:(loop:boolean)=>void,setVolume:(v:number)=>void,nextVideo:()=>void,previousVideo:()=>void,getPlaylistIndex:()=>number,playVideoAt:(index:number)=>void};
type YTApi={Player:new(el:HTMLElement,options:{events:{onReady:(e:{target:Player})=>void,onStateChange:(e:{target:Player,data:number})=>void,onError:(e:{target:Player,data:number})=>void,onAutoplayBlocked:()=>void}})=>Player};
type YTWindow=Window&{YT?:YTApi,onYouTubeIframeAPIReady?:()=>void};
let loadingApi:Promise<YTApi>|undefined;
function youtubeAPI():Promise<YTApi>{
 const w=window as YTWindow;if(w.YT?.Player)return Promise.resolve(w.YT);if(loadingApi)return loadingApi;
 loadingApi=new Promise<YTApi>((resolve,reject)=>{const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.async=true;script.referrerPolicy='strict-origin-when-cross-origin';
  const prior=w.onYouTubeIframeAPIReady;let settled=false;
  const finish=(err?:Error)=>{if(settled)return;settled=true;clearTimeout(timeout);w.onYouTubeIframeAPIReady=prior;if(err){script.remove();reject(err);}else resolve(w.YT!);};
  w.onYouTubeIframeAPIReady=()=>{try{prior?.();}finally{if(w.YT?.Player)finish();else finish(Error('YouTube chưa sẵn sàng'));}};
  const timeout=window.setTimeout(()=>finish(Error('Không tải được trình phát YouTube')),15000);
  script.onerror=()=>finish(Error('Không kết nối được YouTube'));document.head.appendChild(script);
 }).catch(e=>{loadingApi=undefined;throw e;});return loadingApi;
}
function concealed(){return document.hidden||!!document.querySelector('.reader-focus,.comic-focus');}
function visibleVideo(el:HTMLElement|null){if(!el)return false;const r=el.getBoundingClientRect();const dock=el.closest('.music-dock')?.getBoundingClientRect();return r.width>=200&&r.height>=200&&r.top>=0&&r.left>=0&&r.bottom<=window.innerHeight+1&&r.right<=window.innerWidth+1&&(!dock||(r.top>=dock.top-1&&r.bottom<=dock.bottom+1&&r.left>=dock.left-1&&r.right<=dock.right+1));}
export default function MusicDock({account,online,close,expanded,setExpanded}:{account:string,online:boolean,close:()=>void,expanded:boolean,setExpanded:(value:boolean)=>void}){
 const prefs=useStudyPreferences(),[lists,setLists]=useState<Playlist[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[status,setStatus]=useState(''),[name,setName]=useState(''),[link,setLink]=useState(''),[title,setTitle]=useState(''),[rename,setRename]=useState(''),[queue,setQueue]=useState<{ids:string[],index:number,playlist:string}|null>(null),[activeIndex,setActiveIndex]=useState(-1);
 const [audioQueue,setAudioQueue]=useState<{tracks:Track[],playlist:string,index:number}|null>(null);
 const audioQueueRef=useRef<typeof audioQueue>(null),audioRef=useRef<HTMLAudioElement>(null),audioGeneration=useRef(0);
 const [files,setFiles]=useState<File[]>([]),[uploadStep,setUploadStep]=useState(''),[permission,setPermission]=useState(false),fileInput=useRef<HTMLInputElement>(null),uploadLock=useRef(false),signed=useRef(new Map<string,{url:string,expires:number}>());
 const [tab,setTab]=useState<'playlist'|'manage'>('playlist'),[playing,setPlaying]=useState(false),[loaded,setLoaded]=useState(false),[showVolume,setShowVolume]=useState(false);
 const host=useRef<HTMLDivElement>(null),player=useRef<Player|null>(null),ready=useRef(false),latest=useRef(prefs.values),live=useRef(true);latest.current=prefs.values;
 const selected=lists.find(p=>p.id===prefs.values.music_playlist)??lists[0];
 const enabled=!!cloud&&account!=='local-preview'&&online;
 function cachedUrl(path:string){const v=signed.current.get(path);return v&&v.expires>Date.now()+120000?v.url:undefined;}
 async function resolveStored(path:string){if(!cloud||!validMusicPath(path)||!path.startsWith(account+'/'))throw Error('Không có quyền mở bài nhạc này.');const cached=cachedUrl(path);if(cached)return cached;const r=await cloud.storage.from(privateMusicBucket).createSignedUrl(path,3600);if(r.error||!r.data?.signedUrl)throw Error('Không mở được MP3 riêng tư.');signed.current.set(path,{url:r.data.signedUrl,expires:Date.now()+3600000});return r.data.signedUrl;}
 useEffect(()=>{if(!enabled||!selected)return;const preload=()=>{for(const t of selected.tracks)if(t.storagePath&&!cachedUrl(t.storagePath))void resolveStored(t.storagePath).catch(()=>{});};preload();const timer=window.setInterval(preload,300000);return()=>clearInterval(timer);},[enabled,selected?.id,selected?.revision]);
 async function refresh(){if(!cloud||!navigator.onLine)return;setError('');try{const r=await cloud.from('study_music_playlists').select('id,name,tracks,revision').eq('user_id',account).order('created_at').limit(100).abortSignal(timeoutSignal(12000));if(r.error)throw r.error;if(live.current){setLists((r.data??[]).filter(x=>Array.isArray(x.tracks)) as Playlist[]);setLoaded(true);}}catch(e){if(live.current)setError('Không tải được playlist: '+String((e as {message?:string})?.message??e));}}
 useEffect(()=>{live.current=true;void refresh();const f=()=>void refresh();window.addEventListener('focus',f);window.addEventListener('online',f);return()=>{live.current=false;window.removeEventListener('focus',f);window.removeEventListener('online',f);};},[account]);
 useEffect(()=>{setRename(selected?.name??'');},[selected?.id,selected?.name]);
 async function mutate(fn:()=>Promise<void>){if(busy||!enabled)return;setBusy(true);setError('');try{await fn();await refresh();}catch(e){await refresh();setError(String((e as {message?:string})?.message??e));}finally{setBusy(false);}}
 function stopAudio(){audioGeneration.current++;audioQueueRef.current=null;setAudioQueue(null);const a=audioRef.current;if(a){a.pause();a.removeAttribute('src');a.load();}}
 function choose(id:string){stopAudio();setQueue(null);setPlaying(false);setActiveIndex(-1);prefs.set('music_playlist',id);setStatus('');}
 function create(){const n=name.trim();if(!n)return;void mutate(async()=>{const r=await cloud!.from('study_music_playlists').insert({user_id:account,name:n,tracks:[]}).select('id').single();if(r.error)throw r.error;setName('');choose(r.data.id);setExpanded(true);setTab('manage');});}
 async function importDefault(){if(!enabled||busy||uploadLock.current||!permission||!files.length)return;if(files.length>10||files.some(f=>!f.name.toLowerCase().endsWith('.mp3')||f.size<1||f.size>10485760)){setError('Chọn tối đa 10 file MP3, mỗi file không quá 10 MB.');return;}uploadLock.current=true;setBusy(true);setError('');const tracks:Track[]=[];const playlistId=newUuid();try{const ordered=[...files].sort((a,b)=>a.name.localeCompare(b.name,'vi',{numeric:true}));for(let i=0;i<ordered.length;i++){const f=ordered[i],path=account+'/'+newUuid()+'.mp3';setUploadStep('Đang tải bài '+(i+1)+'/'+ordered.length+'…');const r=await cloud!.storage.from(privateMusicBucket).upload(path,f,{contentType:'audio/mpeg',upsert:false});if(r.error)throw r.error;tracks.push({storagePath:path,title:musicFileTitle(f.name)});}const r=await cloud!.from('study_music_playlists').insert({id:playlistId,user_id:account,name:'Playlist mặc định',tracks}).select('id').single();if(r.error)throw r.error;choose(r.data.id);prefs.set('music_loop',true);setFiles([]);setPermission(false);if(fileInput.current)fileInput.current.value='';setTab('playlist');setStatus('Đã lưu playlist mặc định · bấm Phát để nghe');await refresh();}catch(e){setError('Nhập MP3 chưa hoàn tất: '+String((e as {message?:string})?.message??e)+'. Tệp đã tải có thể vẫn nằm trong kho riêng tư; không ghi đè playlist cũ.');}finally{uploadLock.current=false;setBusy(false);setUploadStep('');}}
 function edit(p:Playlist,patch:{name?:string,tracks?:Track[]},onSaved?:()=>void){void mutate(async()=>{const r=await cloud!.from('study_music_playlists').update({...patch,revision:p.revision+1}).eq('user_id',account).eq('id',p.id).eq('revision',p.revision).select('id').maybeSingle();if(r.error)throw r.error;if(!r.data)throw Error('Playlist đã thay đổi ở thiết bị khác. Đã tải lại, hãy thử lại.');if(patch.tracks&&(queue?.playlist===p.id||audioQueueRef.current?.playlist===p.id)){stopAudio();setQueue(null);setPlaying(false);setActiveIndex(-1);setStatus('Playlist đã đổi. Bấm Phát để nghe danh sách mới.');}onSaved?.();});}
 function add(){if(!selected)return;const track=trackFromLink(link,title);if(!track){setError('Dán link video YouTube hoặc link HTTPS trực tiếp đến tệp MP3, M4A, OGG, WAV…');return;}if(selected.tracks.length>=100){setError('Tối đa 100 bài/playlist.');return;}if(selected.tracks.some(t=>trackKey(t)===trackKey(track))){setError('Bài này đã có trong playlist.');return;}if(playlistSource([...selected.tracks,track])==='mixed'){setError('Hãy tạo playlist riêng cho nhạc audio trực tiếp và YouTube.');return;}edit(selected,{tracks:[...selected.tracks,track]},()=>{setLink('');setTitle('');});}
 function remove(p:Playlist){if(!confirm('Xóa playlist "'+p.name+'"?'))return;void mutate(async()=>{const r=await cloud!.from('study_music_playlists').delete().eq('user_id',account).eq('id',p.id).eq('revision',p.revision).select('id').maybeSingle();if(r.error)throw r.error;if(!r.data)throw Error('Playlist đã đổi trên thiết bị khác.');stopAudio();setQueue(null);setPlaying(false);setActiveIndex(-1);prefs.set('music_playlist',null);});}
 function startAudio(list:{tracks:Track[],playlist:string,index:number},index:number){
  const a=audioRef.current,t=list.tracks[index];if(!a||!t)return;const direct=t.audioUrl&&directAudioUrl(t.audioUrl),stored=t.storagePath;
  if(!direct&&!stored)return;
  const generation=++audioGeneration.current;player.current?.pauseVideo();setQueue(null);
  const next={...list,index};audioQueueRef.current=next;setAudioQueue(next);setActiveIndex(index);setPlaying(false);a.pause();a.removeAttribute('src');a.load();setStatus('Đang tải nhạc…');
  const start=(url:string)=>{if(audioGeneration.current!==generation)return;a.src=url;a.volume=latest.current.music_volume/100;void a.play().catch(()=>{if(audioGeneration.current===generation){setPlaying(false);setStatus('Chạm Phát lần nữa để bật tiếng.');}});};
  const url=direct||(stored?cachedUrl(stored):undefined);if(url){start(url);return;}if(stored)void resolveStored(stored).then(start).catch(e=>{if(audioGeneration.current===generation)setStatus(String(e));});
 }
 function shiftAudio(delta:number){const q=audioQueueRef.current;if(!q)return;const next=nextAudioIndex(q.index,q.tracks.length,delta,latest.current.music_loop);if(next!==null)startAudio(q,next);}
 function audioEnded(){const q=audioQueueRef.current;if(!q)return;const next=nextAudioIndex(q.index,q.tracks.length,1,latest.current.music_loop);if(next!==null)startAudio(q,next);else{setPlaying(false);setStatus('Kết thúc playlist');}}
 function play(index=0){if(!online||!selected||!selected.tracks.length||index<0||index>=selected.tracks.length)return;
  const source=playlistSource(selected.tracks);
  if(source==='audio'){startAudio({tracks:[...selected.tracks],playlist:selected.id,index},index);return;}
  if(source!=='youtube'||concealed())return;const ids=selected.tracks.map(t=>t.videoId).filter((id):id is string=>typeof id==='string');if(ids.length!==selected.tracks.length||!ids.every(validVideoId))return;
  stopAudio();if(queue?.playlist===selected.id&&ready.current&&queue.ids.join(',')===ids.join(',')){player.current?.playVideoAt(index);return;}setPlaying(false);setStatus('Đang mở YouTube…');setQueue({ids,index,playlist:selected.id});setActiveIndex(index);}
 function applyVolume(){if(audioRef.current)audioRef.current.volume=latest.current.music_volume/100;if(ready.current)player.current?.setVolume(latest.current.music_volume);}
 useEffect(()=>{applyVolume();if(ready.current)player.current?.setLoop(prefs.values.music_loop);},[prefs.values.music_volume,prefs.values.music_loop]);
 useEffect(()=>{const a=audioRef.current;return()=>{audioGeneration.current++;audioQueueRef.current=null;if(a){a.pause();a.removeAttribute('src');a.load();}};},[]);
 useEffect(()=>{if(!queue||!host.current)return;let active=true;ready.current=false;
  const el=host.current;el.replaceChildren();
  const iframe=document.createElement('iframe');iframe.title='Trình phát nhạc YouTube';iframe.width='100%';iframe.height='200';iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';
  iframe.src='https://www.youtube.com/embed/'+queue.ids[queue.index]+'?enablejsapi=1&playsinline=1&controls=1&origin='+encodeURIComponent(location.origin);el.appendChild(iframe);
  void youtubeAPI().then(api=>{if(!active)return;player.current=new api.Player(iframe,{events:{
   onReady:e=>{if(!active)return;player.current=e.target;ready.current=true;applyVolume();e.target.setLoop(latest.current.music_loop);if(!concealed()&&navigator.onLine&&visibleVideo(el))e.target.loadPlaylist(queue.ids,queue.index,0);else setStatus('Bấm Phát khi đang mở trình phát.');},
   onStateChange:e=>{if(!active)return;if(e.data===1){if(concealed()||!navigator.onLine||!visibleVideo(el)){e.target.pauseVideo();return;}setPlaying(true);setStatus('Đang phát');const i=e.target.getPlaylistIndex();if(i>=0)setActiveIndex(i);}else if(e.data===2||e.data===0||e.data===-1){setPlaying(false);setStatus(e.data===0?'Kết thúc bài':'Đã tạm dừng');}else if(e.data===3)setStatus('Đang tải nhạc…');},
   onError:e=>{if(active){setPlaying(false);setStatus('Không phát được bài này ('+e.data+'). Thử bài khác.');}},
   onAutoplayBlocked:()=>{if(active){setPlaying(false);setStatus('Bấm Play trên video để bắt đầu.');}}
  }});}).catch(e=>{if(active)setStatus(String(e));});
  const pauseIfHidden=()=>{if(concealed()||!navigator.onLine||!visibleVideo(el))player.current?.pauseVideo();};
  const check=window.setInterval(pauseIfHidden,350);document.addEventListener('visibilitychange',pauseIfHidden);window.addEventListener('offline',pauseIfHidden);
  const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{if(entries.some(e=>e.intersectionRatio<.99))player.current?.pauseVideo();},{threshold:[.99,1]}):null;observer?.observe(el);
  return()=>{active=false;ready.current=false;observer?.disconnect();clearInterval(check);document.removeEventListener('visibilitychange',pauseIfHidden);window.removeEventListener('offline',pauseIfHidden);try{player.current?.destroy();}catch{}player.current=null;el.replaceChildren();};
 },[queue]);
 const tracks=selected?.tracks??[],current=audioQueue?.tracks[audioQueue.index]??playingTrack(lists,queue,activeIndex),activePlaylist=audioQueue?.playlist??queue?.playlist;
 const canPlay=online&&(!!queue||!!audioQueue||tracks.length>0);
 function togglePlay(){if(!canPlay)return;const a=audioRef.current;if(audioQueueRef.current&&a){if(!a.paused)a.pause();else if(!a.getAttribute('src')||a.error){const q=audioQueueRef.current;const t=q.tracks[q.index];if(t?.storagePath)signed.current.delete(t.storagePath);startAudio(q,q.index);}else void a.play().catch(()=>setStatus('Không phát được audio. Kiểm tra kết nối hoặc thử bài khác.'));return;}if(concealed())return;if(queue&&ready.current){if(playing)player.current?.pauseVideo();else player.current?.playVideo();}else play();}
 function openTab(next:'playlist'|'manage'){setTab(next);setExpanded(true);}
 function collapse(){setExpanded(false);setShowVolume(false);}
 useEffect(()=>{if(!expanded)setShowVolume(false);},[expanded]);
 const stateLabel=!online?'Ngoại tuyến':playing?'Đang phát':status||(!loaded&&enabled?'Đang tải playlist…':lists.length?'Sẵn sàng':'Chưa có playlist');
 return <aside className={'music-dock '+(expanded?'music-expanded':'music-compact')+(queue?' music-has-video':'')+(!expanded&&!queue?' music-vinyl-only':'')+(!expanded&&queue?' music-vinyl-youtube':'')} aria-label="Nhạc nền">
 <audio ref={audioRef} preload="none" onPlaying={()=>{if(audioQueueRef.current){setPlaying(true);setStatus('Đang phát');}}} onPause={()=>{if(audioQueueRef.current){setPlaying(false);setStatus('Đã tạm dừng');}}} onEnded={audioEnded} onError={()=>{if(audioQueueRef.current){setPlaying(false);setStatus('Không phát được audio. Kiểm tra link.');}}}/>
 {!expanded&&<button className="music-vinyl-button" aria-label={'Mở trình phát nhạc · '+(playing?'đang phát':'tạm dừng')} title={(current?.title??selected?.name??'Nhạc nền')+' · Mở rộng'} onClick={()=>setExpanded(true)}><span className={'music-vinyl'+(playing?' music-vinyl-spinning':'')} aria-hidden="true"><span className="music-vinyl-label">♫</span></span><span className="music-vinyl-arrow" aria-hidden="true">‹</span><span className={'music-vinyl-dot'+(playing?' music-vinyl-dot-on':'')} aria-hidden="true"/></button>}
 <div className="music-top">
  <span className="music-mark" aria-hidden="true">♫</span>
  <div className="music-now"><strong title={current?.title??selected?.name??'Nhạc nền'}>{current?.title??selected?.name??'Nhạc nền'}</strong><small role="status" className={playing?'music-playing':''}>{stateLabel}</small></div>
  <button className="music-collapse" aria-label={expanded?'Thu gọn nhạc (vẫn phát)':'Mở rộng nhạc'} aria-expanded={expanded} title={expanded?'Thu gọn · vẫn phát nhạc':'Mở rộng'} onClick={()=>expanded?collapse():setExpanded(true)}>{expanded?'− Thu gọn':'+ Mở rộng'}</button>
  <button className="music-icon" onClick={close} title="Đóng và dừng nhạc" aria-label="Đóng và dừng nhạc">×</button>
 </div>
 {queue&&<div className="music-video" ref={host}/>}
 <div className="music-quick">
  <div className="music-transport">
   <button className="music-icon" aria-label="Bài trước" title="Bài trước" disabled={(!queue&&!audioQueue)||!online} onClick={()=>audioQueueRef.current?shiftAudio(-1):player.current?.previousVideo()}>‹</button>
   <button className="music-play" aria-label={playing?'Tạm dừng':'Phát nhạc'} title={playing?'Tạm dừng':'Phát nhạc'} disabled={!canPlay} onClick={togglePlay}>{playing?'Ⅱ':'▶'}</button>
   <button className="music-icon" aria-label="Bài tiếp theo" title="Bài tiếp theo" disabled={(!queue&&!audioQueue)||!online} onClick={()=>audioQueueRef.current?shiftAudio(1):player.current?.nextVideo()}>›</button>
   <button className={'music-icon'+(prefs.values.music_loop?' music-on':'')} aria-label="Lặp playlist" aria-pressed={prefs.values.music_loop} title="Lặp playlist" onClick={()=>prefs.set('music_loop',!prefs.values.music_loop)}>↻</button>
  </div>
  <button className="music-volume-toggle" aria-expanded={showVolume||expanded} title="Âm lượng" aria-label="Điều chỉnh âm lượng" disabled={expanded} onClick={()=>setShowVolume(v=>!v)}><span aria-hidden="true">{prefs.values.music_volume===0?'◌':'♪'}</span> {prefs.values.music_volume}%</button>
  {(!queue||expanded)&&(!lists.length&&loaded?<button className="music-shortcut" onClick={()=>openTab('manage')}>+ Playlist</button>:<button className="music-shortcut" onClick={()=>openTab('playlist')}>Playlist <span aria-hidden="true">›</span></button>)}
 </div>
 {(showVolume||expanded)&&<label className="music-volume"><span>Âm lượng <b>{prefs.values.music_volume}%</b></span><input aria-label="Âm lượng nhạc nền" type="range" min="0" max="100" value={prefs.values.music_volume} onChange={e=>prefs.set('music_volume',Number(e.target.value))}/></label>}
 {expanded&&<div className="music-controls">
  <div className="music-tabs" role="group" aria-label="Điều khiển playlist"><button aria-pressed={tab==='playlist'} onClick={()=>setTab('playlist')}>Danh sách</button><button aria-pressed={tab==='manage'} onClick={()=>setTab('manage')}>Quản lý</button></div>
  {!online&&<small className="music-hint">Nhạc từ link cần mạng. Bạn vẫn có thể học offline.</small>}
  {lists.length>0&&<label className="music-picker"><span>Playlist {playlistSource(tracks)==='audio'?'· Audio trực tiếp':playlistSource(tracks)==='youtube'?'· YouTube':''}</span><select aria-label="Chọn playlist nhạc" value={selected?.id??''} onChange={e=>choose(e.target.value)} disabled={busy}>{lists.map(p=><option key={p.id} value={p.id}>{p.name} · {p.tracks.length} bài</option>)}</select></label>}
  {tab==='playlist'?<div className="music-content">
   {!lists.length?<div className="music-empty"><span aria-hidden="true">♫</span><strong>{loaded?'Chưa có playlist':'Đang tải playlist…'}</strong><small>Tạo playlist hoặc nhập các file MP3 để nghe không cần video.</small><button className="primary" onClick={()=>setTab('manage')}>+ Tạo playlist</button></div>:<>
    <div className="music-section-heading"><strong>{tracks.length} bài nhạc</strong><button className="quiet" onClick={()=>setTab('manage')}>+ Thêm bài</button></div>
    {!tracks.length&&<p className="music-hint">Playlist còn trống. Thêm link YouTube hoặc audio trực tiếp để bắt đầu.</p>}
    <div className="music-tracks">{tracks.map((t,i)=><button key={trackKey(t)} className={'music-song'+(activePlaylist===selected?.id&&current&&trackKey(current)===trackKey(t)?' music-song-active':'')} title={t.title} disabled={!online} onClick={()=>play(i)}><span className="music-song-number">{String(i+1).padStart(2,'0')}</span><span className="music-song-title">{t.title}</span><span aria-hidden="true">▶</span></button>)}</div>
   </>}
  </div>:<div className="music-content">
   <form className="music-form-block" onSubmit={e=>{e.preventDefault();void importDefault();}}><label>Nhập playlist mặc định từ MP3<input ref={fileInput} type="file" accept=".mp3,audio/mpeg" multiple disabled={!enabled||busy} onChange={e=>setFiles(Array.from(e.target.files??[]))}/></label><small>{files.length?files.length+' bài · '+(files.reduce((n,f)=>n+f.size,0)/1048576).toFixed(1)+' MB':'Chọn cùng lúc các file MP3. Tối đa 10 bài, 10 MB/bài.'}</small><label><input type="checkbox" checked={permission} disabled={busy} onChange={e=>setPermission(e.target.checked)}/> Tôi có quyền lưu và nghe các tệp này trong tài khoản riêng.</label><button className="primary" disabled={!enabled||busy||!permission||!files.length} type="submit">{uploadStep||'Tải MP3 và đặt mặc định'}</button><small className="music-hint">Lưu riêng trên Supabase, đồng bộ tài khoản; không có khung video. Xóa playlist không tự xóa tệp trong kho.</small></form><form className="music-form-block" onSubmit={e=>{e.preventDefault();create();}}><label>Tạo playlist<div className="music-form"><input aria-label="Tên playlist mới" placeholder="VD: Lofi học tập" maxLength={100} value={name} onChange={e=>setName(e.target.value)}/><button className="primary" disabled={!enabled||busy||!name.trim()} type="submit">Tạo</button></div></label></form>
   {selected&&<>
    <form className="music-form-block" onSubmit={e=>{e.preventDefault();add();}}><label>Thêm nhạc<input aria-label="Link YouTube hoặc audio trực tiếp" placeholder="YouTube hoặc link MP3 HTTPS" value={link} maxLength={2048} onChange={e=>setLink(e.target.value)}/></label><input aria-label="Tên bài nhạc" placeholder="Tên bài (không bắt buộc)" maxLength={100} value={title} onChange={e=>setTitle(e.target.value)}/><button className="primary" disabled={!enabled||busy||!link.trim()} type="submit">+ Thêm bài</button><small className="music-hint">Dùng link audio HTTPS bạn có quyền nghe/chia sẻ để thu gọn chỉ còn đĩa xoay. YouTube cần hiển thị video. Mỗi playlist dùng một loại nguồn.</small></form>
    <div className="music-section-heading"><strong>Sắp xếp · {tracks.length} bài</strong></div>
    <div className="music-tracks">{tracks.map((t,i)=><div key={trackKey(t)} className="music-track"><span className="music-song-title" title={t.title}>{i+1}. {t.title}</span><button aria-label={'Đưa '+t.title+' lên'} title="Lên" disabled={busy||!enabled||i===0} onClick={()=>edit(selected,{tracks:moveTrack(tracks,i,-1)})}>↑</button><button aria-label={'Đưa '+t.title+' xuống'} title="Xuống" disabled={busy||!enabled||i===tracks.length-1} onClick={()=>edit(selected,{tracks:moveTrack(tracks,i,1)})}>↓</button><button className="music-delete" aria-label={'Xóa '+t.title} title="Xóa bài" disabled={busy||!enabled} onClick={()=>edit(selected,{tracks:tracks.filter((_,j)=>j!==i)})}>×</button></div>)}</div>
    <form className="music-form-block" onSubmit={e=>{e.preventDefault();if(rename.trim())edit(selected,{name:rename.trim()});}}><label>Đổi tên playlist<div className="music-form"><input aria-label="Đổi tên playlist" maxLength={100} value={rename} onChange={e=>setRename(e.target.value)}/><button disabled={!enabled||busy||!rename.trim()||rename.trim()===selected.name} type="submit">Lưu</button></div></label></form>
    <button className="music-danger" disabled={!enabled||busy} onClick={()=>remove(selected)}>Xóa playlist</button>
   </>}
  </div>}
  <div className="music-sync"><small>{prefs.status}</small><button className="quiet" disabled={!enabled||busy} onClick={()=>void refresh()} aria-label="Đồng bộ playlist" title="Đồng bộ playlist">↻</button></div>
 </div>}
 {expanded&&error&&<div className="music-error" role="alert"><span>{error}</span><button className="music-icon" aria-label="Đóng thông báo" onClick={()=>setError('')}>×</button></div>}
 </aside>;
}
