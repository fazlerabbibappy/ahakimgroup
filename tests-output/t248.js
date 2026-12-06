const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
await E("S.wing='ho';S.tab='home';S.hp='all';render()");
const txt=()=>p.evaluate(()=>Array.from(document.querySelectorAll('h1,h2,h3,.stat,.sub')).map(e=>e.innerText).join(' | '));
ok('wing links on dashboard',await p.locator('[data-act=wdopen]').count()>0);
const ids=await E("S.W.wings.map(function(w){return w.id}).join(',')");console.log(ids);
for(const id of ids.split(',')){
  await p.locator('[data-act=wdopen][data-v="'+id+'"]').first().click().catch(()=>{});await p.waitForTimeout(150);
  const t=await txt();ok(id+' detail opens',/CEO view/.test(t)&&/sales/i.test(t)&&/Inventory now/.test(t)&&/Customers who owe/.test(t),t.slice(0,200));
  for(const c of ['Today','Yesterday','7 days','30 days','This month','All time']){await p.locator('.chips .chip',{hasText:c}).first().click();await p.waitForTimeout(80)}
  ok(id+' chips ok',/CEO view/.test(await txt()));
  await p.locator('[data-act=wdclose]').click();await p.waitForTimeout(100);
}
await E("S.hp='all'");await p.locator('[data-act=wdopen]').first().click();
await E("S.wdv='rice'");
console.log('has prod wings:',await E("S.W.wings.filter(function(w){return wHasProd(w.id)}).map(function(w){return w.id}).join(',')"));
console.log('pass/fail',f,errs);await b.close()})()
