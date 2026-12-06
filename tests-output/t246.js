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


await E("S.user.role='admin';S.payAcct=freeAccts()[0].id");
await E("S.hrmSec='adv';S.tab='hrm';S.wing='ho';render()");
await p.locator('.pk:has(#ad-e) .pk-in').fill('sal');await p.waitForSelector('#pklist [data-i="0"]');
const lst=await p.evaluate(()=>document.querySelector('#pklist').innerText);ok('suggestion shows name with wing',/Salma Begum/.test(lst)&&/LPG/.test(lst)&&/Operator/.test(lst),lst);
await p.keyboard.press('Escape');
// early salary via picker
await E("S.hrmSec='early';render()");await pick('er-e','karim');await p.fill('#er-a','1000');await p.click('[data-act=hrearly]');
ok('early salary posted via picker',await E("payList().filter(function(t){return t.pay.early&&t.pay.emp==='e1'}).length")===1);
// adjustment via picker
await E("S.hrmSec='adj';render()");await pick('aj-e','rahim');await p.fill('#aj-a','500');await p.click('[data-act=hradj]');
ok('adjustment via picker',await E("hradj().filter(function(a){return a.emp==='e2'&&a.amount===500}).length")===1);
// error when nothing chosen
await p.fill('#aj-a','100');await p.click('[data-act=hradj]');ok('asks to choose employee',/Choose an employee/.test(await p.evaluate(()=>document.querySelector('#aj-err').textContent)));
// type-to-search by wing name
await E("S.hrmSec='ot';S.otK='emp';render()");await p.locator('.pk:has(#ot-e) .pk-in').fill('cement');await p.waitForSelector('#pklist [data-i="0"]');ok('search matches wing name too',/Karim|Rahim|Staff/.test(await p.evaluate(()=>document.querySelector('#pklist').innerText)));
console.log('pass/fail',f,errs);await b.close()})()
