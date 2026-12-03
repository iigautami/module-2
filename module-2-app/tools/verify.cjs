const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { launchBrowser, baseURL } = require('./browser.cjs');
require('./verify-shared.cjs')();

(async()=>{
const {scoreToStars,words,sortQuestions,yesnoQuestions}=await import('../src/content.js');
const [moduleCardModule,lessonsModule]=await Promise.all([import('../src/module-card-contentData.js'),import('../src/lessonsData.js')]);
const moduleCard=moduleCardModule.default,lessons=lessonsModule.default;
assert.equal(lessons.length,38);assert.equal(lessons.filter(l=>l.section==='Classroom').length,19);
for(const p of lessons)assert.ok(fs.existsSync('public'+p.image),p.image);
for(const [c,a,s] of [[6,6,3],[6,7,2],[6,8,2],[6,9,1],[6,12,1],[6,13,0],[0,0,0]])assert.equal(scoreToStars(c,a),s);
const browser=await launchBrowser();
try {
const context=await browser.newContext({viewport:{width:1440,height:900},hasTouch:true});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(() => { window.__speechCalls = 0; if ('speechSynthesis' in window) window.speechSynthesis.speak = () => { window.__speechCalls++; }; });
page.on('response',r=>{if(r.status()>=400 && r.url().startsWith(baseURL))errors.push(`${r.status()} ${r.url()}`)});
async function ready(){await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});}
async function home(){const b=page.getByRole('button',{name:/^Back to (?:module )?home$/});await b.click();}
async function open(name){const close=page.getByRole('button',{name:'Close activity card'});if(await close.count())await close.click();await page.getByRole('button',{name:new RegExp('^'+name)}).click();await page.getByRole('button',{name:'Let us Play'}).click();await ready();}
async function shot(name){await ready();await page.screenshot({path:`reference/qa-${name}.png`,fullPage:true});}
async function layout(name){await ready();
 assert.equal(await page.getByRole('button',{name:'Edit Building',exact:true}).count(),0,`${name} has no building editor option`);
 assert.equal(await page.locator('.m2-layout-panel,.m2-layout-outline').count(),0,`${name} has no editor controls`);
 const header=page.locator('[data-header]');
 if(await header.count()){
  const kind=await header.getAttribute('data-header');
  const heading=page.locator(kind==='activity'?'.module-activity-name':kind==='lesson'?'.m2-lesson-section':'.m2-heading');
  const bounds=kind==='lesson'?await page.locator('.lesson-frame').boundingBox():await header.boundingBox();
  if(await heading.count() && await heading.isVisible()){
   const title=await heading.boundingBox();assert.ok(title.x>=bounds.x-1&&title.x+title.width<=bounds.x+bounds.width+1,`${name} title fits`);
   if(kind!=='activity')assert.ok(Math.abs(title.x+title.width/2-bounds.x-bounds.width/2)<2,`${name} title centred`);
  if(kind==='lesson'){const card=await page.locator('.m2-lesson-card').boundingBox(),nav=await page.locator('.m2-lesson-nav').boundingBox(),buttons=await page.locator('.m2-lesson-nav > .lesson-nav').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return{x:r.x,right:r.right,width:r.width}}));assert.ok(Math.abs(buttons[0].width-buttons[1].width)<1,`${name} lesson navigation buttons have equal widths`);assert.ok(Math.abs(buttons[0].x-card.x)<1&&Math.abs(buttons[1].right-card.x-card.width)<1,`${name} navigation aligns to lesson panel edges`);assert.ok(nav.x>=0&&nav.x+nav.width<=innerWidth+1,`${name} navigation stays in the viewport`);}
   const counter=page.locator('.module-progress,.lesson-counter');
   if(await counter.count()){const r=await counter.boundingBox();assert.ok(r.x>=title.x+title.width-1||r.y>=title.y+title.height-1||r.y+r.height<=title.y+1,`${name} counter clears title`);}
  if(kind==='activity'){const progress=await page.locator('.module-progress').boundingBox(),prompt=await page.locator('.module-prompt').boundingBox();assert.ok(progress.y+progress.height<=bounds.y+bounds.height+1,`${name} progress stays inside its header`);assert.ok(prompt.y>=bounds.y+bounds.height-1,`${name} prompt starts below the activity header`);}
  }
  assert.equal(await page.locator('[data-speaker]').count(),kind==='completion'?0:1,`${name} speaker count follows reference`);
  assert.ok(await page.locator('.m2-back-button .game-button__arrow').count(),`${name} uses Back`);
 }
 assert.equal(await page.locator('.m2-answer-feedback,.m2-bucket-feedback,.m2-sorted-mark').count(),0,`${name} no added feedback icons`);
