// Final building verification; the authoring editor is no longer mounted.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const { launchBrowser, baseURL } = require('./browser.cjs');
(async()=>{
 const original=fs.readFileSync('src/buildingGeometryData.js','utf8'),geometry=JSON.parse(original.replace(/^export default\s*/, '').replace(/;\s*$/, ''));
 const browser=await launchBrowser();
 try{
  const page=await browser.newPage();
  await page.addInitScript(()=>localStorage.removeItem('neuronest-manners-building-layout-v1'));
  for(const[width,height]of[[1440,900],[768,1024],[390,844],[320,568],[844,390]]){
   await page.setViewportSize({width,height});await page.goto(baseURL + '/');
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});
   assert.ok(await page.evaluate(()=>document.fonts.check('900 18px "Nunito"')));
   assert.equal(await page.getByRole('button',{name:'Edit Building',exact:true}).count(),0);
   assert.equal(await page.locator('.m2-layout-panel,.m2-layout-outline,.m2-layout-resize').count(),0);
   if(await page.getByRole('button',{name:'Close activity card'}).count())await page.getByRole('button',{name:'Close activity card'}).click();
   for(const id of['yesno','sort','fill']){
    const box=await page.locator(`[data-layout-target="${id}.window"]`).evaluate(el=>({x:parseFloat(el.style.left),y:parseFloat(el.style.top),width:parseFloat(el.style.width),height:parseFloat(el.style.height)}));
    for(const key of['x','y','width','height'])assert.ok(Math.abs(box[key]-geometry.windows[id][key])<.01,'saved window geometry retained');
    assert.equal(await page.locator(`[data-layout-target="${id}.badge"]`).evaluate(el=>parseFloat(el.style.width)),33);
   }
   const ratios=await page.locator('.m2-window-art,.m2-door img').evaluateAll(es=>es.map(im=>{const r=im.getBoundingClientRect();return {shown:r.width/r.height,native:im.naturalWidth/im.naturalHeight}}));
   for(const ratio of ratios)assert.ok(Math.abs(ratio.shown-ratio.native)<.01,'native artwork proportions retained');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await page.screenshot({path:`reference/final-building-${width}.png`,fullPage:true});
  }
  assert.equal(fs.readFileSync('src/buildingGeometryData.js','utf8'),original,'saved project geometry unchanged');
  require('./verify-shared.cjs')();
  console.log('PASS: no Edit Building option or editor controls, saved geometry and 33% badges retained, local Nunito, native artwork proportions and unchanged original mascots across five sizes.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
