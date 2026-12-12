// Explicit staged rollout: the app and cloud checkpoint are independent opt-ins.
export function quickPlayEnabled(flag:unknown,course:string,hash:string):boolean {
 return flag==='1'&&course==='kanji'&&!hash.endsWith('/legacy');
}
export function cloudAllowed(flag:unknown,account:string,missing:readonly number[],skipped:number,remoteComplete:boolean):boolean {
 // Cached packs still permit offline play, but are not authoritative for cross-device writes.
 return flag==='1'&&account!=='local-preview'&&missing.length===0&&skipped===0&&remoteComplete===true;
}
