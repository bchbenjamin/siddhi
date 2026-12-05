import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const base=process.env.TEST_URL||'http://127.0.0.1:3817';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true});
const user={id:'fixture-admin',full_name:'Sample Administrator',email:'fixture@example.test',faculty_id:'STAFF-01',active_role:'school_admin',active_school_id:'fixture-school',roles:['school_admin'],memberships:[{school_id:'fixture-school',school_name:'Sample School',role:'school_admin',is_active:true}],landing_route:'/staff'};
const students=Array.from({length:36},(_,i)=>({id:'fixture-'+i,student_id:'fixture-'+i,full_name:'Sample Student '+(i+1),grade_class:'Grade '+(Math.floor(i/3)+1)+'-'+['A','B','C'][i%3],admission_number:'TEST-'+i,date_of_birth:'2015-01-01',disability_category:'Not recorded',active_iep:true,total_goals:2,achieved_goals:1,goal_attainment_pct:50}));
const summary={total_students:36,active_plans:36,total_goals:72,achieved_goals:36,students};
try{
 const c=await browser.newContext({viewport:{width:1440,height:800},deviceScaleFactor:1,serviceWorkers:'block'});
 await c.route('**/api/v1/**',r=>{const p=new URL(r.request().url()).pathname.slice(7);return r.fulfill({json:p==='/auth/me'?user:p==='/reports/summary'?summary:p==='/students'?{items:students,total:36}:[]});});
 const page=await c.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/staff',{waitUntil:'networkidle'});
 await page.locator('.siddhi-class-link').first().waitFor();await page.waitForTimeout(400);
 const geometry=await page.evaluate(()=>{
 const side=document.querySelector('.workspace-sidebar'), root=document.querySelector('.siddhi-workspace'), foot=side.lastElementChild;
 return {side:side.getBoundingClientRect().height,root:root.getBoundingClientRect().height,footer:foot.getBoundingClientRect().bottom,document:document.documentElement.scrollHeight,viewport:innerHeight};
 });
 assert.ok(geometry.document>geometry.viewport+300,JSON.stringify(geometry));
 assert.ok(Math.abs(geometry.side-geometry.root)<2,JSON.stringify(geometry));
 assert.ok(Math.abs(geometry.footer-geometry.document)<2,JSON.stringify(geometry));
 await page.screenshot({path:'/tmp/siddhi-full-staff.png',fullPage:true,animations:'disabled'});
 const cdp=await c.newCDPSession(page);const {cssContentSize}=await cdp.send('Page.getLayoutMetrics');
 const capture=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,fromSurface:true,clip:{x:0,y:0,width:cssContentSize.width,height:cssContentSize.height,scale:1}});
 const {writeFile}=await import('node:fs/promises');await writeFile('/tmp/siddhi-full-staff-cdp.png',Buffer.from(capture.data,'base64'));
 await page.evaluate(()=>scrollTo(0,500));await page.waitForTimeout(120);
 const sticky=await page.locator('.workspace-sidebar-sticky').boundingBox();assert.ok(Math.abs(sticky.y)<2);
 assert.ok(Math.abs((await page.locator('.workspace-header').boundingBox()).y)<2);
 await page.locator('.workspace-sidebar').getByRole('link',{name:'Reports',exact:true}).click();await page.waitForURL('**/reports');await page.locator('.siddhi-learning-summary').waitFor();await page.waitForTimeout(250);
 assert.ok(await page.evaluate(()=>scrollY===0));
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Open navigation'}).click();await page.locator('#mobile-main-navigation').waitFor();
 await page.locator('#mobile-main-navigation').getByRole('link',{name:'Dashboard'}).click();await page.waitForURL('**/staff');await page.locator('#mobile-main-navigation').waitFor({state:'hidden'});
 await page.waitForTimeout(300);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2), 'mobile layout overflow after transition');
 await c.close();console.log('PASS dashboard full-page geometry, CDP capture, sticky scrolling, navigation and mobile drawer',JSON.stringify(geometry));
 for(const [width,height] of [[1440,900],[1280,600],[390,844],[390,540]]){
  const c=await browser.newContext({viewport:{width,height},serviceWorkers:'block',deviceScaleFactor:1});
  await c.route('**/api/v1/**',r=>r.fulfill({status:401,json:{detail:'Synthetic login error'}}));
  const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'/login',{waitUntil:'networkidle'});await p.waitForTimeout(600);
  const check=async()=>{
   const g=await p.evaluate(()=>{const a=document.querySelector('.login-story').getBoundingClientRect(),b=document.querySelector('.login-main').getBoundingClientRect(),r=document.querySelector('.login-experience').getBoundingClientRect(),f=document.querySelector('.login-footer').getBoundingClientRect();return {leftTop:a.top+scrollY,leftBottom:a.bottom+scrollY,rightTop:b.top+scrollY,rightBottom:b.bottom+scrollY,root:r.height,footer:f.bottom+scrollY,doc:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth-innerWidth,viewport:innerHeight};});
   assert.ok(g.overflow<=2,JSON.stringify(g));assert.ok(g.root>=height-1,JSON.stringify(g));assert.ok(g.footer<=g.doc+1,JSON.stringify(g));
   if(width>800)assert.ok(Math.abs(g.leftBottom-g.rightBottom)<2&&Math.abs(g.leftBottom-g.doc)<2,JSON.stringify(g));else assert.ok(Math.abs(g.leftBottom-g.rightTop)<2&&Math.abs(g.rightBottom-g.doc)<2,JSON.stringify(g));
   return g;
  };
  await check();await p.locator('#identifier').fill('TEST-001');await p.locator('#password').fill('synthetic-password');await p.getByRole('button',{name:'Sign in',exact:true}).click();await p.getByRole('alert').filter({hasText:'Synthetic login error'}).waitFor();
  const result=await check();await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:'/tmp/siddhi-full-login-'+width+'x'+height+'.png',fullPage:true,animations:'disabled'});
  console.log('PASS login full page + validation',width,height,JSON.stringify(result));await c.close();
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
