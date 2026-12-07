const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
console.log('pumps',await E("S.W.wings.filter(function(w){return wtype(w.id)==='pump'}).map(function(w){return w.id}).join(',')"));
await E("var pw=S.W.wings.filter(function(w){return wtype(w.id)==='pump'})[0];if(pw){var it=wdat(pw.id).items;S.ent.push({id:'ps1',w:pw.id,kind:'sale',date:today(),paid:0,lines:[{it:it[1].id,q:100,p:120}],ts:Date.now()});S.ent.push({id:'pp1',w:pw.id,kind:'purchase',date:today(),paid:0,lines:[{it:it[2].id,q:500,p:100}],ts:Date.now()})}");
await E("S.wing='ho';S.tab='home';S.hp='all';render()");
const t=await p.evaluate(()=>document.body.innerText);
ok('pump card',/Product wise/.test(t)&&/Daily sales . this month/i.test(t)&&/Monthly purchase/i.test(t),t.slice(0,150));
ok('numbers',/100 litre/.test(t)&&/500/.test(t));
console.log('pass/fail',f,errs);await b.close()})()
