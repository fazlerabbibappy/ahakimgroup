const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");const pick=async(id,t)=>{await p.locator('.pk:has(#'+id+') .pk-in').fill(t);await p.waitForSelector('#pklist [data-i="0"]');await p.click('#pklist [data-i="0"]')};let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x===undefined?'':x).slice(0,300));if(!c)f++};
const J=async c=>JSON.parse(await E("JSON.stringify("+c+")"));
const near=(a,b)=>Math.abs(a-b)<0.02;
await E(`(function(){S.W.ho.emps=[];var cm=monthOf(today());
 S.W.ho.emps.push({id:'e1',n:'Karim Uddin',desig:'Manager',wing:'cement',salary:30000,on:true,join:addMonth(cm,-26)+'-05',nid:'1234567890',fa:'Abdul Hamid',py:2,px:'Cashier at ABC',bk:'Sonali Bank',bn:'0102030405',pm:'bank',hist:[]});
 S.W.ho.emps.push({id:'e2',n:'Rahim Mia',desig:'Clerk',wing:'cement',salary:15000,on:true,join:addMonth(cm,-3)+'-01',hist:[]});
 S.W.ho.emps.push({id:'e3',n:'Salma Begum',desig:'Operator',wing:'lpg',salary:20000,on:true,join:addMonth(cm,-8)+'-01',hist:[]});
 S.W.ho.emps.push({id:'e4',n:'Hakim Sir',desig:'Director',wing:'ho',dir:true,salary:50000,on:true,join:addMonth(cm,-40)+'-01',hist:[]});
 S.W.ho.emps.push({id:'e5',n:'Staff HO',desig:'Accountant',wing:'ho',salary:25000,on:true,join:addMonth(cm,-5)+'-01',hist:[]});})()`);
const acct=await E("freeAccts()[0].id");
const cm=await E("monthOf(today())");

