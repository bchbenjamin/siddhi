import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true});
const base=process.env.TEST_URL||'http://127.0.0.1:3817';
try {
for(const width of [390,1280]){
 const c=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block',reducedMotion:'no-preference'});
 const p=await c.newPage(); const errors=[]; p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base,{waitUntil:'networkidle'});
 assert.ok(await p.locator('link[rel="icon"][href="/icons/reussir-32.png"]').count());
 for(const size of [32,48,180,192,512]){
 const r=await c.request.get(base+'/icons/reussir-'+size+'.png');assert.equal(r.status(),200);assert.match(r.headers()['content-type'],/image\/png/);
 const b=await r.body();assert.equal(b.readUInt32BE(16),size);assert.equal(b.readUInt32BE(20),size);
 }
 const manifest=await (await c.request.get(base+'/manifest.webmanifest')).json();
 assert.ok(manifest.icons.some(i=>i.src==='/icons/reussir-512.png'));
 await p.evaluate(()=>scrollTo(0,350));await p.waitForTimeout(300);
 assert.equal(await p.locator('.site-header').getAttribute('data-scrolled'),'true');
 if(width===390){
 const button=p.getByRole('button',{name:'Open navigation menu'});
 const nav=p.locator('#mobile-navigation');
 assert.equal(await nav.getAttribute('inert'),'');
 await button.click(); await p.waitForTimeout(90);
 const middle=(await nav.boundingBox()).height;
 await p.waitForTimeout(250); const full=(await nav.boundingBox()).height;
 assert.ok(middle>0&&full>=middle&&full>100);
 await p.screenshot({path:'/tmp/siddhi-continuity-mobile.jpg',type:'jpeg',quality:70});
 await p.keyboard.press('Escape');await p.waitForTimeout(300);
 assert.equal(await nav.getAttribute('data-open'),'false');
 assert.ok((await nav.boundingBox()).height<2);
 }else{
 await p.locator('.site-header').evaluate(el=>{window.originalHeader=el});
 const initial=await p.locator('.nav-current-indicator').boundingBox();
 await p.locator('.nav-links a[href="/ngo"]').click();await p.waitForURL('**/ngo');
 await p.waitForTimeout(300);
 assert.ok(await p.locator('.site-header').evaluate(el=>el===window.originalHeader),'header remounted');
 assert.ok(Math.abs((await p.locator('.nav-current-indicator').boundingBox()).x-initial.x)>10,'indicator did not move');
 assert.equal(await p.locator('.nav-links a[aria-current=page]').getAttribute('href'),'/ngo');
 const active=await p.locator('.nav-links a[aria-current=page]').boundingBox();
 const mark=await p.locator('.nav-current-indicator').boundingBox();
 assert.ok(Math.abs(mark.x-active.x)<2&&Math.abs(mark.width-active.width)<2);
 await p.screenshot({path:'/tmp/siddhi-continuity-desktop.jpg',type:'jpeg',quality:70});
 }
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 assert.deepEqual(errors,[]);await c.close();
 console.log('PASS continuity, navigation and icon metadata',width);
}
}finally{await browser.close()}
