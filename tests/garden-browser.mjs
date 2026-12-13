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
 await page.goto(url+'/#/garden');await page.locator('.garden-course-picker').waitFor();const courseRow=page.locator('.garden-course-row[data-course="SP1037"]');await courseRow.waitFor();await page.waitForFunction(()=>!document.querySelector('.garden-course-row[data-course="SP1037"]').disabled);assert.equal(await courseRow.getByRole('progressbar').getAttribute('aria-valuemax'),'175');assert.equal(await courseRow.getByRole('progressbar').getAttribute('aria-valuenow'),'0');await courseRow.click();await page.getByRole('button',{name:'Chăm sóc cây'}).waitFor();assert.equal(new URL(page.url()).hash,'#/garden/SP1037');await page.getByRole('button',{name:'Chọn môn Vườn tri thức'}).click();await courseRow.waitFor();await courseRow.click();await page.getByRole('button',{name:'Chăm sóc cây'}).waitFor();
 assert.match(await page.locator('.garden-stats').textContent(),/0\/175/);
 assert.equal(await page.locator('.garden-home').isVisible(),true);
 assert.equal(await page.locator('.garden-panel .garden-mode-card').count(),2);
 assert.equal(await page.locator('.garden-resume-card').count(),0);
 assert.equal(await page.getByRole('button',{name:'Ôn không giới hạn',exact:true}).isDisabled(),true);
 assert.deepEqual(await page.locator('.garden-home-metrics b').allTextContents(),['0/175','0','175']);assert.equal(await page.locator('[data-effort]').textContent(),'0%');await page.getByRole('slider',{name:'Số ngày hoàn thành'}).fill('10');await page.getByRole('button',{name:'Áp dụng 6 ngày'}).click();await page.getByRole('button',{name:'Áp dụng 6 ngày'}).waitFor({state:'detached'});const target6=Number((await page.locator('[data-new-target]').textContent()).match(/0\/(\d+) lá/)[1]);assert.ok(target6>0);const forecast=page.locator('.garden-forecast');assert.equal(await forecast.locator('.garden-forecast-day').count(),6);assert.equal(await forecast.locator('.garden-forecast-day').first().getAttribute('data-new'),String(target6));assert.equal(await forecast.locator('.garden-forecast-day').nth(1).getAttribute('data-review'),String(Math.ceil(target6/2)));const quick=page.getByRole('button',{name:'Ôn nhanh',exact:true}),recommended=page.getByRole('button',{name:'Đề xuất',exact:true}),intensive=page.getByRole('button',{name:'Ôn nhiều',exact:true});assert.equal(await quick.getAttribute('aria-pressed'),'true');await recommended.click();await page.waitForFunction(()=>document.querySelector('.garden-review-intensity button:nth-child(2)')?.getAttribute('aria-pressed')==='true');assert.equal(await forecast.locator('.garden-forecast-day').nth(1).getAttribute('data-review'),String(target6));assert.equal(await forecast.locator('.garden-forecast-day').first().getAttribute('data-new'),String(target6));await intensive.click();await page.waitForFunction(()=>document.querySelector('.garden-review-intensity button:nth-child(3)')?.getAttribute('aria-pressed')==='true');assert.equal(await forecast.locator('.garden-forecast-day').first().getAttribute('data-new'),String(target6));await quick.click();await page.waitForFunction(()=>document.querySelector('.garden-review-intensity button:first-child')?.getAttribute('aria-pressed')==='true');assert.equal(await forecast.locator('.garden-forecast-day').nth(1).getAttribute('data-review'),String(Math.ceil(target6/2)));assert.equal(await page.locator('.garden-forecast-launch [data-forecast-days]').textContent(),'6 ngày còn lại');assert.equal(await forecast.isVisible(),false);await page.getByRole('button',{name:'Mở lịch học sắp tới'}).click();await page.getByRole('dialog',{name:'Biểu đồ lịch học sắp tới'}).waitFor();assert.equal(await forecast.isVisible(),true);assert.equal(await forecast.locator('.garden-forecast-value').first().evaluate(el=>getComputedStyle(el).whiteSpace),'nowrap');await page.getByRole('button',{name:'Đóng biểu đồ'}).click();assert.equal(await forecast.isVisible(),false);await page.getByRole('slider',{name:'Số ngày hoàn thành'}).fill('11');const target5=Number((await page.locator('[data-new-target]').textContent()).match(/0\/(\d+) lá/)[1]);assert.equal(await forecast.locator('.garden-forecast-day').first().getAttribute('data-new'),String(target5));assert.equal(await forecast.locator('.garden-forecast-day').evaluateAll(ns=>ns.reduce((s,n)=>s+Number(n.dataset.new),0)),175);assert.equal(await forecast.locator('.garden-forecast-day').count(),5);assert.equal(await page.locator('.garden-forecast-launch [data-forecast-days]').textContent(),'5 ngày còn lại');await page.getByRole('button',{name:'Mở lịch học sắp tới'}).click();assert.equal(await forecast.isVisible(),true);await page.keyboard.press('Escape');await page.getByRole('dialog',{name:'Biểu đồ lịch học sắp tới'}).waitFor({state:'hidden'});await page.getByRole('slider',{name:'Số ngày hoàn thành'}).fill('10');await page.getByRole('button',{name:'Áp dụng 6 ngày'}).click();await page.getByRole('button',{name:'Áp dụng 6 ngày'}).waitFor({state:'detached'});
 await page.getByRole('button',{name:'Đã đánh sao',exact:true}).click();await page.locator('.garden-star-list').waitFor();await page.getByRole('button',{name:'Về chế độ học'}).click();
 assert.equal(await page.locator('.garden-branch-list').count(),0);
 assert.equal(await page.locator('.garden-svg [data-node]').count(),240);assert.equal(await page.locator('.garden-svg [data-depth="4"]').count(),175);
 const stableNodes=await page.locator('.garden-svg [data-node]').evaluateAll(ns=>ns.map(n=>[n.getAttribute('data-node'),n.getAttribute('transform')]));
 const overviewTransform=await page.locator('.garden-svg > g').getAttribute('transform');
 await page.getByRole('button',{name:'Chương 1',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('.garden-svg')?.getAttribute('data-scope')==='ch:1');
 await page.waitForTimeout(400);
 assert.notEqual(await page.locator('.garden-svg > g').getAttribute('transform'),overviewTransform,'camera must focus on chapter');
 assert.deepEqual(await page.locator('.garden-svg [data-node]').evaluateAll(ns=>ns.map(n=>[n.getAttribute('data-node'),n.getAttribute('transform')])),stableNodes);
 await page.getByRole('button',{name:'Toàn cây'}).click();await page.waitForFunction(()=>document.querySelector('.garden-svg')?.getAttribute('data-scope')==='root');
 await page.setViewportSize({width:1440,height:900});
 await page.waitForTimeout(350);
 const geometry=await page.evaluate(()=>{const tree=document.querySelector('.garden-tree').getBoundingClientRect(),panel=document.querySelector('.garden-panel').getBoundingClientRect(),viewport=document.querySelector('.garden-viewport').getBoundingClientRect(),ns=[...document.querySelectorAll('.garden-svg [data-node]')].map(n=>n.getBoundingClientRect());return {share:tree.width/(tree.width+panel.width),fits:ns.every(r=>r.left>=viewport.left-1&&r.right<=viewport.right+1&&r.top>=viewport.top-1&&r.bottom<=viewport.bottom+1),visibleText:document.querySelector('.garden-svg [data-node] text').getBoundingClientRect().height,ratio:(Math.max(...ns.map(r=>r.right))-Math.min(...ns.map(r=>r.left)))/(Math.max(...ns.map(r=>r.bottom))-Math.min(...ns.map(r=>r.top))),overlap:ns.some((a,i)=>ns.slice(i+1).some(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2))}});
 assert.ok(Math.abs(geometry.share-.5)<.015,'default equal panes '+geometry.share);
 assert.notEqual(await page.locator('.garden-panel-content').getAttribute('hidden'),null);
 assert.ok(geometry.fits,'overview nodes must fit viewport');
 assert.ok(geometry.visibleText>=10,'overview root label too small: '+geometry.visibleText);
 assert.ok(geometry.ratio>=.9&&geometry.ratio<=2.1,'unbalanced full-tree aspect '+geometry.ratio);
 assert.equal(geometry.overlap,false,'tree nodes overlap');
 const leafGeometry=await page.locator('.garden-svg [data-depth="4"]').evaluateAll(ns=>ns.map(n=>{const shape=n.querySelector('path'),text=n.querySelector('text'),s=shape.getBBox(),t=text.getBBox();return {ratio:s.width/s.height,fit:t.x>=s.x-1&&t.x+t.width<=s.x+s.width+1&&t.y>=s.y-1&&t.y+t.height<=s.y+s.height+1}}));assert.ok(leafGeometry.every(g=>g.ratio<=2.6&&g.ratio>=.8),'leaf silhouette must not stretch');assert.ok(leafGeometry.every(g=>g.fit),'leaf labels must fit');
 // Ensure the surrounding page has scrollable content, then exercise real wheel input.
 await page.evaluate(()=>{const spacer=document.createElement('div');spacer.id='garden-wheel-test-spacer';spacer.style.height='1000px';document.querySelector('.garden-shell').append(spacer);});
 const canvas=page.locator('.garden-viewport');
 await canvas.scrollIntoViewIfNeeded();await page.waitForTimeout(350);
 const scrollState=()=>page.evaluate(()=>{const offsets=[window.scrollX,window.scrollY];let n=document.querySelector('.garden-viewport');while(n){offsets.push(n.scrollLeft,n.scrollTop);n=n.parentElement}return offsets;});
 const beforeWheel=await scrollState(),beforeZoom=await page.locator('.garden-svg > g').getAttribute('transform'),canvasBox=await canvas.boundingBox();
 await page.mouse.move(canvasBox.x+canvasBox.width/2,canvasBox.y+Math.min(100,canvasBox.height/2));await page.mouse.wheel(0,-120);await page.waitForTimeout(150);
 assert.notEqual(await page.locator('.garden-svg > g').getAttribute('transform'),beforeZoom,'wheel zoom must move camera');
 assert.deepEqual(await scrollState(),beforeWheel,'wheel over canvas must not scroll any ancestor');
 await page.mouse.wheel(0,120);await page.waitForTimeout(150);assert.deepEqual(await scrollState(),beforeWheel);
 assert.equal(await canvas.evaluate(el=>{const e=new WheelEvent('wheel',{deltaY:3,deltaMode:1,bubbles:true,cancelable:true});el.dispatchEvent(e);return e.defaultPrevented}),true);
 assert.equal(await page.locator('.garden-panel').evaluate(el=>{const e=new WheelEvent('wheel',{deltaY:120,bubbles:true,cancelable:true});el.dispatchEvent(e);return e.defaultPrevented}),false,'right pane wheel remains available for normal scroll');
 await page.evaluate(()=>document.getElementById('garden-wheel-test-spacer').remove());
 await page.getByRole('button',{name:'Toàn cây'}).click();await page.waitForTimeout(350);
 const separator=page.getByRole('separator',{name:'Điều chỉnh chiều rộng cây và nội dung học'}),r=await separator.boundingBox(),host=await page.locator('.garden-clean-split').boundingBox();
 assert.equal(await separator.getAttribute('aria-valuenow'),'50');
 await page.mouse.move(r.x+r.width/2,r.y+30);await page.mouse.down();await page.mouse.move(host.x+host.width*.65,r.y+30,{steps:8});await page.mouse.up();
 assert.ok(Number(await separator.getAttribute('aria-valuenow'))>=63);
 assert.ok(await page.locator('.garden-tree').evaluate(e=>e.getBoundingClientRect().width)>await page.locator('.garden-panel').evaluate(e=>e.getBoundingClientRect().width));
 await separator.dblclick({position:{x:8,y:30}});assert.equal(await separator.getAttribute('aria-valuenow'),'50');
 await separator.focus();await page.keyboard.press('ArrowLeft');assert.equal(await separator.getAttribute('aria-valuenow'),'45');await page.keyboard.press('Enter');assert.equal(await separator.getAttribute('aria-valuenow'),'50');

 await page.getByRole('button',{name:'Chương 1',exact:true}).click();await page.waitForTimeout(400);assert.notEqual(await page.locator('.garden-panel-content').getAttribute('hidden'),null);
 assert.equal(await page.locator('.garden-svg [data-node]').count(),240);
 await page.getByRole('button',{name:'Toàn cây'}).click();
 await page.setViewportSize({width:390,height:844});

 await page.getByRole('button',{name:'Chăm sóc cây'}).click();await page.locator('.garden-target').waitFor();
 const target=await page.locator('.garden-target').textContent();const input=page.locator('textarea[aria-label="Gõ lại đoạn kiến thức"]');await input.fill(target.slice(0,8)+'!');assert.ok(await page.locator('.garden-type-text .correct').count()>=8);assert.ok(await page.locator('.garden-type-text .wrong').count()>=1);assert.ok(await page.locator('.garden-lesson-visual .garden-visual-node').count()>0);assert.equal(await page.locator('.garden-finish-typing').isDisabled(),true);
 const visual=page.locator('.garden-lesson-visual .garden-visual-node');
 assert.equal(await page.locator('.garden-visual-node[data-revealed="true"]').count(),0);
 const anchorEnd=target.indexOf('toàn diện và sâu sắc')+'toàn diện và sâu sắc'.length;assert.ok(anchorEnd>30);
 await input.fill(target.slice(0,anchorEnd-1));assert.equal(await page.locator('.garden-visual-node[data-revealed="true"]').count(),0);
 await input.fill(target.slice(0,anchorEnd));assert.equal(await visual.first().getAttribute('data-revealed'),'true');assert.equal(await visual.nth(1).getAttribute('data-revealed'),'false');
 await input.fill(target.slice(0,8)+'!');assert.equal(await page.locator('.garden-visual-node[data-revealed="true"]').count(),0);
 const surface=await page.locator('.garden-direct-surface').boundingBox(),overlay=await input.boundingBox();assert.ok(Math.abs(surface.x-overlay.x)<2&&Math.abs(surface.y-overlay.y)<2&&Math.abs(surface.height-overlay.height)<2,'input must overlay sample instead of taking a second row');
 assert.ok(await input.evaluate(el=>Number(getComputedStyle(el).opacity)<.05),'input overlay is visually hidden');
 const star=page.getByRole('button',{name:'Đánh dấu sao đoạn hiện tại'});await star.click();await page.getByRole('button',{name:'Bỏ sao đoạn hiện tại'}).waitFor();await page.getByRole('button',{name:'Bỏ sao đoạn hiện tại'}).click();await star.waitFor();
 const routeBeforePause=page.url(),draftBeforePause=await input.inputValue(),textBeforePause=await page.locator('.garden-target').textContent();
 assert.equal(await page.locator('.garden-type-text').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),26);
 await page.setViewportSize({width:1440,height:900});await page.waitForTimeout(100);
 assert.ok(await page.locator('.garden-type-text').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=28),'desktop typing text is large');
 const activeSeparator=page.getByRole('separator',{name:'Điều chỉnh chiều rộng cây và nội dung học'});assert.equal(await activeSeparator.getAttribute('aria-valuenow'),'50');await activeSeparator.focus();await page.keyboard.press('ArrowLeft');assert.equal(await activeSeparator.getAttribute('aria-valuenow'),'45');assert.equal(await input.inputValue(),draftBeforePause);await page.keyboard.press('Enter');assert.equal(await activeSeparator.getAttribute('aria-valuenow'),'50');
 const geometryBeforePause=await page.locator('.garden-panel').evaluate(e=>e.getBoundingClientRect().width);
 await page.getByRole('button',{name:'Thoát về chọn chế độ',exact:true}).click();
 await page.locator('.garden-panel-content[hidden]').waitFor({state:'attached'});assert.equal(await page.locator('.garden-panel').isVisible(),true);
 assert.equal(page.url(),routeBeforePause);assert.equal(await input.isDisabled(),true);assert.equal(await input.inputValue(),draftBeforePause);assert.equal(await page.locator('.garden-target').textContent(),textBeforePause);
 assert.equal(await page.locator('.garden-panel').evaluate(e=>e.getBoundingClientRect().width),geometryBeforePause);
 await page.getByRole('button',{name:'Chăm sóc cây',exact:true}).click();await input.waitFor({state:'visible'});assert.equal(await input.isEnabled(),true);assert.equal(await input.inputValue(),draftBeforePause);assert.equal(page.url(),routeBeforePause);
 await page.setViewportSize({width:390,height:844});
 await page.waitForTimeout(400);
 assert.equal(await page.locator('.garden-svg').getAttribute('data-scope'),'ch:1');
 const firstActive=await page.locator('.garden-node.active').getAttribute('data-node');assert.ok(firstActive?.startsWith('SP1037:'));
 const studyTransform=await page.locator('.garden-svg > g').getAttribute('transform');
 await input.fill(target.normalize('NFD'));await page.locator('.garden-game').waitFor();assert.match(await page.locator('.garden-stats').textContent(),/1\/175/);
 await page.waitForTimeout(400);assert.equal(await page.locator('.garden-svg > g').getAttribute('transform'),studyTransform,'typing to game must not move camera within chapter');
 assert.equal(await page.locator('.garden-node.active').getAttribute('data-node'),firstActive);
 assert.equal(await page.locator('.garden-node.studying-leaf .garden-study-halo').count(),1);
 await page.getByRole('button',{name:'Focus lá đang học'}).click();await page.waitForTimeout(400);
 assert.notEqual(await page.locator('.garden-svg > g').getAttribute('transform'),studyTransform);
 await page.getByRole('button',{name:'Chương 3',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.garden-svg')?.getAttribute('data-scope')==='ch:3');
 await page.waitForFunction(()=>document.querySelector('.garden-svg')?.getAttribute('data-scope')==='ch:1',{},{timeout:6000});
 assert.equal(await page.locator('.garden-node.studying-leaf').getAttribute('data-node'),firstActive);
 for(const src of await page.locator('.garden-game [data-source]').all()){const n=await src.getAttribute('data-source');await src.click();await page.locator('.garden-game [data-destination="'+n+'"]').click()}
 const linkedBefore=await page.locator('.garden-game-card.linked').count();assert.ok(linkedBefore>0);
 await page.getByRole('button',{name:'Thoát về chọn chế độ',exact:true}).click();await page.locator('.garden-panel-content[hidden]').waitFor({state:'attached'});assert.equal(await page.locator('.garden-panel').isVisible(),true);assert.equal(await page.locator('.garden-home').isVisible(),true);assert.equal(await page.locator('.garden-panel .garden-mode-card').count(),2);
 assert.equal(await page.locator('[data-effort]').textContent(),'0%');
 assert.equal(page.url(),routeBeforePause);assert.equal(await page.locator('.garden-game-submit').isDisabled(),true);assert.equal(await page.locator('.garden-game-card.linked').count(),linkedBefore);
 await page.getByRole('button',{name:'Ôn không giới hạn',exact:true}).click();await page.locator('.garden-game').waitFor();assert.equal(await page.locator('.garden-target').count(),0);assert.match(await page.locator('.garden-step').textContent(),/Ôn vô hạn/);await page.getByRole('button',{name:'Thoát về chọn chế độ'}).click();await page.getByRole('button',{name:'Chăm sóc cây',exact:true}).click();assert.equal(await page.locator('.garden-game-card.linked').count(),linkedBefore);
 await page.getByRole('button',{name:'Kiểm tra'}).click();await page.locator('.garden-feedback').waitFor();await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.reload();await page.getByRole('button',{name:'Chăm sóc cây',exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'Ôn nhanh',exact:true}).getAttribute('aria-pressed'),'true');assert.notEqual(await page.locator('.garden-panel-content').getAttribute('hidden'),null);await page.getByRole('button',{name:'Chăm sóc cây',exact:true}).click();await page.locator('.garden-feedback').waitFor();assert.equal(await page.getByRole('button',{name:'Kiểm tra'}).isDisabled(),true);
 await page.waitForTimeout(400);const beforeNextLeaf=await page.locator('.garden-svg > g').getAttribute('transform');
 await page.locator('.garden-feedback').getByRole('button',{name:'Tiếp tục'}).click();await page.locator('.garden-target').waitFor();await page.waitForTimeout(400);
 assert.equal(await page.locator('.garden-svg').getAttribute('data-scope'),'ch:1');assert.equal(await page.locator('.garden-svg > g').getAttribute('transform'),beforeNextLeaf,'new leaf in same chapter must not refocus');assert.notEqual(await page.locator('.garden-node.active').getAttribute('data-node'),firstActive);
 for(const width of [320,390,1280]){await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width)}
 await page.getByRole('button',{name:'Chọn môn Vườn tri thức'}).click();await courseRow.waitFor();assert.equal(await courseRow.getByRole('progressbar').getAttribute('aria-valuenow'),'1');
 await page.close();await context.setOffline(true);page=await context.newPage();await page.goto(url+'/#/garden/SP1037');await page.getByRole('button',{name:'Chăm sóc cây',exact:true}).waitFor();assert.notEqual(await page.locator('.garden-panel-content').getAttribute('hidden'),null);await page.getByRole('button',{name:'Chăm sóc cây',exact:true}).click();await page.locator('.garden-target').waitFor();assert.match(await page.locator('.garden-stats').textContent(),/1\/175/);
 await context.setOffline(false);
 // Skip unfinished daily activities without recording progress. Only the first leaf was learned.
 const step=page.locator('.garden-step');
 const completed=Number(await step.getAttribute('data-session-completed')),total=Number(await step.getAttribute('data-session-total'));
 assert.ok(Number.isInteger(completed)&&completed>=0&&total>completed);
 assert.match(await step.textContent(),new RegExp('Tiến trình '+Math.min(99,Math.floor(completed*100/total))+'%
 assert.ok(remainingActivities>0);
 for(let i=0;i<remainingActivities;i++){
  if(await page.locator('.garden-home').isVisible())break;
  const skip=page.locator('.garden-skip:visible');await skip.waitFor({state:'visible'});await skip.click();
 }
 await page.locator('.garden-home').waitFor({state:'visible'});
 await page.getByRole('button',{name:/Ôn không giới hạn/}).click();
 await page.locator('.garden-game').waitFor();assert.equal(await page.locator('.garden-target').count(),0);
 assert.match(await page.locator('.garden-step').textContent(),/Ôn vô hạn · Vòng [12]/);
 const reviewedLeaf=await page.locator('.garden-node.studying-leaf').getAttribute('data-node');assert.equal(reviewedLeaf,firstActive);
 const initialRound=Number((await page.locator('.garden-step').textContent()).match(/Vòng (\d+)/)[1]);
 // Deliberately fail the first game; mappings are indexed by their source.
 if(await page.locator('.garden-game [data-source]').count()){
  const sources=await page.locator('.garden-game [data-source]').all(),n=sources.length;
  for(const src of sources){const k=Number(await src.getAttribute('data-source'));await src.click();await page.locator('.garden-game [data-destination="'+((k+1)%n)+'"]').click()}
 }else{await page.locator('.garden-game .garden-game-card').filter({hasNotText:'Những vấn đề cơ bản của cách mạng Việt Nam'}).first().click()}
 await page.getByRole('button',{name:'Kiểm tra'}).click();await page.locator('.garden-feedback').waitFor();assert.match(await page.locator('.garden-feedback strong').first().textContent(),/Cần củng cố/);
 await page.locator('.garden-feedback').getByRole('button',{name:'Tiếp tục'}).click();await page.locator('.garden-target').waitFor();
 assert.equal(await page.locator('.garden-target').textContent(),target);assert.match(await page.locator('.garden-step').textContent(),/Gõ củng cố/);
 await page.getByRole('button',{name:/Đã hiểu – bỏ qua gõ/}).click();await page.locator('.garden-game').waitFor();
 assert.equal(await page.locator('.garden-node.studying-leaf').getAttribute('data-node'),firstActive);assert.match(await page.locator('.garden-step').textContent(),new RegExp('Vòng '+initialRound));
 // Finish the retest, then a correct result returns to the next review round.
 if(await page.locator('.garden-game [data-source]').count()){for(const src of await page.locator('.garden-game [data-source]').all()){const n=await src.getAttribute('data-source');await src.click();await page.locator('.garden-game [data-destination="'+n+'"]').click()}}
 else if(await page.locator('.garden-game-choice').count())await page.locator('.garden-game .garden-game-card').filter({hasText:'Những vấn đề cơ bản của cách mạng Việt Nam'}).click();
 else throw Error('Unexpected first-leaf retest variant');
 await page.getByRole('button',{name:'Kiểm tra'}).click();await page.locator('.garden-feedback').waitFor();assert.match(await page.locator('.garden-feedback strong').first().textContent(),/Chính xác/);await page.locator('.garden-feedback').getByRole('button',{name:'Tiếp tục'}).click();
 await page.locator('.garden-game').waitFor();assert.match(await page.locator('.garden-step').textContent(),new RegExp('Vòng '+(initialRound+1)));
 await page.reload();await page.getByRole('button',{name:'Ôn không giới hạn',exact:true}).waitFor();assert.notEqual(await page.locator('.garden-panel-content').getAttribute('hidden'),null);await page.getByRole('button',{name:'Ôn không giới hạn',exact:true}).click();await page.locator('.garden-game').waitFor();assert.match(await page.locator('.garden-step').textContent(),new RegExp('Vòng '+(initialRound+1)));
 await page.getByRole('button',{name:'Thoát về chọn chế độ',exact:true}).click();await page.locator('.garden-home').waitFor();await page.getByRole('button',{name:'Chăm sóc cây',exact:true}).click();await page.locator('.garden-target').waitFor();assert.doesNotMatch(await page.locator('.garden-step').textContent(),/Ôn vô hạn/);assert.match(await page.locator('.garden-stats').textContent(),/1\/175/);
 await page.goto(url+'/#/course/SP1037/115');await page.locator('.shadowing-study').waitFor();assert.match(await page.locator('.compact-study-header').textContent(),/Ôn 0\/2 · Mới 0\/15/);
 await page.goto(url+'/#/course/SP1037/116');await page.locator('.shadowing-study').waitFor();assert.match(await page.locator('.compact-study-header').textContent(),/Ôn 0\/3 · Mới 0\/15/);
 await page.goto(url+'/#/course/SP1037/117');await page.locator('.shadowing-study').waitFor();assert.match(await page.locator('.compact-study-header').textContent(),/Ôn 0\/3 · Mới 0\/19/);
 await page.goto(url+'/#/course/SP1037/118');await page.locator('.shadowing-study').waitFor();assert.match(await page.locator('.compact-study-header').textContent(),/Ôn 0\/3 · Mới 0\/30/);
 await page.goto(url+'/#/course/SP1037/119');await page.locator('.shadowing-study').waitFor();assert.match(await page.locator('.compact-study-header').textContent(),/Ôn 0\/4 · Mới 0\/21/);
 await page.goto(url+'/#/course/SP1037/120');await page.locator('.shadowing-study').waitFor();assert.match(await page.locator('.compact-study-header').textContent(),/Ôn 0\/3 · Mới 0\/20/);
 await page.goto(url+'/#/course/SP1037/111');await page.locator('.shadowing-study').waitFor();assert.equal(await page.locator('progress').getAttribute('value'),'0');
 assert.deepEqual(errors,[]);await context.close();
 const fastContext=await browser.newContext({viewport:{width:390,height:844}});
 const fast=await fastContext.newPage();await fast.goto(url+'/#/garden/SP1037');
 await fast.getByRole('button',{name:'Chăm sóc cây',exact:true}).click();
 await fast.locator('.garden-target').waitFor();
 assert.equal(await fast.locator('.garden-finish-typing').isDisabled(),true);
 assert.equal(await fast.getByRole('textbox',{name:'Gõ lại đoạn kiến thức'}).inputValue(),'');
 const first=await fast.locator('.garden-node.studying-leaf').getAttribute('data-node');
 await fast.getByRole('button',{name:/Đã hiểu – bỏ qua gõ/}).click();
 await fast.locator('.garden-game').waitFor();
 assert.equal(await fast.locator('.garden-node.studying-leaf').getAttribute('data-node'),first);
 assert.match(await fast.locator('.garden-stats').textContent(),/1\/175/);
 await fast.getByRole('button',{name:'Thoát về chọn chế độ',exact:true}).click();
 assert.equal(await fast.locator('[data-effort]').textContent(),'0%');
 await fast.getByRole('button',{name:'Chăm sóc cây',exact:true}).click();
 await fast.locator('.garden-game').waitFor();
 assert.equal(await fast.locator('.garden-node.studying-leaf').getAttribute('data-node'),first);
 await fastContext.close();
 console.log('PASS Garden Quick Play, session percent, understood shortcut, progress, feedback reload, offline, mobile and original shadowing isolation');
}finally{await browser?.close();server.kill()}
));
 assert.doesNotMatch(await step.textContent(),/\d+\/\d+\s*$/);
 const remainingActivities=total-completed;
 assert.ok(remainingActivities>0);
 for(let i=0;i<remainingActivities;i++){
  if(await page.locator('.garden-home').isVisible())break;
  const skip=page.locator('.garden-skip:visible');await skip.waitFor({state:'visible'});await skip.click();
 }
 await page.locator('.garden-home').waitFor({state:'visible'});
 await page.getByRole('button',{name:/Ôn không giới hạn/}).click();
 await page.locator('.garden-game').waitFor();assert.equal(await page.locator('.garden-target').count(),0);
 assert.match(await page.locator('.garden-step').textContent(),/Ôn vô hạn · Vòng [12]/);
 const reviewedLeaf=await page.locator('.garden-node.studying-leaf').getAttribute('data-node');assert.equal(reviewedLeaf,firstActive);
 const initialRound=Number((await page.locator('.garden-step').textContent()).match(/Vòng (\d+)/)[1]);
 // Deliberately fail the first game; mappings are indexed by their source.
 if(await page.locator('.garden-game [data-source]').count()){
  const sources=await page.locator('.garden-game [data-source]').all(),n=sources.length;
  for(const src of sources){const k=Number(await src.getAttribute('data-source'));await src.click();await page.locator('.garden-game [data-destination="'+((k+1)%n)+'"]').click()}
 }else{await page.locator('.garden-game .garden-game-card').filter({hasNotText:'Những vấn đề cơ bản của cách mạng Việt Nam'}).first().click()}
 await page.getByRole('button',{name:'Kiểm tra'}).click();await page.locator('.garden-feedback').waitFor();assert.match(await page.locator('.garden-feedback strong').first().textContent(),/Cần củng cố/);
 await page.locator('.garden-feedback').getByRole('button',{name:'Tiếp tục'}).click();await page.locator('.garden-target').waitFor();
 assert.equal(await page.locator('.garden-target').textContent(),target);assert.match(await page.locator('.garden-step').textContent(),/Gõ củng cố/);
 await page.getByRole('textbox',{name:'Gõ lại đoạn kiến thức'}).fill(target);await page.locator('.garden-game').waitFor();
 assert.equal(await page.locator('.garden-node.studying-leaf').getAttribute('data-node'),firstActive);assert.match(await page.locator('.garden-step').textContent(),new RegExp('Vòng '+initialRound));
 // Finish the retest, then a correct result returns to the next review round.
 if(await page.locator('.garden-game [data-source]').count()){for(const src of await page.locator('.garden-game [data-source]').all()){const n=await src.getAttribute('data-source');await src.click();await page.locator('.garden-game [data-destination="'+n+'"]').click()}}
 else if(await page.locator('.garden-game-choice').count())await page.locator('.garden-game .garden-game-card').filter({hasText:'Những vấn đề cơ bản của cách mạng Việt Nam'}).click();
 else throw Error('Unexpected first-leaf retest variant');
 await page.getByRole('button',{name:'Kiểm tra'}).click();await page.locator('.garden-feedback').waitFor();assert.match(await page.locator('.garden-feedback strong').first().textContent(),/Chính xác/);await page.locator('.garden-feedback').getByRole('button',{name:'Tiếp tục'}).click();
 await page.locator('.garden-game').waitFor();assert.match(await page.locator('.garden-step').textContent(),new RegExp('Vòng '+(initialRound+1)));
 await page.reload();await page.getByRole('button',{name:'Ôn không giới hạn',exact:true}).waitFor();assert.notEqual(await page.locator('.garden-panel-content').getAttribute('hidden'),null);await page.getByRole('button',{name:'Ôn không giới hạn',exact:true}).click();await page.locator('.garden-game').waitFor();assert.match(await page.locator('.garden-step').textContent(),new RegExp('Vòng '+(initialRound+1)));
 await page.getByRole('button',{name:'Thoát về chọn chế độ',exact:true}).click();await page.locator('.garden-home').waitFor();await page.getByRole('button',{name:'Chăm sóc cây',exact:true}).click();await page.locator('.garden-target').waitFor();assert.doesNotMatch(await page.locator('.garden-step').textContent(),/Ôn vô hạn/);assert.match(await page.locator('.garden-stats').textContent(),/1\/175/);
 await page.goto(url+'/#/course/SP1037/115');await page.locator('.shadowing-study').waitFor();assert.match(await page.locator('.compact-study-header').textContent(),/Ôn 0\/2 · Mới 0\/15/);
 await page.goto(url+'/#/course/SP1037/116');await page.locator('.shadowing-study').waitFor();assert.match(await page.locator('.compact-study-header').textContent(),/Ôn 0\/3 · Mới 0\/15/);
 await page.goto(url+'/#/course/SP1037/117');await page.locator('.shadowing-study').waitFor();assert.match(await page.locator('.compact-study-header').textContent(),/Ôn 0\/3 · Mới 0\/19/);
 await page.goto(url+'/#/course/SP1037/118');await page.locator('.shadowing-study').waitFor();assert.match(await page.locator('.compact-study-header').textContent(),/Ôn 0\/3 · Mới 0\/30/);
 await page.goto(url+'/#/course/SP1037/119');await page.locator('.shadowing-study').waitFor();assert.match(await page.locator('.compact-study-header').textContent(),/Ôn 0\/4 · Mới 0\/21/);
 await page.goto(url+'/#/course/SP1037/120');await page.locator('.shadowing-study').waitFor();assert.match(await page.locator('.compact-study-header').textContent(),/Ôn 0\/3 · Mới 0\/20/);
 await page.goto(url+'/#/course/SP1037/111');await page.locator('.shadowing-study').waitFor();assert.equal(await page.locator('progress').getAttribute('value'),'0');
 assert.deepEqual(errors,[]);console.log('PASS Garden Quick Play, progress, feedback reload, offline, mobile and original shadowing isolation');await context.close();
}finally{await browser?.close();server.kill()}
