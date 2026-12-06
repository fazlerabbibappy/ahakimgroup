const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
await E("S.W.ho.emps=[{id:'e1',n:'Rahim Uddin',desig:'Manager',wing:'cement',salary:20000,on:true,join:'2024-01-01'},{id:'e2',n:'Karim Mia',desig:'Driver',wing:'lpg',salary:15000,on:true,join:'2024-02-01'}];S.wing='ho';S.tab='hrm';S.hrmW='cement';render()");
ok('box shown',await p.locator('.empbox',{hasText:'Rahim Uddin'}).count()===1&&await p.locator('.empbox',{hasText:'Karim Mia'}).count()===0);
await p.locator('.empbox').first().click();await p.waitForTimeout(150);
ok('detail opens with Terminate',await p.locator('.sheet [data-act=termnew]').count()===1&&await p.locator('.sheet [data-act=empedit]').count()===1);
await p.locator('[data-act=termnew]').click();await p.waitForTimeout(100);
await p.fill('#tm-a','5000');await p.fill('#tm-r','Resigned');await p.locator('[data-act=termgo]').click();await p.waitForTimeout(150);
ok('request stored',await E("terms().length===1&&terms()[0].status==='pending'"));
ok('still active',await E("emps()[0].on===true"));
ok('alert exists',await E("sysAlerts(null).some(function(a){return a.term})"));
await E("S.tab='home';render()");
ok('alert approve button',await p.locator('.alertc [data-act=termok]').count()===1);
const cm=await E("monthOf(today())");
ok('on salary sheet before',await E("empBase(emps()[0],monthOf(today()))>0"));
await p.locator('.alertc [data-act=termok]').click();await p.waitForTimeout(150);
ok('terminated',await E("emps()[0].on===false&&emps()[0].leave===today()"));
ok('final settlement booked',await E("S.ent.some(function(t){return t.pay&&t.pay.term&&t.amount===5000&&t.w==='cement'})"));
ok('title',await E("payTitle(S.ent.filter(function(t){return t.pay&&t.pay.term})[0])").then(x=>/Final settlement/.test(x)));
ok('removed from sheet incl. last month',await E("empBase(emps()[0],monthOf(today()))===0"));
ok('alert gone',await E("!sysAlerts(null).some(function(a){return a.term})"));
// reject flow
await E("terms().push({id:'tx',emp:'e2',last:today(),amt:0,fund:'',reason:'x',status:'pending',by:'hr',ts:1});render()");
await E("termReject('tx')");ok('reject keeps active',await E("emps()[1].on!==false&&terms()[1].status==='rejected'"));
console.log('pass/fail',f,errs);await b.close()})()
