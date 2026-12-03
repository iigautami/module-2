const assert=require('node:assert/strict');
const { launchBrowser, baseURL } = require('./browser.cjs');

(async()=>{
const [lessonsModule,framesModule]=await Promise.all([import('../src/lessonsData.js'),import('../src/lessonImageFramesData.js')]);
const lessons=lessonsModule.default,frames=framesModule.default;

const browser=await launchBrowser();try{
 const page=await browser.newPage();
 await page.addInitScript(()=>{localStorage.setItem('neuronest-manners-v1',JSON.stringify({sections:['Classroom','Social'],completedActivities:['yesno','sort'],stars:{fill:0,sort:3,yesno:3}}));localStorage.setItem('neuronest-manners-lesson-completions-v2',JSON.stringify(['Classroom','Social']));});
 let checked=0;
 for(const[width,height]of[[425,1024],[390,844],[320,568],[768,1024],[1024,1366]]){
  await page.setViewportSize({width,height});await page.goto(baseURL);
  await page.getByRole('button',{name:'Open Manners lessons'}).click();await page.getByRole('button',{name:'Let us Learn'}).click();
  for(const section of['Classroom','Social']){
   await page.getByRole('button',{name:`${section} Manners Completed · Read again`}).click();
   for(const [index,slide]of lessons.filter(p=>p.section===section).entries()){
    await page.locator(`[data-slide-image="${slide.id}"][data-image-state="ready"]`).waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const m=await page.locator('.m2-lesson-card').evaluate(e=>{
     const card=e.getBoundingClientRect(),image=e.querySelector('.m2-lesson-image').getBoundingClientRect(),copy=e.querySelector('.m2-lesson-copy').getBoundingClientRect();
     const svg=e.querySelector('svg'),v=svg.viewBox.baseVal,r=svg.getBoundingClientRect(),scale=Math.min(r.width/v.width,r.height/v.height);
     const visibleBottom=r.y+(r.height+v.height*scale)/2;
     return{gap:copy.top-visibleBottom,expectedGap:parseFloat(getComputedStyle(e).gap),groupTop:image.top,groupBottom:copy.bottom,cardTop:card.top,cardBottom:card.bottom,imageWidth:image.width,imageHeight:image.height,visibleWidth:v.width*scale,copyHeight:copy.height};
    });
    assert.ok(m.gap>=m.expectedGap-1&&m.gap<=m.expectedGap+2,`${slide.id} at ${width}: image and caption stay together (${m.gap}px gap)`);
    assert.ok(m.groupTop>=m.cardTop-1&&m.groupBottom<=m.cardBottom+1,`${slide.id} at ${width}: content fits the card`);
    assert.ok(Math.abs((m.groupTop+m.groupBottom)/2-(m.cardTop+m.cardBottom)/2)<1,`${slide.id} at ${width}: group centred`);
    assert.ok(m.imageHeight>=64&&m.visibleWidth>150,`${slide.id} at ${width}: artwork stays readable`);
    assert.equal(await page.locator('.m2-slide-art').getAttribute('preserveAspectRatio'),'xMidYMid meet');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const previous=await page.locator('.lesson-previous').boundingBox(),next=await page.locator('.lesson-next').boundingBox();
    assert.ok(previous.x+previous.width+8<=next.x,`navigation buttons stay separate at ${width}`);
    checked++;
    if(index===1||index===7||index===18)await page.screenshot({path:`reference/grouped-${slide.id}-${width}.png`,fullPage:true});
    if(index<18)await page.getByRole('button',{name:'Next',exact:true}).click();
   }
   await page.getByRole('button',{name:'Back to module home'}).click();
  }
 }
 console.log(`PASS: ${checked} portrait lesson layouts, consistent picture/caption spacing, centred groups, complete scenes and no overflow across five phone/tablet sizes.`);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
