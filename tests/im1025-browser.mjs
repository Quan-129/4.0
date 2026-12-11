// Actual browser pilot using synthetic catalog only; no private source bundle.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
const catalog=['IM1025','SP1007','SP1037','CO3117','IM1019'].map(code=>({code,title:code,kind:'standard',days:[]}));
await mkdir('apps/web/dist/local-content',{recursive:true});
await writeFile('apps/web/dist/local-content/catalog.json',JSON.stringify(catalog));
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--config','apps/web/vite.config.ts','--host','127.0.0.1','--port','4174','--strictPort'],{stdio:'inherit'});
const url='http://127.0.0.1:4174';let browser;
try{
 for(let n=0;n<60;n++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:390,height:844}});
 let page=await context.newPage();
 const go=async day=>{await page.goto(url+'/#/course/IM1025/'+day);await page.locator('.im1025-shadowing').waitFor();};
 await go(111);await page.getByRole('heading',{name:'Bản chất',exact:true}).waitFor();
 let input=page.locator('.im1025-shadowing textarea');
 const target=async()=> (await input.getAttribute('aria-label')).replace('Gõ lại: ','');
 await page.getByRole('button',{name:'Đánh dấu sao đoạn hiện tại'}).click();
 await page.waitForFunction(()=>document.querySelector('.shadow-star')?.getAttribute('aria-pressed')==='true');
 await input.fill('Sai');await page.locator('.shadow-text .wrong').first().waitFor();
 assert.equal(await page.locator('progress').getAttribute('value'),'0');
 const first=await target();
 await input.dispatchEvent('compositionstart');
 await input.fill(first.normalize('NFD'));
 assert.equal(await page.locator('progress').getAttribute('value'),'0');
 await input.dispatchEvent('compositionend',{data:first});
 await page.getByRole('heading',{name:'Mục đích',exact:true}).waitFor();
 await page.waitForFunction(()=>document.querySelector('progress')?.value===1);
 await input.fill('Phân tích');await page.waitForTimeout(350);
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.close();await context.setOffline(true);page=await context.newPage();input=page.locator('.im1025-shadowing textarea');
 await go(111);await page.getByRole('heading',{name:'Mục đích',exact:true}).waitFor();
 await page.waitForFunction(()=>document.querySelector('textarea')?.value==='Phân tích');
 assert.equal(await page.locator('progress').getAttribute('value'),'1');
 await page.getByRole('button',{name:/Cụm 11105/}).click();
 await page.getByRole('heading',{name:'Dữ kiện',exact:true}).waitFor();
 await input.fill(await target());
 await page.getByRole('heading',{name:'Tính công tác A',exact:true}).waitFor();
 await input.fill(await target());
 await page.getByRole('heading',{name:'Tính công tác B',exact:true}).waitFor();
 assert.equal(await page.locator('svg[aria-label="Gantt lịch bắt đầu sớm, đơn vị tuần"] rect').count(),1);
 await page.getByRole('img',{name:'AON bảy trường theo mẫu Bài 2, lượt tính xuôi'}).waitFor();
 for(const width of [320,390,1280]){await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width);}
 const before=await page.locator('progress').getAttribute('value');
 await go(121);await page.getByRole('button',{name:/Gõ lại tất cả/}).click();await input.fill(first);
 await page.getByRole('heading',{name:/Đã hoàn thành lượt gõ lại/}).waitFor();
 await go(111);await page.waitForFunction(v=>String(document.querySelector('progress')?.value)===v,before);
 await go(112);await page.getByText('Nội dung ngày này chưa được phát hành.').waitFor();
 await context.setOffline(false);
 for(const code of ['SP1007','SP1037','CO3117']){await page.goto(url+'/#/course/'+code+'/111');await page.locator('.shadowing-study').waitFor();assert.equal(await page.locator('.im1025-shadowing').count(),0);}
 console.log('PASS: actual Chromium, NFC/IME, segment star replay, draft, cold offline reopen, Gantt progression, placeholder, viewport, regression routes.');
 await context.close();
}finally{await browser?.close();server.kill();}
