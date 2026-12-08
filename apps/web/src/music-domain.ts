export type PreferenceValues={theme:'dark'|'light',target_speed:number,music_volume:number,music_loop:boolean,music_playlist:string|null};
export type PreferenceKey=keyof PreferenceValues;
export const defaults:PreferenceValues={theme:'dark',target_speed:3,music_volume:25,music_loop:true,music_playlist:null};
export function validPreference(k:string,v:unknown):boolean{
 switch(k){case 'theme':return v==='dark'||v==='light';case 'target_speed':return typeof v==='number'&&Number.isInteger(v)&&v>=1&&v<=10;case 'music_volume':return typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=100;case 'music_loop':return typeof v==='boolean';case 'music_playlist':return v===null||typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v);default:return false;}
}
export type Track={videoId:string,title:string,audioUrl?:never}|{audioUrl:string,title:string,videoId?:never};
export type Playlist={id:string,name:string,tracks:Track[],revision:number};
export const validVideoId=(v:string)=>/^[A-Za-z0-9_-]{11}$/.test(v);
export function youtubeId(input:string):string|null{
 try{const u=new URL(input.trim());if(u.protocol!=='https:'&&u.protocol!=='http:')return null;if(u.username||u.password||u.port)return null;
 const host=u.hostname.toLowerCase(),p=u.pathname.split('/').filter(Boolean);
 const id=host==='youtu.be'?p.length===1?p[0]:null:['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','www.youtube-nocookie.com','youtube-nocookie.com'].includes(host)?(u.pathname==='/watch'?u.searchParams.get('v'):p.length===2&&['embed','shorts','live'].includes(p[0])?p[1]:null):null;
 return id&&validVideoId(id)?id:null;}catch{return null;}
}
export function moveTrack(tracks:Track[],index:number,delta:number){const next=index+delta;if(index<0||index>=tracks.length||next<0||next>=tracks.length)return tracks;const out=[...tracks];[out[index],out[next]]=[out[next],out[index]];return out;}

/** Track display follows the playing queue even if preferences change on another device. */
export function playingTrack(lists:Playlist[],queue:{ids:string[],playlist:string}|null,index:number):Track|null{
 const id=queue?.ids[index];if(!id)return null;
 return lists.find(p=>p.id===queue?.playlist)?.tracks.find(t=>t.videoId===id)??{videoId:id,title:'YouTube · '+id};
}

export function directAudioUrl(input:string):string|null{
 try{const u=new URL(input.trim());const h=u.hostname.toLowerCase().replace(/\.$/,'');
 if(u.protocol!=='https:'||u.username||u.password||u.port||u.href.length>2048||/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|googlevideo\.com)$/.test(h))return null;
 if(!/\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(u.pathname))return null;
 return u.href;}catch{return null;}
}
export function trackFromLink(input:string,title:string):Track|null{
 const label=title.trim().slice(0,100),id=youtubeId(input);
 if(id)return {videoId:id,title:label||'YouTube · '+id};
 const url=directAudioUrl(input);if(!url)return null;
 let name=new URL(url).pathname.split('/').pop()||'Audio';
 try{name=decodeURIComponent(name);}catch{}
 return {audioUrl:url,title:label||name.slice(0,100)};
}
export const trackKey=(t:Track)=>t.videoId?'yt:'+t.videoId:'audio:'+t.audioUrl;
export function playlistSource(tracks:Track[]):'youtube'|'audio'|'empty'|'mixed'{
 if(!tracks.length)return 'empty';const yt=tracks.every(t=>typeof t.videoId==='string'&&validVideoId(t.videoId)&&!t.audioUrl),audio=tracks.every(t=>typeof t.audioUrl==='string'&&directAudioUrl(t.audioUrl)!==null&&!t.videoId);
 return yt?'youtube':audio?'audio':'mixed';
}
export function nextAudioIndex(index:number,length:number,delta:number,loop:boolean):number|null{
 if(length<=0||index<0||index>=length||!Number.isInteger(index)||!Number.isInteger(delta))return null;
 const n=index+delta;return n>=0&&n<length?n:loop?((n%length)+length)%length:null;
}
