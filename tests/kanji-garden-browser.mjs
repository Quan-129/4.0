import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {fixturePacks} from './kanji-garden-fixture.mjs';
await mkdir('apps/web/dist/local-content',{recursive:true});await writeFile('apps/web/dist/local-content/catalog.json','[]');
const url='http://127.0.0.1:4179',server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--config','apps/web/vite.config.ts','--host','127.0.0.1','--port','4179','--strictPort'],{stdio:'inherit'});let browser;
try{for(let n=0;n<60;n++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,250))}
 browser=await chromium.launch();const context=await browser.newContext({viewport:{width:1440,height:900}});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url+'/#/garden');await page.locator('.garden-course-picker').waitFor();
 await page.evaluate(async packs=>{await new Promise((resolve,reject)=>{const r=indexedDB.open('muctieu40-v1');r.onerror=()=>reject(r.error);r.onsuccess=()=>{const db=r.result,t=db.transaction('meta','readwrite');t.objectStore('meta').put({key:'kqp-bank:local-preview',value:packs});t.oncomplete=()=>{db.close();resolve()};t.onerror=()=>{db.close();reject(t.error)}}})},fixturePacks());
 await page.locator('.garden-course-row[data-course="N2KANJI"]').click();const map=page.frameLocator('.law-map-frame');await map.locator('body[data-map-trees="16"]').waitFor();await page.locator('.map-quiz-home').waitFor();assert.match(await page.locator('.garden-stats').innerText(),/0\/956/);
 await page.locator('.garden-map-picker select').selectOption('1');await map.locator('body[data-focus-id="map:1"]').waitFor();
 await map.locator('.node[data-id="map:1"]').press('Enter');const lesson=page.getByRole('article',{name:'Học Bài 60'});await lesson.waitFor();assert.equal(await lesson.locator('.kanji-note-row').count(),14);
 await lesson.getByRole('button',{name:'2. Tự tái hiện',exact:true}).click();assert.match(await lesson.locator('.kanji-note-fields').first().innerText(),/••••/);await lesson.locator('.kanji-glyph').first().click();assert.match(await lesson.locator('.kanji-note-fields').first().innerText(),/HÁN 60-1/);
 await lesson.getByRole('button',{name:'3. Ghép chữ',exact:true}).click();await lesson.locator('.kanji-tiles').waitFor();
 await lesson.getByRole('button',{name:'4. Cách đọc',exact:true}).click();await lesson.getByRole('textbox',{name:'Kana luyện thử'}).fill('かな60-1');await lesson.getByRole('textbox',{name:'Romaji luyện thử'}).fill('kana60-1');await lesson.getByRole('button',{name:'Kiểm tra cách đọc'}).click();await lesson.getByText('Chính xác!',{exact:true}).waitFor();
 await lesson.getByRole('button',{name:'5. Nhận diện ngược',exact:true}).click();await lesson.locator('.kanji-tiles').waitFor();
 await lesson.getByRole('button',{name:'Luyện Quiz',exact:true}).click();await lesson.waitFor({state:'detached'});await page.locator('.map-quiz-answers button').filter({hasText:'HÁN 60-1'}).first().click();await page.getByRole('button',{name:'Đã hiểu – tiếp tục'}).click();
 await page.getByRole('textbox',{name:'Nhập cách đọc Hán tự'}).fill('かな60-1');await page.getByRole('button',{name:'Kiểm tra',exact:true}).click();await page.getByRole('button',{name:'Đã hiểu – tiếp tục'}).click();
 await page.getByRole('textbox',{name:'Nhập cách đọc Hán tự'}).fill('kana60-1');await page.getByRole('button',{name:'Kiểm tra',exact:true}).click();await page.getByRole('button',{name:'Đã hiểu – tiếp tục'}).click();
 await page.locator('.map-quiz-answers button').filter({hasText:'Nghĩa 60-1'}).first().click();await map.locator('.node[data-id="map:1.0.0"][data-learned="true"]').waitFor();assert.equal(await map.locator('.node[data-id="map:1.0.0"] [data-field-state="correct"]').count(),4);assert.match(await page.locator('.garden-stats').innerText(),/4\/956/);
 await page.reload();await page.locator('.map-quiz-home').waitFor();assert.match(await page.locator('.garden-stats').innerText(),/4\/956/);assert.deepEqual(errors,[]);console.log('PASS N2 Kanji Garden: five steps, 956 tasks, four field dots, reload');
}finally{await browser?.close();server.kill()}
