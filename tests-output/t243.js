const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");
await E("S.W.ho.emps=[{id:'e1',n:'Karim',desig:'Manager',wing:'cement',salary:30000,on:true,join:'2024-01-01',hist:[]}]");
for(const lang of ['bn','both','en']){await E("S.lang='"+lang+"'");for(const sc of ['emps','pay','adv','bonus','ot','leave','duty','trans','disc','docs','log','rep','set']){await E("S.hrmSec='"+sc+"';S.tab='hrm';S.wing='ho';render()")}await E("empView('e1')");await E("closeSheet()")}
console.log('errs',errs);await b.close()})()
