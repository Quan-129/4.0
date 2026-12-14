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
 await map.locator('.node[data-id="map:1"]').press('Enter');const lesson=page.getByRole('article',{name:'Học Bài 60'});await lesson.waitFor();
 const footerGeometry=await lesson.locator('.tree-lesson-footer').evaluate(el=>({height:el.getBoundingClientRect().height,width:el.getBoundingClientRect().width,button:el.querySelector('.tree-lesson-close').getBoundingClientRect().width,note:getComputedStyle(el.querySelector('.tree-lesson-footer-note')).whiteSpace}));assert.ok(footerGeometry.height<=50,'notebook footer fits one compact row');assert.ok(footerGeometry.button<Math.min(200,footerGeometry.width*.8),'close button is not full width');assert.equal(footerGeometry.note,'nowrap');
assert.equal(await lesson.locator('.kanji-guided-fields>div').count(),4);assert.equal(await lesson.getAttribute('data-kanji-step'),'1');
 const waitWord=async(step,j)=>{await page.waitForFunction(({step,j})=>{const el=document.querySelector('[data-kanji-lesson]');return el?.dataset.kanjiStep===String(step)&&el?.dataset.kanjiWord==='k60-1-'+j},{step,j})};
 for(let j=1;j<=14;j++){await waitWord(1,j);await lesson.getByRole('button',{name:'Đã nhớ – tiếp tục',exact:true}).click()}
 await waitWord(2,1);assert.match(await lesson.locator('.kanji-guided-fields').innerText(),/••••/);
 await lesson.getByRole('button',{name:'Hiện đáp án',exact:true}).click();assert.match(await lesson.locator('.kanji-guided-fields').innerText(),/HÁN 60-1/);await lesson.getByRole('button',{name:'Chưa nhớ · ôn lại',exact:true}).click();
 for(const j of [...Array.from({length:13},(_,i)=>i+2),1]){await waitWord(2,j);await lesson.getByRole('button',{name:'Hiện đáp án',exact:true}).click();await lesson.getByRole('button',{name:'Đã nhớ – tiếp tục',exact:true}).click()}
 await waitWord(3,1);await lesson.getByRole('button',{name:'Chưa nhớ · xem đáp án',exact:true}).click();await lesson.getByText('Chưa đúng · từ này sẽ quay lại',{exact:true}).waitFor();
 for(const j of [...Array.from({length:13},(_,i)=>i+2),1]){await waitWord(3,j);for(const c of Array.from('試60-'+j)){await lesson.locator('.kanji-tiles button:enabled').filter({hasText:new RegExp('^'+c+'$')}).first().click()}}
 for(let j=1;j<=14;j++){await waitWord(4,j);assert.equal(await lesson.locator('input,textarea').count(),0);await lesson.locator('.kanji-guided-options').getByRole('button',{name:'かな60-'+j,exact:true}).click();await lesson.locator('.kanji-guided-options').getByRole('button',{name:'kana60-'+j,exact:true}).click()}
 for(let j=1;j<=14;j++){await waitWord(5,j);await lesson.locator('.kanji-guided-options').getByRole('button',{name:'試60-'+j,exact:true}).click()}
 await lesson.waitFor({state:'detached'});await page.locator('.map-quiz-answers button').filter({hasText:'HÁN 60-1'}).first().click();await page.getByRole('button',{name:'Đã hiểu – tiếp tục'}).click();
 await page.locator('.map-quiz-answers button span').filter({hasText:/^かな60-1$/}).click();await page.getByRole('button',{name:'Đã hiểu – tiếp tục'}).click();
 await page.locator('.map-quiz-answers button span').filter({hasText:/^kana60-1$/}).click();await page.getByRole('button',{name:'Đã hiểu – tiếp tục'}).click();
 await page.locator('.map-quiz-answers button').filter({hasText:'Nghĩa 60-1'}).first().click();await map.locator('.node[data-id="map:1.0.0"][data-learned="true"]').waitFor();assert.equal(await map.locator('.node[data-id="map:1.0.0"] [data-field-state="correct"]').count(),4);assert.match(await page.locator('.garden-stats').innerText(),/4\/956/);
 await page.reload();await page.locator('.map-quiz-home').waitFor();assert.match(await page.locator('.garden-stats').innerText(),/4\/956/);assert.deepEqual(errors,[]);console.log('PASS N2 Kanji Garden: five steps, 956 tasks, four field dots, reload');
}finally{await browser?.close();server.kill()}
