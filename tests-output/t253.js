const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
await E("var bw=S.W.wings.filter(function(w){return wtype(w.id)==='brick'})[0];var it=wdat(bw.id).items;var pp=wdat(bw.id);pp.parties.push({id:'bp1',n:'Mr Credit Buyer'});S.ent.push({id:'bk1',w:bw.id,kind:'prod',date:today(),lines:[{it:it[0].id,q:10000}],use:[],ts:Date.now()});S.ent.push({id:'bk2',w:bw.id,kind:'sale',date:today(),party:'bp1',paid:1000,lines:[{it:it[0].id,q:2000,p:10}],ts:Date.now()});var b=S.cfg.brands[0].n;S.cfg.parties.push({id:'lp1',n:'LPG Credit Shop'});S.txns.push({id:'ts9',kind:'sale',date:today(),party:'lp1',paid:0,lines:[{b:b,s:'12',t:'refill',q:2,p:1200}],ts:Date.now()})");
await E("S.wing='ho';S.tab='home';S.hp='all';render()");
const t=await p.evaluate(()=>document.body.innerText);
ok('brick card',/Inventory out of total production/.test(t)&&/Daily sales . item wise/i.test(t));
ok('brick credit party',/Mr Credit Buyer/.test(t));
ok('lpg credit party',/LPG Credit Shop/.test(t));
ok('credit section count',(t.match(/Credit given today . who took credit/g)||[]).length>=await E('S.W.wings.length'),(t.match(/Credit given today . who took credit/g)||[]).length);
console.log('pass/fail',f,errs);await b.close()})()
