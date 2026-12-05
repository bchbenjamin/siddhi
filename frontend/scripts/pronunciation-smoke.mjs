import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:3817';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
try {
 for (const width of [1280,390]) {
  const c=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block',permissions:['microphone'],reducedMotion:width===390?'reduce':'no-preference'});
  let resultMode='ok', attempts=0;
  const words=[{id:'mom',word:'mom',level:1,theme:'Family',syllables:['mom'],target_ipa:'mɑm',starter_set:true},{id:'baby',word:'baby',level:1,theme:'Family',syllables:['ba','by'],target_ipa:'beɪbi',starter_set:true}];
  await c.route('**/api/v1/**',async r=>{
   const url=new URL(r.request().url()),path=url.pathname.slice(7);
   if(path==='/auth/me')return r.fulfill({json:{id:'fixture',full_name:'Sample Student',active_role:'student',active_school_id:'fixture-school',roles:['student'],memberships:[],landing_route:'/student'}});
   if(path==='/student/me')return r.fulfill({json:{full_name:'Sample Student',grade_class:'Grade 5',admission_number:'TEST-001',date_of_birth:'2015-01-01'}});
   if(path==='/student/pronunciation/words')return r.fulfill({json:{words:url.searchParams.get('level')==='1'?words:[],today_count:attempts}});
   if(path==='/student/pronunciation/attempt'){
    assert.ok(r.request().postDataBuffer().length>100);
    if(resultMode==='unavailable')return r.fulfill({status:503,json:{detail:'Speech checking unavailable'}});
    if(resultMode==='retry')return r.fulfill({json:{status:'retry_audio',word:'baby',score:0,grade_label:'Try again',encouraging_message:'Keep practising',phoneme_diffs:[],primary_tip:'Speak clearly'}});
    attempts++;return r.fulfill({json:{status:'ok',word:'baby',score:80,grade_label:'Good effort',encouraging_message:'Keep practising',phoneme_diffs:[{expected:'b',actual:'b',status:'ok'},{expected:'eɪ',actual:null,status:'uncertain'}],primary_tip:'Say each syllable slowly'}});
   }
   return r.fulfill({json:[]});
  });
  const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+'/student',{waitUntil:'networkidle'});
  const section=p.getByRole('region',{name:'Find your voice.'});
  await section.waitFor();await p.waitForTimeout(250);
  assert.equal(await p.locator('.practice-display-word').innerText(),'mom');
  await section.getByRole('button',{name:'Next word'}).click();
  assert.equal(await p.locator('.practice-display-word').innerText(),'baby');
  await section.getByRole('button',{name:'Level 2 Growing sounds'}).click();
  assert.equal(await section.getByRole('button',{name:'Level 2 Growing sounds'}).getAttribute('aria-pressed'),'true');
  await section.getByRole('button',{name:'Level 1 Early sounds'}).click();
  await p.waitForTimeout(300);
  await section.getByRole('button',{name:'Next word'}).click();
  assert.equal(await p.locator('.practice-display-word').innerText(),'baby');
  await section.scrollIntoViewIfNeeded();
  await p.screenshot({path:'/tmp/siddhi-practice-'+width+'.png',fullPage:true});
  for(const mode of ['ok','retry','unavailable']){
   resultMode=mode;
   await section.getByRole('button',{name:'Tap to speak'}).click();
   await section.getByRole('button',{name:'Stop recording'}).waitFor();
   assert.ok(await section.getByRole('button',{name:'Next word'}).isDisabled());
   await p.waitForTimeout(550);
   await section.getByRole('button',{name:'Stop recording'}).click();
   if(mode==='ok'){await p.locator('.practice-score').waitFor();assert.match(await p.locator('.practice-score').innerText(),/80%/);await p.screenshot({path:'/tmp/siddhi-practice-feedback-'+width+'.png',fullPage:true});}
   else if(mode==='retry'){await p.getByRole('heading',{name:'Try again',exact:true}).waitFor();assert.equal(await p.locator('.practice-score').count(),0);}
   else {await p.getByRole('alert').filter({hasText:'Speech checking is unavailable'}).waitFor();assert.equal(await p.locator('.practice-score').count(),0);}
   assert.ok(await section.getByRole('button',{name:'Next word'}).isEnabled());
  }
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.deepEqual(errors,[]);
  await c.close();console.log('PASS student practice',width,'navigation, recording, real feedback fixture, retry and unavailable state');
 }
}finally{await browser.close();}
