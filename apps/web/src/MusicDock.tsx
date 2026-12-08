import {useEffect,useMemo,useRef,useState,type DragEvent} from 'react';
import {cloud} from './cloud';
import {useStudyPreferences} from './StudyPreferences';
import {trackFromLink,trackKey,playlistSource,pickNextAudioIndex,detectTrackPreview,formatMusicTime,directAudioUrl,privateMusicBucket,validMusicPath,musicFileTitle,moveTrack,validVideoId,playingTrack,type Playlist,type Track} from './music-domain';
import {timeoutSignal,newUuid} from './compat';
type Player={destroy:()=>void,pauseVideo:()=>void,playVideo:()=>void,loadPlaylist:(ids:string[],index:number,startSeconds:number)=>void,setLoop:(loop:boolean)=>void,setVolume:(v:number)=>void,nextVideo:()=>void,previousVideo:()=>void,getPlaylistIndex:()=>number,playVideoAt:(index:number)=>void};
type YTApi={Player:new(el:HTMLElement,options:{events:{onReady:(e:{target:Player})=>void,onStateChange:(e:{target:Player,data:number})=>void,onError:(e:{target:Player,data:number})=>void,onAutoplayBlocked:()=>void}})=>Player};
type YTWindow=Window&{YT?:YTApi,onYouTubeIframeAPIReady?:()=>void};
type AddTab='link'|'mp3';
type DrawerMode='none'|'add'|'new'|'edit-list';
const SLEEP_MINUTES=[0,15,30,45,60] as const;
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
 const [files,setFiles]=useState<File[]>([]),[uploadStep,setUploadStep]=useState(''),[uploadPct,setUploadPct]=useState(0),[permission,setPermission]=useState(false),[dragActive,setDragActive]=useState(false),fileInput=useRef<HTMLInputElement>(null),uploadLock=useRef(false),signed=useRef(new Map<string,{url:string,expires:number}>());
 const [drawer,setDrawer]=useState<DrawerMode>('none'),[addTab,setAddTab]=useState<AddTab>('mp3'),[reorderMode,setReorderMode]=useState(false),[filter,setFilter]=useState('');
 const [playing,setPlaying]=useState(false),[loaded,setLoaded]=useState(false),[showVolume,setShowVolume]=useState(false),[shuffle,setShuffle]=useState(false);
 const [audioTime,setAudioTime]=useState({cur:0,dur:0}),[sleepLeft,setSleepLeft]=useState(0),[sleepIdx,setSleepIdx]=useState(0);
 const lastVolumeRef=useRef(Math.max(15,prefs.values.music_volume||25)),shuffleRef=useRef(shuffle);shuffleRef.current=shuffle;
 const host=useRef<HTMLDivElement>(null),player=useRef<Player|null>(null),ready=useRef(false),latest=useRef(prefs.values),live=useRef(true);latest.current=prefs.values;
 const selected=lists.find(p=>p.id===prefs.values.music_playlist)??lists[0];
 const enabled=!!cloud&&account!=='local-preview'&&online;
 const tracks=selected?.tracks??[],sourceType=playlistSource(tracks);
 const current=audioQueue?.tracks[audioQueue.index]??playingTrack(lists,queue,activeIndex),activePlaylist=audioQueue?.playlist??queue?.playlist;
 const preview=useMemo(()=>link.trim()?detectTrackPreview(link,title):null,[link,title]);
 const isMixedAdd=!!selected&&!!preview&&tracks.length>0&&playlistSource([...tracks,preview.track])==='mixed';
 const filteredTracks=useMemo(()=>{const q=filter.trim().toLowerCase();return tracks.map((t,i)=>({t,i})).filter(({t})=>!q||t.title.toLowerCase().includes(q));},[tracks,filter]);

 function cachedUrl(path:string){const v=signed.current.get(path);return v&&v.expires>Date.now()+120000?v.url:undefined;}
 async function resolveStored(path:string){if(!cloud||!validMusicPath(path)||!path.startsWith(account+'/'))throw Error('Không có quyền mở bài nhạc này.');const cached=cachedUrl(path);if(cached)return cached;const r=await cloud.storage.from(privateMusicBucket).createSignedUrl(path,3600);if(r.error||!r.data?.signedUrl)throw Error('Không mở được MP3 riêng tư.');signed.current.set(path,{url:r.data.signedUrl,expires:Date.now()+3600000});return r.data.signedUrl;}
 useEffect(()=>{if(!enabled||!selected)return;const preload=()=>{for(const t of selected.tracks)if(t.storagePath&&!cachedUrl(t.storagePath))void resolveStored(t.storagePath).catch(()=>{});};preload();const timer=window.setInterval(preload,300000);return()=>clearInterval(timer);},[enabled,selected?.id,selected?.revision]);
 async function refresh(){if(!cloud||!navigator.onLine)return;setError('');try{const r=await cloud.from('study_music_playlists').select('id,name,tracks,revision').eq('user_id',account).order('created_at').limit(100).abortSignal(timeoutSignal(12000));if(r.error)throw r.error;if(live.current){setLists((r.data??[]).filter(x=>Array.isArray(x.tracks)) as Playlist[]);setLoaded(true);}}catch(e){if(live.current)setError('Không tải được playlist: '+String((e as {message?:string})?.message??e));}}
 useEffect(()=>{live.current=true;void refresh();const f=()=>void refresh();window.addEventListener('focus',f);window.addEventListener('online',f);return()=>{live.current=false;window.removeEventListener('focus',f);window.removeEventListener('online',f);};},[account]);
 useEffect(()=>{setRename(selected?.name??'');setFilter('');setReorderMode(false);},[selected?.id]);
 useEffect(()=>{if(prefs.values.music_volume>0)lastVolumeRef.current=prefs.values.music_volume;},[prefs.values.music_volume]);

 // Sleep timer countdown pauses active playback gently when it reaches 0.
 useEffect(()=>{
  if(sleepLeft<=0)return;
  const id=window.setInterval(()=>{
   setSleepLeft(s=>{
    if(s<=1){
     const a=audioRef.current;if(a&&!a.paused)a.pause();
     if(ready.current)player.current?.pauseVideo();
     setPlaying(false);setStatus('Hết hẹn giờ · đã tạm dừng');setSleepIdx(0);
     return 0;
    }
    return s-1;
   });
  },1000);
  return()=>clearInterval(id);
 },[sleepLeft>0]);

 async function mutate(fn:()=>Promise<void>){if(busy||!enabled)return;setBusy(true);setError('');try{await fn();await refresh();}catch(e){await refresh();setError(String((e as {message?:string})?.message??e));}finally{setBusy(false);}}
 function stopAudio(){audioGeneration.current++;audioQueueRef.current=null;setAudioQueue(null);setAudioTime({cur:0,dur:0});const a=audioRef.current;if(a){a.pause();a.removeAttribute('src');a.load();}}
 function choose(id:string){stopAudio();setQueue(null);setPlaying(false);setActiveIndex(-1);prefs.set('music_playlist',id);setStatus('');setDrawer('none');}
 function create(){const n=name.trim();if(!n)return;void mutate(async()=>{const r=await cloud!.from('study_music_playlists').insert({user_id:account,name:n,tracks:[]}).select('id').single();if(r.error)throw r.error;setName('');choose(r.data.id);setExpanded(true);setDrawer('add');});}
 function pickMp3Files(incoming:FileList|File[]|null){if(!incoming)return;const picked=Array.from(incoming).filter(f=>f.name.toLowerCase().endsWith('.mp3'));setFiles(picked.length?picked:Array.from(incoming));setError('');}

 async function uploadMp3s(appendToSelected:boolean){
  if(!enabled||busy||uploadLock.current||!permission||!files.length)return;
  if(files.length>10||files.some(f=>!f.name.toLowerCase().endsWith('.mp3')||f.size<1||f.size>10485760)){setError('Chọn tối đa 10 file MP3, mỗi file không quá 10 MB.');return;}
  if(appendToSelected&&selected&&selected.tracks.length+files.length>100){setError('Playlist tối đa 100 bài.');return;}
  uploadLock.current=true;setBusy(true);setError('');setUploadPct(0);
  const uploaded:Track[]=[];
  try{
   const ordered=[...files].sort((a,b)=>a.name.localeCompare(b.name,'vi',{numeric:true}));
   for(let i=0;i<ordered.length;i++){
    const f=ordered[i],path=account+'/'+newUuid()+'.mp3';
    setUploadStep('Đang tải '+(i+1)+'/'+ordered.length+'…');
    setUploadPct(Math.round(((i+0.4)/ordered.length)*100));
    const r=await cloud!.storage.from(privateMusicBucket).upload(path,f,{contentType:'audio/mpeg',upsert:false});
    if(r.error)throw r.error;
    uploaded.push({storagePath:path,title:musicFileTitle(f.name)});
    setUploadPct(Math.round(((i+1)/ordered.length)*100));
   }
   let targetId=selected?.id;
   if(appendToSelected&&selected){
    const r=await cloud!.from('study_music_playlists').update({tracks:[...selected.tracks,...uploaded],revision:selected.revision+1}).eq('user_id',account).eq('id',selected.id).eq('revision',selected.revision).select('id').maybeSingle();
    if(r.error)throw r.error;
    if(!r.data)throw Error('Playlist đã thay đổi ở thiết bị khác. Hãy thử lại.');
    if(audioQueueRef.current?.playlist===selected.id){stopAudio();setPlaying(false);setActiveIndex(-1);}
   }else{
    const playlistId=newUuid();
    const label=lists.some(p=>p.name==='Playlist mặc định')?'Nhạc MP3 ('+(lists.length+1)+')':'Playlist mặc định';
    const r=await cloud!.from('study_music_playlists').insert({id:playlistId,user_id:account,name:label,tracks:uploaded}).select('id').single();
    if(r.error)throw r.error;
    targetId=r.data.id;
    choose(r.data.id);
    prefs.set('music_loop',true);
   }
   setFiles([]);setPermission(false);if(fileInput.current)fileInput.current.value='';setDrawer('none');
   setStatus(appendToSelected?'Đã thêm '+uploaded.length+' bài MP3 · bấm Phát để nghe':'Đã lưu playlist MP3 · bấm Phát để nghe');
   await refresh();
   if(targetId&&uploaded.length)startAudio({tracks:appendToSelected&&selected?[...selected.tracks,...uploaded]:uploaded,playlist:targetId,index:appendToSelected&&selected?selected.tracks.length:0},appendToSelected&&selected?selected.tracks.length:0);
  }catch(e){setError('Nhập MP3 chưa hoàn tất: '+String((e as {message?:string})?.message??e)+'. Tệp đã tải vẫn giữ an toàn trong kho riêng.');}finally{uploadLock.current=false;setBusy(false);setUploadStep('');setUploadPct(0);}
 }

 function edit(p:Playlist,patch:{name?:string,tracks?:Track[]},onSaved?:()=>void){void mutate(async()=>{const r=await cloud!.from('study_music_playlists').update({...patch,revision:p.revision+1}).eq('user_id',account).eq('id',p.id).eq('revision',p.revision).select('id').maybeSingle();if(r.error)throw r.error;if(!r.data)throw Error('Playlist đã thay đổi ở thiết bị khác. Đã tải lại, hãy thử lại.');if(patch.tracks&&(queue?.playlist===p.id||audioQueueRef.current?.playlist===p.id)){stopAudio();setQueue(null);setPlaying(false);setActiveIndex(-1);setStatus('Playlist đã cập nhật. Bấm Phát để nghe mới.');}onSaved?.();});}
 function add(forceNewPlaylist=false){
  const track=trackFromLink(link,title);if(!track){setError('Dán link video YouTube hoặc link HTTPS trực tiếp tới MP3, M4A, OGG, WAV…');return;}
  if(!selected||forceNewPlaylist){
   const autoName=track.videoId?'YouTube học tập':'Nhạc Audio học tập';
   void mutate(async()=>{const r=await cloud!.from('study_music_playlists').insert({user_id:account,name:autoName,tracks:[track]}).select('id').single();if(r.error)throw r.error;setLink('');setTitle('');choose(r.data.id);setStatus('Đã tạo "'+autoName+'" · bấm Phát');});
   return;
  }
  if(selected.tracks.length>=100){setError('Tối đa 100 bài/playlist.');return;}
  if(selected.tracks.some(t=>trackKey(t)===trackKey(track))){setError('Bài này đã có trong playlist.');return;}
  if(playlistSource([...selected.tracks,track])==='mixed'){setError('Playlist hiện tại thuộc nguồn khác. Bấm "Tạo playlist mới" bên dưới để thêm nhanh.');return;}
  edit(selected,{tracks:[...selected.tracks,track]},()=>{setLink('');setTitle('');setDrawer('none');setStatus('Đã thêm "'+track.title+'"');});
 }
 function remove(p:Playlist){if(!confirm('Xóa playlist "'+p.name+'"?'))return;void mutate(async()=>{const r=await cloud!.from('study_music_playlists').delete().eq('user_id',account).eq('id',p.id).eq('revision',p.revision).select('id').maybeSingle();if(r.error)throw r.error;if(!r.data)throw Error('Playlist đã đổi trên thiết bị khác.');stopAudio();setQueue(null);setPlaying(false);setActiveIndex(-1);setDrawer('none');prefs.set('music_playlist',null);});}
 function startAudio(list:{tracks:Track[],playlist:string,index:number},index:number){
  const a=audioRef.current,t=list.tracks[index];if(!a||!t)return;const direct=t.audioUrl&&directAudioUrl(t.audioUrl),stored=t.storagePath;
  if(!direct&&!stored)return;
  const generation=++audioGeneration.current;player.current?.pauseVideo();setQueue(null);
  const next={...list,index};audioQueueRef.current=next;setAudioQueue(next);setActiveIndex(index);setPlaying(false);setAudioTime({cur:0,dur:0});a.pause();a.removeAttribute('src');a.load();setStatus('Đang tải nhạc…');
  const start=(url:string)=>{if(audioGeneration.current!==generation)return;a.src=url;a.volume=latest.current.music_volume/100;void a.play().catch(()=>{if(audioGeneration.current===generation){setPlaying(false);setStatus('Chạm Phát lần nữa để bật tiếng.');}});};
  const url=direct||(stored?cachedUrl(stored):undefined);if(url){start(url);return;}if(stored)void resolveStored(stored).then(start).catch(e=>{if(audioGeneration.current===generation)setStatus(String(e));});
 }
 function shiftAudio(delta:number){const q=audioQueueRef.current;if(!q)return;const next=pickNextAudioIndex(q.index,q.tracks.length,delta,latest.current.music_loop,shuffleRef.current);if(next!==null)startAudio(q,next);}
 function audioEnded(){const q=audioQueueRef.current;if(!q)return;const next=pickNextAudioIndex(q.index,q.tracks.length,1,latest.current.music_loop,shuffleRef.current);if(next!==null)startAudio(q,next);else{setPlaying(false);setStatus('Hết playlist');}}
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
 const canPlay=online&&(!!queue||!!audioQueue||tracks.length>0);
 function togglePlay(){if(!canPlay)return;const a=audioRef.current;if(audioQueueRef.current&&a){if(!a.paused)a.pause();else if(!a.getAttribute('src')||a.error){const q=audioQueueRef.current;const t=q.tracks[q.index];if(t?.storagePath)signed.current.delete(t.storagePath);startAudio(q,q.index);}else void a.play().catch(()=>setStatus('Không phát được audio. Kiểm tra kết nối hoặc thử bài khác.'));return;}if(concealed())return;if(queue&&ready.current){if(playing)player.current?.pauseVideo();else player.current?.playVideo();}else play(shuffle&&tracks.length>1?Math.floor(Math.random()*tracks.length):0);}
 function toggleMute(){if(prefs.values.music_volume>0){lastVolumeRef.current=prefs.values.music_volume;prefs.set('music_volume',0);}else prefs.set('music_volume',Math.max(15,lastVolumeRef.current));}
 function cycleSleep(){const next=(sleepIdx+1)%SLEEP_MINUTES.length;setSleepIdx(next);setSleepLeft(SLEEP_MINUTES[next]*60);}
 function seekAudio(nextSec:number){const a=audioRef.current;if(!a||!Number.isFinite(a.duration))return;a.currentTime=nextSec;setAudioTime(t=>({...t,cur:nextSec}));}
 function collapse(){setExpanded(false);setShowVolume(false);}
 useEffect(()=>{if(!expanded)setShowVolume(false);},[expanded]);
 const onDropMp3=(e:DragEvent<HTMLElement>)=>{e.preventDefault();setDragActive(false);if(!enabled||busy)return;pickMp3Files(e.dataTransfer.files);};

 const stateLabel=!online?'Ngoại tuyến':sleepLeft>0?`Hẹn giờ ${formatMusicTime(sleepLeft)}`:playing?'Đang phát':status||(!loaded&&enabled?'Đang tải…':lists.length?`${tracks.length} bài · Sẵn sàng`:'Chưa có nhạc');
 const sourceBadge=sourceType==='audio'?(current?.storagePath?'MP3 riêng':'Audio'):sourceType==='youtube'?'YouTube':'Trống';
 const canAppendMp3=!!selected&&(sourceType==='audio'||sourceType==='empty')&&selected.tracks.length<100;

 return <aside className={'music-dock '+(expanded?'music-expanded':'music-compact')+(queue?' music-has-video':'')+(!expanded&&!queue?' music-vinyl-only':'')+(!expanded&&queue?' music-vinyl-youtube':'')} aria-label="Nhạc nền">
  <audio ref={audioRef} preload="none"
   onPlaying={()=>{if(audioQueueRef.current){setPlaying(true);setStatus('Đang phát');}}}
   onPause={()=>{if(audioQueueRef.current){setPlaying(false);setStatus('Đã tạm dừng');}}}
   onTimeUpdate={()=>{const a=audioRef.current;if(a&&audioQueueRef.current)setAudioTime({cur:a.currentTime||0,dur:Number.isFinite(a.duration)?a.duration:0});}}
   onLoadedMetadata={()=>{const a=audioRef.current;if(a&&audioQueueRef.current)setAudioTime({cur:a.currentTime||0,dur:Number.isFinite(a.duration)?a.duration:0});}}
   onEnded={audioEnded}
   onError={()=>{if(audioQueueRef.current){setPlaying(false);setStatus('Không phát được audio. Kiểm tra kết nối hoặc link.');}}}/>

  {!expanded&&!queue&&<div className="music-mini-pill">
   <button className="music-vinyl-button" aria-label={'Mở trình phát nhạc · '+(playing?'đang phát':'tạm dừng')} title={(current?.title??selected?.name??'Nhạc nền')+' · Bấm để mở'} onClick={()=>setExpanded(true)}>
    <span className={'music-vinyl'+(playing?' music-vinyl-spinning':'')} aria-hidden="true"><span className="music-vinyl-label">♫</span></span>
    <span className="music-vinyl-arrow" aria-hidden="true">‹</span>
    <span className={'music-vinyl-dot'+(playing?' music-vinyl-dot-on':'')} aria-hidden="true"/>
   </button>
   <div className="music-mini-actions">
    <button className="music-mini-meta" onClick={()=>setExpanded(true)} title={current?.title??selected?.name??'Mở trình phát nhạc'}>
     <strong>{current?.title??selected?.name??'Nhạc nền'}</strong>
     <small>{sleepLeft>0?`⏱ ${formatMusicTime(sleepLeft)}`:playing?'Đang phát':'Chạm mở'}</small>
    </button>
    <button className="music-mini-btn music-mini-play" aria-label={playing?'Tạm dừng':'Phát nhạc'} title={playing?'Tạm dừng':'Phát nhạc'} disabled={!canPlay} onClick={togglePlay}>{playing?'Ⅱ':'▶'}</button>
    <button className="music-mini-btn" aria-label="Bài tiếp theo" title="Bài tiếp theo" disabled={!audioQueue||!online} onClick={()=>shiftAudio(1)}>›</button>
   </div>
  </div>}

  {!expanded&&queue&&<button className="music-vinyl-button" aria-label={'Mở trình phát nhạc · '+(playing?'đang phát':'tạm dừng')} title={(current?.title??selected?.name??'Nhạc nền')+' · Mở rộng'} onClick={()=>setExpanded(true)}><span className={'music-vinyl'+(playing?' music-vinyl-spinning':'')} aria-hidden="true"><span className="music-vinyl-label">♫</span></span><span className="music-vinyl-arrow" aria-hidden="true">‹</span><span className={'music-vinyl-dot'+(playing?' music-vinyl-dot-on':'')} aria-hidden="true"/></button>}

  <div className="music-top">
   <span className={'music-mark'+(playing?' music-mark-playing':'')} aria-hidden="true">{playing?<span className="music-eq"><i/><i/><i/></span>:'♫'}</span>
   <div className="music-now">
    <strong>Nhạc nền</strong>
    <small role="status" className={playing?'music-playing':''}>{stateLabel}</small>
   </div>
   <button className="music-collapse" aria-label={expanded?'Thu gọn nhạc (vẫn phát)':'Mở rộng nhạc'} aria-expanded={expanded} title={expanded?'Thu gọn · vẫn phát nhạc':'Mở rộng'} onClick={()=>expanded?collapse():setExpanded(true)}>{expanded?'− Thu gọn':'+ Mở rộng'}</button>
   <button className="music-icon" onClick={close} title="Đóng và dừng nhạc" aria-label="Đóng và dừng nhạc">×</button>
  </div>

  {queue&&<div className="music-video" ref={host}/>}

  {expanded?<div className="music-controls">
   {!cloud||account==='local-preview'?<div className="music-banner">Đăng nhập tài khoản để đồng bộ playlist và tải file MP3 riêng tư.</div>:!online&&<div className="music-banner">Đang ngoại tuyến · nhạc cần kết nối mạng, bạn vẫn học bình thường.</div>}

   <section className={'music-hero'+(playing?' music-hero-playing':'')}>
    <div className="music-hero-head">
     <div className="music-hero-title">
      <strong title={current?.title??selected?.name??'Chưa chọn bài nhạc'}>{current?.title??selected?.name??'Chưa có bài nhạc'}</strong>
      <small>{selected?`${selected.name} · ${sourceBadge}`:'Chọn hoặc thêm nhạc bên dưới'}</small>
     </div>
     <button className={'music-sleep'+(sleepLeft>0?' music-on':'')} onClick={cycleSleep} title="Hẹn giờ tự tắt nhạc khi học xong" aria-label="Hẹn giờ tắt nhạc">
      ⏱ {sleepLeft>0?formatMusicTime(sleepLeft):'Hẹn giờ'}
     </button>
    </div>

    {audioQueue&&audioTime.dur>0&&<div className="music-seek">
     <span>{formatMusicTime(audioTime.cur)}</span>
     <input aria-label="Tua thời gian bài nhạc" type="range" min={0} max={Math.floor(audioTime.dur)} value={Math.min(Math.floor(audioTime.dur),Math.floor(audioTime.cur))} onChange={e=>seekAudio(Number(e.target.value))}/>
     <span>{formatMusicTime(audioTime.dur)}</span>
    </div>}

    <div className="music-transport">
     <button className={'music-icon'+(shuffle?' music-on':'')} aria-label="Phát ngẫu nhiên" aria-pressed={shuffle} title={shuffle?'Đang bật trộn bài':'Trộn bài'} disabled={sourceType==='youtube'} onClick={()=>setShuffle(v=>!v)}>⇄</button>
     <button className="music-icon" aria-label="Bài trước" title="Bài trước" disabled={(!queue&&!audioQueue)||!online} onClick={()=>audioQueueRef.current?shiftAudio(-1):player.current?.previousVideo()}>‹</button>
     <button className="music-play" aria-label={playing?'Tạm dừng':'Phát nhạc'} title={playing?'Tạm dừng':'Phát nhạc'} disabled={!canPlay} onClick={togglePlay}>{playing?'Ⅱ':'▶'}</button>
     <button className="music-icon" aria-label="Bài tiếp theo" title="Bài tiếp theo" disabled={(!queue&&!audioQueue)||!online} onClick={()=>audioQueueRef.current?shiftAudio(1):player.current?.nextVideo()}>›</button>
     <button className={'music-icon'+(prefs.values.music_loop?' music-on':'')} aria-label="Lặp playlist" aria-pressed={prefs.values.music_loop} title={prefs.values.music_loop?'Đang lặp playlist':'Bật lặp playlist'} onClick={()=>prefs.set('music_loop',!prefs.values.music_loop)}>↻</button>
    </div>

    <div className="music-volume-row">
     <button className="music-icon" aria-label={prefs.values.music_volume===0?'Bật tiếng':'Tắt tiếng'} title={prefs.values.music_volume===0?'Bật lại âm lượng':'Tắt tiếng nhanh'} onClick={toggleMute}>{prefs.values.music_volume===0?'🔇':'🔊'}</button>
     <input className="music-slider" aria-label="Âm lượng nhạc nền" type="range" min="0" max="100" value={prefs.values.music_volume} onChange={e=>prefs.set('music_volume',Number(e.target.value))}/>
     <span className="music-vol-pct">{prefs.values.music_volume}%</span>
    </div>
   </section>

   <div className="music-playlist-bar">
    {lists.length<=3&&lists.length>0?<div className="music-chips" role="group" aria-label="Chọn nhanh playlist">
     {lists.map(p=><button key={p.id} className={'music-chip'+(selected?.id===p.id?' music-chip-active':'')} aria-pressed={selected?.id===p.id} disabled={busy} onClick={()=>choose(p.id)}>{p.name} <span>{p.tracks.length}</span></button>)}
    </div>:lists.length>3?<select aria-label="Chọn playlist nhạc" value={selected?.id??''} onChange={e=>choose(e.target.value)} disabled={busy}>{lists.map(p=><option key={p.id} value={p.id}>{p.name} ({p.tracks.length})</option>)}</select>:<span className="music-hint">Playlist của bạn</span>}
    <div className="music-bar-actions">
     <button className={'music-pill-btn'+(drawer==='new'?' music-on':'')} disabled={!enabled||busy} onClick={()=>setDrawer(d=>d==='new'?'none':'new')} title="Tạo playlist mới">+ Mới</button>
     {selected&&<button className={'music-pill-btn'+(drawer==='edit-list'?' music-on':'')} disabled={!enabled||busy} onClick={()=>setDrawer(d=>d==='edit-list'?'none':'edit-list')} title="Đổi tên hoặc xóa playlist" aria-label="Tùy chọn playlist">✎</button>}
    </div>
   </div>

   {drawer==='new'&&<form className="music-drawer" onSubmit={e=>{e.preventDefault();create();}}>
    <div className="music-drawer-head"><strong>Tạo playlist mới</strong><button type="button" className="quiet" onClick={()=>setDrawer('none')}>Đóng</button></div>
    <div className="music-form"><input aria-label="Tên playlist mới" placeholder="VD: Lofi ôn thi, Nhạc không lời…" maxLength={100} value={name} onChange={e=>setName(e.target.value)}/><button className="primary" disabled={!enabled||busy||!name.trim()} type="submit">Tạo</button></div>
   </form>}

   {drawer==='edit-list'&&selected&&<form className="music-drawer" onSubmit={e=>{e.preventDefault();if(rename.trim())edit(selected,{name:rename.trim()},()=>setDrawer('none'));}}>
    <div className="music-drawer-head"><strong>Chỉnh sửa playlist</strong><button type="button" className="quiet" onClick={()=>setDrawer('none')}>Đóng</button></div>
    <div className="music-form"><input aria-label="Đổi tên playlist" maxLength={100} value={rename} onChange={e=>setRename(e.target.value)}/><button className="primary" disabled={!enabled||busy||!rename.trim()||rename.trim()===selected.name} type="submit">Lưu tên</button></div>
    <button type="button" className="music-danger" disabled={!enabled||busy} onClick={()=>remove(selected)}>Xóa playlist "{selected.name}"</button>
   </form>}

   {!lists.length&&(!enabled||loaded)&&drawer==='none'?<div className="music-empty">
    <span className="music-empty-icon" aria-hidden="true">♫</span>
    <strong>Chưa có playlist nhạc</strong>
    <small>Chọn file MP3 từ máy (gọn nhất, chỉ còn đĩa xoay) hoặc dán link YouTube / MP3.</small>
    <div className="music-empty-actions">
     <button className="primary" disabled={!enabled} onClick={()=>{setAddTab('mp3');setDrawer('add');}}>↑ Chọn MP3 từ máy</button>
     <button disabled={!enabled} onClick={()=>{setAddTab('link');setDrawer('add');}}>+ Dán link nhạc</button>
    </div>
   </div>:<>
    {selected&&<div className="music-section-heading">
     <strong>{tracks.length} bài hát</strong>
     <div className="music-bar-actions">
      <button className={'music-pill-btn'+(drawer==='add'?' music-on':'')} disabled={!enabled||busy} onClick={()=>setDrawer(d=>d==='add'?'none':'add')}>{drawer==='add'?'− Ẩn thêm':'+ Thêm nhạc'}</button>
      {tracks.length>0&&<button className={'music-pill-btn'+(reorderMode?' music-on':'')} disabled={!enabled||busy} onClick={()=>setReorderMode(v=>!v)}>{reorderMode?'Xong':'Sắp xếp'}</button>}
     </div>
    </div>}

    {(drawer==='add'||(selected&&tracks.length===0&&drawer==='none'))&&<div className="music-drawer">
     <div className="music-tabs" role="group" aria-label="Cách thêm nhạc">
      <button type="button" aria-pressed={addTab==='mp3'} onClick={()=>setAddTab('mp3')}>↑ Tải MP3 từ máy</button>
      <button type="button" aria-pressed={addTab==='link'} onClick={()=>setAddTab('link')}>🔗 Dán link</button>
     </div>

     {addTab==='mp3'?<form className="music-stack" onSubmit={e=>{e.preventDefault();void uploadMp3s(canAppendMp3);}}>
      <label className={'music-dropzone'+(dragActive?' music-dropzone-active':'')} onDragOver={e=>{e.preventDefault();setDragActive(true);}} onDragLeave={()=>setDragActive(false)} onDrop={onDropMp3}>
       <input ref={fileInput} type="file" accept=".mp3,audio/mpeg" multiple disabled={!enabled||busy} onChange={e=>pickMp3Files(e.target.files)}/>
       <strong>{files.length?`Đã chọn ${files.length} file MP3`:'Chạm chọn hoặc kéo thả file MP3'}</strong>
       <small>{files.length?`${files.map(f=>f.name).slice(0,2).join(', ')}${files.length>2?` +${files.length-2} file`:''} · ${(files.reduce((n,f)=>n+f.size,0)/1048576).toFixed(1)} MB`:'Tối đa 10 bài/lượt · mỗi file ≤ 10 MB · phát ẩn gọn'}</small>
      </label>
      {uploadStep&&<div className="music-progress" role="status"><div className="music-progress-bar"><div style={{width:uploadPct+'%'}}/></div><small>{uploadStep} ({uploadPct}%)</small></div>}
      <label className="music-check"><input type="checkbox" checked={permission} disabled={busy} onChange={e=>setPermission(e.target.checked)}/> <span>Tôi có quyền lưu & nghe các file này trong tài khoản riêng.</span></label>
      <div className="music-form">
       <button className="primary" style={{flex:1}} disabled={!enabled||busy||!permission||!files.length} type="submit">{uploadStep||(canAppendMp3?'Tải lên & thêm vào playlist':'Tạo playlist MP3 & phát')}</button>
       {canAppendMp3&&selected&&selected.tracks.length>0&&<button type="button" disabled={!enabled||busy||!permission||!files.length} onClick={()=>void uploadMp3s(false)} title="Tạo riêng một playlist MP3 mới">Tạo mới</button>}
      </div>
     </form>:<form className="music-stack" onSubmit={e=>{e.preventDefault();add(false);}}>
      <input aria-label="Link YouTube hoặc audio trực tiếp" placeholder="Dán link YouTube hoặc link .mp3 HTTPS…" value={link} maxLength={2048} onChange={e=>setLink(e.target.value)}/>
      <input aria-label="Tên bài nhạc" placeholder="Tên bài (tự nhận nếu để trống)" maxLength={100} value={title} onChange={e=>setTitle(e.target.value)}/>
      {preview&&<div className={'music-preview'+(isMixedAdd?' music-preview-warn':'')}>
       <span>{preview.kind==='youtube'?'🎬 Video YouTube':'🎵 Audio trực tiếp'} · <b>{preview.track.title}</b></span>
       {isMixedAdd&&<small>Playlist này đang dùng nguồn {sourceType==='youtube'?'YouTube':'Audio'}. Không trộn 2 loại trong 1 playlist.</small>}
      </div>}
      {link.trim()&&!preview&&<small className="music-hint">Chưa nhận diện được link. Hãy dùng link YouTube hoặc link trực tiếp HTTPS (.mp3, .m4a, .ogg, .wav).</small>}
      {isMixedAdd?<button className="primary" type="button" disabled={!enabled||busy} onClick={()=>add(true)}>+ Tạo playlist mới & thêm bài này</button>:<button className="primary" disabled={!enabled||busy||!preview} type="submit">+ Thêm vào playlist</button>}
     </form>}
    </div>}

    {selected&&tracks.length>6&&!reorderMode&&<input className="music-search" aria-label="Tìm bài hát trong playlist" placeholder="Tìm nhanh bài hát…" value={filter} onChange={e=>setFilter(e.target.value)}/>}

    {selected&&tracks.length>0&&<div className="music-tracks">
     {filteredTracks.length===0?<p className="music-hint">Không tìm thấy bài "{filter}".</p>:filteredTracks.map(({t,i})=>{
      const isCurrent=activePlaylist===selected.id&&current&&trackKey(current)===trackKey(t);
      return reorderMode?<div key={trackKey(t)} className="music-track">
       <span className="music-song-number">{String(i+1).padStart(2,'0')}</span>
       <span className="music-song-title" title={t.title}>{t.title}</span>
       <button type="button" aria-label={'Đưa '+t.title+' lên'} title="Lên" disabled={busy||!enabled||i===0} onClick={()=>edit(selected,{tracks:moveTrack(tracks,i,-1)})}>↑</button>
       <button type="button" aria-label={'Đưa '+t.title+' xuống'} title="Xuống" disabled={busy||!enabled||i===tracks.length-1} onClick={()=>edit(selected,{tracks:moveTrack(tracks,i,1)})}>↓</button>
       <button type="button" className="music-delete" aria-label={'Xóa '+t.title} title="Xóa bài" disabled={busy||!enabled} onClick={()=>edit(selected,{tracks:tracks.filter((_,j)=>j!==i)})}>×</button>
      </div>:<button key={trackKey(t)} type="button" className={'music-song'+(isCurrent?' music-song-active':'')} title={t.title} disabled={!online} onClick={()=>play(i)}>
       <span className="music-song-number">{isCurrent&&playing?<span className="music-eq"><i/><i/><i/></span>:String(i+1).padStart(2,'0')}</span>
       <span className="music-song-title">{t.title}</span>
       <span className="music-song-badge" aria-hidden="true">{t.videoId?'YT':t.storagePath?'MP3':'URL'}</span>
      </button>;
     })}
    </div>}
   </>}

   <div className="music-sync"><small>{prefs.status}</small><button className="quiet" disabled={!enabled||busy} onClick={()=>void refresh()} aria-label="Đồng bộ playlist" title="Đồng bộ playlist">↻</button></div>
  </div>:<div className="music-quick">
   <div className="music-transport">
    <button className="music-icon" aria-label="Bài trước" title="Bài trước" disabled={(!queue&&!audioQueue)||!online} onClick={()=>audioQueueRef.current?shiftAudio(-1):player.current?.previousVideo()}>‹</button>
    <button className="music-play" aria-label={playing?'Tạm dừng':'Phát nhạc'} title={playing?'Tạm dừng':'Phát nhạc'} disabled={!canPlay} onClick={togglePlay}>{playing?'Ⅱ':'▶'}</button>
    <button className="music-icon" aria-label="Bài tiếp theo" title="Bài tiếp theo" disabled={(!queue&&!audioQueue)||!online} onClick={()=>audioQueueRef.current?shiftAudio(1):player.current?.nextVideo()}>›</button>
    <button className={'music-icon'+(prefs.values.music_loop?' music-on':'')} aria-label="Lặp playlist" aria-pressed={prefs.values.music_loop} title="Lặp playlist" onClick={()=>prefs.set('music_loop',!prefs.values.music_loop)}>↻</button>
   </div>
   <button className="music-volume-toggle" aria-expanded={showVolume} title="Âm lượng" aria-label="Điều chỉnh âm lượng" onClick={()=>setShowVolume(v=>!v)}><span aria-hidden="true">{prefs.values.music_volume===0?'🔇':'♪'}</span> {prefs.values.music_volume}%</button>
   {showVolume&&<label className="music-volume"><span>Âm lượng <b>{prefs.values.music_volume}%</b></span><input aria-label="Âm lượng nhạc nền" type="range" min="0" max="100" value={prefs.values.music_volume} onChange={e=>prefs.set('music_volume',Number(e.target.value))}/></label>}
  </div>}

  {expanded&&error&&<div className="music-error" role="alert"><span>{error}</span><button className="music-icon" aria-label="Đóng thông báo" onClick={()=>setError('')}>×</button></div>}
 </aside>;
}
