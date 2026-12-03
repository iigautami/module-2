const { launchBrowser, baseURL } = require('./browser.cjs');
(async()=>{
 const browser=await launchBrowser();
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 page.on('pageerror',e=>console.log('PAGE ERROR',e.message));
 await page.goto(baseURL + '/'); await page.waitForTimeout(1000);
 await page.screenshot({path:'reference/home-desktop.png'});
 if(await page.getByRole('button',{name:'Close activity card'}).count())await page.getByRole('button',{name:'Close activity card'}).click(); await page.screenshot({path:'reference/building-desktop.png'});
 await page.getByRole('button',{name:'Open Manners lessons'}).click();await page.getByRole('button',{name:'Let us Learn'}).click();
 await page.getByRole('button',{name:'Classroom Manners 19 lesson pages'}).click(); await page.waitForTimeout(700);await page.screenshot({path:'reference/lesson-desktop.png'});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'reference/lesson-phone.png'});
 await page.evaluate(()=>{localStorage.setItem('neuronest-manners-v1',JSON.stringify({sections:['Classroom','Social'],stars:{fill:0,sort:0,yesno:0},accuracy:{}}))});await page.reload();
 for(const size of [{width:1440,height:900},{width:390,height:844}]){
  await page.setViewportSize(size);
  for(const [id,name] of [['fill','Fill Ups'],['sort','Sorting Bucket'],['yesno','Yes / No']]){
   if(size.width<800 && await page.getByRole('button',{name:'Close activity card'}).count()) await page.getByRole('button',{name:'Close activity card'}).click();
   await page.getByRole('button',{name:new RegExp('^'+name.replace('/','\\/')+';')}).click();await page.getByRole('button',{name:'Let us Play'}).click();await page.waitForTimeout(500);
   await page.screenshot({path:`reference/${id}-${size.width}.png`});
   console.log(id,size.width,await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,height:innerHeight,scrollHeight:document.documentElement.scrollHeight,images:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)})));
   await page.getByRole('button',{name:'Back to module home'}).click();
  }
 }
 await browser.close();
})();