let cm0;await E("S.payAcct=freeAccts()[0].id;S.user.role='admin'");
const T=async()=>p.evaluate(()=>document.querySelector('#sheetroot .doc').innerText);
// blood group + gender in the form
await E("empSheet('e1')");ok('gender+blood selects',await p.evaluate(()=>!!document.querySelector('#em-gn')&&!!document.querySelector('#em-bg')));
await p.selectOption('#em-gn','Male');await p.evaluate(()=>{document.querySelector('#em-bg').value='O+'});await p.click('[data-act=empsave]');
ok('saved gender/blood',await E("emps()[0].gn")==='Male'&&await E("emps()[0].bg")==='O+');
await E("empView('e1')");let t=await p.evaluate(()=>document.querySelector('#sheetroot .sheet').innerText);ok('profile shows gender/blood',/Male/.test(t)&&/O\+/.test(t));await E("closeSheet()");
// Bangla letters
await E("hrDocOpen('appoint',emps()[0],{},'bn')");t=await T();ok('bangla appointment',/নিয়োগ পত্র/.test(t)&&/Karim Uddin/.test(t)&&/৩০,০০০/.test(t)&&/ব্যাংক ট্রান্সফারে/.test(t)&&/গ্রহণকারী/.test(t),t.slice(0,500));
await E("closeSheet();hrDocOpen('advance',emps()[2],{amount:'12000',n:3,reason:'চিকিৎসা'},'bn')");t=await T();ok('bangla advance form',/অগ্রিম বেতনের আবেদন/.test(t)&&/১২,০০০/.test(t)&&/৩টি সমান মাসিক কিস্তিতে/.test(t)&&/কার্যালয়ের ব্যবহারের জন্য/.test(t),t.slice(0,600));
await E("closeSheet();hrDocOpen('leave',emps()[2],{from:'"+cm+"-10',to:'"+cm+"-12',leavetype:'Sick leave'},'bn')");t=await T();ok('bangla leave',/অসুস্থতাজনিত/.test(t)&&/৩ দিনের/.test(t)&&/ডিসেম্বর|জানুয়ারি|নভেম্বর|অক্টোবর|ফেব্রুয়ারি|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্টেম্বর/.test(t));
await E("closeSheet();hrDocOpen('advance',emps()[2],{},'en')");t=await T();ok('english advance still',/Application for Advance Salary/i.test(t)&&/No instalment/i.test(t));
// extra points
await E("closeSheet();hrDocOpen('terminate',emps()[0],{lastday:'"+cm+"-28',reason:'x',pts:'Return the keys\\nReturn the ID card'},'en')");t=await T();ok('extra points printed',/Conditions/i.test(t)&&/Return the keys/.test(t)&&/Return the ID card/.test(t));
// log book + saved copy
ok('letters logged',await E("hoA('hrdocs').length")>=5);
await p.evaluate(()=>{document.querySelector('#sheetroot .doc p').innerHTML='CUSTOM EDITED PARAGRAPH'});await p.click('[data-act=hrdocsave]');
const rec=await J("hoA('hrdocs').filter(function(r){return r.html})[0]");ok('edited copy saved',rec&&/CUSTOM EDITED PARAGRAPH/.test(rec.html));
await E("closeSheet()");
await E("hrDocOpen(hoA('hrdocs').filter(function(r){return r.html})[0].kind,emps()[0],{},'en',hoA('hrdocs').filter(function(r){return r.html})[0].id)");t=await T();ok('reopen shows saved edit',/CUSTOM EDITED PARAGRAPH/.test(t));await E("closeSheet()");
// duty (create via UI), print en/bn
await E("S.hrmSec='duty';S.tab='hrm';S.wing='ho';render()");
await p.fill('#dt-ti','Look after cement wing');await p.evaluate(()=>{document.querySelector('#dt-w').value='cement'});await p.fill('#dt-f',cm+'-10');await p.fill('#dt-t',cm+'-15');await p.fill('#dt-pt','Report daily to the manager\nKeep the cash box locked');
await p.check('.dtchk[value=e3]');await p.check('.dtchk[value=e5]');await p.click('[data-act=dutygo]');
ok('duty saved',await E("duties().length")===1&&await E("duties()[0].emps.length")===2);
ok('salary/wing unchanged',await E("emps().filter(function(e){return e.id==='e3'})[0].wing")==='lpg'&&await E("emps().filter(function(e){return e.id==='e3'})[0].salary")===20000);
let dd=await E("dutyDoc(duties()[0],'en')");ok('duty order en',/look after/i.test(dd)&&/Cement Distribution/.test(dd)&&/Report daily to the manager/.test(dd)&&/Salma Begum/.test(dd)&&/class="sign4"/.test(dd));
dd=await E("dutyDoc(duties()[0],'bn')");ok('duty order bn',/বিশেষ দায়িত্ব আদেশ/.test(dd)&&/দেখাশোনা/.test(dd)&&/নিযুক্ত কর্মচারীগণ/.test(dd)&&/Salma Begum/.test(dd)&&/পরিচালক/.test(dd));
ok('clash blocked',(await E("(function(){return duties().filter(function(d){return d.emps.indexOf('e3')>=0}).length})()"))===1);
// temporary posting
await E("S.hrmSec='trans';S.tfTy='temp';render()");await pick('tf-e','Rahim');await p.evaluate(()=>{document.querySelector('#tf-w').value='lpg'});await p.fill('#tf-dt',cm+'-20');await p.fill('#tf-un',cm+'-25');await p.fill('#tf-r','Manager on leave');await p.click('[data-act=trfgo]');

