const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");await E("readE=function(){if(!E)return;$$('#sheetroot [data-e]').forEach(function(el){E[el.dataset.e]=el.value});$$('#sheetroot [data-et]').forEach(function(el){E[el.dataset.et]=el.checked});$$('#sheetroot [data-er]').forEach(function(el){var r=E[el.dataset.er][+el.dataset.i];if(r)r[el.dataset.k]=el.value})}");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
const body=()=>p.evaluate(()=>document.body.innerText);
const co=await E("wdat('cement').cos[0].n");ok('cement company exists',!!co,co);
await E("S.wing='ho';S.tab='settings';render()");
await E("repBulkSheet()");await p.selectOption('#rb-c',co);await p.fill('#rb-n','Rafiq\nKarim\nSumon\nJalal\nMasud');await p.fill('#rb-p','rep1234');await p.click('[data-act=repbulksave]');await p.waitForTimeout(300);
ok('5 reps created',await E("S.users.filter(function(u){return u.role==='rep'&&u.co==='"+co+"'}).length")===5);
await E("repUserSheet('')");await p.fill('#ru-n','Rafiq');await p.fill('#ru-p','abcd');await p.click('[data-act=repusersave]');await p.waitForTimeout(150);
ok('duplicate name refused',await E("S.users.filter(function(u){return u.name==='Rafiq'}).length")===1);await E("closeSheet()");
const asRep=n=>E("S.user=uref(S.users.filter(function(u){return u.name==='"+n+"'})[0]);S.wing=null;render()");
const asAdmin=()=>E("S.user=uref(S.users.filter(function(u){return u.role==='admin'})[0]);S.wing='ho';S.tab='hqs';render()");
await asRep('Rafiq');await p.waitForTimeout(200);
let t=await body();
ok('rep page',/Sales representative/.test(t)&&/\+ Sales order/.test(t)&&/\+ Payment received/.test(t)&&/\+ New party/.test(t)&&/Party balance/.test(t)&&/Cement sold/.test(t),t.slice(0,400));
ok('rep cannot open wings',await E("!wingOK('cement')&&!wingOK('ho')"));
// new party proposal
await p.click('[data-act=rpnew][data-v=party]');await p.waitForTimeout(150);
await p.fill('#np-n','Test Traders');await p.fill('#np-p','01700000000');await p.fill('#np-o','2500');await p.click('[data-act=rpsubmit]');await p.waitForTimeout(200);
ok('party proposal pending NP-0001',await E("props().length===1&&props()[0].kind==='party'&&props()[0].vno==='NP-0001'&&props()[0].status==='pending'&&props()[0].openAmt===2500"));
ok('party not created yet',await E("!wdat('cement').parties.some(function(x){return x.n==='Test Traders'})"));
// sale form: cannot pick pending party, no fund, no walk-in
await p.click('[data-act=rpnew][data-v=order]');await p.waitForTimeout(200);
let sh=await p.evaluate(()=>document.querySelector('#sheetroot').innerText);
ok('sales form is the real one in proposal mode',/needs approval/i.test(sh)&&/Items sold/.test(sh)&&/Cash received/.test(sh)&&/Send for approval/.test(sh),sh.slice(0,300));
ok('no fund trace option',await p.locator('#sheetroot [data-e=fund]').count()===0&&!/Fund trace/i.test(sh));
ok('walk-in customer available',/Walk-in/i.test(sh));
ok('pending party not selectable',await E("!Object.keys(PKL).some(function(k){return PKL[k].items.some(function(x){return x.n==='Test Traders'})})"));
ok('no new item option',await p.locator('#sheetroot option[value=__new]').count()===0);
await E("closeSheet();E=null");
// admin approves the party
await asAdmin();await p.waitForTimeout(200);
await p.locator('[data-act=propok]').first().click();await p.waitForTimeout(250);
ok('party created with opening balance',await E("(function(){var x=wdat('cement').parties.filter(function(y){return y.n==='Test Traders'})[0];return !!x&&engParties('cement').filter(function(r){return r.p.id===x.id})[0].total===2500})()"));
const pid=await E("wdat('cement').parties.filter(function(y){return y.n==='Test Traders'})[0].id");
// rep: balance search
await asRep('Rafiq');await p.fill('#rp-pq','test trad');await p.waitForTimeout(200);t=await body();
ok('party balance search shows balance',/Test Traders/.test(t)&&/2,?500/.test(t),t.slice(0,200));
// order through the real form
async function fillOrder(q,pr,paid){
  await p.click('[data-act=rpnew][data-v=order]');await p.waitForTimeout(200);
  await p.evaluate(id=>{var h=document.querySelector('#sheetroot [data-e=party]');h.value=id;h.dispatchEvent(new Event('change',{bubbles:true}))},pid);await p.waitForTimeout(150);
  await p.locator('#sheetroot [data-er=lines][data-i="0"][data-k=q]').fill(q);await p.locator('#sheetroot [data-er=lines][data-i="0"][data-k=p]').fill(pr);
  if(paid!=null)await p.locator('#e-paid').fill(paid);
  await p.click('[data-act=esave]');await p.waitForTimeout(250)}
