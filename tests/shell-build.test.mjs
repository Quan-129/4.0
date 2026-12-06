import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile,access} from 'node:fs/promises';import vm from 'node:vm';
test('cloud build has all HTML entry assets and a safe service worker',async()=>{
 const root='apps/web/dist';const html=await readFile(root+'/index.html','utf8');const matches=[...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)];assert.ok(matches.length>0);
 for(const m of matches)await access(root+m[1]);
 assert.ok(html.includes('vite:preloadError'));
 const source=await readFile(root+'/sw.js','utf8');
 const context=vm.createContext({self:{addEventListener(){}},Response,Request,AbortController,setTimeout});
 vm.runInContext(source,context);
 assert.equal(vm.runInContext("validAsset('/assets/a.js',new Response('<html>',{headers:{'Content-Type':'text/html'}}))",context),false);
 assert.equal(vm.runInContext("validAsset('/assets/a.mjs',new Response('export {}',{headers:{'Content-Type':'application/javascript'}}))",context),true);
 assert.equal(vm.runInContext("validAsset('/assets/a.css',new Response('body{}',{headers:{'Content-Type':'text/css'}}))",context),true);
 assert.equal(vm.runInContext("missing().status",context),404);
 const wr=JSON.parse(await readFile('wrangler.jsonc','utf8'));assert.equal(wr.assets.not_found_handling,'none');
});
