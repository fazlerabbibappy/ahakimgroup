const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet();S.user={id:'u9',name:'Admin',role:'admin',perm:null}");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
const br=await E("S.cfg.brands.filter(function(b){return b.own})[0].n");
// earn commission via purchase 1
await E("openForm('purchase',{});");ok('form has Adjust commission',(await p.innerHTML('#sheetroot')).includes('data-f="commOff"'));
const buy=(q,comm,off,paid)=>"readForm=function(){};openForm('purchase',{});F.supplier='"+br+"';F.lines=[{s:'12',t:'refill',q:'"+q+"',p:'1000',cr:'"+(comm/q)+"',pt:true}];F.empties=[{b:'"+br+"',s:'12',q:'"+q+"'}];F.commOff='"+off+"';F.paid='"+paid+"';F.paidTouched=true;saveForm();(F&&F.err)||''";
console.log('e1',await E(buy(100,20000,'',100000)),await E("S.txns.length+' '+JSON.stringify(supplierStats()['"+br+"'])"));
const dueBefore=await E("supplierStats()['"+br+"'].due"),pendBefore=await E("lpgPend('"+br+"')");
ok('pending commission exists',pendBefore>=10000,pendBefore);
const e2=await E(buy(10,0,2000,8000));ok('set-off saved',e2===''&&await E("S.txns.filter(function(x){return x.commOff===2000}).length")===1,e2);
ok('supplier due unchanged (10000-2000 off-8000 paid)',await E("supplierStats()['"+br+"'].due")===dueBefore,await E("supplierStats()['"+br+"'].due"));
ok('pending reduced by 2000',await E("lpgPend('"+br+"')")===pendBefore-2000);
const e3=await E(buy(1,0,999999,0));ok('over set-off rejected',/more than/.test(e3),e3);await E("closeSheet()");
await E("S.wing='cement';openE('sale','cement',{})");const it=await E("wdat('cement').items[0].id");
await E("E.lines=[{it:'"+it+"',q:'10',p:'500'}];updE()");
ok('unit readout hidden when item price entered',await E("document.querySelector('#e-unit').parentNode.style.display")==='none');
await E("E.lines=[{it:'"+it+"',q:'10',p:''}];updE()");
ok('unit readout shown when no price entered',await E("document.querySelector('#e-unit').parentNode.style.display")==='');
for(const w of ['cement','lpg']){await E("S.wing='"+w+"';S.tab='home';render()");const h=await p.innerHTML('#view');ok(w+' home has Adjust commission + Commission received',h.includes('data-v="commadj"')&&h.includes('data-v="commrec"'))}
const fw=await E("(S.W.wings.filter(function(x){return x.type==='fert'})[0]||{}).id"),pw=await E("(S.W.wings.filter(function(x){return x.type==='pump'})[0]||{}).id");
for(const w of [fw,pw]){if(!w)continue;await E("S.wing='"+w+"';S.tab='home';render()");const h=await p.innerHTML('#view');ok(w+' home has commission buttons',h.includes('data-v="commadj"')&&h.includes('data-v="commrec"'))}
await E("S.wing='cement';S.tab='home';render();openE('purchase','cement',{})");const fh=await p.innerHTML('#sheetroot');ok('cement purchase: commission per item, no separate block',fh.includes('data-k="cr"')&&!fh.includes('Commission from company')&&fh.includes('Adjust commission'));
await E("S.wing='lpg';openForm('purchase',{})");const lh=await p.innerHTML('#sheetroot');ok('LPG purchase: invoice automatic, no manual ref box',lh.includes('id="f-inv"')&&!lh.includes('data-f="ref"')&&/INV-PUR\/LPG/.test(lh));
for(const k of ['sale','purchase','receipt','payment','expense','empties','adjust','wxfer','commrec','commadj']){await E("closeSheet();S.wing='lpg';openForm('"+k+"',{})");const h2=await p.innerHTML('#sheetroot');if(h2.includes('data-f=\"ref\"'))ok('LPG '+k+' has no manual invoice box',false)}
console.log('pass/fail',f,errs);await b.close()})()