await page.evaluate(()=>document.fonts.ready);const otherFonts=await page.locator('body *').evaluateAll(es=>es.filter(e=>[...e.childNodes].some(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim())&&getComputedStyle(e).fontFamily.split(',')[0].trim().replace(/^['"]|['"]$/g,'')!=='Nunito').map(e=>({tag:e.tagName,text:e.textContent.slice(0,60),font:getComputedStyle(e).fontFamily})));assert.deepEqual(otherFonts,[],`${name} must use Nunito throughout`);const m=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,bad:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)}));assert.ok(m.scrollWidth<=m.width+1,`${name} horizontal overflow: ${JSON.stringify(m)}`);assert.deepEqual(m.bad,[],`${name} missing images`);}
async function waitFeedback(){await page.waitForTimeout(1550);}
async function drag(source,target){const a=await source.boundingBox(),b=await target.boundingBox();await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:12});await page.mouse.up();}
await page.goto(baseURL + '/');await page.evaluate(()=>localStorage.clear());await page.reload();
await ready();
const intro=page.locator('.m2-module-intro');
assert.equal(await intro.locator('h1').innerText(),moduleCard.title,'intro title matches module-card-contentData.js exactly');
assert.equal((await intro.locator('p').innerText()).trim(),moduleCard.description,'intro description matches module-card-contentData.js exactly');
assert.deepEqual(await intro.evaluate(e=>[...e.children].map(child=>child.tagName)),['H1','DIV','P'],'introduction uses heading, illustration, paragraph order');
assert.equal(await intro.locator('.m2-intro-art img').getAttribute('alt'),moduleCard.alt);
const introImage=await intro.locator('.m2-intro-art img').evaluate(e=>({src:new URL(e.src).pathname,fit:getComputedStyle(e).objectFit,width:e.naturalWidth,height:e.naturalHeight}));
assert.equal(introImage.src,moduleCard.image);assert.equal(introImage.fit,'contain');assert.ok(introImage.width>0&&introImage.height>0,'supplied intro artwork decodes');assert.equal(introImage.width/introImage.height,1.5,'intro art keeps the native 3:2 ratio');
assert.equal(await intro.getByRole('button').count(),0,'passive intro has no launch, dismiss or audio controls');
assert.equal(await intro.locator('.m2-overview-start,.m2-overview-close,[data-speaker],.m2-overview-card-stars,.m2-badge,.m2-overview-start.is-locked').count(),0,'passive intro has no controls, stars, lock or activity badge');
assert.equal(await intro.locator('img').count(),1,'copy is live text and is not baked into the illustration');
const introBounds=await intro.boundingBox();assert.ok(Math.abs(introBounds.y+introBounds.height/2-450)<2,'introduction is vertically centred in the stage');
assert.equal(await intro.getAttribute('role'),null,'landscape intro is not a modal');
assert.ok(introBounds.x>=0&&introBounds.y>=0&&introBounds.x+introBounds.width<=1440&&introBounds.y+introBounds.height<=900,'default card stays inside the initial viewport');
const introCopyMetrics=await intro.evaluate(e=>Object.fromEntries(['h1','p'].map(sel=>{const n=e.querySelector(sel),s=getComputedStyle(n);return [sel,{scrollWidth:n.scrollWidth,clientWidth:n.clientWidth,overflow:s.overflow}]})));assert.ok(introCopyMetrics.h1.scrollWidth<=introCopyMetrics.h1.clientWidth&&introCopyMetrics.p.scrollWidth<=introCopyMetrics.p.clientWidth&&!['hidden','clip'].includes(introCopyMetrics.h1.overflow)&&!['hidden','clip'].includes(introCopyMetrics.p.overflow),`intro copy does not clip: ${JSON.stringify(introCopyMetrics)}`);
const longHeading=await intro.locator('h1').evaluate(e=>{const original=e.textContent;e.textContent='Manners for Kind and Respectful Friendship';const s=getComputedStyle(e);return {original,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,overflow:s.overflow,whiteSpace:s.whiteSpace}});assert.ok(longHeading.scrollWidth<=longHeading.clientWidth&&!['hidden','clip'].includes(longHeading.overflow)&&longHeading.whiteSpace!=='nowrap','long intro heading wraps instead of clipping');await intro.locator('h1').evaluate((e,original)=>{e.textContent=original},longHeading.original);
assert.equal(await page.evaluate(()=>document.fonts.check('700 16px "Nunito"')),true,'locally served Nunito is loaded');
assert.deepEqual(await page.evaluate(()=>[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)),[],'all visible page images decode');
assert.ok(await page.locator('.m2-overview-building .m2-building-art').isVisible());assert.ok(await page.locator('.car-static').isVisible());
assert.ok(await page.locator('.scenery-clouds').evaluate(e=>getComputedStyle(e).backgroundImage!=='none'));assert.ok(await page.locator('.scenery-hills').evaluate(e=>getComputedStyle(e).backgroundImage!=='none'));assert.ok(await page.locator('.ground').evaluate(e=>getComputedStyle(e).backgroundImage!=='none'));assert.ok(await page.locator('.scenery-foreground').evaluate(e=>getComputedStyle(e).backgroundImage!=='none'),'foreground scenery is loaded');
const matrixViewports=[{width:1440,height:900},{width:1024,height:768},{width:844,height:390},{width:667,height:375},{width:768,height:1024},{width:390,height:844},{width:320,height:568},{width:900,height:850},{width:768,height:768}];
for(const size of matrixViewports){await page.setViewportSize(size);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));const state=await page.evaluate(()=>({width:innerWidth,height:innerHeight,stage:(()=>{const r=document.querySelector('.game-stage').getBoundingClientRect();return {width:r.width,height:r.height}})(),scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}));assert.deepEqual({width:state.width,height:state.height,stage:state.stage},{width:size.width,height:size.height,stage:{width:size.width,height:size.height}},`${size.width}x${size.height} uses the real app viewport`);assert.ok(state.scrollWidth<=size.width+1&&state.scrollHeight<=size.height+1,`${size.width}x${size.height} has no page scroll`);const landscape=size.width>size.height;assert.equal(await page.locator('.m2-module-intro,.m2-overview-card').count(),landscape?1:0,`${size.width}x${size.height} follows actual viewport orientation`);if(landscape){const box=await page.locator('.m2-module-intro').boundingBox();assert.ok(box.x>size.width/2&&box.x+box.width<=size.width&&box.y>=0&&box.y+box.height<=size.height,'landscape intro stays entirely within the right side of the viewport');const overlapping=await page.evaluate(()=>{const c=document.querySelector('.m2-module-intro').getBoundingClientRect();return [...document.querySelectorAll('.m2-window,.m2-door')].filter(e=>{const r=e.getBoundingClientRect();return c.left<r.right&&c.right>r.left&&c.top<r.bottom&&c.bottom>r.top}).length});assert.equal(overlapping,0,'default card does not cover building windows or the lesson door');}assert.ok(await page.locator('.m2-overview-building').isVisible());assert.ok(await page.locator('.car-static').isVisible());}
await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
const buildingControls=page.locator('.m2-window,.m2-door');assert.equal(await buildingControls.count(),4,'all three windows and the lesson door are controls');
for(const method of ['keyboard','touch'])for(let i=0;i<4;i++){const target=buildingControls.nth(i);if(method==='keyboard'){await target.focus();assert.equal(await target.evaluate(e=>document.activeElement===e),true,`building control ${i} accepts keyboard focus`);await page.keyboard.press('Enter');}else await target.tap();assert.equal(await target.getAttribute('aria-pressed'),'true',`${method} activates building control ${i}`);assert.equal(await page.locator('.m2-overview-card').count(),1,`${method} opens exactly one selected detail`);assert.equal(await page.locator('.m2-module-intro').count(),0,`${method} selection suppresses default intro`);if(method==='keyboard'){const close=page.getByRole('button',{name:'Close activity card'});await close.focus();await page.keyboard.press('Enter');}else await page.getByRole('button',{name:'Close activity card'}).tap();assert.equal(await page.locator('.m2-overview-card').count(),0,`${method} closes selected detail ${i}`);assert.equal(await page.locator('.m2-module-intro').count(),1,`${method} close returns exactly one landscape intro ${i}`);}
await page.getByRole('button',{name:'Open Manners lessons'}).click();assert.ok(await page.getByRole('button',{name:'Let us Learn'}).isVisible(),'door selection replaces the default with its detail');assert.equal(await page.locator('.m2-module-intro').count(),0,'selected detail replaces the default intro');
await page.getByRole('button',{name:'Close activity card'}).click();assert.equal(await page.locator('.m2-module-intro').count(),1,'closing a detail restores the landscape default');
await page.setViewportSize({width:768,height:1024});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await page.getByRole('button',{name:'Open Manners lessons'}).click();assert.equal(await page.locator('.m2-overview-card').count(),1,'lesson door opens its detail in portrait');assert.equal(await page.locator('.m2-module-intro').count(),0,'portrait lesson detail replaces the default');await page.getByRole('button',{name:'Close activity card'}).click();assert.equal(await page.locator('.m2-module-intro,.m2-overview-card').count(),0,'closing a portrait lesson returns to the building scene alone');
await page.setViewportSize({width:900,height:900});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));assert.equal(await page.locator('.m2-module-intro,.m2-overview-card').count(),0,'square no-selection state has no card');
await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));assert.equal(await page.locator('.m2-module-intro').count(),1,'rotating to landscape restores the default when no item is selected');
await page.locator('[data-layout-target="yesno.window"]').click();assert.equal(await page.locator('[data-layout-target="yesno.window"]').getAttribute('aria-pressed'),'true');
for(const size of [...matrixViewports].reverse()){await page.setViewportSize(size);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));assert.equal(await page.locator('.m2-overview-card').count(),1,`selected detail remains singular at ${size.width}x${size.height}`);assert.equal(await page.locator('.m2-module-intro').count(),0,`selection suppresses default at ${size.width}x${size.height}`);assert.equal(await page.locator('[data-layout-target="yesno.window"]').getAttribute('aria-pressed'),'true',`selection retained at ${size.width}x${size.height}`);assert.ok(await page.locator('.game-stage').evaluate(e=>e.classList.contains('has-card')),'detail overlay remains attached to selected card');}
await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await page.getByRole('button',{name:'Close activity card'}).click();
assert.equal(await page.locator('.m2-module-intro').count(),1,'closing selected detail returns to the passive card in landscape');
for(const size of matrixViewports){await page.setViewportSize(size);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));const landscape=size.width>size.height;assert.equal(await page.locator('.m2-module-intro,.m2-overview-card').count(),landscape?1:0,`no-selection layout follows orientation at ${size.width}x${size.height}`);assert.equal(await page.locator('.game-stage').evaluate(e=>e.classList.contains('has-card')),false,'no-selection scene has no stale overlay or reserved detail column');}
await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
await page.getByRole('button',{name:/^Fill Ups, locked/}).click();assert.equal(await page.locator('.m2-overview-start').isDisabled(),true,'locked activity remains unavailable before its prerequisites');
await page.setViewportSize({width:768,height:1024});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));assert.equal(await page.locator('.m2-overview-card').count(),1,'locked activity detail remains visible in portrait');assert.equal(await page.locator('.m2-overview-start').isDisabled(),true,'locked activity remains locked after rotation');await page.getByRole('button',{name:'Close activity card'}).click();assert.equal(await page.locator('.m2-module-intro,.m2-overview-card').count(),0,'closing a locked detail in portrait leaves only the building scene');
await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));assert.equal(await page.locator('.m2-module-intro').count(),1,'unselected landscape restores the default after portrait close');
await page.getByRole('button',{name:'Open Manners lessons'}).click();await page.getByRole('button',{name:'Let us Learn'}).click();
for(const section of ['Classroom','Social']){
 await page.getByRole('button',{name:`${section} Manners 19 lesson pages`}).click();
 const pages=lessons.filter(l=>l.section===section);
 for(let i=0;i<19;i++){
  assert.equal((await page.locator('.m2-lesson-card h1').innerText()).replace(/\s+/g,' '),(await page.locator('.m2-slide-art').getAttribute('aria-label')).replace(/\s+/g,' '),'slide heading and accessible image label use the same displayed lesson text');
  await ready();
  if(i===0 || i===7 || i===18)await layout(`${section}-${i}`);
  if(i===0){assert.equal(await page.locator('.m2-lesson-page [data-speaker]').count(),1); await shot(`${section}-desktop`);}
  if(section==='Social' && i===8)await shot('lesson-masked');
  await page.getByRole('button',{name:'Next',exact:true}).click();
 }
}
assert.ok(await page.getByRole('heading',{name:'Well done!'}).isVisible());await shot('lesson-complete');
await page.getByRole('button',{name:'Start Activities'}).click();
await open('Yes / No');
 assert.equal(await page.getByRole('button',{name:/question/}).count(),0,'Yes/No has no question arrows');
 const yesNoWidths=await page.locator('.m2-yesno-buttons > .game-button').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().width));assert.equal(yesNoWidths.length,2);assert.ok(Math.abs(yesNoWidths[0]-yesNoWidths[1])<1,'Yes/No buttons share the available width equally');
