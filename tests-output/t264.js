const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,200));if(!c)f++};
for(const [r,exp] of [['admin',true],['moderator',false],['staff',false]]){
 await E("S.user={id:'u9',name:'T',role:'"+r+"',perm:"+(r==='staff'?"{ho_cash:1}":"null")+"};S.wing='ho';S.tab='home';render()");
 ok(r+' HO tab',(await E("wingTabs().some(function(x){return x[0]==='activity'})"))===(exp));
 await E("S.wing='lpg';S.tab='home';render()");ok(r+' wing tab',(await E("wingTabs().some(function(x){return x[0]==='activity'})"))===(exp));
 ok(r+' report',(await E("rcOK('activity')"))===(exp||r==='staff'&&false));}
console.log('pass/fail',f,errs);await b.close()})()
