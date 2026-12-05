import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true});
const base=process.env.TEST_URL||'http://127.0.0.1:3817';
const student={id:'00000000-0000-4000-8000-000000000001',full_name:'Sample Student',admission_number:'TEST-001',grade_class:'Grade 5',date_of_birth:'2015-01-01',gender:'Male',disability_category:'Not recorded',assigned_staff:[],guardians:[]};
const pdf=await readFile(process.env.SIDDHI_PDF_TEST_OUTPUT||'/tmp/siddhi-restored-palette.pdf');
try {
 const c=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block',acceptDownloads:true});
 await c.route('**/api/v1/**',async r=>{
 const path=new URL(r.request().url()).pathname.slice(7);
 if(path.endsWith('/pdf')){await new Promise(resolve=>setTimeout(resolve,300));return r.fulfill({body:pdf,contentType:'application/pdf'});}
 return r.fulfill({json:path==='/auth/me'?{id:'fixture-admin',full_name:'Sample Admin',active_role:'school_admin',active_school_id:'fixture-school',roles:['school_admin'],memberships:[],landing_route:'/staff'}:path==='/students/00000000-0000-4000-8000-000000000001'?student:[]});
 });
 const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'/students/00000000-0000-4000-8000-000000000001',{waitUntil:'networkidle'});
 const exportButton=p.getByRole('button',{name:'Export PDF'});
 const editButton=p.getByRole('button',{name:'Edit Profile'});
 const read=b=>b.evaluate(el=>({fg:getComputedStyle(el).color,bg:getComputedStyle(el).backgroundColor}));
 const contrast=({fg,bg})=>{
 const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number);
 const luminance=values=>values.map(x=>{const c=x/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0);
 const a=luminance(rgb(fg)),b=luminance(rgb(bg));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 };
 await exportButton.waitFor();
 const normal=await read(exportButton);assert.ok(contrast(normal)>=4.5,JSON.stringify(normal));
 await exportButton.hover();await p.waitForTimeout(250);
 const hover=await read(exportButton);assert.ok(contrast(hover)>=4.5,JSON.stringify(hover));assert.notEqual(normal.bg,hover.bg);
 await p.screenshot({path:'/tmp/siddhi-pdf-hover.jpg',type:'jpeg',quality:75});
 await editButton.hover();await p.waitForTimeout(200);assert.equal((await read(editButton)).fg,'rgb(255, 255, 255)');
 const [download]=await Promise.all([p.waitForEvent('download'),exportButton.click()]);
 assert.equal(download.suggestedFilename(),'Siddhi_TEST-001.pdf');
 assert.equal(new URL(p.url()).pathname,'/students/00000000-0000-4000-8000-000000000001');
 assert.equal(await download.failure(),null);
 assert.deepEqual(errors,[]);
 console.log('PASS Export PDF normal/hover contrast',contrast(normal).toFixed(2),contrast(hover).toFixed(2),'download and edit hover');
 await c.close();
}finally{await browser.close();}
