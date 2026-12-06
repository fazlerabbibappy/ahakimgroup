const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");
await E(`(function(){S.W.ho.emps=[];var cm=monthOf(today()),n=0;function A(nm,d,w,sal,x){S.W.ho.emps.push(Object.assign({id:'e'+(++n),n:nm,desig:d,wing:w,salary:sal,on:true,join:addMonth(cm,-14)+'-01',hist:[]},x||{}))}
 for(var i=1;i<=34;i++)A('Cement Staff '+i,'Clerk','cement',12000+i*100);
 for(var i=1;i<=6;i++)A('LPG Staff '+i,'Operator','lpg',15000);
 A('Hakim Sir','Director','ho',60000,{dir:true});A('Karim Uddin','Manager','fert',30000,{fa:'Abdul Hamid',nid:'1234567890',gn:'Male',bg:'O+',py:2,px:'Cashier at ABC'});})()`);
await E("postAdv(emps().filter(function(e){return e.n==='Cement Staff 3'})[0],5000,today(),freeAccts()[0].id,3,monthOf(today()),'')");
const docs={sal:"salaryDoc('*',monthOf(today()))",dutyBn:"(function(){hoA('duties').push({id:'d1',title:'Cement wing দেখাশোনা',w:'cement',txt:'',from:today(),to:addDays(today(),9),tf:'09:00',tt:'17:00',note:'',pts:'প্রতিদিন ম্যানেজারকে রিপোর্ট করবেন',emps:['e35','e36'],ts:1});return dutyDoc(duties()[0],'bn')})()"};
const out={};for(const k in docs)out[k]=await E(docs[k]);
await E("hrDocOpen('advance',emps()[36],{amount:'12000',n:3,reason:'চিকিৎসা'},'bn')");out.advBn=await p.evaluate(()=>document.querySelector('#sheetroot .doc').innerHTML);await E("closeSheet()");
out.rep=await E("empRepDoc(emps()[36],addMonth(monthOf(today()),-5),monthOf(today()))");
for(const k in out){const html=await E("fullDoc('"+k+"',"+JSON.stringify(out[k])+")");fs.writeFileSync('/tmp/hr_'+k+'.html',html.replace(/<script>window\.addEventListener\("load"[\s\S]*?<\/script>/,''));}
for(const k in out){const pg=await b.newPage();await pg.goto('file:///tmp/hr_'+k+'.html');await pg.waitForTimeout(500);await pg.pdf({path:'/tmp/hr_'+k+'.pdf',format:'A4',margin:{top:'12mm',bottom:'12mm',left:'12mm',right:'12mm'},printBackground:true});}
console.log(errs);await b.close()})()
