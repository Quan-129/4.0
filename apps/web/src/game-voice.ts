import {cloud} from './cloud';
import {getAsset,readVoiceMeta,syncVoiceMeta} from './db';
import {type Manifest,type Question} from './domain';
import {resolveVoiceAsset} from './game-voice-domain';
import {voiceText} from './target-game-domain';

async function hash(s:string){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
}

/** Cache-first Giọng An lookup; resolves completely offline once day assets and voice metadata are cached. */
export async function loadGameVoice(m:Manifest,q:Question):Promise<Blob>{
 const textSha=await hash(voiceText(q));
 const cached=await readVoiceMeta(m.versionId);
 try{
  return await getAsset(m,resolveVoiceAsset(cached,m.versionId,q,textSha),true);
 }catch{
  if(!cloud)throw Error('Chưa cấu hình kho audio An.');
  if(!navigator.onLine)throw Error('Chưa tải đủ audio offline cho câu này. Hãy tải ngày học khi có mạng.');
  const fresh=await syncVoiceMeta(m);
  return getAsset(m,resolveVoiceAsset(fresh,m.versionId,q,textSha),true);
 }
}
