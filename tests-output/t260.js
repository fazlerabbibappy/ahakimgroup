const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
await E("S.wing='ho';S.tab='firms';render()");
await E("wingAddSheet()");await p.fill('#wa-n','A Hakim Retail');await E("document.querySelector('#wa-t').value='cretail'");await E("wingAddOk()");await p.waitForTimeout(200);
const id=await E("(S.W.wings.filter(function(w){return w.retail})[0]||{}).id");const pid='rt-'+id;
const it=await E("wdat('cement').items[0].id");const co=await E("wdat('cement').items[0].co");
const sale=(n,q,pr,paid)=>"putEnt({id:'"+n+"',w:'cement',kind:'sale',date:today(),time:'10:00',party:'"+pid+"',co:'"+co+"',lines:[{it:'"+it+"',q:"+q+",p:"+pr+"}],discount:0,paid:"+paid+",fund:'',note:'',ts:Date.now(),by:{id:'x',name:'Admin'},no:'CD-S-"+n+"',inv:'INV-"+n+"'})";
await E(sale('s1',100,500,10000));await p.waitForTimeout(200);
ok('mirror purchase created in retail',await E("S.ent.some(function(x){return x.mirOf==='s1'&&x.w==='"+id+"'&&x.kind==='purchase'&&x.sup==='Cement Distribution'&&eTotal(x)===50000&&x.paid===10000&&x.inv&&x.no})"));
ok('item auto-created in retail inventory',await E("wdat('"+id+"').items.some(function(i){return i.id==='mi-"+it+"'})"));
ok('stock arrives in retail',await E("(engStock('"+id+"')['mi-"+it+"']||{}).tot===100"),await E("JSON.stringify(engStock('"+id+"'))"));
ok('supplier balance = 40,000',await E("Math.round(engSups('"+id+"')['Cement Distribution'].due)===40000"),await E("JSON.stringify(engSups('"+id+"')['Cement Distribution'])"));
ok('party balance in distribution = 40,000',await E("engParties('cement').filter(function(r){return r.p.id==='"+pid+"'})[0].total===40000"));
// idempotent
await E("render();render()");ok('no duplicates',await E("S.ent.filter(function(x){return x.mirOf==='s1'}).length===1"));
// edit source
await E(sale('s1',120,500,10000));await p.waitForTimeout(150);
ok('mirror follows edit (120 bags)',await E("(engStock('"+id+"')['mi-"+it+"']||{}).tot===120&&S.ent.filter(function(x){return x.mirOf==='s1'}).length===1"));
// retail pays supplier -> receipt in distribution
await E("putEnt({id:'p1',w:'"+id+"',kind:'payment',date:today(),time:'11:00',sup:'Cement Distribution',amount:20000,fund:'',proj:'',note:'',ts:Date.now(),by:{id:'x',name:'Admin'},inv:'PAY-1',commOff:0})");await p.waitForTimeout(150);
ok('payment mirrored as receipt in distribution',await E("S.ent.some(function(x){return x.mirOf==='p1'&&x.w==='cement'&&x.kind==='receipt'&&x.party==='"+pid+"'&&x.amount===20000})"));
ok('both sides settle: party 60000-10000-20000=30000',await E("engParties('cement').filter(function(r){return r.p.id==='"+pid+"'})[0].total===30000&&Math.round(engSups('"+id+"')['Cement Distribution'].due)===30000"),await E("engParties('cement').filter(function(r){return r.p.id==='"+pid+"'})[0].total+'|'+engSups('"+id+"')['Cement Distribution'].due"));
ok('no ping-pong mirrors',await E("S.ent.filter(function(x){return x.mirOf&&x.mirOf.indexOf('mir-')===0}).length===0&&S.ent.filter(function(x){return x.mirOf}).length===2"));
// mirrors read-only
ok('mirror cannot be edited',await E("!canEditEnt(S.ent.filter(function(x){return x.mirOf==='s1'})[0])"));
await E("softDelete('ent',S.ent.filter(function(x){return x.mirOf==='s1'})[0].id,'test')");ok('mirror cannot be deleted directly',await E("S.ent.some(function(x){return x.mirOf==='s1'})"));
// manual purchase from distribution blocked
await E("S.wing='"+id+"';openE('purchase','"+id+"',{})");await p.waitForTimeout(150);
await E("E.sup='Cement Distribution';E.lines[0].it='mi-"+it+"';E.lines[0].q='5';E.lines[0].p='500'");await E("readE=function(){}");await E("saveE()");
ok('manual purchase from distribution blocked',/comes in automatically/.test(await E("E&&E.err||''")),await E("E&&E.err"));await E("closeSheet()");
// delete source -> mirror removed
await E("softDelete('ent','s1','wrong party')");await p.waitForTimeout(150);await E("render()");
ok('deleting source removes the mirror',await E("!S.ent.some(function(x){return x.mirOf==='s1'})&&S.trash.some(function(x){return x.mirOf==='s1'})&&((engStock('"+id+"')['mi-"+it+"']||{tot:0}).tot===0)"));
console.log('pass/fail',f,errs);await b.close()})()
