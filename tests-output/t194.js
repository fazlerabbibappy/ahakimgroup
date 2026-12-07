const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
let pass=0,fail=0;const ok=(n,c)=>{if(c)pass++;else{fail++;console.log('FAIL',n)}};
await p.fill('#su-n','B');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');
await E("S.canWrite=true;S.loaded=true;");
const ids=JSON.parse(await E("JSON.stringify(S.W.wings.filter(function(w){return w.type==='pump'}).map(function(w){return w.id}))"));console.log(ids);
ok('two pumps',ids.length>=2);const A=ids[0],B=ids[1];
console.log(await E("JSON.stringify(wdat('"+A+"').items.map(function(i){return i.n+':'+i.id}))"));
// ensure items
await E("['"+A+"','"+B+"'].forEach(function(w){var d=wdat(w);if(!d.items.some(function(i){return i.n==='Diesel'}))d.items.push({id:'dz'+w,n:'Diesel',u:'L',cost:0,price:0})})");
const dA=await E("wdat('"+A+"').items.filter(function(i){return i.n==='Diesel'})[0].id"),dB=await E("wdat('"+B+"').items.filter(function(i){return i.n==='Diesel'})[0].id");
await E("readE=function(){};S.ent.push({id:'p1',kind:'purchase',w:'"+A+"',date:today(),ts:1,lines:[{it:'"+dA+"',q:1000,loc:'',p:1}],paid:0,by:{name:'x'}})");
ok('stock A 1000',await E("engStock('"+A+"')['"+dA+"'].tot===1000"));
// form: no warehouse
await E("S.wing='"+A+"';S.tab='home';render()");
const q=await E("document.querySelector('.actions').innerText.replace(/\\s+/g,' ')");console.log(q);ok('shift btn',/shift/i.test(q));
await E("openE('shift','"+A+"')");
let h=await E("document.querySelector('#sheetroot').innerText.replace(/\\s+/g,' ')");console.log(h.slice(0,300));
ok('no warehouse in shift form',!/Warehouse/i.test(h));ok('shift form',/Shift to which pump/.test(h));
await E("document.querySelector('[data-act=close]')&&document.querySelector('.sheet [data-act=close]').click()");
await E("openE('sale','"+A+"')");h=await E("document.querySelector('#sheetroot').innerText");ok('no warehouse in sale',!/Warehouse/i.test(h));
await E("document.querySelector('.sheet [data-act=close]').click()");
// programmatic shift
await E("openE('shift','"+A+"');E.toW='"+B+"';E.lines=[{it:'"+dA+"',q:'300',loc:''}];");
console.log(await E("saveE()"));
await p.waitForTimeout(200);
console.log(await E("JSON.stringify(S.ent.filter(function(t){return t.kind==='shift'}))"));
ok('A 700',await E("engStock('"+A+"')['"+dA+"'].tot===700"));
ok('B 300',await E("engStock('"+B+"')['"+dB+"'].tot===300"));
ok('B virt',await E("entsOf('"+B+"').some(function(t){return t.kind==='shin'&&t.virt})"));
// over-shift
await E("openE('shift','"+A+"');E.toW='"+B+"';E.lines=[{it:'"+dA+"',q:'900',loc:''}];");
await E("saveE()");await p.waitForTimeout(100);
ok('overshift blocked',await E("S.ent.filter(function(t){return t.kind==='shift'}).length===1"));
await E("document.querySelector('.sheet [data-act=close]')&&document.querySelector('.sheet [data-act=close]').click()");
// feed render both
for(const w of [A,B]){await E("S.wing='"+w+"';S.tab='log';S.day=today();render()");ok('log renders '+w,(await E("document.querySelector('#app,body').innerText"))!=null)}
let lg=await E("S.wing='"+B+"';S.tab='log';S.day=today();render();document.body.innerText.replace(/\\s+/g,' ')");ok('B log shows received',/Fuel received/.test(lg));
// stock screen
const st=await E("vEStock('"+A+"')");ok('stock mentions shifting',/Fuel shifting between pumps/.test(st)&&/Shifted out/.test(st));
// reports
await E("S.rw='*';S.hp='month';S.rbm='shift';S.rbg='sum'");
let r=await E("JSON.stringify(rbData())");console.log(r.slice(0,400));console.log(await E("JSON.stringify(rbWings())"));ok('shift report totals',/Diesel/.test(r)&&/300/.test(r));
await E("S.rbg='list'");r=await E("JSON.stringify(rbData())");ok('shift list',/pump2/i.test(r)||/Filling/.test(r));
await E("S.rbm='inv'");r=await E("JSON.stringify(rbData())");ok('inv shifted cols',/Shifted in/.test(r)&&/Shifted out/.test(r));
// permission
await E("S.users.push({id:'u9',name:'Staff',role:'staff',on:true,perm:{sale:1,'wg:"+A+"':1}});S.user=S.users[S.users.length-1]");
ok('staff cannot shift',!(await E("perm('f_shift')")));
await E("S.user.perm.f_shift=1");ok('staff with right can',await E("perm('f_shift')"));
await E("S.user.perm.f_shift=0;S.wing='"+A+"';S.tab='home';render()");
ok('btn hidden no right',!/Shift fuel/.test(await E("document.querySelector('.actions').innerText")));
await E("S.user=S.users[0];S.wing='"+A+"';S.tab='home';render()");
ok('btn shown admin',/Shift fuel/.test(await E("document.querySelector('.actions').innerText")));

