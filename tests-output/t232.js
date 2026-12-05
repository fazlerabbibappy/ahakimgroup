const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1100,height:1200}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);let f=0;const ok=(n,c)=>{console.log(c?'ok  ':'FAIL',n);if(!c)f++};
await E("closeSheet();S.wing='cement';S.tab='home';S.plc='all';render()");
const exp=JSON.parse(await E("(function(){var ps=engParties('cement');var o={tot:0};bucketNames('cement').forEach(function(c){o[c]=ps.reduce(function(a,x){return a+Math.max(0,x.by[c]||0)},0)});o.tot=ps.reduce(function(a,x){return a+Math.max(0,x.total)},0);return JSON.stringify(o)})()"));console.log(exp);
const home=await p.evaluate(()=>document.body.innerText);
ok('overview card title',/Credit party balance\s*·\s*all companies together/i.test(home));
const fm=n=>new Intl.NumberFormat('en-IN').format(n);
ok('overview shows total',home.includes(fm(exp.tot)));Object.keys(exp).filter(k=>k!=='tot').forEach(k=>ok('overview '+k+' '+exp[k],home.includes(k)&&home.includes(fm(exp[k]))));
await p.click('[data-act=plc][data-v="Fresh"]');await p.waitForTimeout(200);
const pt=await p.evaluate(()=>document.body.innerText);
ok('parties tab opens filtered',/Total credit party balance\s*·\s*Fresh/i.test(pt));ok('filtered total',pt.includes(fm(exp.Fresh)));
const sum=await E("(function(){var ps=engParties('cement');return ps.filter(function(x){return (x.by.Fresh||0)>0}).map(function(x){return x.p.n}).length})()");
ok('rows count matches',(await p.$$('.list .item')).length===sum);
await p.click('.chip[data-act=plc][data-v=all]');await p.waitForTimeout(150);ok('all chip',(await p.evaluate(()=>document.body.innerText)).includes(fm(exp.tot)));
await E("S.wing='pump1';S.tab='home';render()");ok('no card on pump',!/all companies together/.test(await p.evaluate(()=>document.body.innerText)));
console.log('pass/fail',f,errs);await b.close()})()
