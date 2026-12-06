import {test} from 'node:test';
import assert from 'node:assert/strict';
import {timeoutSignal,checkAborted,newUuid,installAbortCompatibility} from '../apps/web/src/compat.ts';
test('fallback works when native AbortSignal.timeout is absent',async()=>{
 const original=Object.getOwnPropertyDescriptor(AbortSignal,'timeout');
 try {
  Object.defineProperty(AbortSignal,'timeout',{value:undefined,writable:true,configurable:true});
  installAbortCompatibility();
  const signal=AbortSignal.timeout(5);
  assert.equal(signal.aborted,false);
  await new Promise<void>(resolve=>signal.addEventListener('abort',()=>resolve(),{once:true}));
  assert.equal(signal.aborted,true);assert.throws(()=>checkAborted(signal));
 }finally{if(original)Object.defineProperty(AbortSignal,'timeout',original);else Reflect.deleteProperty(AbortSignal,'timeout');}
});
test('explicit timeout signal aborts without native timeout API',async()=>{
 const s=timeoutSignal(5);await new Promise<void>(resolve=>s.addEventListener('abort',()=>resolve(),{once:true}));assert.equal(s.aborted,true);
});
test('abort checks work without throwIfAborted',()=>{
 const c=new AbortController();assert.doesNotThrow(()=>checkAborted(c.signal));c.abort();assert.throws(()=>checkAborted(c.signal));
});
test('secure UUID fallback when randomUUID is unavailable',()=>{
 const descriptor=Object.getOwnPropertyDescriptor(crypto,'randomUUID');
 try{Object.defineProperty(crypto,'randomUUID',{value:undefined,configurable:true});const a=newUuid(),b=newUuid();assert.match(a,/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);assert.notEqual(a,b);}
 finally{if(descriptor)Object.defineProperty(crypto,'randomUUID',descriptor);else Reflect.deleteProperty(crypto,'randomUUID');}
});
