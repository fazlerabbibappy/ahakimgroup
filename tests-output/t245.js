const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x===undefined?'':x).slice(0,300));if(!c)f++};
await E("S.W.ho.emps=[{id:'e1',n:'Karim',desig:'Clerk',wing:'cement',salary:10000,phone:'017',on:true,hist:[]},{id:'e2',n:'Rahim',desig:'Guard',wing:'lpg',salary:9000,on:true,hist:[]}]");
await E("S.wing='ho';S.tab='home';render()");
let tabs=await E("wingTabs().map(function(x){return x[0]})");ok('hrm second tab for admin',tabs[0]==='launch'&&tabs[1]==='hrm',tabs);
await E("S.user.role='moderator'");tabs=await E("wingTabs().map(function(x){return x[0]})");ok('hrm second tab for moderator',tabs[1]==='hrm',tabs);
await E("S.user.role='staff';S.user.perm={ho_pay:true}");tabs=await E("wingTabs().map(function(x){return x[0]})");ok('staff order unchanged',tabs.indexOf('hrm')!==1||tabs.length<3,tabs);await E("S.user.role='admin'");
await E("hoA('duties').push({id:'d1',title:'Look after cement',w:'cement',txt:'',from:today(),to:today(),tf:'09:00',tt:'17:00',note:'Be on time',pts:'',emps:['e1','e2'],ts:1})");
let d=await E("dutyDoc(duties()[0],'en')");ok('default shows all',/Phone/.test(d)&&/Signature/.test(d)&&/Main wing/.test(d)&&/class="sign4"/.test(d)&&/font-size:13px/.test(d));
await E("S.hrmSec='set';S.tab='hrm';render()");
await p.uncheck('#hs-df-phone');await p.uncheck('#hs-df-box');await p.uncheck('#hs-df-tbl');await p.evaluate(()=>{document.querySelector('#hs-df-size').value='15'});await p.fill('#hs-df-note','Issued under company rules');await p.click('[data-act=hrsetsave]');
d=await E("dutyDoc(duties()[0],'en')");ok('format applied',!/Phone/.test(d)&&!/class="sign4"/.test(d)&&!/Purpose of duty/.test(d)&&/Issued under company rules/.test(d)&&/font-size:15px/.test(d)&&/Main wing/.test(d),d.slice(0,200));
const db=await E("dutyDoc(duties()[0],'bn')");ok('bangla also follows',!/মোবাইল/.test(db)&&/Issued under company rules/.test(db));
await E("S.hrmSec='set';render()");await p.click('[data-act=dutyprev][data-v=bn]');ok('preview opens',/Karim/.test(await p.evaluate(()=>document.querySelector('#sheetroot .doc').innerText)));
console.log('pass/fail',f,errs);await b.close()})()
