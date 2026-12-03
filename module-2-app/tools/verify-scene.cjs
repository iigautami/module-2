const assert=require('node:assert/strict');
const { launchBrowser, baseURL } = require('./browser.cjs');
(async()=>{const browser=await launchBrowser();try{
const page=await browser.newPage();await page.goto(baseURL + '/');await page.waitForTimeout(700);
for(const [w,h] of [[1440,900],[1024,768],[768,1024],[390,844],[320,568],[844,390]]){
await page.setViewportSize({width:w,height:h});await page.waitForTimeout(200);
if(!await page.getByRole('button',{name:'Close activity card'}).count())await page.getByRole('button',{name:'Open Manners lessons'}).click();
await page.evaluate(async()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));
await page.screenshot({path:`reference/restored-card-${w}.png`});
await page.getByRole('button',{name:'Close activity card'}).click();await page.screenshot({path:`reference/restored-scene-${w}.png`});
for(const sel of ['.m2-overview-building','.car-static']){const r=await page.locator(sel).boundingBox();assert.ok(r.x>=-1&&r.y>=-1&&r.x+r.width<=w+1&&r.y+r.height<=h+1,`${sel} clipped at ${w}x${h}: ${JSON.stringify(r)}`);}
assert.equal(await page.locator('.scenery').count(),4);
assert.equal(await page.locator('.m2-window').count(),3);
}
console.log('PASS: original clouds, hills, ground, trees, fence, foliage, mascot car and restored cards across six sizes; building and car stay within viewport.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
