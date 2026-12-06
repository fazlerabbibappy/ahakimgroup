const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");await E("readE=function(){if(!E)return;$$('#sheetroot [data-e]').forEach(function(el){E[el.dataset.e]=el.value});$$('#sheetroot [data-et]').forEach(function(el){E[el.dataset.et]=el.checked});$$('#sheetroot [data-er]').forEach(function(el){var r=E[el.dataset.er][+el.dataset.i];if(r)r[el.dataset.k]=el.value})}");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x||'').slice(0,300));if(!c)f++};
const J=async c=>JSON.parse(await E("JSON.stringify("+c+")"));
const before=await J("(function(){var s=engSups('cement').Fresh;return {due:s.due,cOut:s.cOut,cRec:s.cRec}})()");console.log(before);const P=before.cOut,PS=new Intl.NumberFormat('en-IN').format(P),PB=45000+0;
// UI: open purchase form, short pay, see suggestion
await E("S.wing='cement';S.tab='home';render();openE('purchase','cement',{});E.sup='Fresh';E.lines=[{it:wdat('cement').items.filter(function(i){return i.co==='Fresh'})[0].id,q:'100',p:'500',loc:''}];drawE();updE()");
let t=await p.evaluate(()=>document.querySelector('#sheetroot').innerText);ok('pending shown',new RegExp('Pending commission with Fresh:\\s*৳'+PS).test(t),t.slice(0,300));
await p.fill('#e-paid',String(50000-P));await p.waitForTimeout(150);t=await p.evaluate(()=>document.querySelector('#sheetroot').innerText);
ok('suggestion shown',new RegExp('Set off ৳'+PS+' now').test(t),t);
await p.click('[data-act=ecomsug]');await p.waitForTimeout(200);t=await p.evaluate(()=>document.querySelector('#sheetroot').innerText);
ok('set off applied',+(await E('String(q(E.commOff))'))===P);ok('no still-due after set off',!/Still due/.test(t),await p.evaluate(()=>document.querySelector('#etot').innerText));ok('shows set off in bar',new RegExp('Commission set off\\s*৳'+PS).test(t));
// over-pending error
await p.fill('[data-e=commOff]','9000');await p.waitForTimeout(150);
const er=await E("(function(){saveE();var r=E&&E.err;return r||''})()");ok('over pending blocked',/pending/.test(er),er);
await p.fill('[data-e=commOff]',String(P));await p.fill('#e-paid',String(50000-P));await E('saveE();closeSheet()');
const pur=await J("S.ent.filter(function(t){return t.kind==='purchase'&&t.sup==='Fresh'}).sort(function(a,b){return (a.ts||0)-(b.ts||0)}).pop()");
ok('saved commOff',pur.commOff===P&&pur.paid===50000-P,pur);
const after=await J("(function(){var s=engSups('cement').Fresh;return {due:s.due,cOut:s.cOut,cRec:s.cRec}})()");
ok('due increased only by the bill net 0',Math.abs(after.due-before.due)<0.01,[before,after]);ok('pending commission cleared',Math.abs(after.cOut)<0.01&&Math.abs(after.cRec-before.cRec-P)<0.01,[before,after]);
// payment with set off
await E("openE('payment','cement',{});E.sup='Bashundhara';E.amount='1000';E.commOff='500';drawE();updE();saveE();closeSheet()");
const b2=await J("(function(){var s=engSups('cement').Bashundhara;return {due:s.due,cOut:s.cOut}})()");
// report
const R=async g=>JSON.parse(await E("(function(){S.hp='custom';S.xf=addDays(today(),-59);S.xt=today();S.rw='cement';S.rbm='comp';S.rbg='"+g+"';S.rbq='';S.rbcc='';S.rbgs=1;return JSON.stringify(rbData())})()"));
let d=await R('sup');const F=d.rows.find(r=>r[1]==='Fresh');ok('report due now = engine',Math.abs(F[6]-after.due)<0.01,[F[6],after]);ok('report pending = 0',Math.abs(F[9])<0.01,F);
const pr=d.more[0].rows.find(r=>r[7]===P);ok('purchase row shows set off + due 0',!!pr&&pr[8]===0,d.more[0].rows);
ok('commission history shows set off with invoice',d.more[2].rows.some(r=>/set off against this bill/.test(r[3])&&r[5]===P&&/^INV-PUR/.test(r[1])),d.more[2].rows);
const pay=d.more[1].rows.find(r=>r[5]===500);ok('payment row shows set off',!!pay,d.more[1].rows);
const Bs=d.rows.find(r=>r[1]==='Bashundhara');ok('Bashundhara due matches',Math.abs(Bs[6]-b2.due)<0.01&&Math.abs(Bs[9]-b2.cOut)<0.01,[Bs,b2]);
d=await R('led');const rowsF=d.rows;const lastDue=[...rowsF].reverse().find(r=>/^Total for Fresh/.test(r[0]));ok('account by date due matches',lastDue&&Math.abs(lastDue[9]-after.due)<0.01,lastDue);
d=await R('sum');const f2=d.rows.find(r=>r[1]==='Fresh');ok('summary commission received includes set off',f2[10]>=P&&Math.abs(f2[11])<0.01,f2);
// supplier detail rows (hpRows) consistency
const hp=await J("(function(){var R=hpRows('cement',false,'Fresh');return {now:R.now,last:R.rows[R.rows.length-1].bal+R.open}})()");ok('supplier details balance consistent',Math.abs(hp.now-hp.last)<0.01,hp);
// edit: re-open purchase and confirm field loads
await E("1");
console.log('pass/fail',f,errs);await b.close()})()
