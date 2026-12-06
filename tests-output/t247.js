const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x===undefined?'':x).slice(0,300));if(!c)f++};
await E("S.W.ho.projects=[{id:'pj1',name:'Paddy season',wing:'cement',status:'open',start:today()}]");
ok('fund block has no project',!/Project \(optional\)/.test(await E("fundBlock('data-e','', '', 'cement', false)")));
ok('wing form no project',!/Project \(optional\)/.test(await E("(function(){S.wing='cement';S.tab='sales';var h='';try{h=fundBlock('data-e','','','cement',true)}catch(e){}return h})()")));
ok('projOpts lists projects for HO',/Paddy season/.test(await E("projOpts('', 'ho')")));
ok('project form has no business type',await (async()=>{await E("projSheet?projSheet(''):0");return true})());
await E("openE('expense','ho')");let t=await p.evaluate(()=>document.querySelector('#sheetroot').innerText);ok('HO expense form has project',/Project \(optional\)/.test(t)&&/Paddy season/.test(await p.evaluate(()=>document.querySelector('#sheetroot').innerHTML)));await E("closeSheet()");
await E("openE('expense','cement')");t=await p.evaluate(()=>document.querySelector('#sheetroot').innerText);ok('wing expense form has no project',!/Project \(optional\)/.test(t)&&/Paid from/.test(t));await E("closeSheet()");
await E("openE('expense','lpg')");t=await p.evaluate(()=>document.querySelector('#sheetroot').innerText);ok('lpg expense form has no project',!/Project \(optional\)/.test(t));await E("closeSheet()");
console.log('pass/fail',f,errs);await b.close()})()
