const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
let pass=0,fail=0;const ok=(n,c)=>{if(c)pass++;else{fail++;console.log('FAIL',n)}};
await p.fill('#su-n','B');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);
await E("S.canWrite=true;S.loaded=true;var d=wdat('brick');d.items.push({id:'i1',n:'First class',u:'pcs',kind:'fin'});d.parties.push({id:'pa',n:'Credit Karim',open:{}});S.ent.push({id:'pr',kind:'prod',w:'brick',date:today(),lines:[{it:'i1',q:5000}]});S.ent.push({id:'s0',kind:'sale',w:'brick',date:'2026-01-01',time:'10:00',party:'pa',lines:[{it:'i1',q:100,p:10}],paid:200,inv:'INV-SALE/AIRB01'})");
await E("S.wing='brick';openE('sale','brick',{party:'pa'})");
let h=await E("document.querySelector('#pbal').innerHTML");console.log(h);
ok('header',/INV-SALE\/AIRB02/.test(h)&&/Credit Karim/.test(h)&&/tile gr/.test(h));
// add line, type total
await E("E.lines=[{it:'i1',q:30,p:''},{it:'i1',q:20,p:''}];drawE()");
await p.fill('#e-gt','1000');await p.waitForTimeout(100);
let r=await E("JSON.stringify([E.lines.map(function(l){return l.p}),document.querySelector('#e-unit').textContent,document.querySelector('#etot').innerText])");console.log(r);
ok('dist',/"20"/.test(r)&&/৳20/.test(r)&&/1,000/.test(r));
await E("var di=document.querySelector('[data-e=discount]');di.value='100'");await p.fill('[data-e=discount]','100');
r=await E("document.querySelector('#etot').innerText");console.log(r);ok('discount',/900/.test(r));
// walk-in header
await E("E.party='';E.partyName='Jamal';drawE()");h=await E("document.querySelector('#pbal').innerHTML");ok('walkin',/Walk-in customer — Jamal/.test(h));
// invoice prev balance
await E("E.party='pa';E.lines=[{it:'i1',q:10,p:12}];E.paid=0");await E("readE=function(){}");await E("E.paid='0';E.discount='0';E.paidTouched=true;saveE()");console.log(await E("E&&E.err"));
const inv=await E("eInvDoc0(S.ent.filter(function(x){return x.inv==='INV-SALE/AIRB02'})[0])");console.log(inv.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(-300));ok('inv prev',/Previous balance: <b>[^<]*800/.test(inv)&&/Balance after this bill: <b>[^<]*920/.test(inv)&&/INV-SALE\/AIRB02/.test(inv));
const wi=await E("(function(){var t=S.ent.filter(function(x){return x.inv==='INV-SALE/AIRB02'})[0];return t.inv})()");
// edit shows same invoice & previous
await E("var t=S.ent.filter(function(x){return x.inv==='INV-SALE/AIRB02'})[0];E=formFromEnt(t);updE()");
// LPG
await E("E=null;S.wing='lpg';S.cfg.parties.push({id:'lp1',n:'LPG Party',opening:2000});openForm('sale',{party:'lp1'})");
await E("F.lines=[{b:'Bashundhara',s:12,t:'refill',q:2,p:''},{b:'Bashundhara',s:12,t:'package',q:3,p:''}];drawForm()");
h=await E("document.querySelector('#pbal').innerHTML");console.log(h);ok('lpg header',/INV-SALE\/LPG01/.test(h)&&/LPG Party/.test(h));
await p.fill('#f-gt','5000');await p.waitForTimeout(100);
r=await E("JSON.stringify([F.lines.map(function(l){return l.p}),document.querySelector('#tot').textContent,document.querySelector('#f-unit').textContent])");console.log(r);ok('lpg dist',/1000/.test(r)&&/5,000/.test(r));
console.log('pass',pass,'fail',fail,errs);await b.close()})();
