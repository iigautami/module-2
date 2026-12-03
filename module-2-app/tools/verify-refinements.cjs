const assert=require('node:assert/strict'),fs=require('node:fs');
const { launchBrowser, baseURL } = require('./browser.cjs');
(async()=>{
const [lessonsModule,framesModule]=await Promise.all([import('../src/lessonsData.js'),import('../src/lessonImageFramesData.js')]);
const lessons=lessonsModule.default,frames=framesModule.default;

const browser=await launchBrowser();try{
 const page=await browser.newPage();
 await page.addInitScript(()=>{localStorage.setItem('neuronest-manners-v1',JSON.stringify({sections:['Classroom','Social'],completedActivities:['yesno','sort'],stars:{fill:0,sort:3,yesno:3}}));localStorage.setItem('neuronest-manners-lesson-completions-v2',JSON.stringify(['Classroom','Social']));});
 async function ready(){await page.evaluate(async()=>{
await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});}
 for(const[width,height]of[[1440,900],[1024,768],[768,1024],[390,844],[320,568],[844,390]]){
  await page.setViewportSize({width,height});await page.goto(baseURL);await page.getByRole('button',{name:'Open Manners lessons'}).click();await page.getByRole('button',{name:'Let us Learn'}).click();await page.mouse.move(0,0);await ready();
  const insets=await page.locator('.m2-section-card').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect(),im=e.querySelector('.m2-section-illustration'),ir=im.getBoundingClientRect();return{outer:parseFloat(getComputedStyle(e).borderRadius),inner:parseFloat(getComputedStyle(im).borderRadius),left:ir.left-r.left,top:ir.top-r.top,right:r.right-ir.right}}));
  for(const inset of insets){assert.ok(Math.abs(inset.left-inset.top)<.1);assert.ok(Math.abs(inset.left-inset.right)<.1);assert.ok(Math.abs(inset.outer-inset.inner-inset.left)<.1,'concentric radius = outer - inset');}
  await page.screenshot({path:`reference/refined-selector-${width}.png`,fullPage:true});
  for(const section of ['Classroom','Social']){
   await page.getByRole('button',{name:`${section} Manners Completed · Read again`}).click();
   const pages=lessons.filter(p=>p.section===section);
   for(let i=0;i<19;i++){
    const svg=page.locator('.m2-slide-art');assert.equal(await svg.getAttribute('viewBox'),frames[pages[i].id].viewBox.join(' '));
    assert.equal(await svg.getAttribute('preserveAspectRatio'),'xMidYMid meet');
    assert.equal(await page.locator('.m2-lesson-section').count(),0);
    assert.equal(await page.locator('.lesson-counter').innerText(),`${i+1} / 19`);
    assert.equal(await page.locator('.lesson-counter').evaluate(e=>getComputedStyle(e).fontWeight),'900');
    await page.locator('.m2-slide-art image').evaluate(e=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(true);im.onerror=reject;im.src=e.getAttribute('href')}));
    if(width===1440)await page.locator('.m2-lesson-image').screenshot({path:`reference/slide-frame-${section}-${i+1}.png`});
    if(i===0||pages[i].clip)await page.screenshot({path:`reference/refined-slide-${pages[i].id}-${width}.png`,fullPage:true});
    if(i<18)await page.getByRole('button',{name:'Next',exact:true}).click();
   }
   await page.getByRole('button',{name:'Back to module home'}).click();
  }
  await page.getByRole('button',{name:'Back to module home'}).click();if(await page.getByRole('button',{name:'Close activity card'}).count())await page.getByRole('button',{name:'Close activity card'}).click();
  await page.getByRole('button',{name:/^Sorting Bucket;/}).click();await page.getByRole('button',{name:'Let us Play'}).click();await ready();
  assert.equal(await page.locator('.m2-sort-card button').count(),6,'one complete tile button per picture');
  assert.equal(await page.locator('.m2-sort-picture > .m2-sort-caption').count(),6);
  const tiles=await page.locator('.m2-sort-card').evaluateAll(es=>es.map(e=>({padding:getComputedStyle(e).padding,border:getComputedStyle(e).borderTopWidth,background:getComputedStyle(e).backgroundColor})));
  for(const tile of tiles){assert.equal(tile.padding,'0px');assert.equal(tile.border,'2px');assert.equal(tile.background,'rgba(0, 0, 0, 0)');}
  await page.screenshot({path:`reference/refined-sorting-${width}.png`,fullPage:true});
  await page.getByRole('button',{name:'Back to module home'}).click();if(await page.getByRole('button',{name:'Close activity card'}).count())await page.getByRole('button',{name:'Close activity card'}).click();
  await page.getByRole('button',{name:/^Fill Ups;/}).click();await page.getByRole('button',{name:'Let us Play'}).click();
  for(const [i,word] of['Please','Thank you','Sorry','Excuse me','Hello','Goodbye'].entries()){await page.getByRole('button',{name:word,exact:true}).click();await page.getByRole('button',{name:`Place ${word} in the answer slot`}).click();assert.ok((await page.locator('.m2-answer-feedback.is-good').innerText()).trim());await page.waitForFunction(i=>i===5?!!document.querySelector('.completion-panel'):document.querySelector('.module-progress strong')?.textContent===`${i+2} / 6`,i);}
  await ready(); assert.ok(await page.locator('.completion-stars').evaluate(e=>e.naturalWidth>0&&e.getBoundingClientRect().height>0));
  const gap=await page.locator('.completion-panel').evaluate(e=>e.querySelector('.completion-actions').getBoundingClientRect().top-e.querySelector('p').getBoundingClientRect().bottom);
  assert.ok(gap<=65,'result actions stay near content');
  await page.screenshot({path:`reference/refined-success-${width}.png`,fullPage:true});
  await page.getByRole('button',{name:'Try Again',exact:true}).click();assert.ok(await page.getByRole('button',{name:'Please',exact:true}).isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }
 console.log('PASS: concentric card corners, 38 normalized original slide images, standalone counters, one-surface sorting tiles, compact results and retry across six screen sizes.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
