// Optional maintainer task. Normal checks use the bundled snapshot instead.
const fs=require('node:fs');
const {launchBrowser,module1URL}=require('./browser.cjs');
const sizes=[[1440,900],[1024,768],[768,1024],[499,977],[390,844],[320,568],[844,390]];
const selectors=['.lesson-card','.lesson-art','.card-body','.card-illustration','.card-description','.start-button'];
(async()=>{const browser=await launchBrowser();try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});await page.addInitScript(()=>{speechSynthesis.speak=()=>{}});
 await page.goto(module1URL);
 const out={origin:'Captured from the unchanged Module 1 app',lesson:{},activity:{}};
 async function capture(kind){for(const[width,height]of sizes){
  await page.setViewportSize({width,height});await page.addStyleTag({content:'.lesson-card {animation:none!important}'});
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
  out[kind][width]=await page.evaluate(selectors=>Object.fromEntries(selectors.map(s=>{const r=document.querySelector(s).getBoundingClientRect();return[s,{x:r.x,y:r.y,width:r.width,height:r.height}]})),selectors);
 }}
 await capture('lesson');await page.setViewportSize({width:1440,height:900});
 await page.getByRole('button',{name:'Start lesson',exact:true}).click();for(let i=0;i<11;i++)await page.getByRole('button',{name:'Next',exact:true}).click();
 await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('button',{name:'Start Activities',exact:true}).click();
 await capture('activity');fs.writeFileSync('reference/module1-card-metrics.json',JSON.stringify(out,null,2)+'\n');console.log('Captured independent Module 1 card baseline across seven sizes.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
