const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet();S.user={id:'u9',name:'Admin',role:'admin',perm:null}");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
const it=await E("wdat('cement').items[0].id"),co=await E("wdat('cement').items[0].co"),party=await E("wdat('cement').parties[0].id");
const base=await E("engStock('cement')['"+it+"'].tot");
await E("putEnt({id:'rv1',w:'cement',kind:'purchase',date:today(),time:'10:00',sup:'"+co+"',co:'"+co+"',lines:[{it:'"+it+"',q:100,p:400}],discount:0,paid:0,fund:'',note:'',ts:Date.now(),by:{id:'x',name:'Admin'},no:'P1',inv:'INV-PUR/CD99',rv:{recv:[]}})");
const sell=(q,id)=>"openE('sale','cement',{});readE=function(){};E.id='"+(id||'')+"';E.co='"+co+"';E.party='"+party+"';E.fromWay='1';E.lines=[{it:'"+it+"',q:'"+q+"',p:'500'}];E.paid='0';E.paidTouched=true;saveE()";
await E("openE('sale','cement',{})");ok('cement sale defaults to On the way when stock is incoming',await E("E.fromWay")==='1');await E("closeSheet()");await E("openE('sale','cement',{})");ok('form has Sell from',(await p.innerHTML('#sheetroot')).includes('Sell from'));await E("closeSheet()");
await E("openE('sale','cement',{});E.fromWay='1';drawE?drawE():0");ok('OTW fixed shown, no warehouse picker',await E("(function(){var h=document.querySelector('#sheetroot').innerHTML;return h.indexOf('OTW')>=0&&h.indexOf('data-k=\"loc\"')<0})()"));
await E("E.fromWay='';drawE?drawE():0");ok('warehouse picker back for Warehouse',await E("document.querySelector('#sheetroot').innerHTML.indexOf('data-k=\"loc\"')>=0"));await E("closeSheet()");
await E(sell(30));
ok('sale lines stored with OTW warehouse',await E("S.ent.filter(function(x){return x.fromWay==='1'})[0].lines.every(function(l){return l.loc==='otw'})"));
ok('sale saved',await E("S.ent.filter(function(x){return x.kind==='sale'&&x.fromWay==='1'}).length")===1,await E("(E&&E.err)||''"));
ok('stock unchanged (received+sold)',await E("engStock('cement')['"+it+"'].tot")===base);
ok('purchase partly received 30',await E("rvGotTot(S.ent.filter(function(x){return x.id==='rv1'})[0])")===30);
ok('still 70 on the way',await E("rvPending('cement').length")===1);
// edit to 50
const sid=await E("S.ent.filter(function(x){return x.fromWay==='1'})[0].id");
// direct edit via helper
await E(sell(50,sid));
ok('edit to 50 -> received 50',await E("rvGotTot(S.ent.filter(function(x){return x.id==='rv1'})[0])")===50,await E("(E&&E.err)||''"));
ok('no duplicate sale',await E("S.ent.filter(function(x){return x.kind==='sale'&&x.fromWay==='1'}).length")===1);
// too much
await E(sell(500));ok('too much rejected',await E("(E&&E.err)||''").then(x=>/on the way/.test(x)),'');await E("closeSheet()");
// delete reverses
await E("softDelete('ent','"+sid+"','test reason delete')");
ok('delete reverses receipt',await E("rvGotTot(S.ent.filter(function(x){return x.id==='rv1'})[0])")===0&&await E("engStock('cement')['"+it+"'].tot")===base);
await E("S.wing='cement';S.tab='incoming';render()");ok('renders',true);
console.log('pass/fail',f,errs);await b.close()})()
