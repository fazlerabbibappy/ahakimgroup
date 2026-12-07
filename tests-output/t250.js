const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
await E("S.W.ho.emps=[{id:'e1',n:'Rahim Uddin',desig:'Manager',wing:'cement',salary:20000,on:true,join:'2022-03-15',fa:'Abdul Karim',nid:'1234567890'}];S.wing='ho';S.tab='hrm';S.hrmW='cement';render()");
await p.locator('.empbox').first().click();await p.waitForTimeout(150);
ok('cert buttons in profile',await p.locator('.sheet [data-act=hrdoc][data-v^="cert|"]').count()===2);
await p.locator('.sheet [data-act=hrdoc][data-v="cert|e1"]').click();await p.waitForTimeout(300);
let t=await p.evaluate(()=>document.body.innerText);
ok('EN cert',/Certificate of Employment/i.test(t)&&/Rahim Uddin/.test(t)&&/Abdul Karim/.test(t)&&/years/.test(t),t.slice(-600));
await E("closeSheet();closeDoc&&closeDoc()").catch(()=>{});
await E("hrDocOpen('cert',emps()[0],{reason:'Visa'},'bn')");await p.waitForTimeout(300);
t=await p.evaluate(()=>document.body.innerText);
ok('BN cert',/চাকরির সনদপত্র/.test(t)&&/বছর/.test(t)&&/Visa/.test(t),t.slice(-500));
ok('in Letters tab list',await E("TPLK.some(function(x){return x[0]==='cert'})"));
await E("S.hrs='docs';S.tab='hrm';closeSheet();render()");
console.log('pass/fail',f,errs);await b.close()})()
