// Browser API fallbacks for older Safari, iOS WebKit and Android WebViews.
export function timeoutSignal(ms:number):AbortSignal {
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(new DOMException('Request timed out','TimeoutError')),ms);
 controller.signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
 return controller.signal;
}
export function checkAborted(signal:AbortSignal):void {
 if(signal.aborted)throw signal.reason??new DOMException('Request aborted','AbortError');
}
export function newUuid():string {
 if(typeof globalThis.crypto.randomUUID==='function')return globalThis.crypto.randomUUID();
 const bytes=globalThis.crypto.getRandomValues(new Uint8Array(16));
 bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
 const h=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
}
// Some library code may call these APIs too; never replace native implementations.
export function installAbortCompatibility():void {
 if(typeof AbortSignal.timeout!=='function')Object.defineProperty(AbortSignal,'timeout',{configurable:true,writable:true,value:timeoutSignal});
 if(typeof AbortSignal.prototype.throwIfAborted!=='function')Object.defineProperty(AbortSignal.prototype,'throwIfAborted',{configurable:true,writable:true,value:function(this:AbortSignal){checkAborted(this);}});
}
installAbortCompatibility();
