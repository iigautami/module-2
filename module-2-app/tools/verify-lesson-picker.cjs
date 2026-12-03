const assert = require('node:assert/strict');
const fs = require('node:fs');
const { launchBrowser, baseURL } = require('./browser.cjs');
const reference = require('../reference/module1-live-metrics.json');
const sizes = [[1832,1055],[1440,900],[1024,768],[768,1024],[499,977],[390,844],[320,568],[844,390]];
(async () => {
 const browser = await launchBrowser();
 try {
  const page = await browser.newPage();
  await page.addInitScript(() => {localStorage.setItem('neuronest-manners-v1',JSON.stringify({sections:['Classroom','Social'],stars:{fill:0,sort:0,yesno:0}}));localStorage.setItem('neuronest-manners-lesson-completions-v2',JSON.stringify(['Classroom','Social']));});
  const report=[];
  for(const [width,height] of sizes) {
   await page.setViewportSize({width,height}); await page.goto(baseURL);
   await page.getByRole('button',{name:'Open Manners lessons'}).click();await page.getByRole('button',{name:'Let us Learn'}).click(); await page.mouse.move(0,0);
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});
   const metrics = await page.evaluate(() => {
    function box(e) { const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,radius:getComputedStyle(e).borderRadius}; }
    return {overflow:document.documentElement.scrollWidth>innerWidth,buttons:[...document.querySelectorAll('.m2-header .lesson-round-button')].map(box),cards:[...document.querySelectorAll('.m2-section-card')].map(box),images:[...document.querySelectorAll('.m2-section-illustration')].map(e=>{const im=e.querySelector('img'),r=im.getBoundingClientRect();return {...box(e),aspect:r.width/r.height,native:im.naturalWidth/im.naturalHeight}}),next:box(document.querySelector('.m2-selector-start'))};
   });
   assert.ok(!metrics.overflow,`horizontal overflow at ${width}`);
   for(const button of metrics.buttons) {
    const expected=width/height<=1.2?64:(Math.min(width,height*1.77683)-4)*.071;
    assert.ok(Math.abs(button.width-expected)<.1,`reference button width at ${width}`);
    assert.ok(Math.abs(button.height-expected)<.1,`reference button height at ${width}`);
   }
   assert.equal(metrics.images[0].radius,metrics.images[1].radius);
   const inset=metrics.images[0].x-metrics.cards[0].x; assert.ok(Math.abs(parseFloat(metrics.cards[0].radius)-parseFloat(metrics.images[0].radius)-inset)<.1,'concentric corners');
   for(const image of metrics.images) {
    assert.ok(Math.abs(image.width/image.height-1.6)<.001);
    assert.ok(Math.abs(image.aspect-image.native)<.001,`no artwork skew at ${width}`);
   }
   if(width/height<=1.2) assert.ok(metrics.cards[1].y>metrics.cards[0].y+metrics.cards[0].height);
   else assert.ok(Math.abs(metrics.cards[1].y-metrics.cards[0].y)<1);
   if(width===1440) assert.ok(metrics.cards[0].width>600,'desktop cards enlarged');
   if(width===768) assert.ok(metrics.cards[0].width>600,'portrait tablet cards enlarged');
   if(reference.lesson[width]) assert.ok(Math.abs(metrics.next.height-parseFloat(reference.lesson[width].next.height))<.1,`reference navigation height at ${width}`);
   assert.equal(await page.locator('[data-speaker]').count(),1);
   assert.equal(await page.locator('.m2-heading,.m2-eyebrow,.m2-selector-panel h1').count(),0);
   await page.screenshot({path:`reference/lesson-picker-enlarged-${width}.png`,fullPage:true});
   await page.getByRole('button',{name:/^Social Manners/}).click();
   await page.getByRole('button',{name:'Next',exact:true}).click();
   assert.equal(await page.locator('.lesson-counter').innerText(),'2 / 19');
   report.push({width,height,...metrics});
  }
  fs.writeFileSync('reference/lesson-picker-audit.json',JSON.stringify(report,null,2));
  console.log('PASS: larger cards, identical frame corners, original image proportions, reference-sized buttons, portrait stacking, one speaker and lesson launch across eight screen sizes.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
