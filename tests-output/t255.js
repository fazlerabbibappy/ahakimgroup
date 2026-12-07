const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
await E("today=function(){return '2026-12-20'};S.wing='ho';S.tab='home';S.hp='all';render()");
const cnt=async()=>p.evaluate(()=>[...document.querySelectorAll('.cembox')].filter(e=>/Daily sales/.test(e.innerText)).map(e=>{const h=[...e.querySelectorAll('h3')].find(x=>/Daily sales/.test(x.innerText));const tb=h.parentElement.querySelector('tbody');return tb.querySelectorAll('tr').length}));
let c=await cnt();console.log(c.join(','));
ok('3 rows default (pump has total row)',c.every(n=>n===3||n===4),c);
ok('more buttons',await p.locator('[data-act=cmore]').count()>=4);
const w=await p.locator('[data-act=cmore]').first().getAttribute('data-v');
await p.locator('[data-act=cmore]').first().click();await p.waitForTimeout(150);
c=await cnt();console.log(c.join(','));ok('full month 20 rows for that wing',c.some(n=>n>=20),c);
await p.locator('[data-act=cmore]').first().click();await p.waitForTimeout(100);c=await cnt();ok('back to 3',c.every(n=>n<=4),c);
console.log('pass/fail',f,errs);await b.close()})()
