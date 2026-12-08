/** Reuse a single media element, including across legacy question remounts.
 * A real user tap enables the element; if policy still blocks playback, retry the
 * already-loaded source directly from a tap (without another asynchronous fetch).
 * The silent PCM clip is only used on an explicit Start gesture, never on page load.
 */
let element:HTMLAudioElement|null=null,owner:symbol|null=null,objectUrl='',primed=false,revision=0;
function media(){if(!element){element=new Audio();element.preload='auto';element.muted=false;}return element;}
function silentClip(){
 const b=new Uint8Array(44+1600),v=new DataView(b.buffer);
 const tag=(at:number,s:string)=>{for(let i=0;i<s.length;i++)b[at+i]=s.charCodeAt(i);};
 tag(0,'RIFF');v.setUint32(4,b.length-8,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,1600,true);
 return new Blob([b],{type:'audio/wav'});
}
function releaseUrl(){if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl='';}}
export function unlockNarration(){
 if(primed||owner)return;
 const a=media();primed=true;releaseUrl();objectUrl=URL.createObjectURL(silentClip());a.src=objectUrl;
 const id=++revision;
 try{void a.play().catch(()=>{if(id===revision)primed=false;});}catch{primed=false;}
}
export function stopNarration(key:symbol){
 if(owner!==key)return;
 owner=null;revision++;const a=media();a.onended=null;a.onerror=null;a.onplaying=null;a.pause();a.removeAttribute('src');a.load();releaseUrl();
}
export function prepareNarration(key:symbol,blob:Blob,ended:()=>void,failed:()=>void){
 const a=media();if(owner)stopNarration(owner);else{a.pause();releaseUrl();}
 owner=key;revision++;
 const source=URL.createObjectURL(blob);objectUrl=source;a.src=source;a.muted=false;
 const current=()=>owner===key&&objectUrl===source;
 a.onended=()=>{if(current())ended();};a.onerror=()=>{if(current())failed();};
}
export async function playPreparedNarration(key:symbol){
 if(owner!==key)throw Error('Audio chưa sẵn sàng');
 const a=media();await a.play();if(owner===key)primed=true;
}
export function isPlaybackBlocked(error:unknown){return error instanceof Error&&error.name==='NotAllowedError';}