await fillOrder('10','500','1000');
ok('order proposal SO-0001 pending',await E("props().filter(function(x){return x.vno==='SO-0001'&&x.status==='pending'&&x.lines.length===1&&x.paid===1000&&x.party==='"+pid+"'}).length===1"),await E("JSON.stringify(props().map(function(x){return x.vno}))"));
ok('no entry yet',await E("S.ent.filter(function(x){return x.repBy}).length===0"));
// edit pending order
const so1=await E("props().filter(function(x){return x.vno==='SO-0001'})[0].id");
await p.click('[data-act=rpedit][data-v="'+so1+'"]');await p.waitForTimeout(200);await p.locator('#sheetroot [data-er=lines][data-i="0"][data-k=q]').fill('12');await p.click('[data-act=esave]');await p.waitForTimeout(250);
ok('edit kept voucher + history',await E("(function(){var x=props().filter(function(y){return y.vno==='SO-0001'})[0];return x.lines[0].q===12&&x.hist.length===2&&x.hist[1].act==='edited'&&x.hist[1].by==='Rafiq'})()"));
// payment proposal through receipt form
await p.click('[data-act=rpnew][data-v=pay]');await p.waitForTimeout(200);
sh=await p.evaluate(()=>document.querySelector('#sheetroot').innerText);ok('payment form no fund',await p.locator('#sheetroot [data-e=fund]').count()===0&&/needs approval/i.test(sh),sh.slice(0,200));
await p.evaluate(id=>{var h=document.querySelector('#sheetroot [data-e=party]');h.value=id;h.dispatchEvent(new Event('change',{bubbles:true}))},pid);await p.waitForTimeout(150);
await p.locator('#sheetroot [data-e=amount]').fill('3000');await p.click('[data-act=esave]');await p.waitForTimeout(250);
ok('payment proposal PR-0001',await E("props().filter(function(x){return x.vno==='PR-0001'&&x.amount===3000&&x.status==='pending'}).length===1"));
await fillOrder('4','510','0');
ok('SO-0002 exists',await E("props().filter(function(x){return x.vno==='SO-0002'}).length===1"));
// admin: approve / reject
await p.click('[data-act=rpnew][data-v=order]');await p.waitForTimeout(200);
await p.locator('#sheetroot [data-er=lines][data-i="0"][data-k=q]').fill('2');await p.locator('#sheetroot [data-er=lines][data-i="0"][data-k=p]').fill('500');await p.locator('#e-paid').fill('1000');await p.click('[data-act=esave]');await p.waitForTimeout(250);
ok('walk-in cash order proposal',await E("props().some(function(x){return x.kind==='order'&&!x.party&&x.paid===1000&&x.status==='pending'})"));
await asAdmin();await p.waitForTimeout(200);t=await body();ok('approval box at top lists all',/SO-0001/.test(t)&&/PR-0001/.test(t)&&/SO-0002/.test(t));
const idOf=v=>E("props().filter(function(x){return x.vno==='"+v+"'})[0].id");
await p.locator('[data-act=propok][data-v="'+await idOf('SO-0001')+'"]').click();await p.waitForTimeout(250);
ok('order approved and posted',await E("props().filter(function(x){return x.vno==='SO-0001'})[0].status==='approved'&&S.ent.some(function(x){return x.kind==='sale'&&x.w==='cement'&&x.inv&&x.no&&x.repBy&&x.repBy.vno==='SO-0001'&&eTotal(x)===6000&&x.paid===1000&&x.party==='"+pid+"'})"));
await p.locator('[data-act=propok][data-v="'+await idOf('PR-0001')+'"]').click();await p.waitForTimeout(250);
ok('payment approved and posted',await E("S.ent.some(function(x){return x.kind==='receipt'&&x.amount===3000&&x.repBy&&x.repBy.vno==='PR-0001'})"));
const wi=await E("props().filter(function(x){return !x.party&&x.kind==='order'})[0].id");await p.locator('[data-act=propok][data-v="'+wi+'"]').click();await p.waitForTimeout(250);
ok('walk-in order posted with no party',await E("S.ent.some(function(x){return x.kind==='sale'&&!x.party&&x.repBy&&eTotal(x)===1000&&x.paid===1000})"));
ok('balance set: 2500+6000-1000-3000=4500',await E("engParties('cement').filter(function(r){return r.p.id==='"+pid+"'})[0].total===4500"));
const id3=await idOf('SO-0002');await p.locator('[data-act=propno][data-v="'+id3+'"]').click();await p.waitForTimeout(150);
await p.click('[data-act=propnogo]');await p.waitForTimeout(100);ok('reason required',await E("props().filter(function(x){return x.vno==='SO-0002'})[0].status==='pending'"));
await p.fill('#pr-c-'+id3,'Rate too low');await p.click('[data-act=propnogo]');await p.waitForTimeout(250);
ok('rejected with cause, no accounting',await E("props().filter(function(x){return x.vno==='SO-0002'})[0].status==='rejected'&&S.ent.filter(function(x){return x.repBy&&x.repBy.vno==='SO-0002'}).length===0"));
ok('history has approver',await E("props().filter(function(x){return x.vno==='SO-0001'})[0].hist.some(function(h){return h.act==='approved'&&h.by==='Admin'})"));
await E("S.isq='SO-0002';render()");await p.waitForTimeout(150);t=await body();ok('rejected searchable',/SO-0002/.test(t)&&/Rate too low/.test(t));
await E("S.isq='SO-0001';render()");await p.waitForTimeout(150);t=await body();ok('approved SO found',/SO-0001/.test(t));await E("S.isq=''");
// rep views
await asRep('Rafiq');await p.waitForTimeout(250);t=await body();
ok('rep sees rejection reason',/Rate too low/.test(t)&&/Approved/.test(t));
ok('report: bags this month = 14',await E("rpReportHtml('cement','"+co+"').indexOf('>14<')>=0||/14/.test(rpReportHtml('cement','"+co+"'))"),await E("rpReportHtml('cement','"+co+"').slice(0,600)"));
await p.fill('#rp-pq','test trad');await p.waitForTimeout(200);t=await body();ok('rep sees updated balance 4,500',/4,?500/.test(t));
ok('rejected cannot be edited',await E("(function(){var u=S.user;rpEdit(props().filter(function(x){return x.vno==='SO-0002'})[0].id);var r=!E||!E.prop;E=null;return r})()"));
await asRep('Karim');await p.waitForTimeout(150);t=await body();ok('other rep sees none of Rafiq',!/SO-0001/.test(t)&&!/Rate too low/.test(t));
// all-companies rep sees all-company data
await E("S.users.filter(function(u){return u.name==='Sumon'})[0].perm={co:'',w:'cement'};S.users.filter(function(u){return u.name==='Sumon'})[0].co=''");await asRep('Sumon');await p.waitForTimeout(150);t=await body();ok('all-company rep sees all companies',/all companies/i.test(t));
// non-permitted staff
await E("S.user=uref({id:'x1',name:'Staff1',role:'staff',perm:{sale:1}});S.wing=null;render()");
ok('staff without permission blocked',await E("(function(){var x={id:'q',status:'pending',kind:'pay',w:'cement',vno:'PR-9',amount:1,rep:{}};S.props.push(x);propApprove('q');return x.status==='pending'})()"));
await asAdmin();await E("openAdminPop()");await p.waitForTimeout(150);t=await p.evaluate(()=>document.querySelector('[aria-label="Admin control"]').innerText);ok('admin popup lists reps',/Rafiq/.test(t)&&/Sales rep/.test(t));await E("closeSheet()");
await E("repSeed10()");await p.waitForTimeout(300);ok('10 SR created',await E("S.users.filter(function(u){return /^SR-\\d\\d$/.test(u.name)&&u.role==='rep'}).length")===10);
console.log('pass/fail',f,errs);await b.close()})()
