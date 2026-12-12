import type {Word} from './core.js';
export type Clip = {kanji:string;reading:string;file:string};
export const audioKey=(w:Pick<Word,'kanji'|'reading'>)=>JSON.stringify([w.kanji.normalize('NFC').trim(),w.reading.normalize('NFC').trim()]);
export function clipIndex(raw:unknown,resolve:(file:string)=>string|undefined):Map<string,string>{
 const result=new Map<string,string>();const seen=new Set<string>();if(!raw||typeof raw!=='object'||(raw as {schema?:unknown}).schema!=='kqp-audio-1'||!Array.isArray((raw as {clips?:unknown}).clips))throw Error('Sai định dạng gói audio');
 const clips=(raw as {clips:unknown[]}).clips;if(clips.length>20000)throw Error('Gói audio quá lớn');
 for(const item of clips){const c=item as Clip;if(!c||typeof c.kanji!=='string'||!c.kanji.trim()||typeof c.reading!=='string'||!c.reading.trim()||typeof c.file!=='string'||!/^audio\/[a-f0-9]{64}\.mp3$/.test(c.file))throw Error('Mục audio không hợp lệ');const key=audioKey(c);if(seen.has(key))throw Error('Trùng cách đọc trong gói audio');seen.add(key);const url=resolve(c.file);if(url)result.set(key,url);}
 return result;
}
// Avoid guessing when the stored reading is a list, annotation, or otherwise ambiguous.
export const singleKana=(s:string)=>/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u.test(s.normalize('NFC').trim());
export type AudioPort={clip:(url:string,done:()=>void,fail:()=>void)=>void;local:(reading:string,done:()=>void,fail:()=>void)=>boolean;stop:()=>void};
export class Pronunciation {
 private token=0;private pending:Word[]=[];private running=false;private deadline=0;
 constructor(private port:AudioPort,private clips:Map<string,string>,private status:(s:string)=>void,private now=()=>Date.now()){}
 get busy(){return this.running&&this.now()<this.deadline;}
 stop(){this.token++;this.pending=[];this.running=false;this.port.stop();}
 play(words:Word[]){this.stop();this.pending=[...new Map(words.map(w=>[audioKey(w),w])).values()];this.next();}
 private next(){const w=this.pending.shift();if(!w){this.running=false;return;}const token=++this.token;this.running=true;this.deadline=this.now()+6000;
 const finish=()=>{if(token!==this.token)return;this.token++;this.running=false;this.next();};
 const fallback=()=>{if(token!==this.token)return;if(singleKana(w.reading)&&this.port.local(w.reading,finish,()=>{if(token!==this.token)return;this.status('Không phát được giọng Nhật cục bộ.');finish();})){this.status('Giọng Nhật cục bộ trên thiết bị.');}else{this.status(singleKana(w.reading)?'Chưa có bản ghi hoặc giọng Nhật cục bộ.':'Cách đọc có nhiều thành phần · cần bản ghi đã xác minh.');finish();}};
 const url=this.clips.get(audioKey(w));if(url){this.status('Bản ghi tiếng Nhật từ gói audio.');this.port.clip(url,finish,fallback);}else fallback();
 }
}
export function browserAudioPort():AudioPort{let player:HTMLAudioElement|undefined;let speech:SpeechSynthesisUtterance|undefined;let timeout=0;
 const reset=()=>{clearTimeout(timeout);if(player){player.onended=null;player.onerror=null;player.pause();player.removeAttribute('src');player.load();player=undefined;}if(speech){speech.onend=null;speech.onerror=null;speech=undefined;window.speechSynthesis?.cancel();}};
 return {stop:reset,clip(url,done,fail){reset();const a=new Audio(url);player=a;let settled=false;const end=(fn:()=>void)=>{if(settled||player!==a)return;settled=true;reset();fn();};a.onended=()=>end(done);a.onerror=()=>end(fail);timeout=window.setTimeout(()=>end(fail),6000);void a.play().catch(()=>end(fail));},local(reading,done,fail){reset();const synth=window.speechSynthesis;const voice=synth?.getVoices().find(v=>/^ja(?:-|_|$)/i.test(v.lang)&&v.localService);if(!voice)return false;const u=new SpeechSynthesisUtterance(reading);speech=u;u.voice=voice;u.lang=voice.lang;let settled=false;const end=(fn:()=>void)=>{if(settled||speech!==u)return;settled=true;reset();fn();};u.onend=()=>end(done);u.onerror=()=>end(fail);timeout=window.setTimeout(()=>end(fail),6000);try{synth.speak(u);}catch{end(fail);}return true;}};
}
