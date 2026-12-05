import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true});
const user={id:'fixture-admin',full_name:'Sample Administrator',email:'fixture@example.test',faculty_id:'STAFF-01',active_role:'school_admin',active_school_id:'fixture-school',roles:['school_admin'],memberships:[{school_id:'fixture-school',school_name:'Sample School',role:'school_admin',is_active:true}],landing_route:'/staff'};
const students=Array.from({length:36},(_,i)=>({id:'fixture-'+i,student_id:'fixture-'+i,full_name:'Sample Student '+(i+1),grade_class:'Grade '+(Math.floor(i/3)+1)+'-'+['A','B','C'][i%3],admission_number:'TEST-'+i,date_of_birth:'2015-01-01',disability_category:'Not recorded',active_iep:true,total_goals:2,achieved_goals:1,goal_attainment_pct:50}));
const summary={total_students:36,active_plans:36,total_goals:72,achieved_goals:36,students};
const base='http://127.0.0.1:3817';
try{
const context=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block'});
await context.addInitScript(()=>{window.snapshotCalls=0;const original=document.startViewTransition;if(original)document.startViewTransition=function(...args){window.snapshotCalls++;return original.apply(this,args)};});
await context.route('**/api/v1/**',r=>{const p=new URL(r.request().url()).pathname.slice(7);return r.fulfill({json:p==='/auth/me'?user:p==='/reports/summary'?summary:p==='/students'?{items:students.slice(0,20),total:36}:[]});});
const page=await context.newPage();page.setDefaultTimeout(12000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(base+'/staff',{waitUntil:'networkidle'});
await page.locator('.siddhi-class-link').first().waitFor();
await page.screenshot({path:'/tmp/siddhi-motion-staff.jpg',type:'jpeg',quality:75});
const header=await page.locator('.workspace-header').boundingBox();
const nav=page.locator('.workspace-sidebar');
const go=async(name,path)=>{await nav.getByRole('link',{name,exact:true}).click();await page.waitForURL('**'+path);};
await go('Reports','/reports');await page.locator('.siddhi-learning-summary').waitFor();await page.waitForTimeout(300);
await page.screenshot({path:'/tmp/siddhi-motion-reports.jpg',type:'jpeg',quality:75});
await go('My profile','/profile');await page.locator('h1').filter({hasText:'My profile'}).waitFor();await page.waitForTimeout(250);
await page.screenshot({path:'/tmp/siddhi-motion-profile.jpg',type:'jpeg',quality:75});
await page.evaluate(()=>{window.samples=[];const t=performance.now();function tick(){const r=document.querySelector('.siddhi-route-content');window.samples.push({h:document.querySelectorAll('.workspace-page h1').length,a:r?.getAnimations().length??0});if(performance.now()-t<1800)requestAnimationFrame(tick)}requestAnimationFrame(tick)});
for(const [name,path] of [['Dashboard','/staff'],['Reports','/reports'],['My profile','/profile'],['Dashboard','/staff'],['Reports','/reports']]){await go(name,path);await page.waitForTimeout(35);}
await page.waitForTimeout(350);
await page.goBack();await page.waitForURL('**/staff');await page.locator('.siddhi-class-link').first().waitFor();
await page.goForward();await page.waitForURL('**/reports');
await page.waitForTimeout(300);
assert.deepEqual(await page.locator('.workspace-header').boundingBox(),header);
assert.equal(await page.evaluate(()=>window.snapshotCalls),0);
const samples=await page.evaluate(()=>window.samples);
assert.ok(samples.every(s=>s.h<=1&&s.a<=1));
assert.deepEqual(errors,[]);
console.log('rapid routes, back/forward, stable header, single heading/animation',samples.length,'frames');
await page.emulateMedia({reducedMotion:'reduce'});
await go('Dashboard','/staff');assert.equal(await page.locator('.siddhi-route-content').evaluate(e=>e.getAnimations().length),0);
console.log('reduced motion pass');
await page.emulateMedia({reducedMotion:'no-preference'});
await page.evaluate(async()=>{document.querySelector('.workspace-sidebar a[href="/reports"]').click();for(let i=0;i<60;i++){await new Promise(requestAnimationFrame);const a=document.querySelector('.siddhi-route-content')?.getAnimations()[0];if(a){a.pause();return;}}throw Error('No route animation')});
for(const t of [0,95,190]){
 await page.locator('.siddhi-route-content').evaluate((el,t)=>{el.getAnimations()[0].currentTime=t},t);
 await page.screenshot({path:'/tmp/siddhi-motion-frame-'+t+'.jpg',type:'jpeg',quality:75});
}
await page.locator('.siddhi-route-content').evaluate(el=>el.getAnimations().forEach(a=>a.cancel()));
await page.setViewportSize({width:390,height:844});
await page.getByRole('button',{name:'Open navigation'}).click();
await page.locator('#mobile-main-navigation').waitFor();
await page.locator('#mobile-main-navigation').getByRole('link',{name:'Dashboard'}).click();
await page.waitForURL('**/staff');
await page.locator('.siddhi-class-link').first().waitFor();
await page.locator('#mobile-main-navigation').waitFor({state:'hidden'});
await page.waitForTimeout(250);
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
await page.screenshot({path:'/tmp/siddhi-motion-mobile.jpg',type:'jpeg',quality:75});
console.log('controlled animation frames and mobile navigation pass');await context.close();
}finally{await browser.close()}
