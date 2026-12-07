import {type Asset,type Question} from './domain.ts';

export type VoiceMetaEntry={
 id:string;
 version_id:string;
 question_id:string;
 object_key:string;
 bytes:number;
 sha256:string;
 text_sha256:string;
};

export function voiceMetaKey(uid:string,versionId:string){
 return 'voice-meta:'+uid+':'+versionId;
}

export function toVoiceAsset(entry:VoiceMetaEntry):Asset{
 return {
  id:entry.id,
  path:entry.object_key,
  kind:'game_audio',
  bytes:entry.bytes,
  sha256:entry.sha256,
 };
}

export function resolveVoiceAsset(
 entries:VoiceMetaEntry[]|undefined,
 versionId:string,
 question:Question,
 expectedTextSha256:string,
):Asset{
 const entry=entries?.find(e=>e.version_id===versionId&&e.question_id===question.id);
 if(!entry)throw Error('Chưa có audio An đã xuất bản cho câu này.');
 if(entry.text_sha256!==expectedTextSha256)throw Error('Audio không khớp văn bản câu hỏi.');
 return toVoiceAsset(entry);
}
