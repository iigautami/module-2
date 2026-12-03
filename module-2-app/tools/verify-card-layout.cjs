const assert = require('node:assert/strict');
const fs = require('node:fs');
const { launchBrowser, baseURL } = require('./browser.cjs');
const sizes = [[1440,900],[1024,768],[768,1024],[499,977],[390,844],[320,568],[844,390]];
const selectors = ['.lesson-card','.lesson-art','.card-body','.card-illustration','.card-description','.start-button'];
(async () => {
  const browser = await launchBrowser();
  try {
    const target = await browser.newPage();
    await target.addInitScript(() => { localStorage.setItem('neuronest-manners-v1', JSON.stringify({completedActivities:['yesno','sort'],stars:{fill:0,sort:0,yesno:0}})); localStorage.setItem('neuronest-manners-lesson-completions-v2', JSON.stringify(['Classroom','Social'])); });
    async function ready(page) {
      await page.addStyleTag({content:'.lesson-card { animation: none !important; }'});
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
      // ResizeObserver and React apply the desktop/tablet profile on the next paint.
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    }
    async function boxes(page) {
      return page.evaluate(selectors => Object.fromEntries(selectors.map(s => {
        const r = document.querySelector(s).getBoundingClientRect();
        return [s,{x:r.x,y:r.y,width:r.width,height:r.height}];
      })), selectors);
    }
    let checks = 0;
    const report = [];
    function equal(a,b,label) { checks++; assert.ok(Math.abs(a-b)<.1, `${label}: ${a} != ${b}`); }
    const baseline=require('../reference/module1-card-metrics.json');
    for (const [width,height] of sizes) {
      await target.setViewportSize({width,height}); await target.goto(baseURL); await target.getByRole('button',{name:'Open Manners lessons'}).click(); await ready(target);
      const expected = baseline.lesson[width], actual = await boxes(target);
      for (const selector of selectors) for (const key of ['x','y','width','height']) equal(actual[selector][key],expected[selector][key],`Lesson ${width}: ${selector} ${key}`);
      report.push({width,height,lessonHeight:actual['.lesson-card'].height});
    }
    for (const [width,height] of sizes) {
      const expected = baseline.activity[width];
      await target.setViewportSize({width,height}); await target.goto(baseURL); await target.getByRole('button',{name:'Open Manners lessons'}).click(); await ready(target);
      for(const name of ['Fill Ups','Sorting Bucket','Yes / No']) {
        await target.getByRole('button',{name:'Close activity card'}).click();
        await target.getByRole('button',{name:new RegExp('^'+name)}).click(); await ready(target);
        const actual = await boxes(target);
        // Portrait follows content height, as in Module 1; source wording can wrap
        // to a different number of lines. Compare all geometry with that sole delta.
        const delta = width/height <= 1.2 ? actual['.card-description'].height-expected['.card-description'].height : 0;
        equal(actual['.lesson-card'].width,expected['.lesson-card'].width,`${name} ${width} card width`);
        equal(actual['.lesson-card'].height,expected['.lesson-card'].height+delta,`${name} ${width} card height`);
        equal(actual['.card-illustration'].height,expected['.card-illustration'].height-(width/height>1.2 ? actual['.card-description'].height-expected['.card-description'].height : 0),`${name} ${width} image slot`);
        equal(actual['.start-button'].height,expected['.start-button'].height,`${name} ${width} Start height`);
        equal(actual['.start-button'].y-actual['.lesson-card'].y,expected['.start-button'].y-expected['.lesson-card'].y+delta,`${name} ${width} Start position`);
        await target.screenshot({path:`reference/card-${name.replace(/\W+/g,'-')}-${width}.png`});
      }
    }
    fs.writeFileSync('reference/card-height-audit.json',JSON.stringify({checks,sizes:report},null,2));
    console.log(`PASS: ${checks} bundled Module 1 card measurements across seven sizes, including all three activity cards.`);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
