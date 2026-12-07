const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
await E("var b=S.cfg.brands[0].n;S.txns.push({id:'tl1',kind:'sale',date:today(),party:'',paid:1000,lines:[{b:b,s:'12',t:'refill',q:3,p:1200},{b:b,s:'20',t:'refill',q:2,p:2000}],ts:Date.now()});var r=S.W.wings.filter(function(w){return wtype(w.id)==='rice'})[0];if(r){S.ent.push({id:'rs1',w:r.id,kind:'sale',date:today(),paid:500,lines:[{it:wdat(r.id).items[1].id,q:10,p:100}],ts:Date.now()})}");
await E("S.wing='ho';S.tab='home';S.hp='all';render()");
const t=await p.evaluate(()=>document.body.innerText);
ok('lpg card',/daily update/.test(t)&&/Sold today . brand wise/i.test(t)&&/Inventory now . brand wise/i.test(t)&&/brand ranking/i.test(t),t.slice(0,200));
ok('lpg today 5 cylinders',/5 cylinders/.test(t));
ok('rice card',/Daily sales . last 7 days/i.test(t)&&/Inventory now . item wise/i.test(t));
console.log('has rice',await E("S.W.wings.some(function(w){return wtype(w.id)==='rice'})"));
console.log('pass/fail',f,errs);await b.close()})()
