const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
await E("S.user={id:'u9',name:'Admin',role:'admin',perm:null};S.W.ho.accounts.filter(function(a){return !a.fixed})[0].open=100000000;S.wing='ho';S.tab='dump';render()");
const fid=await E("freeAccts()[0].id"),fid2=await E("freeAccts()[1]?freeAccts()[1].id:freeAccts()[0].id");
await E("fdSheet('')");await p.fill('#fd-n','FDR A');await E("fdSave('')");const id=await E("vault().fds[0].id");
const bal0=await E("acctBal('"+fid+"')"),exp0=await E("expRows().filter(function(x){return x.head==='Fazle Rabbi'}).reduce(function(r,x){return r+x.amt},0)");
// deposit 1 crore as expense under head
await E("fdMoveSheet('"+id+"',false)");await p.fill('#fm-a','10000000');await E("document.querySelector('#fm-f').value='"+fid+"';document.querySelector('#fm-m').value='exp';document.querySelector('#fm-m').dispatchEvent(new Event('change',{bubbles:true}))");
ok('head field shown',await E("!$('#fm-hw').hidden"));await p.fill('#fm-h','Fazle Rabbi');await E("fdMoveSave('"+id+"',false)");
ok('fund down 1 cr',(await E("acctBal('"+fid+"')"))===bal0-10000000);
ok('expense shows 1 cr on head',await E("expRows().filter(function(x){return x.head==='Fazle Rabbi'}).reduce(function(r,x){return r+x.amt},0)")===10000000);
ok('head added to HO list',await E("wcats('ho').indexOf('Fazle Rabbi')>=0"));ok('vault holds 1 cr',await E("fdBal('"+id+"')===10000000&&fdNet('"+id+"','exp')===10000000&&fdNet('"+id+"','res')===0"));
ok('reserve untouched',await E("acctBal('acdump')===0"));
// redeem 4M + 100k profit into other account
await E("fdMoveSheet('"+id+"',true)");ok('defaults to expense mode',await E("$('#fm-m').value==='exp'&&$('#fm-h').value==='Fazle Rabbi'"));
await p.fill('#fm-a','4000000');await p.fill('#fm-e','100000');await E("document.querySelector('#fm-f').value='"+fid2+"'");const b2=await E("acctBal('"+fid2+"')");await E("fdMoveSave('"+id+"',true)");
ok('expense net now 6M (minus entry)',await E("expRows().filter(function(x){return x.head==='Fazle Rabbi'}).reduce(function(r,x){return r+x.amt},0)")===6000000);
ok('money returned + profit to account',(await E("acctBal('"+fid2+"')"))===b2+4100000,await E("acctBal('"+fid2+"')-"+b2));
ok('vault 6M',await E("fdBal('"+id+"')===6000000"));
// full redeem
await E("fdMoveSheet('"+id+"',true)");await E("document.querySelector('#fm-f').value='"+fid+"'");await p.fill('#fm-a','6000000');await E("fdMoveSave('"+id+"',true)");
ok('expense vanished (net 0)',await E("expRows().filter(function(x){return x.head==='Fazle Rabbi'}).reduce(function(r,x){return r+x.amt},0)")===0);ok('vault empty',await E("fdBal('"+id+"')===0"));
// over-redeem blocked in other mode
await E("fdMoveSheet('"+id+"',true)");await p.fill('#fm-a','1');await E("fdMoveSave('"+id+"',true)");ok('cannot redeem more than held',/./.test(await E("$('#fm-e2').textContent")));await E("closeSheet()");
// mixed-mode guard: reserve deposit then expense-mode withdrawal blocked
await E("fdMoveSheet('"+id+"',false)");await p.fill('#fm-a','500');await E("document.querySelector('#fm-f').value='"+fid+"';document.querySelector('#fm-m').value='res'");await E("fdMoveSave('"+id+"',false)");
await E("fdMoveSheet('"+id+"',true)");await p.fill('#fm-a','500');await E("document.querySelector('#fm-m').value='exp';$('#fm-h').value='Fazle Rabbi'");await E("document.querySelector('#fm-f').value='"+fid+"'");await E("fdMoveSave('"+id+"',true)");ok('wrong-mode redeem blocked',/Only/.test(await E("$('#fm-e2').textContent")),await E("$('#fm-e2').textContent"));await E("closeSheet()");
// entries locked
ok('vault expense not editable',await E("!canEditEnt(S.ent.filter(function(t){return t.dumpFd&&t.kind==='expense'})[0])"));
await E("fdSheet('"+id+"')");await E("document.querySelector('#fd-st').value='closed'");await E("fdSave('"+id+"')");ok('close blocked while money held',await E("fdOf('"+id+"').status!=='closed'&&/only after/.test($('#fd-e').textContent)"),await E("$('#fd-e').textContent"));await E("closeSheet()");
await E("fdMoveSheet('"+id+"',true)");await p.fill('#fm-a','100');await E("document.querySelector('#fm-m').value='res';document.querySelector('#fm-f').value='"+fid+"';document.querySelector('#fm-c').value='1'");await E("fdMoveSave('"+id+"',true)");ok('close-on-partial blocked',await E("fdOf('"+id+"').status!=='closed'&&/all the money/.test($('#fm-e2').textContent)"),await E("$('#fm-e2').textContent"));await E("closeSheet()");
await E("fdMoveSheet('"+id+"',true)");await p.fill('#fm-a','500');await E("document.querySelector('#fm-m').value='res';document.querySelector('#fm-f').value='"+fid+"';document.querySelector('#fm-c').value='1'");await E("fdMoveSave('"+id+"',true)");ok('closes after full redeem',await E("fdOf('"+id+"').status==='closed'&&fdBal('"+id+"')===0"));
console.log('pass/fail',f,errs);await b.close()})()