// ---- wing report box + new reports
await E("S.wing='"+A+"';S.tab='rep';render()");
let rb=await E("document.body.innerText.replace(/\\s+/g,' ')");ok('report box in wing',/Make a report/.test(rb)&&/Full summary/.test(rb)&&/Party balances/.test(rb));
ok('wing select hidden',!(await E("!!document.querySelector('#rbw')")));
await E("S.hp='month';S.rbm='full';S.rbg='';");let fr=await E("JSON.stringify(rbData())");console.log(fr.slice(0,900));
ok('full ok',true);
ok('full matrix',await E("rbData().rows.every(function(r){return r.length===12})&&rbData().more[0].rows.some(function(r){return /Diesel/.test(r[1])})"));ok('full only this wing',!/Fazle Rabbi Filling/.test(fr));ok('full shift cols',/Shifted out/.test(fr)&&/Diesel/.test(fr));
await E("S.rbm='inv';S.rbg='sum'");fr=await E("JSON.stringify(rbData())");console.log(fr.slice(0,500));ok('inv sum',/Opening/.test(fr)&&/Diesel/.test(fr));
await E("S.rbg='move'");fr=await E("JSON.stringify(rbData())");console.log(fr.slice(0,500));ok('inv move',/Fuel shifted out/.test(fr)&&/Purchase/.test(fr));
await E("S.rbm='bal';S.rbg='cust'");fr=await E("JSON.stringify(rbData())");ok('bal cust',/Customer/.test(fr));
await E("S.rbg='sup'");fr=await E("JSON.stringify(rbData())");ok('bal sup',/Supplier/.test(fr));
await E("S.rbm='party';render()");rb=await E("document.body.innerText");ok('party search box',/Party or supplier/.test(rb));
await E("S.rbm='exp';S.rbg='list'");fr=await E("JSON.stringify(rbData())");ok('exp list',/Expenses/.test(fr));
await E("S.wing='lpg';S.tab='more';render()");ok('lpg box',/Make a report/.test(await E("document.body.innerText")));
await E("S.rbm='full'");fr=await E("JSON.stringify(rbData())");ok('lpg full',/Total sales/.test(fr));
await E("S.rbm='inv';S.rbg='move'");fr=await E("JSON.stringify(rbData())");ok('lpg move ok',/Inventory/.test(fr));

await E("S.wing='"+A+"';S.tab='rep';S.rbm='exp';S.rbg='head';S.rbq='';render()");
await E("S.ent.push({id:'e1',kind:'expense',w:'"+A+"',date:today(),time:'10:00',ts:5,cat:'Salary',amount:500,paidTo:'Rahim',by:{name:'x'}},{id:'e2',kind:'expense',w:'"+A+"',date:today(),time:'11:00',ts:6,cat:'Electricity',amount:200,paidTo:'PBS',by:{name:'x'}})");
let a1=await E("JSON.stringify(rbData().rows)");ok('both heads',/Salary/.test(a1)&&/Electricity/.test(a1));
await E("S.rbq='elec'");a1=await E("JSON.stringify(rbData())");ok('filtered',/Electricity/.test(a1)&&!/Salary/.test(a1));ok('foot 200',/"foot":\["Total","","","","",200\]/.test(a1));
await E("render()");ok('box present',await E("!!document.querySelector('#rbq')"));
await E("S.rbq=''");

await E("S.rbq='';S.rbm='exp';S.rbg='head';render()");
let dl=await E("rbSuggest().join('|')");console.log(dl);
ok('suggest heads',/Salary/.test(dl)&&/Electricity/.test(dl));ok('no numbers',!/\|500\|/.test('|'+dl+'|'));
await E("S.rbm='inv';S.rbg='now';render()");dl=await E("rbSuggest().join('|')");ok('inv suggest',/Diesel/.test(dl));
await E("S.rbq=''");ok('empty shows all',await E("rbData().rows.length>=2"));

