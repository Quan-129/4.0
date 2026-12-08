import {test} from 'node:test';import assert from 'node:assert/strict';import {youtubeId,moveTrack,validPreference,playingTrack,trackFromLink,playlistSource,nextAudioIndex,directAudioUrl,trackKey,validMusicPath,musicFileTitle} from '../apps/web/src/music-domain.ts';
test('accept actual YouTube links only',()=>{for(const url of ['https://youtu.be/dQw4w9WgXcQ','https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL123','https://www.youtube.com/shorts/dQw4w9WgXcQ','https://www.youtube.com/live/dQw4w9WgXcQ'])assert.equal(youtubeId(url),'dQw4w9WgXcQ');for(const url of ['https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ','javascript:alert(1)','https://youtube.com/watch?v=bad','https://youtube.com@evil.test/watch?v=dQw4w9WgXcQ','https://youtube.com/playlist?list=abc'])assert.equal(youtubeId(url),null);});
test('settings validation and safe reordering',()=>{assert.ok(validPreference('theme','dark'));assert.ok(validPreference('target_speed',10));assert.ok(!validPreference('target_speed',11));assert.ok(!validPreference('music_volume',-1));assert.ok(!validPreference('music_loop','true'));assert.ok(validPreference('music_playlist',null));assert.ok(!validPreference('unknown','a'));const a=[{videoId:'a',title:'A'},{videoId:'b',title:'B'}];assert.deepEqual(moveTrack(a,0,1),[a[1],a[0]]);assert.equal(moveTrack(a,0,-1),a);});

test('now-playing label follows queue identity and video, not current selection or reordered list',()=>{const lists=[{id:'p',name:'Study',revision:1,tracks:[{videoId:'BBBBBBBBBBB',title:'B'},{videoId:'AAAAAAAAAAA',title:'A'}]}];const queue={ids:['AAAAAAAAAAA','BBBBBBBBBBB'],playlist:'p'};assert.equal(playingTrack(lists,queue,0)?.title,'A');assert.equal(playingTrack(lists,queue,1)?.title,'B');assert.equal(playingTrack([],queue,1)?.videoId,'BBBBBBBBBBB');assert.equal(playingTrack(lists,null,0),null);assert.equal(playingTrack(lists,queue,2),null);});

// Source-level contract complements the domain tests: audio narration must not control music volume, and minimizing must not destroy the player.
import {readFileSync} from 'node:fs';
test('music uses only its account volume and collapse is separate from close',()=>{const dock=readFileSync(new URL('../apps/web/src/MusicDock.tsx',import.meta.url),'utf8'),app=readFileSync(new URL('../apps/web/src/main.tsx',import.meta.url),'utf8');assert.ok(dock.includes('setVolume(latest.current.music_volume)'));assert.ok(!dock.includes('mt40-narration'));assert.ok(!dock.includes('duck.current'));assert.ok(dock.includes('function collapse(){setExpanded(false);setShowVolume(false);}'));assert.ok(app.includes('else setMusicExpanded(v=>!v)'));assert.ok(app.includes('musicOpen&&<MusicDock'));});

test('audio URLs require direct HTTPS media, not YouTube extraction or executable URLs',()=>{assert.equal(directAudioUrl('https://example.com/song.mp3'),'https://example.com/song.mp3');assert.equal(directAudioUrl('https://example.com/track.M4A?x=1'),'https://example.com/track.M4A?x=1');for(const bad of ['http://example.com/a.mp3','javascript:alert(1)','https://youtube.com/a.mp3','https://r1.googlevideo.com/a.mp3','https://name:pass@example.com/a.mp3','https://example.com/page'])assert.equal(directAudioUrl(bad),null);const a=trackFromLink('https://example.com/a.mp3','A')!,y=trackFromLink('https://youtu.be/dQw4w9WgXcQ','Y')!;assert.equal(playlistSource([a]),'audio');assert.equal(playlistSource([y]),'youtube');assert.equal(playlistSource([a,y]),'mixed');assert.notEqual(trackKey(a),trackKey(y));});
test('direct audio playlist advances and wraps only when repeat enabled',()=>{assert.equal(nextAudioIndex(0,3,1,false),1);assert.equal(nextAudioIndex(2,3,1,false),null);assert.equal(nextAudioIndex(2,3,1,true),0);assert.equal(nextAudioIndex(0,3,-1,true),2);assert.equal(nextAudioIndex(0,1,1,true),0);assert.equal(nextAudioIndex(0,0,1,true),null);});

test('private MP3 tracks use account paths, never persist signed URLs, and share the audio-only player',()=>{const path='12345678-1234-1234-1234-123456789abc/abcdef12-1234-1234-1234-123456789abc.mp3';const track={storagePath:path,title:'MP3'};assert.ok(validMusicPath(path));assert.ok(!validMusicPath('../x.mp3'));assert.ok(!validMusicPath('https://example.com/a.mp3'));assert.equal(playlistSource([track]),'audio');assert.equal(playlistSource([track,{audioUrl:'https://example.com/a.mp3',title:'A'}]),'audio');assert.equal(playlistSource([track,{videoId:'AAAAAAAAAAA',title:'Y'}]),'mixed');assert.equal(trackKey(track),'stored:'+path);assert.equal(musicFileTitle('01 - Nhạc.mp3'),'01 - Nhạc');});

import {defaults,pickNextAudioIndex,detectTrackPreview,formatMusicTime} from '../apps/web/src/music-domain.ts';
test('typing bubble preferences are independent and validated',()=>{assert.equal(defaults.typing_sound,true);assert.equal(defaults.typing_volume,20);assert.equal(validPreference('typing_sound',false),true);assert.equal(validPreference('typing_sound','true'),false);for(const n of [0,20,100])assert.equal(validPreference('typing_volume',n),true);for(const n of [-1,101,0.5,'20',null])assert.equal(validPreference('typing_volume',n),false);});
test('smart music helpers: shuffle avoids repeat, link preview detects source, and duration formats cleanly',()=>{
 assert.equal(pickNextAudioIndex(1,3,1,true,false),2);
 assert.equal(pickNextAudioIndex(0,1,1,true,true),0);
 assert.equal(pickNextAudioIndex(0,1,1,false,true),null);
 for(const r of [0,0.25,0.5,0.999]){const next=pickNextAudioIndex(1,4,1,true,true,()=>r);assert.notEqual(next,1);assert.ok(next!==null&&next>=0&&next<4);}
 assert.equal(detectTrackPreview('https://youtu.be/dQw4w9WgXcQ','Lofi')?.kind,'youtube');
 assert.equal(detectTrackPreview('https://example.com/study.mp3')?.kind,'audio');
 assert.equal(detectTrackPreview('not a url'),null);
 assert.equal(formatMusicTime(0),'0:00');
 assert.equal(formatMusicTime(65),'1:05');
 assert.equal(formatMusicTime(3665),'1:01:05');
 assert.equal(formatMusicTime(Number.NaN),'0:00');
});
