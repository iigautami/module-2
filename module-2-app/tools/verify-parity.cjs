const assert=require('node:assert/strict'),fs=require('node:fs');
const { launchBrowser, baseURL } = require('./browser.cjs');
const reference=JSON.parse(fs.readFileSync('reference/module1-live-metrics.json','utf8'));
const sizes=[[1440,900],[1024,768],[768,1024],[390,844],[320,568],[844,390]];
const geometry=['paddingTop','paddingRight','paddingBottom','paddingLeft','gap','borderTopWidth','borderRadius','fontSize','lineHeight'];
(async()=>{const b=await launchBrowser();try{
const p=await b.newPage();await p.addInitScript(()=>{localStorage.setItem('neuronest-manners-v1',JSON.stringify({completedActivities:['yesno','sort'],stars:{fill:0,sort:0,yesno:0}}));localStorage.setItem('neuronest-manners-lesson-completions-v2',JSON.stringify(['Classroom','Social']))});
require('./verify-shared.cjs')();
const report={checks:0,differences:[],intentional:['Nunito counter weight 900; no extra section subtitle; compact content-sized results','Nunito instead of Module 1’s font; warm palette instead of lavender','Module 1 overview card proportions and image fitting; no extra image border','Module 2 content, three activities, lighter sorting, silent audio and icon-free feedback','Ten-dot phone progress adapts to the different question count']};
async function ready(){await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});}
async function compare(screen,w,key,selector,props=geometry,boxKeys=[]){const expected=reference[screen][w][key],el=p.locator(selector).first();assert.ok(expected,`${screen}/${key} has reference metrics`);const actual=await el.evaluate((e,props)=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return{box:{x:r.x,y:r.y,width:r.width,height:r.height},...Object.fromEntries(props.map(k=>[k,s[k]]))}},props);for(const prop of [...props,...boxKeys.map(k=>'box.'+k)]){const a=prop.startsWith('box.')?actual.box[prop.slice(4)]:actual[prop],e=prop.startsWith('box.')?expected.box[prop.slice(4)]:expected[prop];const same=typeof a==='number'?Math.abs(a-e)<.6:a===e||(String(a).endsWith('px')&&String(e).endsWith('px')&&Math.abs(parseFloat(a)-parseFloat(e))<.6);report.checks++;if(!same)report.differences.push({screen,w,key,prop,expected:e,actual:a})}}
for(const [w,h]of sizes){await p.setViewportSize({width:w,height:h});await p.goto(baseURL);await p.getByRole('button',{name:'Open Manners lessons'}).click();await p.addStyleTag({content:'.lesson-card { animation: none !important; }'});await ready();await p.mouse.move(0,0);
 // Measure the whole card and its internal rectangles, not just control styles.
 for(const [key,selector]of [['rim','.m2-overview-card'],['rim','.m2-overview-card-rim'],['body','.m2-overview-card-body'],['image','.m2-overview-illustration'],['description','.m2-overview-description'],['start','.m2-overview-start']])await compare('overview',w,key,selector,[],['x','y','width','height']);
 await compare('overview',w,'speaker','.m2-overview-card-speaker',['width','height','minHeight','borderRadius']);
 await compare('overview',w,'start','.m2-overview-start',['height','gap','borderRadius','fontSize']);
 await compare('overview',w,'startArrow','.m2-overview-start svg',['width','height','strokeWidth']);
 await compare('overview',w,'close','.m2-overview-close',['width','height','borderRadius']);
 await compare('overview',w,'description','.m2-overview-description',['borderTopWidth','borderRadius','gap']);
 await p.screenshot({path:`reference/audit-m2-overview-${w}.png`,fullPage:true});
 await p.getByRole('button',{name:'Let us Learn'}).click();await p.getByRole('button',{name:'Social Manners Completed · Read again'}).click();await ready();
 for(const [key,selector,props,boxes]of [['frame','.m2-lesson-frame',['paddingTop','paddingLeft','borderRadius'],['width','height']],['back','.lesson-back',['width','height','borderRadius'],['x','y']],['backArrow','.lesson-back svg',['width','height','strokeWidth'],[]],['speaker','.lesson-sound',['width','height','borderRadius'],['x','y']],['counter','.lesson-counter',['fontSize','lineHeight'],['y']],['content','.m2-lesson-card',['gap'],['x','y','width','height']],['image','.m2-lesson-image',['borderRadius'],[]],['previous','.lesson-previous',['height','paddingLeft','gap','borderRadius','fontSize'],['x','y']],['next','.lesson-next',['height','paddingLeft','gap','borderRadius','fontSize'],['y']]]) {
  const compactNav=w<=360&&w/h<=1.2&&['previous','next'].includes(key);
  await compare('lesson',w,key,selector,compactNav?props.filter(p=>!['paddingLeft','gap','fontSize'].includes(p)):props,boxes);
  if(compactNav){const buttons=await p.locator('.lesson-previous,.lesson-next').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,height:r.height}}));assert.ok(buttons[0].right+8<=buttons[1].left,'Compact phone navigation does not overlap');}
 }
 await p.screenshot({path:`reference/audit-m2-lesson-${w}.png`,fullPage:true});
 if(w>=1024&&h>=600&&w/h>1.2)await compare('lesson',w,'image','.m2-lesson-image',[],['x','y','width','height']);
 assert.equal(await p.locator('.lesson-counter').evaluate(e=>getComputedStyle(e).fontWeight),'900','Nunito counter matches the reference display weight');
 await p.getByRole('button',{name:'Back to home'}).click();await p.getByRole('button',{name:'Close activity card'}).click();await p.getByRole('button',{name:/^Fill Ups/}).click();await p.getByRole('button',{name:'Let us Play'}).click();await ready();
 for(const [key,selector,extra]of [['header','.module-header',['height']],['back','.module-home',['width','height']],['backArrow','.module-home svg',['width','height','strokeWidth']],['module','.module-name',[]],['title','.module-activity-name',[]],['progress','.module-progress',[]],['dot','.progress-dots span',['width','height']],['content','.module-content',[]],['prompt','.module-prompt',['minHeight']],['speaker','.prompt-speaker',['width','height']],['speakerIcon','.prompt-speaker svg',['width','height']]])await compare('activity',w,key,selector,[...new Set([...geometry,...extra])]);
 await compare('activity',w,'card','.m2-word',['borderRadius','borderTopWidth']);
 await compare('activity',w,'card','.m2-fill-illustration',['borderRadius']);
 await compare('activity',w,'card','.m2-answer-slot',['borderRadius']);
 await p.screenshot({path:`reference/audit-m2-activity-${w}.png`,fullPage:true});
 for(const [i,word] of ['Please','Thank you','Sorry','Excuse me','Hello','Goodbye'].entries()){await p.getByRole('button',{name:word,exact:true}).click();await p.getByRole('button',{name:`Place ${word} in the answer slot`}).click();await p.waitForFunction(i=>i===5?!!document.querySelector('.completion-panel'):document.querySelector('.module-progress strong')?.textContent===`${i+2} / 6`,i)}await ready();
 for(const [key,selector,props]of [['header','.completion-header',geometry],['back','.module-home',['width','height','borderRadius']],['status','.completion-status',geometry],['panel','.completion-panel',['width','paddingTop','paddingLeft','borderRadius']],['h1','.completion-panel h1',['fontSize','fontWeight','lineHeight','letterSpacing']],['h2','.completion-panel h2',['fontSize','fontWeight','lineHeight']],['stars','.completion-stars',['height']],['actions','.completion-actions',['gap','minHeight']],['retry','.completion-retry',['width','height','paddingLeft','borderRadius','fontSize']],['next','.completion-continue',['width','height','paddingLeft','borderRadius','fontSize']]])await compare('result',w,key,selector,props);
 await p.screenshot({path:`reference/audit-m2-result-${w}.png`,fullPage:true});
}
fs.writeFileSync('reference/parity-audit.json',JSON.stringify(report,null,2));console.log(`${report.checks} reference property checks; ${report.differences.length} differences.`);if(report.differences.length)console.log(JSON.stringify(report.differences,null,2));assert.equal(report.differences.length,0,'Shared geometry must match the bundled Module 1 reference');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