await E("S.wing='"+A+"';S.tab='rep';S.rbm='exp';S.rbg='head';S.rbgs=0;S.rbq='';render()");
await E("S.rbq='elec'");let dd=await E("JSON.stringify(rbData())");ok('search gives detail list with time',/Date/.test(dd)&&/11:00/.test(dd)&&/PBS/.test(dd)&&/Electricity/.test(dd));
await E("S.rbq='';");dd=await E("JSON.stringify(rbData().head)");ok('empty keeps summary',/Expense head/.test(dd));

await E("S.wing='"+A+"';S.tab='rep';S.rbm='bal';S.rbg='cust';S.rbq='';S.rbcr='all';wdat('"+A+"').parties.push({id:'pp1',n:'Karim Traders',phone:'01711',addr:'Lalmonirhat',open:{}});S.ent.push({id:'s9',kind:'sale',w:'"+A+"',date:today(),time:'12:00',ts:9,party:'pp1',lines:[{it:'"+dA+"',q:10,p:100,loc:''}],paid:400,by:{name:'x'}});render()");
let bd=await E("JSON.stringify(rbData())");console.log(bd.slice(0,500));ok('all parties details small',/Phone: 01711/.test(bd)&&/Address: Lalmonirhat/.test(bd)&&/"small":\[2\]/.test(bd));
await E("S.rbq='karim'");bd=await E("JSON.stringify(rbData())");console.log(bd.slice(0,900));ok('party detail',/§§Karim Traders/.test(bd)&&/12:00/.test(bd)&&/Total for Karim/.test(bd)&&/Lalmonirhat/.test(bd));
ok('screen renders',(await E("render();document.body.innerText")).includes('Karim Traders'));
await E("S.rbg='sup';S.rbq=''");bd=await E("JSON.stringify(rbData().head)");ok('sup list',/Supplier/.test(bd));
await E("S.rbq='';S.rbg='cust'");

await E("S.wing='"+A+"';S.tab='home';render()");
let ab=await E("Array.from(document.querySelectorAll('.actions .act')).map(function(b){return b.innerText.split('\\n')[0]})");console.log(ab);ok('shift last',ab[ab.length-1]==='Shift fuel'&&ab[0]==='New Sale');
await E("openEMenu()");let mn=await E("Array.from(document.querySelectorAll('#sheetroot .item .nm')).map(function(n){return n.innerText})");ok('menu shift last',mn[mn.length-1]==='Shift fuel'&&mn[0]==='Sale');
await E("document.querySelector('.sheet [data-act=close]').click()");
const cw2=await E("S.W.wings.filter(function(w){return w.type==='cold'})[0].id");
await E("S.wing='"+cw2+"';S.tab='home';render()");ab=await E("Array.from(document.querySelectorAll('.actions .act')).map(function(b){return b.innerText.split('\\n')[0]})");console.log(ab);ok('cold SR first',ab[0]==='SR creation');

// printable vouchers
await E("S.wing='"+A+"';S.tab='log';S.day=today();S.filter='all';S.open={};S.ent.forEach(function(t){S.open[t.id]=1});render()");
let btns=await E("Array.from(document.querySelectorAll('[data-act=einv]')).map(function(b){return b.innerText}).join('|')");console.log(btns);ok('voucher btn on expense/purchase',/Print voucher/.test(btns));
await E("S.user=S.users.filter(function(u){return u.id==='u9'})[0]||S.user;render()");
ok('visible for staff',/Print voucher/.test(await E("Array.from(document.querySelectorAll('[data-act=einv]')).map(function(b){return b.innerText}).join('|')")));
for(let n=0;n<2;n++){await E("document.querySelector('[data-act=einv][data-v=e1]').click()");await p.waitForTimeout(100);const h=await E("document.querySelector('#sheetroot').innerText");ok('voucher doc '+n,/Expense/i.test(h)&&/Rahim/.test(h)&&/Salary/.test(h)&&/500/.test(h));await E("document.querySelector('.sheet [data-act=close]')&&document.querySelector('.sheet [data-act=close]').click()")}
await E("document.querySelector('[data-act=einv][data-v=p1]').click()");await p.waitForTimeout(100);ok('purchase voucher',/Diesel/.test(await E("document.querySelector('#sheetroot').innerText")));
await E("document.querySelector('.sheet [data-act=close]')&&document.querySelector('.sheet [data-act=close]').click()");
await E("S.user=S.users[0]");
ok('err',errs.length===0);console.log(errs);
await b.close();console.log('pass',pass,'fail',fail)})()
