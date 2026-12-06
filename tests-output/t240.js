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
const acct=await E("freeAccts()[0].id");console.log('acct',acct);
const cm=await E("monthOf(today())");
// advance, no installment
await E("S.payAcct=freeAccts()[0].id");
await E("postAdv(emps()[1],6000,today(),freeAccts()[0].id,1,monthOf(today()),'test')");
ok('advance posted as expense',await E("payList().filter(function(t){return t.pay.adv}).length")===1);
ok('deduct in month',await E("advDed(emps()[1],monthOf(today()))")===6000);
ok('net reduced',await E("empNet(emps()[1],monthOf(today()))")===9000);
ok('no deduction next month',await E("advDed(emps()[1],addMonth(monthOf(today()),1))")===0);
// instalment 10000 over 3 months, from this month
await E("postAdv(emps()[0],10000,today(),freeAccts()[0].id,3,monthOf(today()),'')");
const sc=await J("advSched(advAll().filter(function(a){return a.emp==='e1'})[0])");ok('schedule 3 parts',sc.length===3&&near(sc[0].amt,3333.33)&&near(sc[2].amt,3333.34)&&near(sc.reduce((a,x)=>a+x.amt,0),10000),sc);
ok('outstanding after this month',near(await E("advOut(emps()[0],monthOf(today()))"),6666.67));
ok('net m+1',near(await E("empNet(emps()[0],addMonth(monthOf(today()),1))"),30000-3333.33));
ok('advance expense booked to wing cement',await E("S.ent.filter(function(t){return t.pay&&t.pay.adv&&t.w==='cement'}).length")===2);
// salary sheet doc
let d=await E("salaryDoc('*',monthOf(today()))");
ok('salary doc has page breaks per wing',(d.match(/class="pgb"/g)||[]).length>=3,(d.match(/class="pgb"/g)||[]).length);
ok('4 signatures each page',(d.match(/class="sign4"/g)||[]).length===(d.match(/<table>/g)||[]).length,[(d.match(/class="sign4"/g)||[]).length,(d.match(/<table>/g)||[]).length]);
ok('signature titles',/General Manager/.test(d)&&/Managing Director/.test(d)&&/>Director</.test(d)&&/>Manager</.test(d));
ok('advance shown on sheet',/Advance .*taken/.test(d)&&/instalment 1 of 3/.test(d));
ok('directors separate',/Directors/.test(d));
let dd=await E("salaryDoc('dir',monthOf(today()))");ok('directors sheet only director',/Hakim Sir/.test(dd)&&!/Karim/.test(dd));
let dw=await E("salaryDoc('cement',monthOf(today()))");ok('single wing sheet',/Karim/.test(dw)&&!/Salma/.test(dw)&&(dw.match(/class="sign4"/g)||[]).length===1);
ok('wing totals box + all wings aside',(d.match(/class="totbox"/g)||[]).length>=4&&/all wings together/.test(d)&&/Total net salary/.test(d));
ok('single wing: no all-wings box',!/all wings together/.test(dw)&&/Total net salary/.test(dw));
// pay all due for cement uses net
await E("(function(){var ac=freeAccts()[0].id;emps().filter(function(e){return e.id==='e1'||e.id==='e2'}).forEach(function(e){postSalary(e,monthOf(today()),empDue(e,monthOf(today())),ac,today())})})()");
ok('due zero after pay',await E("empDue(emps()[0],monthOf(today()))")===0&&await E("empDue(emps()[1],monthOf(today()))")===0);
ok('paid = net',near(await E("empPaid('e1',monthOf(today()))"),30000-3333.33));
// bonus
await E("S.user.role='admin'");
await E("document.body.insertAdjacentHTML('beforeend','<div id=tmpf></div>')");
await E("S.hrmSec='bonus';S.wing='ho';S.tab='hrm';render()");
await p.fill('#bn-n','Eid bonus');await p.fill('#bn-p','50');await p.click('[data-act=bonusgo]');
const bn=await J("hoA('bonus')[0]");ok('bonus sheet',bn&&bn.items.length===5&&bn.items.find(i=>i.emp==='e1').amt===15000&&bn.pct===50,bn);
let bd=await E("bonusDoc(hoA('bonus')[0])");ok('bonus doc pages + signatures',/Eid bonus/.test(bd)&&(bd.match(/class="sign4"/g)||[]).length>=3&&/Bonus amount/.test(bd));
await E("S.payAcct=freeAccts()[0].id;render()");await p.click('[data-act=bonuspay]');
ok('bonus paid',near(await E("sum(hoA('bonus')[0].items,function(i){return bonPaid(hoA('bonus')[0],i.emp)})"),sum=15000+7500+10000+25000+12500),0);
ok('bonus not in salary paid',near(await E("empPaid('e3',monthOf(today()))"),0));
ok('bonus expense booked to ho for director',await E("S.ent.filter(function(t){return t.pay&&t.pay.bonus&&t.w==='ho'}).length")===2);
// overtime
const before=await E("S.ent.length+S.txns.length");
let sp=await J("otSplit(10000,'pay')");const tot=sp.reduce((a,x)=>a+x.amt,0);ok('ot split sums',near(tot,10000)&&sp.length===3&&!sp.find(x=>x.g==='dir'),sp);
await E("S.hrmSec='ot';S.otK='all';render()");await p.fill('#ot-a','9000');await p.selectOption('#ot-s','equal');await p.click('[data-act=otgo]');
ok('ot all wings entries',await E("otAll().length")===3&&near(await E("sum(otAll(),function(t){return q(t.amount)})"),9000),await E("otAll().map(function(t){return t.w+':'+t.amount})"));
await E("S.otK='wing';render()");await p.fill('#ot-a','1000');await p.evaluate(()=>{document.querySelector('#ot-w').value='cement'});await p.click('[data-act=otgo]');
ok('ot wing booked',await E("otAll().filter(function(t){return t.w==='cement'&&t.amount===1000}).length")===1);
await E("S.otK='emp';render()");await pick('ot-e','karim');await p.fill('#ot-a','500');await p.click('[data-act=otgo]');
ok('ot employee',await E("otAll().filter(function(t){return t.pay.emp==='e1'}).length")===1&&await E("otAll().filter(function(t){return t.pay.emp==='e1'})[0].w")==='cement');
// leave
await E("S.hrmSec='leave';render()");await pick('lv-e','Rahim');await p.selectOption('#lv-k','unpaid');await p.fill('#lv-f',cm+'-05');await p.fill('#lv-t',cm+'-07');await p.click('[data-act=leavego]');
ok('unpaid leave cut',await E("leaves().length")===1&&await E("adjOf(emps()[1],monthOf(today())).filter(function(a){return a.kind==='absent'}).length")===1&&await E("adjOf(emps()[1],monthOf(today()))[0].amount")===1500);
// warning
await E("S.hrmSec='disc';render()");await pick('dw-e','Rahim');await p.fill('#dw-s','Late arrival');await p.fill('#dw-x','Late five days');await p.click('[data-act=discgo]');
ok('warning saved',await E("hrn().length")===1);
await pick('dw-e','Rahim');await p.selectOption('#dw-k','complaint');await p.fill('#dw-s','Rude to customer');await p.click('[data-act=discgo]');ok('complaint saved',await E("hrn().length")===2);
await E("hrDocOpen('warning',emps()[1],{subject:'Late arrival',details:'Late five days'})");
let t=await p.evaluate(()=>document.querySelector('#sheetroot .doc').innerText);ok('warning letter filled',/Rahim Mia/.test(t)&&/Late five days/.test(t)&&/formal warning/.test(t));
ok('doc editable',await p.evaluate(()=>document.querySelector('#sheetroot .doc').getAttribute('contenteditable'))==='true');
// editing then print uses edited text
await p.evaluate(()=>{var d=document.querySelector('#sheetroot .doc');d.querySelector('p').innerHTML='EDITED TEXT HERE'});ok('edited reaches doc',(await E("docNow()")).indexOf('EDITED TEXT HERE')>=0);
await E("closeSheet()");
// application forms
await E("hrDocOpen('advance',emps()[2],{amount:'12000',n:3,reason:'Medical'})");t=await p.evaluate(()=>document.querySelector('#sheetroot .doc').innerText);
ok('advance form with instalments',/12,000/.test(t)&&/3 equal monthly instalments of ৳ 4,000/.test(t)&&/FOR OFFICE USE ONLY/i.test(t)&&/Salma Begum/.test(t),t.slice(0,600));
await E("closeSheet();hrDocOpen('advance',emps()[2],{})");t=await p.evaluate(()=>document.querySelector('#sheetroot .doc').innerText);ok('advance form default no instalment',/No instalment/.test(t));
await E("closeSheet();hrDocOpen('leave',emps()[2],{from:'"+cm+"-10',to:'"+cm+"-12',reason:'Family'})");t=await p.evaluate(()=>document.querySelector('#sheetroot .doc').innerText);ok('leave form',/3 day/.test(t)&&/Family/.test(t));
await E("closeSheet();hrDocOpen('appoint',emps()[0],{})");t=await p.evaluate(()=>document.querySelector('#sheetroot .doc').innerText);ok('appointment letter',/Karim Uddin/.test(t)&&/Manager/.test(t)&&/30,000/.test(t));
await E("closeSheet();hrDocOpen('terminate',emps()[0],{lastday:'"+cm+"-28',reason:'Resigned'})");t=await p.evaluate(()=>document.querySelector('#sheetroot .doc').innerText);ok('termination letter',/Resigned/.test(t)&&/6,666\.67/.test(t));
await E("closeSheet()");
// settings edit
await E("S.hrmSec='set';render()");await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.fill('#hs-s3','Accounts Officer');await p.fill('#hs-tb-terminate-en','Dear {name}, you are terminated from {lastday}.');await p.click('[data-act=hrsetsave]');
ok('settings saved',await E("sigTitles().indexOf('Accounts Officer')")===3&&/Accounts Officer/.test(await E("salaryDoc('cement',monthOf(today()))")));
await E("hrDocOpen('terminate',emps()[0],{lastday:'"+cm+"-28'})");t=await p.evaluate(()=>document.querySelector('#sheetroot .doc').innerText);ok('custom template used',/you are terminated from/.test(t));await E("closeSheet()");
// employee profile + report
await E("empView('e1')");t=await p.evaluate(()=>document.querySelector('#sheetroot .sheet').innerText);
ok('profile experience',/2 years 2 months/.test(t)&&/With this firm/i.test(t),t.slice(0,300));ok('profile father/nid/bank',/Abdul Hamid/.test(t)&&/1234567890/.test(t)&&/Sonali Bank/.test(t)&&/0102030405/.test(t));
ok('total experience',/Total experience/i.test(t)&&/4 years 2 months/.test(t),t.match(/Total experience[^\n]*\n[^\n]*/));
ok('advance outstanding stat',/6,666\.67/.test(t));await E("closeSheet()");
let rd=await E("empRepDoc(emps()[1],addMonth(monthOf(today()),-5),monthOf(today()))");ok('report sections',/Leave taken/.test(rd)&&/Late arrival/.test(rd)&&/Rude to customer/.test(rd)&&/Advance/.test(rd)&&/Bonus sheets/.test(rd)&&/Eid bonus/.test(rd));
let rk=await E("empRepDoc(emps()[0],addMonth(monthOf(today()),-5),monthOf(today()))");ok('report overtime',/Overtime allowance paid/.test(rk));
// UI renders of all sections without error
for(const s of ['emps','pay','adv','early','adj','bonus','ot','leave','disc','docs','rep','set']){await E("S.hrmSec='"+s+"';S.tab='hrm';render()");const x=await p.evaluate(()=>document.body.innerText.length);ok('render '+s,x>200)}
await E("S.hrmSec='emps';S.hrmW='dir';render()");t=await p.evaluate(()=>document.body.innerText);ok('directors filter',/Hakim Sir/.test(t)&&!/Karim/.test(t));
await E("S.hrmSec='emps';S.hrmW='*';render()");
// advance via UI form
await E("S.hrmSec='adv';render()");await pick('ad-e','Salma');await p.fill('#ad-a','9000');await p.selectOption('#ad-t','1');await p.fill('#ad-n','3');await p.dispatchEvent('#ad-n','change');
ok('instalment preview',/3 monthly instalments/.test(await p.evaluate(()=>document.querySelector('#ad-prev').textContent)));await p.click('.card [data-act=advgo]');
ok('advance via UI',await E("advAll().filter(function(a){return a.emp==='e3'}).length")===1&&await E("advAll().filter(function(a){return a.emp==='e3'})[0].n")===3);
// accounting check: total salary expense over cement employees equals paid + advances
console.log('pass/fail',f,errs);await b.close()})()
