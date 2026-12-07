const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
const pid=await E("wdat('cement').parties[0].id");
await E("S.props=[{id:'a1',kind:'order',w:'cement',co:'X',rep:{id:'r1',name:'SR-01'},date:today(),time:'10:00',ts:Date.now()-1000,party:'"+pid+"',lines:[],status:'rejected',vno:'SO-0001',cause:'bad rate',dBy:'Admin',dTs:Date.now(),hist:[{ts:Date.now()-2000,by:'SR-01',role:'Sales rep',act:'sent',note:''},{ts:Date.now()-1000,by:'Admin',role:'Admin',act:'rejected',note:'bad rate'}]},{id:'a2',kind:'pay',w:'cement',co:'X',rep:{id:'r1',name:'SR-01'},date:today(),ts:Date.now(),party:'"+pid+"',amount:500,status:'pending',vno:'PR-0001',hist:[{ts:Date.now()-500,by:'SR-01',role:'Sales rep',act:'sent',note:''}]}];");
await E("hoA('terms').push({id:'t1',emp:'zz',last:today(),amt:100,reason:'x',status:'pending',ts:Date.now(),by:'HR'})");
await E("S.wing='ho';S.tab='aprv';render()");await p.waitForTimeout(200);
let t=await p.evaluate(()=>document.body.innerText);
ok('tab in nav',await E("wingTabs().some(function(x){return x[0]==='aprv'})"));
ok('page shows waiting + logs',/Alerts & approvals/.test(t)&&/PR-0001/.test(t)&&/Alert log/.test(t)&&/Approval log/.test(t)&&/Termination requests/.test(t),t.slice(0,500));
ok('approval log has who',/SO-0001/.test(t)&&/Admin/.test(t)&&/bad rate/.test(t));
ok('print buttons',(await p.locator('[data-act=prt][data-v=aa],[data-act=prt][data-v=aaA],[data-act=prt][data-v=aaP]').count())===3);
const d=await E("PR.aa().html");ok('print doc complete',/Alert log/.test(d)&&/Approval log/.test(d)&&/SR-01/.test(d)&&/bad rate/.test(d));
ok('csv rows',await E("CV.aa().rows.length>=4"));
const dp=await E("PR.aaP().html");ok('approvals-only doc',/Approval log/.test(dp)&&!/Alert log/.test(dp));
await p.click('[data-act=aaall][data-v="1"]');await p.waitForTimeout(100);ok('all alerts toggle',await E("S.aaAll===true"));
// report centre search
await E("S.tab='hrep';render()");await p.waitForTimeout(200);
await p.click('#rcq');await p.keyboard.type('sal',{delay:60});await p.waitForTimeout(200);
const n1=await p.locator('[data-act=rcsel]').count();ok('report suggestions appear while typing',n1>0,n1);
ok('typing continued without losing letters',(await p.locator('#rcq').inputValue()).indexOf('sa')===0,await p.locator('#rcq').inputValue());
await p.locator('[data-act=rcsel]').first().click();await p.waitForTimeout(150);ok('suggestion picked filters list',(await E("S.rcq")).length>3);
await p.fill('#rcq','zzzz');await p.waitForTimeout(100);ok('no match note',/No report matches/.test(await p.evaluate(()=>document.body.innerText)));
await E("S.rcq=''");
// in-report search suggestions
await E("S.tab='hrep';S.rbm='exp';S.rw='*';S.hp='all';render()");await p.waitForTimeout(200);
ok('search box exists',await p.locator('#rbq').count()===1);
const ch=await E("rbSuggest()[0]||''");
if(ch){await p.fill('#rbq',ch.slice(0,2));await p.waitForTimeout(250);ok('in-report suggestions appear',await p.locator('[data-act=rbqsel]').count()>0,ch);
 if(await p.locator('[data-act=rbqsel]').count()){await p.locator('[data-act=rbqsel]').first().click();await p.waitForTimeout(150);ok('pick fills box',(await p.locator('#rbq').inputValue()).length>=2)}}else console.log('no suggestions data (skipped)');
console.log('pass/fail',f,errs);await b.close()})()