for(const [i,q] of yesnoQuestions.entries()){
 await page.waitForFunction(text=>document.querySelector('.m2-description strong')?.textContent===text,q.text);
 await page.getByRole('button',{name:q.good?'YES':'NO',exact:true}).click();
  assert.ok((await page.locator('.m2-feedback.is-good').innerText()).trim(),'correct feedback is visible');if(i===0){await page.waitForTimeout(1000);assert.equal(await page.locator('.module-progress strong').innerText(),'1 / 10','correct answers wait before auto-advancing');}
 await page.waitForFunction(i=>i===9?!!document.querySelector('.completion-panel'):document.querySelector('.module-progress strong')?.textContent===`${i+2} / 10`,i);
}
assert.ok(await page.getByRole('heading',{name:'Amazing! You earned 3 stars.'}).isVisible());await shot('yesno-result');
await page.getByRole('button',{name:'Next',exact:true}).click();
// Sorting: wrong bucket preserves the card and progress; pointer drag and tap both work.
 await open('Sorting Bucket');
 for(const size of [{width:1280,height:720},{width:768,height:1024},{width:390,height:844},{width:320,height:568},{width:844,height:390}]){await page.setViewportSize(size);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));const rects=await page.locator('.m2-sort-trays,.m2-buckets').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth}}));assert.ok(rects[0].right<=rects[1].left+1,`sorting options stay left of buckets at ${size.width}x${size.height}`);assert.ok(rects[1].bottom<=size.height+1,`buckets stay in the viewport at ${size.width}x${size.height}`);assert.ok(rects[0].scrollWidth<=rects[0].clientWidth+1,`sorting options have no horizontal overflow at ${size.width}x${size.height}`);}
 await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await page.getByRole('button',{name:'Select Raise your hand to speak'}).click();await page.getByRole('button',{name:'Bad Manner bucket',exact:true}).click();assert.ok((await page.locator('.m2-feedback.is-bad').innerText()).trim(),'incorrect sorting feedback is visible');await waitFeedback();assert.equal(await page.locator('.module-progress strong').innerText(),'0 / 6');
