const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
await E("S.user={id:'u9',name:'Admin',role:'admin',perm:null}");
// add expenses with distinct times in HO, today
await E("['08:30','10:15','11:45','15:00','23:10'].forEach(function(tm,i){putEnt({id:'tx'+i,w:'ho',kind:'expense',date:today(),time:tm,cat:'Tea',paidTo:'',amount:100*(i+1),fund:freeAccts()[0].id,proj:'',note:'',ts:Date.now()+i,by:{id:'u',name:'A'}})})");
await E("S.hp='today';S.wing='ho';S.tab='hexp';S.sub=null;render()");
const has=await E("!!document.querySelector('#tw-f')");ok('time inputs on the expenses page',has);
const n0=await E("S.ent.length");
await E("S.tw={v:'hp',f:'10:00',t:'12:00'};render()");
ok('arrays restored after render',(await E("S.ent.length"))===n0);
const t=await E("document.getElementById('view').innerText");
ok('window shown note',/Showing only entries made 10:00 to 12:00/.test(t));
ok('in-window entries present',/200/.test(t)&&/300/.test(t),t.slice(0,300));
const cnt=await E("twRun(function(){return expRows().filter(function(x){return x.date===today()&&x.head==='Tea'}).map(function(x){return x.amt})})");
ok('only 10:15 and 11:45 kept',JSON.stringify(cnt.sort())==='[200,300]',JSON.stringify(cnt));
// overnight window
await E("S.tw={v:'hp',f:'22:00',t:'09:00'}");const c2=await E("twRun(function(){return expRows().filter(function(x){return x.date===today()&&x.head==='Tea'}).map(function(x){return x.amt})})");ok('overnight 22:00-09:00 keeps 08:30 and 23:10',JSON.stringify(c2.sort())==='[100,500]',JSON.stringify(c2));
// UI path: type time via input change
await E("S.tw=null;render()");await p.fill('#tw-f','10:00');await p.waitForTimeout(150);ok('typing a time sets the window',await E("S.tw&&S.tw.f==='10:00'&&S.tw.v==='hp'"));
await p.click('[data-act=twclear]');await p.waitForTimeout(100);ok('clear works',(await E("S.tw"))===null);
// older entries before the range untouched (opening balance)
await E("S.hp='today';S.tw={v:'hp',f:'03:00',t:'03:05'}");ok('entries outside the date range are kept',await E("twRun(function(){return S.ent.filter(function(x){return x.date<today()}).length})")===(await E("S.ent.filter(function(x){return x.date<today()}).length")));
// print respects window
await E("S.tw={v:'hp',f:'10:00',t:'12:00'};render()");console.log('shown',await E("S._twShown"));
console.log('pass/fail',f,errs);await b.close()})()
