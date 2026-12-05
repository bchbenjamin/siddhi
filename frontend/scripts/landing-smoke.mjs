import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true});
const base=process.env.TEST_URL||'http://127.0.0.1:3817';
try{
const c=await browser.newContext({viewport:{width:1280,height:900},serviceWorkers:'block'});
const p=await c.newPage();p.setDefaultTimeout(10000);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(base+'/about',{waitUntil:'networkidle'});
const name=p.getByRole('button',{name:'BCH Benjamin',exact:true});
await name.scrollIntoViewIfNeeded();await p.waitForTimeout(500);
const shell=p.locator('.morph-slot[data-id="02"] .morph-shell');
await shell.evaluate(e=>{window.originalShell=e});
const small=await shell.boundingBox();
await name.hover();await p.waitForTimeout(180);
assert.equal(await name.getAttribute('aria-expanded'),'false');
await p.waitForFunction(()=>document.querySelector('.morph-slot[data-id="02"] .morph-shell')?.getAttribute('data-expanded')==='true');
await p.waitForTimeout(100);
await p.screenshot({path:'/tmp/siddhi-morph-middle.jpg',type:'jpeg',quality:78});
await p.waitForTimeout(400);
const big=await shell.boundingBox();
assert.ok(big.width>small.width*2&&big.height>small.height*3);
assert.ok(await shell.evaluate(e=>e===window.originalShell));
assert.equal(await p.locator('.morph-shell[data-expanded=true]').count(),1);
assert.ok(await shell.getByRole('link',{name:'GitHub'}).isVisible());
await shell.scrollIntoViewIfNeeded();
await p.screenshot({path:'/tmp/siddhi-morph-expanded.jpg',type:'jpeg',quality:78});
await p.getByRole('button',{name:'C Yogeetha',exact:true}).hover();await p.waitForTimeout(780);
assert.equal(await p.locator('.morph-shell[data-expanded=true]').count(),1);
assert.equal(await p.getByRole('button',{name:'C Yogeetha',exact:true}).getAttribute('aria-expanded'),'true');
await p.keyboard.press('Escape');await p.waitForTimeout(420);
assert.equal(await p.locator('.morph-shell[data-expanded=true]').count(),0);
console.log('PASS hover delay, same element morph, switching, Escape');
await c.close();
for(const width of [390,1280]){
 const c=await browser.newContext({viewport:{width,height:900},hasTouch:width===390,serviceWorkers:'block',reducedMotion:width===390?'reduce':'no-preference'});
 const p=await c.newPage();p.setDefaultTimeout(12000);
 p.on('pageerror',e=>errors.push(e.message));
 await c.route('**/api/v1/**',r=>r.fulfill({status:401,json:{detail:'Fixture sign-in rejected'}}));
 for(const path of ['/','/ngo','/about','/login']){
 await p.goto(base+path,{waitUntil:'networkidle'});
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+width+' '+path);
 if(path==='/about'&&width===390){
 const n=p.getByRole('button',{name:'Neha Khan',exact:true});await n.tap();
 assert.equal(await n.getAttribute('aria-expanded'),'true');
 const card=p.locator('.morph-shell[data-expanded=true]');
 await card.scrollIntoViewIfNeeded();
 assert.ok(await card.getByRole('link',{name:'GitHub'}).isVisible());
 const b=await card.boundingBox();assert.ok(b.x>=0&&b.x+b.width<=width+1);
 await p.screenshot({path:'/tmp/siddhi-morph-mobile.jpg',type:'jpeg',quality:78});
 await n.tap();assert.equal(await n.getAttribute('aria-expanded'),'false');
 }
 if(path==='/login'){
 await p.screenshot({path:'/tmp/siddhi-login-'+width+'.jpg',type:'jpeg',quality:78});
 await p.getByRole('button',{name:'Guardian',exact:true}).click();
 assert.equal(await p.locator('#identifier').getAttribute('type'),'email');
 await p.getByRole('button',{name:'Student',exact:true}).click();
 await p.locator('#identifier').fill('TEST-001');
 await p.locator('#password').fill('synthetic-password');
 await p.getByRole('button',{name:'Show password'}).click();
 assert.equal(await p.locator('#password').getAttribute('type'),'text');
 await p.getByRole('button',{name:'Hide password'}).click();
 await p.getByRole('button',{name:'Sign in',exact:true}).click();
 await p.getByRole('alert').filter({hasText:'Fixture sign-in rejected'}).waitFor();
 assert.equal(new URL(p.url()).pathname,'/login');
 }
 console.log('PASS',width,path);
 }
 await c.close();
}
// Verify that the redesigned form still reaches each role-specific portal.
for (const role of ['staff','guardian','student']) {
 const context=await browser.newContext({serviceWorkers:'block'});
 let signedIn=false;
 const dest=role==='staff'?'/staff':'/'+role;
 const activeRole=role==='staff'?'school_admin':role;
 const user={id:'fixture-'+role,full_name:'Synthetic User',email:'fixture@example.test',active_role:activeRole,active_school_id:'fixture-school',roles:[activeRole],memberships:[],landing_route:dest};
 await context.route('**/api/v1/**',r=>{
 const path=new URL(r.request().url()).pathname.slice(7);
 if(path==='/auth/login'){assert.equal(r.request().postDataJSON().client_mode,role);signedIn=true;return r.fulfill({json:{user}});}
 if(path==='/auth/me')return signedIn?r.fulfill({json:user}):r.fulfill({status:401,json:{detail:'Not authenticated'}});
 if(path==='/reports/summary')return r.fulfill({json:{total_students:1,active_plans:1,total_goals:2,achieved_goals:1,students:[]}});
 if(path==='/student/me')return r.fulfill({json:{full_name:'Synthetic Student',admission_number:'TEST',grade_class:'Grade 5'}});
 return r.fulfill({json:[]});
 });
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/login',{waitUntil:'networkidle'});
 if(role!=='staff')await page.getByRole('button',{name:role==='guardian'?'Guardian':'Student',exact:true}).click();
 await page.locator('#identifier').fill(role==='guardian'?'fixture@example.test':'TEST-001');
 await page.locator('#password').fill('synthetic-password');
 await page.getByRole('button',{name:'Sign in',exact:true}).click();
 await page.waitForURL('**'+dest,{timeout:15000});
 await page.locator('.workspace-page h1').waitFor({timeout:15000});
 console.log('PASS successful login',role);
 await context.close();
}
assert.deepEqual(errors,[]);
}finally{await browser.close()}
