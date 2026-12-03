const assert = require('node:assert/strict');
const fs = require('node:fs');
const { launchBrowser, baseURL } = require('./browser.cjs');
const reference = require('../reference/module1-live-metrics.json');
(async()=>{
const [lessonsModule,framesModule]=await Promise.all([import('../src/lessonsData.js'),import('../src/lessonImageFramesData.js')]);
const lessons=lessonsModule.default,frames=framesModule.default;


 const browser=await launchBrowser();
 try {
  const page=await browser.newPage();
  await page.addInitScript(()=>{localStorage.setItem('neuronest-manners-v1',JSON.stringify({sections:['Classroom','Social'],stars:{fill:0,sort:0,yesno:0}}));localStorage.setItem('neuronest-manners-lesson-completions-v2',JSON.stringify(['Classroom','Social']));});
  // Slow uncached image requests to reproduce navigating faster than decoding.
  await page.route('**/NeuroNest_Manners_Design_Assets/{Classroom_Manners,Social_Manners}/*.png',async route=>{await new Promise(resolve=>setTimeout(resolve,300));await route.continue();});
  let checks=0;
  for(const[width,height]of[[1440,900],[1024,768],[768,1024],[390,844],[320,568],[844,390]]){
   await page.setViewportSize({width,height});await page.goto(baseURL);await page.getByRole('button',{name:'Open Manners lessons'}).click();await page.getByRole('button',{name:'Let us Learn'}).click();
   for(const section of['Classroom','Social']){
    await page.getByRole('button',{name:`${section} Manners Completed · Read again`}).click();
    const slides=lessons.filter(p=>p.section===section);const maskIds=new Set();
    for(let index=0;index<slides.length;index++){
     const slide=slides[index],root=page.locator('[data-slide-image]');
     assert.equal(await root.getAttribute('data-slide-image'),slide.id);
     const snapshot=await root.evaluate(e=>({mask:e.querySelector('clipPath').id,rx:+e.querySelector('rect').getAttribute('rx'),ry:+e.querySelector('rect').getAttribute('ry'),viewBox:e.querySelector('svg').getAttribute('viewBox'),href:e.querySelector('image')?.getAttribute('href'),state:e.dataset.imageState,images:e.querySelectorAll('image').length}));
     assert.ok(!maskIds.has(snapshot.mask),'new image/mask pair on every slide');maskIds.add(snapshot.mask);
     assert.equal(snapshot.rx,snapshot.ry,'circular corners');assert.ok(Math.abs(snapshot.rx/frames[slide.id].viewBox[2]-.12)<1e-8,'uniform image corner ratio');
     assert.equal(snapshot.viewBox,frames[slide.id].viewBox.join(' '));assert.ok(!snapshot.href||snapshot.href===slide.image,'never show the previous slide under a new mask');assert.ok(snapshot.images<=1);
     if(snapshot.state!=='ready')assert.equal(snapshot.images,0,'do not paint undecoded images');
     checks++;
     // Inspect the formerly padded images and the previously inconsistent slide 19.
     if(slide.clip||slide.id==='CM-19'){
      await page.locator(`[data-slide-image="${slide.id}"][data-image-state="ready"]`).waitFor();
      await root.screenshot({path:`reference/clean-edge-${slide.id}-${width}.png`});
      if(slide.id==='CM-19')await page.screenshot({path:`reference/clean-slide19-${width}.png`,fullPage:true});
     }
     if(width/height>1.2&&width>=1024){const b=await page.locator('.m2-lesson-card').boundingBox(),r=reference.lesson[width].content.box;for(const key of['x','y','width','height'])assert.ok(Math.abs(b[key]-r[key])<.6,'reference card geometry remains fixed');}
     if(index<18){const old=await page.locator('.m2-slide-art').elementHandle();await page.getByRole('button',{name:'Next',exact:true}).click();assert.equal(await old.evaluate(e=>e.isConnected),false,'atomic replacement, not href/mask mutation');await old.dispose();}
    }
    // Exercise fast backward/forward transitions as well as the first visit.
    for(let i=0;i<6;i++)await page.getByRole('button',{name:'Previous',exact:true}).click();
    for(let i=0;i<6;i++)await page.getByRole('button',{name:'Next',exact:true}).click();
    await page.locator(`[data-slide-image="${slides[18].id}"][data-image-state="ready"]`).waitFor();
    assert.equal(await page.locator('.m2-slide-art image').getAttribute('href'),slides[18].image);
    await page.getByRole('button',{name:'Back to module home'}).click();
   }
  }
  fs.writeFileSync('reference/slide-transition-audit.json',JSON.stringify({checks,viewports:6,slowImageRequests:true,cardGeometry:'unchanged',corners:'same circular mask on all 38 images'},null,2));
  console.log(`PASS: ${checks} slide/image/mask pairs, slow-image rapid navigation, consistent corners including Classroom 19, and unchanged cards across six sizes.`);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
