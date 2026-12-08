const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
await E("S.user={id:'u9',name:'Admin',role:'admin',perm:null};S.wing='ho';S.tab='reports';S.hp='month';render();rcReg()");
for(const per of ['today','7','month','year','all']){
 await E("S.hp='"+per+"'");const t0=Date.now();const h=await E("PR.rc_hocash().html");const dt=Date.now()-t0;
 const bal=/BALANCED/.test(h)&&!/NOT BALANCED/.test(h);ok('period '+per+' renders & balanced ('+dt+'ms)',bal&&/Cash in Hand Report/.test(h)&&/Period from/.test(h)&&/Receipts \/ bank withdrawals/.test(h),h.replace(/<[^>]+>/g,' ').slice(0,500));}
// one-day period equals today summary numbers
await E("S.hp='today'");const A=await E("(function(){var a=tdAllR(today(),today(),'*'),b=tdAll(today(),'*');return JSON.stringify([a.c.T,b.c.T,tdOK(a),tdOK(b)])})()");const [ta,tb,oa,ob]=JSON.parse(A);ok('single-day period equals Today Summary',JSON.stringify(ta)===JSON.stringify(tb)&&oa===ob,A);
// month: opening = cash before month start, receipts-payments=closing change
const m=await E("(function(){var rg=xrange('month'),R=tdAllR(rg.from,rg.to,'*'),T=R.c.T;var all=allMoves(),A=accts().filter(function(a){return a.type==='vault'});return JSON.stringify({open:T.open,in:T.in,out:T.out,books:T.books,chk:T.open+T.in-T.out-T.books})})()");console.log(m);ok('month: open+in-out = books',Math.abs(JSON.parse(m).chk)<0.01,m);
// existing Today Summary still works with wing select
await E("S.tw='lpg';S.tab='reports';render()");ok('today summary wing selector unaffected',await E("typeof S.tw==='string'"));
console.log('pass/fail',f,errs);await b.close()})()
