const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");await E(seed);await E(seed2);await E("closeSheet()");
console.log(await E("saveMsg({kind:'sale',inv:'INV-SALE/X1',party:'Hotel Padma',lines:[],date:'2026-12-04',amount:5000},true)"));
console.log(await E("saveMsg({kind:'expense',amount:1200,date:'2026-12-04',paidTo:'Rahim'},false)"));
console.log(errs);await b.close()})()
