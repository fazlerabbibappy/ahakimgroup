const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1100,height:1300}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c)=>{console.log(c?'ok  ':'FAIL',n);if(!c)f++};
const T=()=>p.evaluate(()=>document.querySelector('#sheetroot')?document.querySelector('#sheetroot').innerText:'');
// cement sale form with known party
await E("S.wing='cement';S.tab='home';render();var pt=wdat('cement').parties[0];openE('sale','cement',{party:pt.id});E.co='Fresh';E.lines=[{it:wdat('cement').items.filter(function(i){return i.co==='Fresh'})[0].id,q:'10',p:'500',loc:''}];drawE();updE()");
let t=await T();const prev=JSON.parse(await E("(function(){var x=engParties('cement')[0];return JSON.stringify(x.total)})()"));console.log('prev',prev);
ok('paybox present',!!(await p.$('.paybox #e-paid')));ok('total reminder',/Total to collect\s*৳5,000/.test(t));ok('prev balance shown',new RegExp('Previous balance\\s*৳'+new Intl.NumberFormat('en-IN').format(prev)).test(t));
ok('header tile no balance',!/tile[^]*Previous balance/.test(await p.evaluate(()=>document.querySelector('#sheetroot .tiles')?document.querySelector('#sheetroot .tiles').innerText:'')));
const st=await p.evaluate(()=>{var i=document.querySelector('#e-paid');var c=getComputedStyle(i);return [c.fontSize,c.borderTopWidth]});console.log(st);ok('big input',parseFloat(st[0])>=20);
await p.screenshot({path:'/tmp/pb1.png'});
// hide setting
await E("S.cfg.prevBal='hide';updE()");t=await T();ok('hidden by setting',!/Previous balance/.test(t)&&/Total to collect/.test(t));
await E("S.cfg.prevBal='show';var u=S.user;S.user={id:'z',name:'Staff',role:'staff'};updE()");t=await T();ok('staff sees no prev',!/Previous balance/.test(t));await E("S.user=S.users.filter(function(x){return x.role==='admin'})[0]||u");
// receipt
await E("closeSheet();openE('receipt','cement',{party:wdat('cement').parties[0].id});drawE();updE()");t=await T();ok('receipt shows prev',/Previous balance/.test(t));
// purchase
await E("closeSheet();openE('purchase','cement',{sup:'Fresh'});drawE();updE()");t=await T();ok('purchase shows we owe',/We owe \(previous\)/.test(t));
// LPG sale
await E("closeSheet();S.wing='lpg';S.tab='home';render();openForm('sale',{})");
t=await T();ok('lpg paybox',!!(await p.$('.paybox #paid')));
console.log('LPG fn?',await E("typeof openForm+' '+typeof openF"));
// settings card
await E("closeSheet();S.wing='ho';S.tab='settings';S.setSec='look';render()");
const body=await p.evaluate(()=>document.body.innerText);ok('settings card',/Previous balance on entry forms/.test(body));
console.log('pass/fail',f,errs);await b.close()})()
