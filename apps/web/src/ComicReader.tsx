import {useEffect,useRef,useState} from 'react';
import {getAsset} from './db';
import type {Manifest} from './domain';
export default function ComicReader({manifest}:{manifest:Manifest}){
 const episodes=manifest.comic?.episodes??[];
 const [episodeId,setEpisodeId]=useState(episodes.find(e=>e.status==='ready')?.id??episodes[0]?.id??'');
 const [page,setPage]=useState(0),[zoom,setZoom]=useState(1),[focus,setFocus]=useState(false),[retry,setRetry]=useState(0),[summary,setSummary]=useState(false);
 const [image,setImage]=useState<{id:string,url:string}|null>(null),[error,setError]=useState('');
 const frame=useRef<HTMLDivElement>(null);
 const episode=episodes.find(e=>e.id===episodeId);
 const asset=manifest.assets.find(a=>a.kind==='comic_page'&&a.id===episode?.pageIds[page]);
 useEffect(()=>{setImage(null);setError('');if(!asset||summary)return;let live=true,url='';const c=new AbortController();getAsset(manifest,asset,true,c.signal).then(b=>{if(!live)return;url=URL.createObjectURL(b);setImage({id:asset.id,url});}).catch(e=>{if(live)setError(String(e));});return()=>{live=false;c.abort();if(url)URL.revokeObjectURL(url);};},[manifest.versionId,asset?.id,retry,summary]);
 useEffect(()=>{frame.current?.scrollTo({top:0,left:0});},[page,episodeId,summary]);
 useEffect(()=>{if(!focus)return;const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setFocus(false);};window.addEventListener('keydown',escape);return()=>window.removeEventListener('keydown',escape);},[focus]);
 if(!episode)return <p>Chưa có truyện tranh.</p>;
 const pending=episode.status==='pending';
 return <section className={'comic-reader panel'+(focus?' comic-focus':'')} role={focus?'dialog':undefined} aria-modal={focus||undefined} aria-label="Truyện tranh">
 <div className="comic-toolbar"><select aria-label="Chọn tập truyện" value={episodeId} onChange={e=>{setEpisodeId(e.target.value);setPage(0);setZoom(1);setSummary(false);}}>{episodes.map(e=><option key={e.id} value={e.id}>{e.id.replace('TAP_','Tập ')} — {e.title}{e.status==='pending'?' (chưa đủ tranh)':''}</option>)}</select><button className="primary" onClick={()=>setFocus(f=>!f)}>{focus?'Thoát đọc':'⛶ Đọc'}</button></div>
 <div className="comic-title"><b>{episode.title}</b><small>{episode.topic}</small></div>
 <div className="comic-frame" ref={frame}>
 {pending?<div className="comic-text"><h2>Kịch bản — chưa đủ ảnh</h2><p>Tập này chưa có bộ tranh hoàn chỉnh trong gói nguồn.</p><pre>{episode.storyboard??'Chưa có kịch bản.'}</pre></div>:summary?<div className="comic-text"><h2>Kết luận &amp; bẫy thi</h2>{Object.entries(episode.conclusion??{}).map(([k,v])=><p key={k}><b>{k}.</b> {v}</p>)}</div>:error?<div role="alert" className="comic-text">{error}<button onClick={()=>setRetry(v=>v+1)}>Thử lại</button></div>:image&&image.id===asset?.id?<img src={image.url} alt={episode.title+' — Trang '+(page+1)} style={{width:zoom===1?'auto':(zoom*100)+'%',maxWidth:zoom===1?'100%':'none',maxHeight:zoom===1?'100%':'none'}} onError={()=>setError('Không mở được ảnh truyện trên thiết bị này.')}/>:<p role="status">{asset?'Đang tải trang truyện…':'Thiếu ảnh trang này.'}</p>}
 </div>
 {!pending&&<div className="comic-pager"><button disabled={summary||page===0} onClick={()=>setPage(p=>p-1)}>← Trước</button><button aria-label="Thu nhỏ" disabled={summary} onClick={()=>setZoom(z=>Math.max(1,z-.25))}>−</button><span>{summary?'A–F':(page+1)+'/'+episode.pageIds.length}</span><button aria-label="Phóng to" disabled={summary} onClick={()=>setZoom(z=>Math.min(3,z+.25))}>+</button><button className="primary" onClick={()=>{if(summary){setSummary(false);return;}if(page+1<episode.pageIds.length)setPage(p=>p+1);else setSummary(true);}}>{summary?'Về tranh':page+1<episode.pageIds.length?'Tiếp →':'Kết luận'}</button></div>}
 </section>;
}
