import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
await mkdir('apps/web/dist/local-content',{recursive:true});
await writeFile('apps/web/dist/local-content/catalog.json',JSON.stringify([{code:'SP1037',title:'Tư tưởng Hồ Chí Minh',kind:'standard',days:[]}]));
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--config','apps/web/vite.config.ts','--host','127.0.0.1','--port','4177','--strictPort'],{stdio:'inherit'});
const url='http://127.0.0.1:4177';let browser;
try{
 for(let n=0;n<60;n++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,250))}
 browser=await chromium.launch();const context=await browser.newContext({viewport:{width:390,height:844}});let page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url+'/#/garden/SP1037');await page.getByRole('button',{name:'Bắt đầu chăm sóc cây'}).waitFor();
 assert.match(await page.locator('.garden-stats').textContent(),/0\/55/);
 assert.equal(await page.locator('.garden-panel').textContent(),'');
 assert.equal(await page.locator('.garden-panel').getAttribute('class'),'garden-panel garden-empty');
 assert.equal(await page.locator('.garden-branch-list').count(),0);
 assert.equal(await page.locator('.garden-svg [data-node]').count(),78);assert.equal(await page.locator('.garden-svg [data-depth="4"]').count(),55);
 const stableNodes=await page.locator('.garden-svg [data-node]').evaluateAll(ns=>ns.map(n=>[n.getAttribute('data-node'),n.getAttribute('transform')]));
 const overviewTransform=await page.locator('.garden-svg > g').getAttribute('transform');
 await page.getByRole('tab',{name:'Danh sách'}).click();
 assert.equal(await page.locator('.garden-branch-list button').count(),19);
 await page.getByRole('textbox',{name:'Tìm kiến thức'}).fill('Khái niệm tư tưởng Hồ Chí Minh');
 assert.equal(await page.locator('.garden-branch-list button').count(),1);
 await page.locator('.garden-branch-list button').click();
 await page.waitForFunction(()=>document.querySelector('.garden-svg')?.getAttribute('data-scope')==='cl:1');
 assert.equal(await page.locator('.garden-svg [data-node]').count(),78);assert.equal(await page.locator('.garden-svg [data-depth="4"]').count(),55);
 await page.waitForTimeout(400);
 assert.notEqual(await page.locator('.garden-svg > g').getAttribute('transform'),overviewTransform,'camera must focus on branch');
 assert.deepEqual(await page.locator('.garden-svg [data-node]').evaluateAll(ns=>ns.map(n=>[n.getAttribute('data-node'),n.getAttribute('transform')])),stableNodes,'all nodes must stay in place during focus');
 await page.getByRole('button',{name:'Toàn cây'}).click();
 await page.waitForFunction(()=>document.querySelector('.garden-svg')?.getAttribute('data-scope')==='root');
 await page.getByRole('tab',{name:'Tiến độ'}).click();
 assert.equal(await page.locator('.garden-meter progress').count(),5);
 await page.getByRole('tab',{name:'Đóng nội dung'}).click();
 await page.setViewportSize({width:1440,height:900});
 await page.waitForTimeout(350);
 const geometry=await page.evaluate(()=>{const tree=document.querySelector('.garden-tree').getBoundingClientRect(),panel=document.querySelector('.garden-panel').getBoundingClientRect(),viewport=document.querySelector('.garden-viewport').getBoundingClientRect(),ns=[...document.querySelectorAll('.garden-svg [data-node]')].map(n=>n.getBoundingClientRect());return {share:tree.width/(tree.width+panel.width),fits:ns.every(r=>r.left>=viewport.left-1&&r.right<=viewport.right+1&&r.top>=viewport.top-1&&r.bottom<=viewport.bottom+1),visibleText:document.querySelector('.garden-svg [data-node] text').getBoundingClientRect().height,ratio:(Math.max(...ns.map(r=>r.right))-Math.min(...ns.map(r=>r.left)))/(Math.max(...ns.map(r=>r.bottom))-Math.min(...ns.map(r=>r.top))),overlap:ns.some((a,i)=>ns.slice(i+1).some(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2))}});
 assert.ok(Math.abs(geometry.share-.5)<.015,'default equal panes '+geometry.share);
 assert.notEqual(await page.locator('.garden-panel-content').getAttribute('hidden'),null);
 assert.ok(geometry.fits,'overview nodes must fit viewport');
 assert.ok(geometry.visibleText>=12,'overview root label too small: '+geometry.visibleText);
 assert.ok(geometry.ratio>=.9&&geometry.ratio<=2.1,'unbalanced full-tree aspect '+geometry.ratio);
 assert.equal(geometry.overlap,false,'tree nodes overlap');
 const separator=page.getByRole('separator',{name:'Điều chỉnh chiều rộng cây và nội dung học'}),r=await separator.boundingBox(),host=await page.locator('.garden-clean-split').boundingBox();
 assert.equal(await separator.getAttribute('aria-valuenow'),'50');
 await page.mouse.move(r.x+r.width/2,r.y+30);await page.mouse.down();await page.mouse.move(host.x+host.width*.65,r.y+30,{steps:8});await page.mouse.up();
 assert.ok(Number(await separator.getAttribute('aria-valuenow'))>=63);
 assert.ok(await page.locator('.garden-tree').evaluate(e=>e.getBoundingClientRect().width)>await page.locator('.garden-panel').evaluate(e=>e.getBoundingClientRect().width));
 await separator.dblclick({position:{x:8,y:30}});assert.equal(await separator.getAttribute('aria-valuenow'),'50');
 await separator.focus();await page.keyboard.press('ArrowLeft');assert.equal(await separator.getAttribute('aria-valuenow'),'45');await page.keyboard.press('Enter');assert.equal(await separator.getAttribute('aria-valuenow'),'50');

 await page.getByRole('button',{name:'Chương 1',exact:true}).click();await page.waitForTimeout(400);assert.notEqual(await page.locator('.garden-panel-content').getAttribute('hidden'),null);
 assert.equal(await page.locator('.garden-svg [data-node]').count(),78);
 await page.getByRole('button',{name:'Toàn cây'}).click();
 await page.setViewportSize({width:390,height:844});

 await page.getByRole('button',{name:'Bắt đầu chăm sóc cây'}).click();await page.locator('.garden-target').waitFor();
 const target=await page.locator('.garden-target').textContent();const input=page.getByRole('textbox',{name:'Gõ lại đoạn kiến thức'});await input.fill(target.slice(0,8)+'!');assert.ok(await page.locator('.garden-type-text .correct').count()>=8);assert.ok(await page.locator('.garden-type-text .wrong').count()>=1);assert.ok(await page.locator('.garden-lesson-visual .garden-visual-node').count()>0);assert.equal(await page.getByRole('button',{name:'Mọc lá và tiếp tục'}).isDisabled(),true);
 const routeBeforePause=page.url(),draftBeforePause=await input.inputValue(),textBeforePause=await page.locator('.garden-target').textContent();
 assert.equal(await page.locator('.garden-type-text').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),24);
 await page.setViewportSize({width:1440,height:900});await page.waitForTimeout(100);
 assert.equal(await page.locator('.garden-type-text').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),28);
 const activeSeparator=page.getByRole('separator',{name:'Điều chỉnh chiều rộng cây và nội dung học'});assert.equal(await activeSeparator.getAttribute('aria-valuenow'),'50');await activeSeparator.focus();await page.keyboard.press('ArrowLeft');assert.equal(await activeSeparator.getAttribute('aria-valuenow'),'45');assert.equal(await input.inputValue(),draftBeforePause);await page.keyboard.press('Enter');assert.equal(await activeSeparator.getAttribute('aria-valuenow'),'50');
 const geometryBeforePause=await page.locator('.garden-panel').evaluate(e=>e.getBoundingClientRect().width);
 await page.getByRole('button',{name:'Tạm dừng',exact:true}).click();
 await page.locator('.garden-panel-content[hidden]').waitFor({state:'attached'});assert.equal(await page.locator('.garden-panel').isVisible(),true);
 assert.equal(page.url(),routeBeforePause);assert.equal(await input.isDisabled(),true);assert.equal(await input.inputValue(),draftBeforePause);assert.equal(await page.locator('.garden-target').textContent(),textBeforePause);
 assert.equal(await page.locator('.garden-panel').evaluate(e=>e.getBoundingClientRect().width),geometryBeforePause);
 await page.getByRole('button',{name:'Tiếp tục học',exact:true}).click();await input.waitFor({state:'visible'});assert.equal(await input.isEnabled(),true);assert.equal(await input.inputValue(),draftBeforePause);assert.equal(page.url(),routeBeforePause);
 await page.setViewportSize({width:390,height:844});
 await input.fill(target.normalize('NFD'));await page.locator('.garden-game').waitFor();assert.match(await page.locator('.garden-stats').textContent(),/1\/55/);
 for(const src of await page.locator('.garden-game [data-source]').all()){const n=await src.getAttribute('data-source');await src.click();await page.locator('.garden-game [data-destination="'+n+'"]').click()}
 const linkedBefore=await page.locator('.garden-game-card.linked').count();assert.ok(linkedBefore>0);
 await page.getByRole('button',{name:'Tạm dừng',exact:true}).click();await page.locator('.garden-panel-content[hidden]').waitFor({state:'attached'});assert.equal(await page.locator('.garden-panel').isVisible(),true);
 assert.equal(page.url(),routeBeforePause);assert.equal(await page.getByRole('button',{name:'Kiểm tra',includeHidden:true}).isDisabled(),true);assert.equal(await page.locator('.garden-game-card.linked').count(),linkedBefore);
 await page.getByRole('button',{name:'Tiếp tục học',exact:true}).click();
 await page.getByRole('button',{name:'Kiểm tra'}).click();await page.locator('.garden-feedback').waitFor();await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.reload();await page.getByRole('button',{name:'Tiếp tục học',exact:true}).waitFor();assert.notEqual(await page.locator('.garden-panel-content').getAttribute('hidden'),null);await page.getByRole('button',{name:'Tiếp tục học',exact:true}).click();await page.locator('.garden-feedback').waitFor();assert.equal(await page.getByRole('button',{name:'Kiểm tra'}).isDisabled(),true);
 await page.locator('.garden-feedback').getByRole('button',{name:'Tiếp tục'}).click();await page.locator('.garden-target').waitFor();
 for(const width of [320,390,1280]){await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width)}
 await page.close();await context.setOffline(true);page=await context.newPage();await page.goto(url+'/#/garden/SP1037');await page.getByRole('button',{name:'Tiếp tục học',exact:true}).waitFor();assert.notEqual(await page.locator('.garden-panel-content').getAttribute('hidden'),null);await page.getByRole('button',{name:'Tiếp tục học',exact:true}).click();await page.locator('.garden-target').waitFor();assert.match(await page.locator('.garden-stats').textContent(),/1\/55/);
 await context.setOffline(false);
 // Skip unfinished daily activities without recording progress. Only the first leaf was learned.
 for(let i=0;i<30&&await page.locator('.garden-skip').count();i++){await page.locator('.garden-skip').click();await page.waitForTimeout(60);}
 await page.getByRole('button',{name:/Ôn không giới hạn/}).click();
 await page.locator('.garden-target').waitFor();
 assert.match(await page.locator('.garden-step').textContent(),/Ôn vô hạn · Vòng 1/);
 assert.equal(await page.locator('.garden-target').textContent(),target);
 const reviewText=await page.locator('.garden-target').textContent();await page.getByRole('textbox',{name:'Gõ lại đoạn kiến thức'}).fill(reviewText);await page.locator('.garden-game').waitFor();
 await page.locator('.garden-game .garden-game-card').first().click();await page.getByRole('button',{name:'Kiểm tra'}).click();await page.locator('.garden-feedback').waitFor();await page.locator('.garden-feedback').getByRole('button',{name:'Tiếp tục'}).click();
 if(await page.locator('.garden-game [data-source]').count()){for(const src of await page.locator('.garden-game [data-source]').all()){const n=await src.getAttribute('data-source');await src.click();await page.locator('.garden-game [data-destination="'+n+'"]').click()}await page.getByRole('button',{name:'Kiểm tra'}).click();await page.locator('.garden-feedback').getByRole('button',{name:'Tiếp tục'}).click();}
 await page.locator('.garden-target').waitFor();assert.match(await page.locator('.garden-step').textContent(),/Ôn vô hạn · Vòng 2/);
 await page.reload();await page.getByRole('button',{name:'Tiếp tục học',exact:true}).waitFor();assert.notEqual(await page.locator('.garden-panel-content').getAttribute('hidden'),null);await page.getByRole('button',{name:'Tiếp tục học',exact:true}).click();await page.locator('.garden-target').waitFor();assert.match(await page.locator('.garden-step').textContent(),/Ôn vô hạn · Vòng 2/);
 await page.getByRole('button',{name:'Kết thúc ôn'}).click();await page.getByRole('button',{name:/Ôn không giới hạn/}).waitFor();
 await page.goto(url+'/#/course/SP1037/111');await page.locator('.shadowing-study').waitFor();assert.equal(await page.locator('progress').getAttribute('value'),'0');
 assert.deepEqual(errors,[]);console.log('PASS Garden Quick Play, progress, feedback reload, offline, mobile and original shadowing isolation');await context.close();
}finally{await browser?.close();server.kill()}
