const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x||'').slice(0,300));if(!c)f++};
const R=async(g,q,cc)=>JSON.parse(await E("(function(){S.hp='custom';S.xf=addDays(today(),-59);S.xt=today();S.rw='cement';S.rbm='comp';S.rbg='"+g+"';S.rbq='"+(q||'')+"';S.rbcc='"+(cc||'')+"';S.rbgs=1;var d=rbData();return JSON.stringify(d)})()"));
// summary averages
let d=await R('sum');console.log(d.head.slice(-3));const fr=d.rows.find(r=>r[1]==='Fresh');console.log(JSON.stringify(fr));
ok('avg cols',d.head.length===15&&fr[12]>=1&&Math.abs(fr[13]-fr[2]/fr[12])<0.11&&Math.abs(fr[14]-Math.round(fr[3]/fr[12]))<=1,fr);
// supplier report
d=await R('sup','');console.log(d.head.length,d.more.map(m=>m.title+':'+m.rows.length));
const F=d.rows.find(r=>r[1]==='Fresh');const eng=JSON.parse(await E("JSON.stringify((function(){var s=engSups('cement').Fresh;return {due:s.due,cOut:s.cOut,bought:s.bought}})())"));
ok('due now matches engine',Math.abs(F[6]-eng.due)<0.01,[F[6],eng]);ok('commission pending matches',Math.abs(F[9]-eng.cOut)<0.01,[F[9],eng]);
ok('purchases have invoice numbers',d.more[0].rows.every(r=>/^INV-PUR/.test(r[1])),d.more[0].rows.map(r=>r[1]));
ok('payments have invoice numbers',d.more[1].rows.every(r=>/^INV-PAY/.test(r[1])),d.more[1].rows);
ok('commission history has invoice numbers',d.more[2].rows.length>0&&d.more[2].rows.every(r=>/^INV-(PUR|COM|CADJ)/.test(r[1])),d.more[2].rows);
ok('payments total',d.more[1].rows.reduce((a,r)=>a+r[4],0)===JSON.parse(await E("JSON.stringify(entsOf('cement').filter(function(t){return t.kind==='payment'&&t.date>=addDays(today(),-59)}).reduce(function(a,t){return a+q(t.amount)},0))")));
// type to search company
d=await R('sup','bash');ok('search company filters',d.rows.length>=1&&d.rows.every(r=>/bash/i.test(r[1]))&&d.more[0].rows.every(r=>/bash/i.test(r[2])),d.rows.map(r=>r[1]));
d=await R('sup','',"Fresh");ok('select company filters',d.rows.length===1&&d.rows[0][1]==='Fresh');
// company-wise party balances
d=await R('cpb','fresh');ok('cpb search company',d.rows.length>0&&d.rows.every(r=>r[0]==='Fresh'),d.rows);
const tf=JSON.parse(await E("JSON.stringify(engParties('cement').reduce(function(a,x){return a+Math.max(0,x.by.Fresh||0)},0))"));ok('cpb Fresh sum = engine',Math.abs(d.rows.reduce((a,r)=>a+r[7],0)-tf)<0.01,[d.rows.reduce((a,r)=>a+r[7],0),tf]);
d=await R('cpb','');ok('cpb all companies',new Set(d.rows.map(r=>r[0])).size>=2);
// party due serially
const pn=await E("wdat('cement').parties[0].n");d=await R('pdue',pn.split(' ')[0]);
const last=d.rows.filter(r=>/^Total for/.test(r[0])).map(r=>r[8]);const exp=JSON.parse(await E("JSON.stringify(engParties('cement').filter(function(x){return x.p.n.toLowerCase().indexOf('"+pn.split(' ')[0].toLowerCase()+"')>=0}).map(function(x){return x.total}))"));
ok('pdue final due matches engine',JSON.stringify(last.sort())===JSON.stringify(exp.sort()),[last,exp]);
const body=d.rows.filter(r=>/^\d|^[0-9]+ [A-Z]/.test(r[0])&&r[3]);ok('pdue has serial rows with invoice',d.rows.some(r=>/^INV-SALE/.test(r[1])),d.rows.slice(0,6));
// run balance consistent
let okRun=true;let prev=null;d.rows.forEach(r=>{if(/^§§/.test(r[0])){prev=null;return}if(/^Due before/.test(r[0])){prev=r[8];return}if(/^Total for|^$/.test(r[0]))return;if(prev!==null){const exp=Math.round((prev+(+r[6]||0)-(+r[7]||0))*100)/100;if(Math.abs(exp-r[8])>0.01)okRun=false;prev=r[8]}});ok('running due consistent',okRun);
d=await R('pdue','Fresh');ok('pdue company search',d.rows.length>0&&d.rows.filter(r=>r[2]&&r[2]!=='').every(r=>r[2]==='Fresh'),d.rows.slice(0,5));
// UI render
await E("S.wing='cement';S.tab='rep';S.hp='custom';S.rbm='comp';S.rbg='sup';S.rbq='';S.rbgs=1;render()");
const t=await p.evaluate(()=>document.body.innerText);ok('UI shows supplier report chip',/Supplier report: purchases, payments, commission/.test(t));ok('UI table',/Commission history/i.test(t));
console.log('pass/fail',f,errs);await b.close()})()
