// Original synthesized water pops; no recordings, requests or timers for audio playback.
export type BubbleKind='correct'|'wrong'|'space'|'delete'|'tab'|'complete'|'preview';
const shapes:Record<BubbleKind,{hz:number,end:number,ms:number,amp:number}>={
 correct:{hz:570,end:860,ms:66,amp:.35},
 wrong:{hz:340,end:470,ms:75,amp:.27},
 space:{hz:420,end:620,ms:55,amp:.24},
 delete:{hz:300,end:420,ms:45,amp:.20},
 tab:{hz:410,end:730,ms:106,amp:.42},
 complete:{hz:560,end:920,ms:85,amp:.30},
 preview:{hz:510,end:740,ms:60,amp:.29}
};
/** A tiny damped resonant chirp with a filtered, soft watery transient. */
export function bubbleSamples(kind:BubbleKind,rate:number,variation=0,seed=1){
 const p=shapes[kind],v=1+Math.max(-1,Math.min(1,variation))*.12,d=p.ms/1000,n=Math.max(2,Math.ceil(d*rate)),out=new Float32Array(n);
 let phase=0,noise=0,rng=seed>>>0;
 for(let i=0;i<n;i++){
  const t=i/rate,x=i/(n-1),f=(p.hz+(p.end-p.hz)*(1-Math.exp(-x*4)))*v;
  phase+=2*Math.PI*f/rate;rng=(Math.imul(rng,1664525)+1013904223)>>>0;noise=.86*noise+.14*(rng/4294967296*2-1);
  const attack=Math.min(1,t/.004),tail=Math.pow(1-x,2),envelope=attack*tail*Math.exp(-3.2*x);
  out[i]=p.amp*envelope*(.82*Math.sin(phase)+.13*Math.sin(phase*1.98)+.05*noise*Math.exp(-12*x));
 }
 out[0]=0;out[n-1]=0;return out;
}
/** Compare actual normalized input changes, not keydown: duplicate input/change/IME-end events are silent. */
export function bubbleEvent(previous:string,next:string,target:string,provisional=false):BubbleKind|null{
 const a=Array.from(previous.normalize('NFC')),b=Array.from(next.normalize('NFC')),t=Array.from(target.normalize('NFC'));
 if(a.join('')===b.join(''))return null;
 let start=0;while(start<a.length&&start<b.length&&a[start]===b[start])start++;
 let ae=a.length,be=b.length;while(ae>start&&be>start&&a[ae-1]===b[be-1]){ae--;be--;}
 if(be===start)return 'delete';
 const inserted=b.slice(start,be);if(inserted.every(c=>/\s/u.test(c)))return 'space';
 if(provisional)return 'preview';
 return inserted.every((c,i)=>c===t[start+i])?'correct':'wrong';
}
type AudioWindow=Window&{webkitAudioContext?:typeof AudioContext};
export class BubbleAudio{
 private context:AudioContext|null=null;private master:GainNode|null=null;private compressor:DynamicsCompressorNode|null=null;
 private sounds=new Map<string,AudioBuffer>();private active=new Set<AudioBufferSourceNode>();private pending=0;private disposed=false;
 private enabled=true;private volume=20;
 configure(enabled:boolean,volume:number){this.enabled=enabled;this.volume=Math.max(0,Math.min(100,volume));if(this.master&&this.context)this.master.gain.setTargetAtTime(enabled?this.volume/100:0,this.context.currentTime,.012);if(!enabled||!this.volume)this.pending++;}
 /** Called from real pointer/key/input gestures. Never create an autoplay context on mount. */
 unlock(){if(this.disposed||!this.enabled||!this.volume)return;try{
  if(!this.context){const C=window.AudioContext||(window as AudioWindow).webkitAudioContext;if(!C)return;const c=new C();this.context=c;this.master=c.createGain();this.master.gain.value=this.volume/100;this.compressor=c.createDynamicsCompressor();this.compressor.threshold.value=-18;this.compressor.knee.value=18;this.compressor.ratio.value=5;this.compressor.attack.value=.003;this.compressor.release.value=.08;this.master.connect(this.compressor);this.compressor.connect(c.destination);}
  if(this.context.state!=='running'&&this.context.state!=='closed')void this.context.resume().catch(()=>{});
 }catch{/* sound support must never interrupt typing */}}
 private emit(kind:BubbleKind,offset=0,variant?:number){const c=this.context,m=this.master;if(!c||!m||c.state!=='running'||!this.enabled||!this.volume||this.disposed)return;
  // Bounded polyphony avoids a buildup when typing quickly.
  if(this.active.size>=12)return;
  const v=variant??Math.floor(Math.random()*7),key=kind+':'+v;let buffer=this.sounds.get(key);
  if(!buffer){const samples=bubbleSamples(kind,c.sampleRate,(v-3)/3,17+v*113);buffer=c.createBuffer(1,samples.length,c.sampleRate);buffer.getChannelData(0).set(samples);this.sounds.set(key,buffer);}
  const source=c.createBufferSource();source.buffer=buffer;source.connect(m);this.active.add(source);source.onended=()=>{this.active.delete(source);source.disconnect();};source.start(c.currentTime+offset);
 }
 play(kind:BubbleKind){if(this.disposed||!this.enabled||!this.volume)return;try{this.unlock();const c=this.context;if(!c)return;const token=++this.pending;
  const fire=()=>{if(token!==this.pending||this.disposed||document.hidden)return;if(kind==='complete'){this.emit('complete',.075,1);this.emit('complete',.145,3);this.emit('complete',.22,5);}else this.emit(kind);};
  if(c.state==='running')fire();else if(c.state!=='closed')void c.resume().then(fire).catch(()=>{});
 }catch{/* audio optional */}}
 close(){this.disposed=true;this.pending++;for(const a of this.active){try{a.stop();a.disconnect();}catch{}}this.active.clear();this.sounds.clear();const c=this.context;this.context=null;if(c&&c.state!=='closed')void c.close().catch(()=>{});}
}