for(let i=0;i<6;i++){
 const source=page.getByRole('button',{name:`Select ${sortQuestions[i].text}`});const target=page.getByRole('button',{name:`${sortQuestions[i].good?'Good':'Bad'} Manner bucket`,exact:true});
 if(i===0)await drag(source,target);else {await source.click();await target.click();}
 await waitFeedback();
}
assert.ok(await page.getByRole('heading',{name:'Well done! You earned 2 stars.'}).isVisible());await page.getByRole('button',{name:'Next',exact:true}).click();
 await open('Fill Ups');assert.equal(await page.getByRole('button',{name:/question/}).count(),0,'Fill Ups has no question arrows');
// Outside drops are ignored; wrong answers count; tap-to-place and pointer drag work.
await drag(page.getByRole('button',{name:'Please',exact:true}),page.locator('.module-activity-name'));
await page.getByRole('button',{name:'Sorry',exact:true}).click();await page.getByRole('button',{name:'Place Sorry in the answer slot'}).click();assert.ok((await page.locator('.m2-answer-feedback.is-bad').innerText()).trim(),'incorrect fill-up feedback is visible');await waitFeedback();assert.equal(await page.locator('.module-progress strong').innerText(),'1 / 6');
for(let i=0;i<6;i++){
 const option=page.getByRole('button',{name:words[i],exact:true});
 if(i===0)await drag(option,page.locator('[data-drop="answer"]'));
 else{await option.click();await page.getByRole('button',{name:`Place ${words[i]} in the answer slot`}).click();}
 assert.ok((await page.locator('.m2-answer-feedback.is-good').innerText()).trim(),'correct fill-up feedback is visible');
  if(i===0){await page.waitForTimeout(1000);assert.equal(await page.locator('.module-progress strong').innerText(),'1 / 6','correct Fill Ups answer waits before auto-advancing');}
 await page.waitForFunction(i=>i===5?!!document.querySelector('.completion-panel'):document.querySelector('.module-progress strong')?.textContent===`${i+2} / 6`,i);
}
assert.ok(await page.getByRole('heading',{name:'Well done! You earned 2 stars.'}).isVisible());await shot('fill-result');
await page.getByRole('button',{name:'Next',exact:true}).click();await page.reload();
const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('neuronest-manners-v1')));assert.deepEqual(saved.stars,{fill:2,sort:2,yesno:3});assert.deepEqual(saved.sections,['Classroom','Social']);
await page.getByRole('button',{name:/^Fill Ups; 2 of 3 stars$/}).click();assert.equal(await page.locator('.m2-overview-card-stars img').getAttribute('alt'),'2 of 3 stars','completed activity detail shows the saved star result');
await page.setViewportSize({width:768,height:1024});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));assert.equal(await page.locator('.m2-overview-card-stars img').getAttribute('alt'),'2 of 3 stars','completed detail and stars persist through rotation');assert.equal(await page.locator('[data-layout-target="fill.window"]').getAttribute('aria-pressed'),'true','completed activity remains selected through rotation');assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('neuronest-manners-v1'))),saved,'rotating retains saved learning progress');
await page.getByRole('button',{name:'Close activity card'}).click();assert.equal(await page.locator('.m2-module-intro,.m2-overview-card').count(),0,'closing a completed detail in portrait removes cards');
await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));assert.equal(await page.locator('.m2-module-intro').count(),1,'rotating without a selection to landscape restores the passive intro');
console.log('PASS: exact 38 lesson pages, lesson gating, lesson completion, all 22 activity items, outside drops, wrong answers, pointer dragging, tap controls, scoring, completion and saved progress.');
// Test below-50% result and retry reset.
await open('Fill Ups');
for(let i=0;i<7;i++){await page.getByRole('button',{name:'Sorry',exact:true}).click();await page.getByRole('button',{name:'Place Sorry in the answer slot'}).click();await waitFeedback();}
for(let i=0;i<6;i++){await page.getByRole('button',{name:words[i],exact:true}).click();await page.getByRole('button',{name:`Place ${words[i]} in the answer slot`}).click();await page.waitForFunction(i=>i===5?!!document.querySelector('.completion-panel'):document.querySelector('.module-progress strong')?.textContent===`${i+2} / 6`,i);}
assert.equal(await page.getByRole('button',{name:'Next',exact:true}).count(),0);await page.getByRole('button',{name:'Try Again',exact:true}).click();assert.equal(await page.locator('.module-progress strong').innerText(),'1 / 6');await home();
// Desktop, tablet and phone, including short portrait and landscape.
for(const size of [{width:1440,height:900},{width:1024,height:768},{width:768,height:1024},{width:390,height:844},{width:320,height:568},{width:844,height:390}]){
 await page.setViewportSize(size);await layout(`home-${size.width}`);await shot(`home-${size.width}`);
 if(await page.getByRole('button',{name:'Close activity card'}).count())await page.getByRole('button',{name:'Close activity card'}).click();
 await layout(`building-${size.width}`);await shot(`building-${size.width}`);
 for(const name of ['Fill Ups','Sorting Bucket','Yes / No']){await open(name);await layout(`${name}-${size.width}`);await shot(`${name.replaceAll(' / ','-').replaceAll(' ','-')}-${size.width}`);await home();}
 if(await page.getByRole('button',{name:'Close activity card'}).count())await page.getByRole('button',{name:'Close activity card'}).click();
 await page.getByRole('button',{name:'Open Manners lessons'}).click();await page.getByRole('button',{name:'Let us Learn'}).click();
 await layout(`lesson-selector-${size.width}`);await shot(`lesson-selector-${size.width}`);
 const cards=await page.locator('.m2-section-card').evaluateAll(es=>es.map(e=>({x:e.offsetLeft,y:e.offsetTop,bottom:e.offsetTop+e.offsetHeight})));
 if(size.width/size.height<=1.2){assert.ok(cards[1].y>cards[0].bottom,'Portrait lesson cards must stack vertically');assert.ok(Math.abs(cards[0].x-cards[1].x)<1,'Portrait cards align');}else assert.ok(Math.abs(cards[0].y-cards[1].y)<1,'Landscape cards stay side by side');
 await page.getByRole('button',{name:'Classroom Manners Completed · Read again'}).click();
 for(let i=0;i<7;i++)await page.getByRole('button',{name:'Next',exact:true}).click();
 await layout(`long-lesson-${size.width}`);
 const nextButton=await page.locator('.lesson-next').boundingBox(),frame=await page.locator('.lesson-frame').boundingBox();
 assert.ok(nextButton.y>=frame.y && nextButton.y+nextButton.height<=frame.y+frame.height+1,'Lesson navigation stays inside the reference frame');
 assert.equal(await page.locator('.m2-lesson-page [data-speaker]').count(),1,'Lessons have one speaker icon');await shot(`long-lesson-${size.width}`);await home();await home();
}
// Native touch events exercise the same pointer-drag path used by phones.
await page.setViewportSize({width:390,height:844});await open('Fill Ups');const cdp=await context.newCDPSession(page);
const source=await page.getByRole('button',{name:'Please',exact:true}).boundingBox(), target=await page.locator('[data-drop="answer"]').boundingBox();
const a={x:source.x+source.width/2,y:source.y+source.height/2}, b={x:target.x+target.width/2,y:target.y+target.height/2};
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...a,id:0}]});
for(let i=1;i<=12;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a.x+(b.x-a.x)*i/12,y:a.y+(b.y-a.y)*i/12,id:0}]});
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.ok((await page.locator('.m2-answer-feedback.is-good').innerText()).trim(),'touch answer shows correct feedback');assert.equal(await page.getByRole('button',{name:/question/}).count(),0);await page.waitForFunction(()=>document.querySelector('.module-progress strong')?.textContent==='2 / 6');
assert.equal(await page.evaluate(()=>window.__speechCalls),0,'Audio must remain disabled');
assert.deepEqual(errors,[]);console.log('PASS: retry reset, persisted best stars, six desktop/tablet/phone sizes, no horizontal overflow or missing images, and native touch dragging.');
fs.writeFileSync('reference/verification.json',JSON.stringify({passed:true,viewports:['1440x900','1024x768','768x1024','390x844','320x568','844x390'],lessonPages:38,activityItems:22,browserErrors:errors,sharedOriginalsVerified:true,audioDisabled:true},null,2));
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
