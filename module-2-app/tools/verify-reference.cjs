const assert=require('node:assert/strict');
const { launchBrowser, baseURL } = require('./browser.cjs');
(async()=>{const browser=await launchBrowser();try{
const page=await browser.newPage();
await page.addInitScript(()=>{localStorage.setItem('neuronest-manners-v1',JSON.stringify({sections:['Classroom','Social'],completedActivities:['yesno','sort'],stars:{fill:0,sort:3,yesno:3}}));localStorage.setItem('neuronest-manners-lesson-completions-v2',JSON.stringify(['Classroom','Social']));});
async function ready(){await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});}
async function verifyScreen(label){await ready();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${label} fits width`);assert.equal(await page.locator('[data-speaker]').count(),1,`${label} one speaker`);assert.equal(await page.locator('.m2-back-button .game-button__arrow').count(),1);assert.equal(await page.locator('.m2-answer-feedback,.m2-bucket-feedback,.m2-sorted-mark').count(),0);const lesson=await page.locator('.lesson-frame').count();const header=lesson?await page.locator('.lesson-frame').boundingBox():await page.locator('.module-header').boundingBox();const titleEl=page.locator(lesson?'.m2-lesson-section':'.module-activity-name');const title=await titleEl.isVisible()?await titleEl.boundingBox():null;if(title)assert.ok(title.x>=header.x-1&&title.x+title.width<=header.x+header.width+1);const progress=await page.locator(lesson?'.lesson-counter':'.module-progress').boundingBox();assert.ok(progress.x>=header.x-1&&progress.x+progress.width<=header.x+header.width+1);if(title)assert.ok(progress.x>=title.x+title.width-1||progress.y>=title.y+title.height-1||progress.y+progress.height<=title.y+1);}
for(const [w,h] of [[1440,900],[1024,768],[768,1024],[390,844],[320,568],[844,390]]){
await page.setViewportSize({width:w,height:h});await page.goto(baseURL);await ready();
assert.equal(await page.locator('.m2-building').evaluate(e=>getComputedStyle(e).filter),'none');
const image=await page.locator('.m2-overview-illustration').evaluate(e=>{const a=e.getBoundingClientRect(),b=e.querySelector('img').getBoundingClientRect();return {width:a.width,height:a.height,imageWidth:b.width,imageHeight:b.height}});
assert.ok(Math.abs(image.width-image.imageWidth)<1&&Math.abs(image.height-image.imageHeight)<1,`overview fills image area at ${w}: ${JSON.stringify(image)}`);
await page.screenshot({path:`reference/ref-card-${w}.png`});
await page.getByRole('button',{name:'Open Manners lessons'}).click();await page.getByRole('button',{name:'Let us Learn'}).click();await page.getByRole('button',{name:'Social Manners Completed · Read again'}).click();await verifyScreen(`lesson ${w}`);
const frame=await page.locator('.lesson-frame').boundingBox(),next=await page.locator('.lesson-next').boundingBox();assert.ok(next.y+next.height<=frame.y+frame.height+1);
await page.screenshot({path:`reference/ref-lesson-${w}.png`,fullPage:true});await page.getByRole('button',{name:'Back to module home'}).click();await page.getByRole('button',{name:'Back to module home'}).click();
for(const [name,slug] of [['Fill Ups','fill'],['Sorting Bucket','sort'],['Yes / No','yesno']]){
 if(await page.getByRole('button',{name:'Close activity card'}).count())await page.getByRole('button',{name:'Close activity card'}).click();await page.getByRole('button',{name:new RegExp('^'+name+';')}).click();await page.getByRole('button',{name:'Let us Play'}).click();await verifyScreen(`${slug} ${w}`);
 if(w===1440&&slug!=='yesno'){
  const hover=page.locator(slug==='fill'?'.m2-word':'.m2-sort-card').first();
  const before=await hover.evaluate(e=>getComputedStyle(e).transform);await hover.hover();await page.waitForTimeout(180);assert.notEqual(await hover.evaluate(e=>getComputedStyle(e).transform),before,`${slug} responds to hover`);await page.mouse.move(0,0);
 }
 await page.screenshot({path:`reference/ref-${slug}-${w}.png`,fullPage:true});
 if(w===1440&&slug==='fill'){await page.getByRole('button',{name:'Please',exact:true}).click();await page.getByRole('button',{name:'Place Please in the answer slot'}).click();assert.equal(await page.locator('.m2-answer-slot').innerText(),'Please');assert.ok((await page.locator('.m2-feedback.is-good').innerText()).trim());assert.equal(await page.getByRole('button',{name:/question/}).count(),0);}
 if(w===1440&&slug==='yesno'){assert.equal(await page.locator('.m2-yesno-buttons svg,.m2-yesno-buttons span').count(),4);await page.getByRole('button',{name:'NO',exact:true}).click();assert.ok((await page.locator('.m2-feedback.is-bad').innerText()).trim());assert.equal(await page.getByRole('button',{name:/question/}).count(),0);}
 await page.getByRole('button',{name:'Back to module home'}).click();
}
}
console.log('PASS: native overview image fill, reference lesson layout and navigation, Back controls, single speakers, progress capsules without overlap, card hover and icon-free feedback across six viewports.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
