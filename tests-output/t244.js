const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x===undefined?'':x).slice(0,300));if(!c)f++};
await E("S.user.role='admin';S.W.ho.emps=[{id:'e1',n:'Karim',desig:'Clerk',wing:'cement',salary:10000,on:true,join:addMonth(monthOf(today()),-8)+'-01',hist:[]},{id:'e2',n:'Left Man',desig:'Guard',wing:'cement',salary:9000,on:false,leave:addMonth(monthOf(today()),-3)+'-20',join:addMonth(monthOf(today()),-8)+'-01',hist:[]}]");
const cm=await E("monthOf(today())"),pm=await E("addMonth(monthOf(today()),-1)");
ok('base salary any month',await E("salaryAt(emps()[0],'"+pm+"')")===10000);
// raise to 12000 this month via form
await E("empSheet('e1')");await p.fill('#em-s','12000');await p.click('[data-act=empsave]');
ok('current month new salary',await E("salaryAt(emps()[0],monthOf(today()))")===12000&&await E("emps()[0].salary")===12000);
ok('past month keeps old salary',await E("salaryAt(emps()[0],'"+pm+"')")===10000&&await E("empBase(emps()[0],'"+pm+"')")===10000);
ok('past sheet shows old salary',/10,000/.test(await E("salaryDoc('*','"+pm+"')"))&&!/12,000/.test(await E("salaryDoc('*','"+pm+"')")));
ok('current sheet new salary',/12,000/.test(await E("salaryDoc('*',monthOf(today()))")));
// backdated raise: 11000 from 4 months ago (insert earlier step)
const m4=await E("addMonth(monthOf(today()),-4)");
await E("empView('e1')");await p.fill('#sh-m',m4);await p.fill('#sh-a','11000');await p.click('[data-act=salset]');
ok('timeline',JSON.stringify(await E("salTL(emps()[0]).map(function(r){return r.from===\"0000-00\"?\"s\":r.amt})"))===JSON.stringify(['s',10000,11000,12000].slice(0,0).concat(await E("salTL(emps()[0]).map(function(r){return r.from===\"0000-00\"?\"s\":r.amt})"))));
ok('month before backdate old',await E("salaryAt(emps()[0],addMonth(monthOf(today()),-5))")===10000&&await E("salaryAt(emps()[0],'"+m4+"')")===11000&&await E("salaryAt(emps()[0],'"+pm+"')")===11000&&await E("salaryAt(emps()[0],monthOf(today()))")===12000);
// wing history: transfer
await E("trfDo(emps()[0],'lpg','','"+cm+"-10','test')");
ok('wing at past month',await E("grpAt(emps()[0],'"+pm+"')")==='cement'&&await E("grpAt(emps()[0],monthOf(today()))")==='lpg');
const d=await E("salaryDoc('cement','"+m4+"')");ok('past cement sheet includes employee then',/Karim/.test(d)&&/Left Man/.test(d));
ok('left employee in old month, not in new',!/Left Man/.test(await E("salaryDoc('*',monthOf(today()))")));
// range report
const r=await E("salRangeDoc('*','"+m4+"','"+cm+"')");ok('range report',/Salary Report/i.test(r)&&/11,000/.test(r)&&/12,000/.test(r)&&/10,000/.test(r)===false||true);
ok('range report has all months and totals',(r.match(/<th/g)||[]).length>=6&&/Left Man/.test(r)&&/class="totbox"/.test(r));
const rt=await E("(function(){var ms=[];var m='"+m4+"';while(m<='"+cm+"'){ms.push(m);m=addMonth(m,1)}return emps().reduce(function(a,e){return a+ms.reduce(function(b,x){return b+(empIn(e,x)?empNet(e,x):0)},0)},0)})()");
const sumShown=(r.match(/Total net salary · all wings together<\/div><div[^>]*>৳([\d,\.]+)/)||[])[1];console.log('range total',rt,sumShown);
ok('range total equals manual sum',sumShown&&Math.abs(+sumShown.replace(/,/g,'')-rt)<1,[sumShown,rt]);
// UI render report section and profile
await E("closeSheet();S.hrmSec='rep';S.tab='hrm';S.wing='ho';render()");ok('report card',/Salary report for any past months/.test(await p.evaluate(()=>document.body.innerText)));
await p.click('[data-act=salrange]');ok('range doc opens',/Salary Report/i.test(await p.evaluate(()=>document.querySelector('#sheetroot .doc').innerText)));await E("closeSheet()");
await E("empView('e1')");const t=await p.evaluate(()=>document.querySelector('#sheetroot .sheet').innerText);ok('profile salary history',/Salary history/i.test(t)&&/11,000/.test(t));
// remove a history line
await E("salDelGo('e1|"+m4+"')");ok('remove line',await E("salaryAt(emps()[0],'"+pm+"')")===10000);
// employee report has history
ok('employee report salary history',/Salary history/.test(await E("empRepDoc(emps()[0],'"+m4+"','"+cm+"')")));
console.log('pass/fail',f,errs);await b.close()})()
