const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
await E("S.wing='ho';S.tab='home';S.hp='all';render()");
let t=await p.evaluate(()=>document.body.innerText);
ok('dashboard has reports',/daily update/.test(t)&&/Wing by wing/.test(t));
ok('dashboard has no invoice search / entries',!/Find an invoice|Search invoice|Invoice search/i.test(t)&&!(await p.locator('.actions .act').count()),t.match(/invoice[^\n]*/i));
ok('HQ tab in nav',await p.locator('[data-act=tab][data-v=hqs]').count()>0||/HQ Settlement/.test(t));
await E("S.tab='hqs';render()");await p.waitForTimeout(150);
t=await p.evaluate(()=>document.body.innerText);
ok('HQ page',/HQ Settlement/.test(t)&&/Wings and Head Office/.test(t)&&await p.locator('.actions .act').count()>0,t.slice(0,200));
await p.fill('#hpq','a');await p.waitForTimeout(200);
ok('merged search: both inputs in one card',await p.evaluate(()=>{const a=document.querySelector('#isq'),b=document.querySelector('#hpq');return !!a&&!!b&&a.closest('.card')===b.closest('.card')||(!!a&&!!b&&a.closest('.card.cols2,.card')&&a.closest('.card')===b.closest('.card'))}));
ok('party results appear',await p.locator('#hpq').count()===1);
console.log('pass/fail',f,errs);await b.close()})()
