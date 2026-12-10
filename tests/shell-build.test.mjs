import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile,access} from 'node:fs/promises';import vm from 'node:vm';
test('cloud build has all HTML entry assets and a safe service worker',async()=>{
 const root='apps/web/dist';const html=await readFile(root+'/index.html','utf8');const matches=[...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)];assert.ok(matches.length>0);
 for(const m of matches)await access(root+m[1]);
 assert.ok(html.includes('vite:preloadError'));assert.ok(!html.includes('e.preventDefault();recover()'));assert.ok(html.includes('mt40-shell-'));assert.ok(html.includes('/icons/icon-192.png'));const main=await readFile('apps/web/src/main.tsx','utf8');assert.ok(main.includes("import Reader from './Reader'"));assert.ok(!main.includes("lazy(()=>import('./Reader'))"));
 const source=await readFile(root+'/sw.js','utf8');
 const context=vm.createContext({self:{addEventListener(){}},Response,Request,AbortController,setTimeout});
 vm.runInContext(source,context);
 assert.equal(vm.runInContext("validAsset('/assets/a.js',new Response('<html>',{headers:{'Content-Type':'text/html'}}))",context),false);
 assert.equal(vm.runInContext("validAsset('/assets/a.mjs',new Response('export {}',{headers:{'Content-Type':'application/javascript'}}))",context),true);
 assert.equal(vm.runInContext("validAsset('/assets/a.css',new Response('body{}',{headers:{'Content-Type':'text/css'}}))",context),true);
 assert.equal(vm.runInContext("missing().status",context),404);
 const wr=JSON.parse(await readFile('wrangler.jsonc','utf8'));assert.equal(wr.assets.not_found_handling,'none');
});

test('N2 uses one selected group with the shared day picker and learning track',async()=>{const s=await readFile('apps/web/src/N2Study.tsx','utf8');assert.ok(s.includes('kind="Cụm học"'));assert.ok(s.includes('g=groups[group]'));assert.ok(s.includes('study-flow-track'));assert.ok(!s.includes('pack.groups.map((g,i)=>'));assert.ok(s.includes("gameMode==='endless'?'endless':m"));const p=await readFile('apps/web/src/DayPicker.tsx','utf8');assert.ok(p.includes("kind='Ngày học'"));assert.ok(p.includes('study-group-menu'));});

test('N2 single settings panel drives game mode and sound',async()=>{const s=await readFile('apps/web/src/N2Study.tsx','utf8');assert.equal((s.match(/className="panel n2-settings"/g)||[]).length,1);assert.ok(s.includes('sound={sound}'));assert.ok(s.includes('configure(sound,'));assert.ok(s.includes('n2-settings:'+ "'+account"));assert.ok(s.includes('type="range"'));});

test('N2 previews share actual typing renderer, use local group, and do not write progress',async()=>{const s=await readFile('apps/web/src/N2Study.tsx','utf8'),p=await readFile('apps/web/src/N2StylePreview.tsx','utf8');assert.ok(s.includes('<N2StyleOptions'));assert.ok(s.includes('<N2TypingDisplay'));assert.ok(p.includes('n2PreviewParts(group,open.style)'));assert.ok(p.includes('createPortal'));assert.ok(p.includes('prefers-reduced-motion'));assert.ok(p.includes('clearTimeout'));assert.ok(!p.includes('store.record'));assert.ok(!p.includes('fetch('));assert.ok(!p.includes('AudioContext'));});

test('simulation and reveal pilot stay restricted to day 1; segmented typing shares namespace',async()=>{const s=await readFile('apps/web/src/N2Study.tsx','utf8'),p=await readFile('apps/web/src/N2PilotStudy.tsx','utf8');assert.ok(s.includes('day===1?<PilotSimulation'));assert.ok(s.includes("mode==='type'?<PilotTyping"));assert.ok(s.includes('pilot={day===1}'));assert.ok(s.includes('!pilot&&course===\'grammar\'?masked(cue(t)'));assert.ok(s.includes('masked(expected[0]'));assert.ok(s.includes('pilotRevealUnits(t.item'));assert.ok(p.includes("store.record(ns+':sim:'"));assert.ok(p.includes("store.record(ns+':type:'"));});

test('header music portal and scoped caret following replace bottom overlay',async()=>{const m=await readFile('apps/web/src/main.tsx','utf8'),d=await readFile('apps/web/src/MusicDock.tsx','utf8'),t=await readFile('apps/web/src/TypingStudy.tsx','utf8'),c=await readFile('apps/web/src/mobile.css','utf8');assert.ok(m.includes('id="music-header-slot"'));assert.ok(d.includes('createPortal'));assert.ok(d.includes('music-header-player'));assert.ok(c.includes('>.music-vinyl-only{display:none!important'));assert.ok(t.includes('followTypingCaret(surface.current,caret.current,input.current)'));assert.ok(!t.includes('caret.current?.scrollIntoView'));});

test('live Telex is scoped to input language and current context stays outside scrolling board',async()=>{const p=await readFile('apps/web/src/N2PilotStudy.tsx','utf8'),s=await readFile('apps/web/src/N2Study.tsx','utf8'),d=await readFile('apps/web/src/n2-live-telex.ts','utf8');assert.ok(p.includes('n2LiveTelex(raw,active.kind,[active.text])'));assert.ok(s.includes('n2LiveTelex(raw,kind,expected)'));assert.ok(d.includes("if(kind==='jp')return"));assert.ok(p.indexOf('className="panel n2p-current-strip"')<p.indexOf('className="panel n2p-typing-board"'));assert.ok(p.includes('Bước {Math.min(seg+1'));});

test('completed typing opens recap and keeps original map available',async()=>{const t=await readFile('apps/web/src/TypingStudy.tsx','utf8'),r=await readFile('apps/web/src/KnowledgeRecap.tsx','utf8'),k=await readFile('apps/web/src/KnowledgeMap.tsx','utf8');assert.ok(t.includes('mapPlan&&stats.done&&!showOriginalMap&&<KnowledgeRecap'));assert.ok(t.includes('Xem cây tiến trình gốc'));assert.ok(r.includes('filterRecap'));assert.ok(k.includes('data-recap-id'));assert.ok(k.includes('recap-detail'));});
