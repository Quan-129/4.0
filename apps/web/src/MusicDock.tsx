import {useEffect,useRef,useState} from 'react';
import {cloud} from './cloud';
import {useStudyPreferences} from './StudyPreferences';
import {youtubeId,moveTrack,validVideoId,type Playlist,type Track} from './music-domain';
import {timeoutSignal} from './compat';
type Player={destroy:()=>void,pauseVideo:()=>void,playVideo:()=>void,loadPlaylist:(ids:string[],index:number,startSeconds:number)=>void,setLoop:(loop:boolean)=>void,setVolume:(v:number)=>void,nextVideo:()=>void,previousVideo:()=>void,getPlaylistIndex:()=>number};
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
export default function MusicDock({account,online,close}:{account:string,online:boolean,close:()=>void}){
 const prefs=useStudyPreferences(),[lists,setLists]=useState<Playlist[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[status,setStatus]=useState(''),[name,setName]=useState(''),[link,setLink]=useState(''),[title,setTitle]=useState(''),[rename,setRename]=useState(''),[queue,setQueue]=useState<{ids:string[],index:number,playlist:string}|null>(null),[activeIndex,setActiveIndex]=useState(-1);
 const host=useRef<HTMLDivElement>(null),player=useRef<Player|null>(null),ready=useRef(false),latest=useRef(prefs.values),duck=useRef(false),live=useRef(true);latest.current=prefs.values;
 const selected=lists.find(p=>p.id===prefs.values.music_playlist)??lists[0];
 const enabled=!!cloud&&account!=='local-preview'&&online;
 async function refresh(){if(!cloud||!navigator.onLine)return;setError('');try{const r=await cloud.from('study_music_playlists').select('id,name,tracks,revision').eq('user_id',account).order('created_at').limit(100).abortSignal(timeoutSignal(12000));if(r.error)throw r.error;if(live.current)setLists((r.data??[]).filter(x=>Array.isArray(x.tracks)) as Playlist[]);}catch(e){if(live.current)setError('Không tải được playlist: '+String((e as {message?:string})?.message??e));}}
 useEffect(()=>{live.current=true;void refresh();const f=()=>void refresh();window.addEventListener('focus',f);window.addEventListener('online',f);return()=>{live.current=false;window.removeEventListener('focus',f);window.removeEventListener('online',f);};},[account]);
 useEffect(()=>{setRename(selected?.name??'');},[selected?.id,selected?.name]);
 async function mutate(fn:()=>Promise<void>){if(busy||!enabled)return;setBusy(true);setError('');try{await fn();await refresh();}catch(e){await refresh();setError(String((e as {message?:string})?.message??e));}finally{setBusy(false);}}
 function choose(id:string){setQueue(null);setActiveIndex(-1);prefs.set('music_playlist',id);setStatus('');}
 function create(){const n=name.trim();if(!n)return;void mutate(async()=>{const r=await cloud!.from('study_music_playlists').insert({user_id:account,name:n,tracks:[]}).select('id').single();if(r.error)throw r.error;setName('');choose(r.data.id);});}
 function edit(p:Playlist,patch:{name?:string,tracks?:Track[]},onSaved?:()=>void){void mutate(async()=>{const r=await cloud!.from('study_music_playlists').update({...patch,revision:p.revision+1}).eq('user_id',account).eq('id',p.id).eq('revision',p.revision).select('id').maybeSingle();if(r.error)throw r.error;if(!r.data)throw Error('Playlist đã thay đổi ở thiết bị khác. Đã tải lại, hãy thử lại.');if(patch.tracks&&queue?.playlist===p.id){setQueue(null);setActiveIndex(-1);setStatus('Playlist đã đổi. Bấm Phát để nghe danh sách mới.');}onSaved?.();});}
 function add(){if(!selected)return;const id=youtubeId(link);if(!id){setError('Dán link video YouTube hợp lệ (watch, youtu.be, Shorts hoặc Live).');return;}if(selected.tracks.length>=100){setError('Tối đa 100 bài/playlist.');return;}if(selected.tracks.some(t=>t.videoId===id)){setError('Bài này đã có trong playlist.');return;}edit(selected,{tracks:[...selected.tracks,{videoId:id,title:title.trim().slice(0,100)||'YouTube · '+id}]},()=>{setLink('');setTitle('');});}
 function remove(p:Playlist){if(!confirm('Xóa playlist "'+p.name+'"?'))return;void mutate(async()=>{const r=await cloud!.from('study_music_playlists').delete().eq('user_id',account).eq('id',p.id).eq('revision',p.revision).select('id').maybeSingle();if(r.error)throw r.error;if(!r.data)throw Error('Playlist đã đổi trên thiết bị khác.');setQueue(null);prefs.set('music_playlist',null);});}
 function play(index=0){if(!online||!selected||!selected.tracks.length||concealed())return;const ids=selected.tracks.map(t=>t.videoId);if(!ids.every(validVideoId))return;setStatus('Đang mở YouTube…');setQueue({ids,index,playlist:selected.id});setActiveIndex(index);}
 function applyVolume(){if(ready.current)player.current?.setVolume(duck.current?Math.round(latest.current.music_volume*.2):latest.current.music_volume);}
 useEffect(()=>{applyVolume();if(ready.current)player.current?.setLoop(prefs.values.music_loop);},[prefs.values.music_volume,prefs.values.music_loop]);
 useEffect(()=>{const voice=(e:Event)=>{duck.current=Boolean((e as CustomEvent<boolean>).detail);applyVolume();};window.addEventListener('mt40-narration',voice);return()=>window.removeEventListener('mt40-narration',voice);},[]);
 useEffect(()=>{if(!queue||!host.current)return;let active=true;ready.current=false;
  const el=host.current;el.replaceChildren();
  const iframe=document.createElement('iframe');iframe.title='Trình phát nhạc YouTube';iframe.width='100%';iframe.height='200';iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';
  iframe.src='https://www.youtube.com/embed/'+queue.ids[queue.index]+'?enablejsapi=1&playsinline=1&controls=1&origin='+encodeURIComponent(location.origin);el.appendChild(iframe);
  void youtubeAPI().then(api=>{if(!active)return;player.current=new api.Player(iframe,{events:{
   onReady:e=>{if(!active)return;player.current=e.target;ready.current=true;applyVolume();e.target.setLoop(latest.current.music_loop);if(!concealed()&&navigator.onLine)e.target.loadPlaylist(queue.ids,queue.index,0);else setStatus('Bấm Phát khi đang mở trình phát.');},
   onStateChange:e=>{if(!active)return;if(e.data===1){if(concealed()||!navigator.onLine){e.target.pauseVideo();return;}setStatus('Đang phát');const i=e.target.getPlaylistIndex();if(i>=0)setActiveIndex(i);}else if(e.data===2)setStatus('Đã tạm dừng');else if(e.data===0)setStatus('Kết thúc playlist');},
   onError:e=>{if(active)setStatus('YouTube không phát được bài này ('+e.data+'). Chọn bài khác hoặc bấm Tiếp.');},
   onAutoplayBlocked:()=>{if(active)setStatus('Trình duyệt chặn tự phát. Bấm Play trên video.');}
  }});}).catch(e=>{if(active)setStatus(String(e));});
  const pauseIfHidden=()=>{if(concealed()||!navigator.onLine)player.current?.pauseVideo();};
  const check=window.setInterval(pauseIfHidden,350);document.addEventListener('visibilitychange',pauseIfHidden);window.addEventListener('offline',pauseIfHidden);
  return()=>{active=false;ready.current=false;clearInterval(check);document.removeEventListener('visibilitychange',pauseIfHidden);window.removeEventListener('offline',pauseIfHidden);try{player.current?.destroy();}catch{}player.current=null;el.replaceChildren();};
 },[queue]);
 const tracks=selected?.tracks??[];
 return <aside className="music-dock" aria-label="Nhạc nền"><div className="music-top"><b>♫ Nhạc nền · YouTube</b><button className="quiet" onClick={close} aria-label="Đóng và dừng nhạc">×</button></div>
 {queue&&<div className="music-video" ref={host}/>}
 <div className="music-controls">
 {!online&&<small>Nhạc YouTube cần kết nối mạng. Học liệu offline vẫn dùng được.</small>}
 <label>Playlist<select aria-label="Chọn playlist nhạc" value={selected?.id??''} onChange={e=>choose(e.target.value)} disabled={busy||!lists.length}>{!lists.length&&<option value="">Chưa có playlist</option>}{lists.map(p=><option key={p.id} value={p.id}>{p.name} ({p.tracks.length})</option>)}</select></label>
 <div className="music-buttons"><button disabled={!online||!tracks.length} onClick={()=>queue&&ready.current&&!concealed()?player.current?.playVideo():play()}>▶ Phát</button><button disabled={!queue} onClick={()=>player.current?.pauseVideo()}>Ⅱ Dừng</button><button disabled={!queue} onClick={()=>player.current?.previousVideo()}>‹</button><button disabled={!queue} onClick={()=>player.current?.nextVideo()}>›</button></div>
 <label>Âm lượng {prefs.values.music_volume}%<input type="range" min="0" max="100" value={prefs.values.music_volume} onChange={e=>prefs.set('music_volume',Number(e.target.value))}/></label>
 <label className="music-check"><input type="checkbox" checked={prefs.values.music_loop} onChange={e=>prefs.set('music_loop',e.target.checked)}/> Lặp playlist</label>
 {status&&<small role="status">{status}</small>}
 <details open={!lists.length||undefined}><summary>Quản lý playlist</summary>
 <div className="music-form"><input aria-label="Tên playlist mới" placeholder="Tên playlist mới" maxLength={100} value={name} onChange={e=>setName(e.target.value)}/><button disabled={!enabled||busy||!name.trim()} onClick={create}>+ Tạo</button></div>
 {selected&&<><div className="music-form"><input aria-label="Đổi tên playlist" maxLength={100} value={rename} onChange={e=>setRename(e.target.value)}/><button disabled={!enabled||busy||!rename.trim()||rename.trim()===selected.name} onClick={()=>edit(selected,{name:rename.trim()})}>Lưu</button></div>
 <input aria-label="Link video YouTube" placeholder="Dán link YouTube" value={link} maxLength={2048} onChange={e=>setLink(e.target.value)}/><input aria-label="Tên bài nhạc" placeholder="Tên bài (không bắt buộc)" maxLength={100} value={title} onChange={e=>setTitle(e.target.value)}/><button disabled={!enabled||busy||!link.trim()} onClick={add}>+ Thêm bài</button>
 <div className="music-tracks">{tracks.map((t,i)=><div key={t.videoId+':'+i} className="music-track"><button className={queue?.playlist===selected.id&&activeIndex===i?'primary':'quiet'} title={t.title} disabled={!online} onClick={()=>play(i)}>{i+1}. {t.title}</button><button aria-label="Lên" disabled={busy||!enabled||i===0} onClick={()=>edit(selected,{tracks:moveTrack(tracks,i,-1)})}>↑</button><button aria-label="Xuống" disabled={busy||!enabled||i===tracks.length-1} onClick={()=>edit(selected,{tracks:moveTrack(tracks,i,1)})}>↓</button><button aria-label="Xóa bài" disabled={busy||!enabled} onClick={()=>edit(selected,{tracks:tracks.filter((_,j)=>j!==i)})}>×</button></div>)}</div>
 <button disabled={!enabled||busy} onClick={()=>remove(selected)}>Xóa playlist</button></>}
 <button disabled={!enabled||busy} onClick={()=>void refresh()}>↻ Đồng bộ playlist</button></details>
 {error&&<small className="bad" role="alert">{error}</small>}<small>{prefs.status}</small><small>Nhạc giảm âm khi An đọc; đóng trình phát sẽ dừng. Playlist lưu theo tài khoản.</small></div></aside>;
}
