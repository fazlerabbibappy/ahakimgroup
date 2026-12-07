const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
console.log(await E("S.W.wings.map(function(w){return w.id+':'+wtype(w.id)}).join(' ')"));
await E("S.wing='ho';S.tab='home';S.hp='all';render()");
const t=await p.evaluate(()=>document.body.innerText);
const n=await E("S.W.wings.filter(function(w){var t=wtype(w.id);return t==='stockb'||t==='fert'}).length");
ok('stock cards',(t.match(/Total stock value/g)||[]).length>=n&&n>0,n);
ok('has sections',/Stock and value . item wise/.test(t)&&/Party balance . /.test(t)&&/Daily sales . last 7 days/.test(t));
console.log('pass/fail',f,errs);await p.evaluate(()=>[...document.querySelectorAll('.cembox')].find(e=>/Total stock value/.test(e.innerText)).scrollIntoView());await p.screenshot({path:'cg2.png'});await b.close()})()