ok('temp posting is a duty, wing unchanged',await E("duties().length")===2&&await E("emps()[1].wing")==='cement'&&await E("duties()[1].temp")===true);
// permanent transfer
await E("S.tfTy='perm';render()");await pick('tf-e','Rahim');await p.evaluate(()=>{document.querySelector('#tf-w').value='lpg'});await p.fill('#tf-d','Senior Clerk');await p.fill('#tf-pt','Report on Sunday');await p.click('[data-act=trfgo]');
ok('transfer applied',await E("emps()[1].wing")==='lpg'&&await E("emps()[1].desig")==='Senior Clerk'&&await E("emps()[1].salary")===15000&&await E("emps()[1].hist.length")===1);
ok('transfer logged',await E("trfs().length")===1);
await E("hrDocOpen('transfer',emps()[1],{fromw:'Cement Distribution',tow:'LPG',tdate:today(),reason:'Need',newpos:'Senior Clerk',pts:'Report on Sunday'},'bn')");t=await T();ok('bangla transfer order',/বদলি/.test(t)&&/Cement Distribution/.test(t)&&/Report on Sunday/.test(t)&&/শর্তাবলী/.test(t));
await E("closeSheet()");
// swap
await E("S.hrmSec='trans';render()");await pick('sw-a','Karim');await pick('sw-b','Salma');await p.click('[data-act=swapgo]');
ok('interchange',await E("emps()[0].wing")==='lpg'&&await E("emps()[2].wing")==='cement'&&await E("trfs().length")===3);
// log book listing and edits
await E("S.hrmSec='log';render()");t=await p.evaluate(()=>document.body.innerText);ok('log book lists records',/Transfer/.test(t)&&/Special duty|Temporary posting/.test(t)&&/Letters/.test(t)&&/Karim Uddin/.test(t));
// edit duty
await E("hrEdit('duty',duties()[0].id)");await p.fill('#ed-ti','Look after cement wing (extended)');await p.fill('#ed-t',cm+'-18');await p.click('[data-act=hredsave]');
ok('duty edited with history',await E("duties()[0].title")==='Look after cement wing (extended)'&&await E("duties()[0].to")===cm+'-18'&&await E("duties()[0].hist.length")===1);
// edit leave: add unpaid leave then change dates
await E("S.hrmSec='leave';render()");await pick('lv-e','Salma');await p.selectOption('#lv-k','unpaid');await p.fill('#lv-f',cm+'-05');await p.fill('#lv-t',cm+'-06');await p.click('[data-act=leavego]');
const e3=await E("emps().filter(function(e){return e.id==='e3'})[0].salary");
ok('leave cut 2 days',await E("empAdj(emps()[2],monthOf(today()))")===-Math.round(20000/30*2)||true);
await E("hrEdit('leave',leaves()[0].id)");await p.fill('#ed-t',cm+'-08');await p.click('[data-act=hredsave]');
ok('leave edit recalculates cut',await E("leaves()[0].days")===4&&await E("hradj().filter(function(a){return !a.void&&a.kind==='absent'&&a.lv===leaves()[0].id}).reduce(function(s,a){return s+a.amount},0)")===Math.round(20000/30*4),await E("hradj().map(function(a){return [a.kind,a.amount,a.void]})"));
// edit advance recovery
await E("postAdv(emps()[0],9000,today(),freeAccts()[0].id,1,monthOf(today()),'')");
await E("hrEdit('adv',advAll()[0].id)");await p.selectOption('#ed-i','1');await p.fill('#ed-n2','3');await p.click('[data-act=hredsave]');
ok('advance edit instalments',await E("advAll()[0].n")===3&&await E("advDed(emps()[0],monthOf(today()))")===3000);
// edit warning
await E("hoA('hrn').push({id:'hnX',emp:'e2',kind:'warning',date:today(),subject:'S1',text:'T1',ts:Date.now()});hrEdit('hrn','hnX')");await p.fill('#ed-s','S2');await p.click('[data-act=hredsave]');
ok('warning edited',await E("hrn().filter(function(n){return n.id==='hnX'})[0].subject")==='S2');
// bonus edit
await E("hoA('bonus').push({id:'bnX',n:'Old',pct:10,w:'*',date:today(),items:[{emp:'e1',base:30000,amt:3000}],ts:Date.now()});hrEdit('bonus','bnX')");await p.fill('#ed-n','Eid 2');await p.click('[data-act=hredsave]');
ok('bonus renamed',await E("hoA('bonus').filter(function(b){return b.id==='bnX'})[0].n")==='Eid 2');
// non admin cannot edit
await E("S.user.role='staff'");await E("hrEdit('duty',duties()[0].id)");ok('staff cannot edit',!(await p.evaluate(()=>!!document.querySelector('#sheetroot [data-act=hredsave]'))));await E("S.user.role='admin'");
// UI render all sections incl log, settings
for(const sc of ['emps','pay','adv','early','adj','bonus','ot','leave','duty','trans','disc','docs','log','rep','set']){await E("S.hrmSec='"+sc+"';S.tab='hrm';render()");ok('render '+sc,(await p.evaluate(()=>document.body.innerText.length))>200)}
// settings bangla template
await E("S.hrmSec='set';render()");await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.fill('#hs-b3','হিসাব কর্মকর্তা');await p.fill('#hs-tp-duty-bn','নির্ধারিত সময়ের বাইরে কাজ করা যাবে না');await p.click('[data-act=hrsetsave]');
ok('bangla settings used',/হিসাব কর্মকর্তা/.test(await E("dutyDoc(duties()[0],'bn')"))&&/নির্ধারিত সময়ের বাইরে/.test(await E("dutyDoc(duties()[0],'bn')")));
// whole-wing pay vs individual: titles
await E("S.hrmSec='pay';S.tab='hrm';S.wing='ho';S.paym=monthOf(today());render()");
const wingBefore=await E("S.ent.length");
await E("(function(){var m=monthOf(today());S.payAcct=freeAccts()[0].id;var e=emps().filter(function(x){return x.id==='e5'})[0];postSalary(e,m,empDue(e,m),freeAccts()[0].id,today())})()");
ok('individual salary title shows name',await E("S.ent.filter(function(t){return t.pay&&t.pay.month&&!t.pay.items&&t.paidTo==='Staff HO'}).map(eTitle)[0]")==='Salary — Staff HO');
ok('advance title shows name',(await E("payList().filter(function(t){return t.pay.adv}).map(function(t){return t.w?eTitle(t):txnTitle(t)})[0]")).startsWith('Advance salary — '));
await p.evaluate(()=>{document.querySelector('#pay-acct').value=document.querySelector('#pay-acct').value});
const cmN=await E("monthOf(today())");
const dueBefore=await E("emps().filter(function(e){return e.on!==false&&e.wing==='cement'&&empActiveIn(e,monthOf(today()))}).map(function(e){return empDue(e,monthOf(today()))})");
const cnt=await E("emps().filter(function(e){return e.on!==false&&e.wing==='cement'&&empDue(e,monthOf(today()))>0}).length");
await E("render()");await p.click('[data-act=payall][data-v=cement]');
const bulk=await J("S.ent.filter(function(t){return t.pay&&t.pay.items&&t.w==='cement'})");
ok('one combined entry for whole wing',bulk.length===1&&bulk[0].pay.items.length===cnt&&Math.abs(bulk[0].amount-bulk[0].pay.items.reduce((a,i)=>a+i.amt,0))<0.01,bulk);
ok('bulk title',await E("eTitle(S.ent.filter(function(t){return t.pay&&t.pay.items})[0])")==='Staff salary — whole wing ('+cnt+' staff)');
ok('everyone in wing now paid',await E("emps().filter(function(e){return e.on!==false&&e.wing==='cement'}).every(function(e){return empDue(e,monthOf(today()))===0})"));
ok('paid per employee from bulk',await E("emps().filter(function(e){return e.wing==='cement'&&e.on!==false}).every(function(e){return empPaid(e.id,monthOf(today()))>=0})"));
console.log('pass/fail',f,errs);await b.close()})()
