// Synthetic content only. Exercises actual app, actual Dexie and service worker.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
const catalog=['IM1019','SP1007','SP1037','CO3117'].map(code=>({code,title:code,kind:'standard',days:[]}));
await mkdir('apps/web/dist/local-content',{recursive:true});
await writeFile('apps/web/dist/local-content/catalog.json',JSON.stringify(catalog));
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--config','apps/web/vite.config.ts','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
const url='http://127.0.0.1:4173';let browser;
const part=(id,text)=>({id,title:id,text,reviewText:text,matchMode:'vi_text',visual:{type:'flow',alt:'Visual '+id,data:{nodes:[id,text]}},sources:[{file:'synthetic.pdf',page:1}],lo:['LO1.1']});
const pack={course:'IM1019',day:111,version:'fixture-v1',clusters:[{id:'c1',title:'Fixture',parts:[part('p1','Tiếp thị'),part('p2','Giá trị')]}]};
try{
 for(let n=0;n<60;n++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:390,height:844}});
 let page=await context.newPage();
 await page.goto(url+'/#/course/IM1019/111');
 await page.getByLabel('Nhập gói IM1019 riêng').setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(pack))});
 await page.getByRole('heading',{name:'p1',exact:true}).waitFor();
 await page.getByRole('button',{name:'Đánh dấu sao đoạn hiện tại'}).click();
 await page.waitForFunction(()=>document.querySelector('.shadow-star')?.getAttribute('aria-pressed')==='true');
 const input=page.locator('.im1019-shadowing textarea');
 await input.fill('Sai');await page.locator('.shadow-text .wrong').first().waitFor();
 assert.equal(await page.locator('progress').getAttribute('value'),'0');
 await input.fill('Tiếp thị'.normalize('NFD'));
 await page.getByRole('heading',{name:'p2',exact:true}).waitFor();
 await page.waitForFunction(()=>document.querySelector('progress')?.value===1);
 await input.fill('Giá');await page.waitForTimeout(300);
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.close();await context.setOffline(true);page=await context.newPage();
 await page.goto(url+'/#/course/IM1019/111');
 await page.getByRole('heading',{name:'p2',exact:true}).waitFor();
 assert.equal(await page.locator('textarea').inputValue(),'Giá');
 assert.equal(await page.locator('progress').getAttribute('value'),'1');
 await page.locator('textarea').fill('Giá trị');await page.getByRole('heading',{name:/Đã hoàn thành ngày học/}).waitFor();
 await page.goto(url+'/#/course/IM1019/121');await page.getByRole('button',{name:'Gõ lại tất cả'}).waitFor();
 await page.getByRole('button',{name:'Gõ lại tất cả'}).click();await page.locator('textarea').fill('Tiếp thị');
 await page.getByRole('heading',{name:/Đã kết thúc lượt ôn/}).waitFor();
 await page.goto(url+'/#/course/IM1019/111');await page.getByRole('heading',{name:/Đã hoàn thành ngày học/}).waitFor();
 assert.equal(await page.locator('progress').getAttribute('value'),'2');
 for(const width of [320,390,1280]){await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width);}
 await context.setOffline(false);
 for(const code of ['SP1007','SP1037','CO3117']){await page.goto(url+'/#/course/'+code+'/111');await page.locator('.shadowing-study').waitFor();assert.equal(await page.locator('.im1019-shadowing').count(),0);}
 // Shared compact navigation on the four other shadowing modules.
 for(const code of ['SP1007','SP1037','IM1019','IM1025']){
  await page.goto(url+'/#/course/'+code+'/111');
  const header=page.locator('.compact-study-header');
  await header.waitFor();
  for(const width of [320,390,1280]){
   await page.setViewportSize({width,height:844});
   assert.ok(await header.evaluate((el,limit)=>el.getBoundingClientRect().height<=limit,width>700?110:180),'compact '+code+' '+width);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+code+' '+width);
   const rail=page.locator('.compact-cluster-rail');
   if(await rail.count())assert.ok(await rail.evaluate(el=>new Set([...el.children].map(x=>Math.round(x.getBoundingClientRect().top))).size<=1),'one row '+code+' '+width);
  }
 }

 // CO3117 Day 12: compact rail and navigation, desktop/mobile.
 await page.goto(url+'/#/course/CO3117/131');
 const rail=page.locator('.co3117-cluster-rail');
 await rail.locator('.shadow-tab').first().waitFor();
 assert.equal(await rail.locator('.shadow-tab').count(),12);
 for(const width of [320,390,1280]){
  await page.setViewportSize({width,height:844});
  const compactHeader=page.locator('.co3117-compact-header');
  assert.ok(await compactHeader.evaluate((el,limit)=>el.getBoundingClientRect().height<=limit,width>700?92:148),'compact header at '+width);
  assert.ok(await page.getByRole('button',{name:'Mở bản chép A4'}).isVisible());
  assert.equal(await page.locator('.co3117-compact-header progress').count(),1);
  assert.ok(await rail.evaluate(el=>el.scrollWidth>el.clientWidth));
  assert.ok(await rail.evaluate(el=>new Set([...el.children].map(x=>Math.round(x.getBoundingClientRect().top))).size===1),'one row at '+width);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'CO3117 overflow at '+width);
 }
 await page.getByRole('button',{name:'Cuộn cụm sang phải'}).click();
 await page.waitForFunction(()=>document.querySelector('.co3117-cluster-rail').scrollLeft>0);
 await rail.locator('.shadow-tab').last().locator('button').click();
 await page.getByRole('heading',{name:'Nhận diện đề xác suất',exact:true}).waitFor();
 assert.equal(await rail.locator('.shadow-tab').last().locator('button').getAttribute('aria-current'),'true');
 await rail.locator('.shadow-tab').first().locator('button').click();
 await page.getByRole('heading',{name:'Đọc dữ kiện',exact:true}).waitFor();

 // A4: all ten topics in one continuous PDF, actual file download.
 await page.goto(url+'/#/course/CO3117/142');
 const downloadLink=page.getByRole('link',{name:'↓ Tải PDF'});
 await downloadLink.waitFor({timeout:30000});
 const pageImages=page.locator('.co3117-a4-page');
 assert.ok(await pageImages.count()>=10);
 assert.deepEqual(await pageImages.evaluateAll(nodes=>[...new Set(nodes.map(n=>Number(n.dataset.topic)))]),[1,2,3,4,5,6,7,8,9,10]);
 const bytes=await downloadLink.evaluate(async a=>Array.from(new Uint8Array(await (await fetch(a.href)).arrayBuffer()).slice(0,8)));
 assert.equal(Buffer.from(bytes).toString(),'%PDF-1.4');
 const [download]=await Promise.all([page.waitForEvent('download'),downloadLink.click()]);
 assert.equal(download.suggestedFilename(),'CO3117_A4_10_dang_bai_tap.pdf');
 assert.equal(await download.failure(),null);
 for(const width of [320,390,1280]){await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'A4 overflow '+width);}

 console.log('PASS: actual Chromium, local fixture, wrong/right NFC, star replay, draft, cold offline reopen, old routes, viewport checks.');
 await context.close();
}finally{await browser?.close();server.kill();}
