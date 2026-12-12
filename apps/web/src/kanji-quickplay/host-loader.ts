import type {HostPack} from './host-adapter.js';
export const kanjiDays=[1,2,3,4,5,6,7] as const;
export type BankPort={readCache:()=>Promise<unknown>;readDay:(day:number)=>Promise<unknown>;readRemote?:()=>Promise<{day:number;data:unknown}[]>;writeCache:(packs:HostPack[])=>Promise<unknown>;validate:(raw:unknown,day:number)=>HostPack;};
// A failed remote request cannot erase previously downloaded packs. Remote valid packs win per day.
export async function loadHostBank(port:BankPort){const packs=new Map<number,HostPack>(),warnings:string[]=[],remoteDays=new Set<number>();const allowed=(d:number)=>kanjiDays.some(v=>v===d);function add(day:number,raw:unknown){if(!allowed(day))return false;try{packs.set(day,port.validate(raw,day));return true;}catch{warnings.push('Gói ngày '+day+' không hợp lệ');return false;}}
 try{const raw=await port.readCache();if(Array.isArray(raw))for(const p of raw)if(p&&typeof p==='object')add(p.day,p);}catch{warnings.push('Không đọc được cache Quick Play');}
 await Promise.all(kanjiDays.map(async day=>{try{const raw=await port.readDay(day);if(raw!==undefined&&raw!==null)add(day,raw);}catch{warnings.push('Không đọc được ngày '+day);}}));
 let remote:'unavailable'|'ok'|'failed'='unavailable';if(port.readRemote){try{const rows=await port.readRemote();for(const row of rows)if(add(row.day,row.data))remoteDays.add(row.day);remote='ok';}catch{remote='failed';warnings.push('Chưa lấy được học liệu trực tuyến');}}
 const result=[...packs.values()].sort((a,b)=>a.day-b.day);try{if(result.length)await port.writeCache(result);}catch{warnings.push('Không lưu được cache học liệu');}return {packs:result,warnings,remote,remoteComplete:kanjiDays.every(day=>remoteDays.has(day)),missing:kanjiDays.filter(day=>!packs.has(day))};}
