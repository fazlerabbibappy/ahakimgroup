const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
await E("S.wing='ho';S.tab='firms';render()");
await E("wingAddSheet()");await p.fill('#wa-n','Hakim Cement Retail');await E("document.querySelector('#wa-t').value='cretail'");await E("wingAddOk()");await p.waitForTimeout(200);
const id=await E("(S.W.wings.filter(function(w){return w.retail})[0]||{}).id");ok('retail wing created',!!id);
ok('type stockb with retail flag',await E("wtype('"+id+"')==='stockb'&&wing('"+id+"').retail===1"));
ok('auto party in distribution',await E("wdat('cement').parties.some(function(p){return p.id==='rt-"+id+"'&&p.n==='Hakim Cement Retail'})"));
ok('distribution is supplier of retail',await E("wdat('"+id+"').sups.some(function(s){return s.n==='Cement Distribution'})"));
// rename via settings
await E("S.wing='"+id+"';S.tab='wset';S.wsec='gen';render()");await p.waitForTimeout(150);
ok('settings card',await p.locator('#rt-n').count()===1);
await p.fill('#rt-n','A Hakim Retail Store');await p.locator('[data-act=rtsave]').click();await p.waitForTimeout(150);
ok('party renamed in distribution',await E("wdat('cement').parties.filter(function(p){return p.id==='rt-"+id+"'})[0].n==='A Hakim Retail Store'"));
ok('no duplicate party',await E("wdat('cement').parties.filter(function(p){return p.retail==='"+id+"'}).length===1"));
// distribution sells to it
await E("S.ent.push({id:'rs9',w:'cement',kind:'sale',date:today(),party:'rt-"+id+"',co:'Bashundhara',paid:0,lines:[],ts:Date.now()});S.wing='cement';S.tab='parties';render()");await p.waitForTimeout(150);
const tx=await p.evaluate(()=>Array.from(document.querySelectorAll('.item .nm,.list')).map(e=>e.innerText).join(' / '));ok('party visible in distribution list',/A Hakim Retail Store/.test(tx),tx.slice(0,400));
await E("S.wing=null;S.tab='launch';S.sbg=0;render()");await p.waitForTimeout(150);
const t=await p.evaluate(()=>document.body.innerText);
ok('own tile on first page',/A\.? ?Hakim Cement Retail|Hakim Cement Retail/i.test(t)&&/Cement retail store/i.test(t),t.slice(-300));
console.log('pass/fail',f,errs);await b.close()})()
