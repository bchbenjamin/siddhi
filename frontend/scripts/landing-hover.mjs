import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true});
const base=process.env.TEST_URL||'http://127.0.0.1:3817';
try {
 const c=await browser.newContext({viewport:{width:1280,height:900},serviceWorkers:'block'});
 const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const cases=[
 ['/','.capability-card','.capability-card','translate'],
 ['/','.audience-card','.audience-card','translate'],
 ['/','.domain-list li','.domain-list li','translate'],
 ['/','.workflow-step','.workflow-step__number','scale'],
 ['/','.hero-collaboration__stage','.hero-collaboration__image','scale'],
 ['/ngo','.ngo-impact__card','.ngo-impact__card','translate'],
 ['/ngo','.ngo-purpose__card','.ngo-purpose__card','translate'],
 ['/ngo','.ngo-hero__art','.ngo-hero__logo','scale'],
 ['/about','.gratitude-card','.gratitude-card','translate'],
 ['/about','.about-institute__logo-panel','.about-institute__logo','scale']
 ];
 for(const [path,trigger,target,property] of cases){
 if(new URL(p.url()).pathname!==path)await p.goto(base+path,{waitUntil:'networkidle'});
 const item=p.locator(trigger).first(),animated=p.locator(target).first();
 await p.mouse.move(2,2);await item.scrollIntoViewIfNeeded();await p.waitForTimeout(550);
 const read=()=>animated.evaluate((el,key)=>getComputedStyle(el)[key],property);
 const before=await read();
 const anchor=await item.evaluate(el=>({top:el.offsetTop,left:el.offsetLeft,width:el.offsetWidth,height:el.offsetHeight}));
 await item.hover();await p.waitForTimeout(460);const after=await read();
 assert.notEqual(after,before,trigger+' did not animate');
 assert.deepEqual(await item.evaluate(el=>({top:el.offsetTop,left:el.offsetLeft,width:el.offsetWidth,height:el.offsetHeight})),anchor,'Layout shifted '+trigger);
 if(trigger==='.capability-card'||trigger==='.ngo-impact__card'||trigger==='.gratitude-card')await p.screenshot({path:'/tmp/siddhi-hover-'+trigger.slice(1)+'.jpg',type:'jpeg',quality:75});
 await p.mouse.move(2,2);await p.waitForTimeout(450);assert.equal(await read(),before,'hover did not reset '+trigger);
 console.log('PASS hover',trigger,before,'->',after);
 }
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.goto(base,{waitUntil:'networkidle'});
 const card=p.locator('.capability-card').first();await card.hover();
 assert.equal(await card.evaluate(el=>getComputedStyle(el).translate),'none');
 assert.deepEqual(errors,[]);await c.close();
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const page=await mobile.newPage();
 for(const path of ['/','/ngo','/about']){
 await page.goto(base+path,{waitUntil:'networkidle'});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile overflow '+path);
 }
 await mobile.close();console.log('PASS reduced motion and mobile layouts');
}finally{await browser.close()}
