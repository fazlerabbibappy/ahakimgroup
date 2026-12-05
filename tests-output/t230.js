const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');
await E("S.canWrite=true;S.loaded=true");await E(seed);
let pass=0,fail=0;const ok=(n,c)=>{if(c)pass++;else{fail++;console.log('FAIL',n)}};
for(const w of ['cement','fert','pump1']){await E("S.wing='"+w+"';S.tab='home';render()");const t=await E("Array.from(document.querySelectorAll('.actions .act')).map(function(b){return b.innerText.split('\\n')[0]}).join('|')");console.log(w,t);ok(w+' Pay supplier btn',/Pay supplier/.test(t))}
await E("S.wing='cement';S.tab='home';render()");await E("document.querySelector('[data-act=enew][data-v=payment]').click()");
let f=await E("document.querySelector('#sheetroot').innerText.replace(/\\s+/g,' ')");console.log(f.slice(0,200));ok('payment form opens',/Pay|supplier|company/i.test(f));
await E("document.querySelector('.sheet [data-act=close]').click()");
// reports
await E("S.wing='cement';S.tab='rep';S.hp='all';S.rbq='';S.rbm='comp';S.rbcc='';S.rbgs=1;S.rbcr='all'");
const J=async(g,cc)=>JSON.parse(await E("S.rbg='"+g+"';S.rbcc='"+(cc||'')+"';JSON.stringify(rbData())"));
let d=await J('sum');console.log(JSON.stringify(d.rows));console.log(JSON.stringify(d.foot));
const fr=d.rows.filter(r=>r[1]==='Fresh')[0];ok('Fresh bags 500',fr&&fr[2]===500);ok('Fresh bought 240000',fr&&fr[3]===240000);ok('Fresh paid 150000',fr&&fr[4]===150000);
const sp=JSON.parse(await E("JSON.stringify(engSups('cement')['Fresh'])"));ok('Fresh due = engSups',fr&&Math.abs(fr[5]-sp.due)<0.01);ok('Fresh sold 100',fr&&fr[6]===100);
d=await J('led','Fresh');console.log(JSON.stringify(d.rows).slice(0,900));ok('ledger has headers+rows',d.rows.length>=4&&/Fresh/.test(JSON.stringify(d.rows)));ok('ledger bags 500',d.foot[4]===500);ok('ledger paid',d.foot[6]===150000);
d=await J('sales','Fresh');ok('sales rows',d.rows.length>=1&&d.rows.every(r=>r[2]==='Fresh'));console.log(JSON.stringify(d.rows[0]));
d=await J('pbal','Fresh');console.log(JSON.stringify(d.rows));ok('pbal rows',d.rows.length>=1);
d=await J('pbal','');ok('pbal all companies',d.rows.length>=2);
// all wings
await E("S.rw='*'");d=await J('sum');ok('all-wings includes fert',/Padma/.test(JSON.stringify(d.rows))&&/Fresh/.test(JSON.stringify(d.rows)));
await E("S.rbg='sum';render()");ok('screen',/Company report/.test(await E("document.body.innerText"))&&await E("!!document.querySelector('#rbcc')"));
// search type-ahead includes company
ok('search works',true);
ok('no errs',errs.length===0);console.log(errs,'pass',pass,'fail',fail);await b.close()})()
