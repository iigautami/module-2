const assert=require('node:assert/strict');
const { launchBrowser, baseURL } = require('./browser.cjs');
(async()=>{
const browser=await launchBrowser();
try{
const page=await browser.newPage();await page.goto(baseURL + '/');await page.waitForTimeout(1000);
await page.evaluate(()=>{localStorage.setItem('neuronest-manners-v1',JSON.stringify({sections:['Classroom','Social'],completedActivities:['yesno','sort'],stars:{fill:0,sort:3,yesno:3}}));localStorage.setItem('neuronest-manners-lesson-completions-v2',JSON.stringify(['Classroom','Social']));});await page.reload();
if(await page.getByRole('button',{name:'Close activity card'}).count())await page.getByRole('button',{name:'Close activity card'}).click();await page.getByRole('button',{name:/^Fill Ups;/}).click();await page.getByRole('button',{name:'Let us Play'}).click();
for(const [i,word] of['Please','Thank you','Sorry','Excuse me','Hello','Goodbye'].entries()){await page.getByRole('button',{name:word,exact:true}).click();await page.getByRole('button',{name:`Place ${word} in the answer slot`}).click();await page.waitForFunction(i=>i===5?!!document.querySelector('.completion-panel'):document.querySelector('.module-progress strong')?.textContent===`${i+2} / 6`,i);}
for(const [w,h] of [[1440,900],[768,1024],[390,844],[320,568],[844,390]]){
await page.setViewportSize({width:w,height:h});await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(300);await page.screenshot({path:`reference/qa-result-${w}.png`,fullPage:true});
assert.ok(await page.getByRole('button',{name:'Try Again',exact:true}).isVisible());assert.ok(await page.getByRole('button',{name:'Next',exact:true}).isVisible());
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
await page.getByRole('button',{name:'Next',exact:true}).scrollIntoViewIfNeeded();
const b=await page.getByRole('button',{name:'Next',exact:true}).boundingBox();assert.ok(b.y>=0&&b.y+b.height<=h+1);
}
console.log('PASS: completion actions remain reachable on desktop, tablet, phone and short landscape layouts.');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
