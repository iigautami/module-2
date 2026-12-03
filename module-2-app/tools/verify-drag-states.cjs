const assert = require('node:assert/strict');
const { launchBrowser, baseURL } = require('./browser.cjs');

(async () => {
 const browser = await launchBrowser();
 try {
  const page = await browser.newPage({viewport:{width:1440,height:900}});
  await page.addInitScript(() => {localStorage.setItem('neuronest-manners-v1',JSON.stringify({sections:['Classroom','Social'],completedActivities:['yesno','sort'],stars:{fill:0,sort:3,yesno:3}}));localStorage.setItem('neuronest-manners-lesson-completions-v2',JSON.stringify(['Classroom','Social']));});
  async function ready() { await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))}); }
  async function open(name) {
   await page.goto(baseURL);
   if(await page.getByRole('button',{name:'Close activity card'}).count())await page.getByRole('button',{name:'Close activity card'}).click();
   await page.getByRole('button',{name:new RegExp('^'+name+';')}).click();
   await page.getByRole('button',{name:'Let us Play'}).click();await ready();
  }
  async function purpleAccents() {
   const found = await page.locator('body *').evaluateAll(es=>es.flatMap(e=>{
    if(!e.getClientRects().length)return [];
    return [null,'::before','::after'].flatMap(p=>{
     const s=getComputedStyle(e,p);
     if(p&&(s.content==='none'||s.content==='normal'))return [];
     return ['backgroundColor','backgroundImage','borderTopColor','borderRightColor','borderBottomColor','borderLeftColor','outlineColor','boxShadow','color','filter'].flatMap(k=>{
      const matches=[...s[k].matchAll(/rgba?\(([^)]+)\)/g)];
      return matches.flatMap(m=>{
       const [r,g,b,a=1]=m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
       if(a===0)return [];
       const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min,light=(max+min)/510;
       if(!delta||light<.25)return [];
       const saturation=delta/(255-Math.abs(max+min-255));
       const hue=((max===r?(g-b)/delta:max===g?(b-r)/delta+2:(r-g)/delta+4)*60+360)%360;
       return hue>=245&&hue<=320&&saturation>.15?[`${e.className}${p||''} ${k}: ${s[k]}`]:[];
      });
     });
    });
   }));
   assert.deepEqual(found,[],'no inherited purple UI accents');
  }
  async function begin(word,target) {
   const source=page.getByRole('button',{name:word,exact:true}),a=await source.boundingBox(),b=await target.boundingBox();
   await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();
   await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:10});
   await page.locator('.m2-drag-ghost').waitFor();
  }
  await open('Fill Ups');
  const please=page.getByRole('button',{name:'Please',exact:true}),hello=page.getByRole('button',{name:'Hello',exact:true});
  await begin('Please',hello);await page.waitForTimeout(180);
  assert.equal(await hello.evaluate(e=>getComputedStyle(e).transform),'none','dragging over a different word never lifts it');
  assert.equal(await page.locator('.m2-word.is-dragging').innerText(),'Please');await purpleAccents();
  await page.screenshot({path:'reference/fill-drag-clean.png'});
  await page.mouse.up();assert.equal(await page.locator('.m2-drag-ghost,.drag-over,.m2-dragging').count(),0);
  assert.equal(await page.locator('.m2-word[aria-pressed="true"]').count(),0,'outside drop does not select the word under the pointer');
  for(const cancel of ['blur','pointercancel','lostpointercapture']) {
   await begin('Please',page.locator('[data-drop="answer"]'));
   await page.evaluate(type=>{
    if(type==='blur')window.dispatchEvent(new Event(type));
    else document.querySelector('.is-dragging').dispatchEvent(new PointerEvent(type,{pointerId:1,bubbles:true}));
   },cancel);
   assert.equal(await page.locator('.m2-drag-ghost,.drag-over,.m2-dragging').count(),0,`${cancel} clears the gesture`);
   await page.mouse.up();assert.equal(await page.locator('.m2-next-arrow').count(),0,'cancelled drop never answers');
  }
  // A subsequent real gesture works after cancellation; feedback never flashes purple.
  await begin('Please',page.locator('[data-drop="answer"]'));await page.mouse.up();
  await page.locator('.m2-answer-feedback.is-good').waitFor();await please.hover({force:true});
  await page.waitForTimeout(180);await purpleAccents();
  await page.waitForFunction(()=>document.querySelector('.module-progress strong')?.textContent==='2 / 6');
  const thanks=page.getByRole('button',{name:'Thank you',exact:true});await thanks.focus();await page.keyboard.press('Space');
  await page.getByRole('button',{name:'Place Thank you in the answer slot'}).click();
  await page.locator('.m2-answer-feedback.is-good').waitFor();await purpleAccents();
  await page.waitForFunction(()=>document.querySelector('.module-progress strong')?.textContent==='3 / 6');
  for(const word of ['Sorry','Excuse me','Hello','Goodbye']) {
   await page.getByRole('button',{name:word,exact:true}).click();
   await page.getByRole('button',{name:`Place ${word} in the answer slot`}).click();
   await page.locator('.m2-answer-feedback.is-good').waitFor();
   await page.waitForFunction(i=>i===5?!!document.querySelector('.completion-panel'):document.querySelector('.module-progress strong')?.textContent===`${i+2} / 6`,['Sorry','Excuse me','Hello','Goodbye'].indexOf(word)+2);
  }
  await ready();await purpleAccents();
  for(const control of await page.locator('.completion-actions button').all()){await control.focus();await purpleAccents();await control.hover();await page.waitForTimeout(160);await purpleAccents();}
  await page.goto(baseURL);await ready();await purpleAccents();
  for(const control of await page.locator('.m2-overview-card button').all()){await control.focus();await purpleAccents();await control.hover();await page.waitForTimeout(160);await purpleAccents();}
  await page.getByRole('button',{name:'Open Manners lessons'}).click();await page.getByRole('button',{name:'Let us Learn'}).click();await ready();await purpleAccents();
  for(const control of await page.locator('button').all()){await control.focus();await purpleAccents();await control.hover();await page.waitForTimeout(160);await purpleAccents();}
  await page.getByRole('button',{name:'Classroom Manners Completed · Read again'}).click();await ready();await purpleAccents();
  for(const control of await page.locator('button').all()){await control.focus();await purpleAccents();await control.hover({force:true});await page.waitForTimeout(160);await purpleAccents();}
  await page.goto(baseURL);await ready();await purpleAccents();
  assert.equal(await page.getByRole('button',{name:'Edit Building',exact:true}).count(),0);
  assert.equal(await page.locator('.m2-layout-panel,.m2-layout-outline').count(),0);

  for(const [width,height] of [[1440,900],[1024,768],[768,1024],[390,844],[320,568],[844,390]]) {
   await page.setViewportSize({width,height});await open('Sorting Bucket');
   const buckets=await page.locator('.m2-bucket').evaluateAll(es=>es.map(e=>{
    const label=e.querySelector('.m2-bucket-label').getBoundingClientRect(),image=e.querySelector('picture').getBoundingClientRect();
    return {labelBottom:label.bottom,imageTop:image.top};
   }));
   buckets.forEach(b=>assert.ok(b.labelBottom<=b.imageTop,'labels sit above bucket images'));
   const captions=await page.locator('.m2-sort-caption').evaluateAll(es=>es.map(e=>{
    const s=getComputedStyle(e),card=e.closest('.m2-sort-card'),r=e.getBoundingClientRect(),cr=card.getBoundingClientRect();
    return {radii:[s.borderTopLeftRadius,s.borderTopRightRadius,s.borderBottomRightRadius,s.borderBottomLeftRadius],border:getComputedStyle(card).borderTopWidth,fits:r.left>=cr.left&&r.right<=cr.right&&r.bottom<=cr.bottom};
   }));
   captions.forEach(c=>{assert.ok(c.radii.every(r=>parseFloat(r)>0));assert.ok(parseFloat(c.border)>0);assert.ok(c.fits)});
   const controls=page.locator('button:not(:disabled)');
   for(let i=0;i<await controls.count();i++){await controls.nth(i).hover();await page.waitForTimeout(160);await purpleAccents();}
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await page.mouse.move(0,0);await page.screenshot({path:`reference/sorting-rounded-${width}.png`,fullPage:true});
   await open('Yes / No');
   for(const label of ['YES','NO']){const b=page.getByRole('button',{name:label,exact:true});await b.focus();await purpleAccents();await b.hover();await page.waitForTimeout(160);await purpleAccents();}
   await page.getByRole('button',{name:'NO',exact:true}).click();await purpleAccents();
  }
  console.log('PASS: isolated drag highlights, outside drops, cancellation recovery, keyboard answers, warm hover/focus/disabled colours, bordered sorting tiles, four rounded caption corners and labels above buckets across six sizes.');
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
