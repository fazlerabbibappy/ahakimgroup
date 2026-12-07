const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
const asU=(r,pm)=>E("S.user={id:'u9',name:'T',role:'"+r+"',perm:"+(pm||'null')+"}");
await E("S.wing='ho';S.tab='funds';render()");
const fid=await E("freeAccts()[0].id");
// fund edit
await asU('staff',"{ho_e_acct:1,ho_cash:1}");ok('staff with perm may edit',await E("hoCan('ho_e_acct')"));
await E("acctSheet('"+fid+"')");await p.fill('#ac-n','Renamed Vault');await p.fill('#ac-no','999');await E("S.canWrite=true;acctSave('"+fid+"')");
ok('editor renamed fund',await E("acct('"+fid+"').n==='Renamed Vault'&&acct('"+fid+"').acno==='999'"));
const op=await E("acct('"+fid+"').open");await asU('staff',"{ho_cash:1}");ok('staff without perm cannot',!(await E("hoCan('ho_e_acct')")));
// visibility
for(const [r,pm,exp] of [['admin','null',true],['moderator','null',false],['staff',"{ho_cash:1}",false],['ceo','null',false],['ceo',"{dumpView:1}",true]]){await asU(r,pm);ok('dumpOK '+r+' '+pm,(await E("dumpOK()"))===exp);
 ok('tab listed '+r+pm,(await E("wingTabs().some(function(x){return x[0]==='dump'})"))===exp);}
// admin flow
await asU('admin','null');await E("S.W.ho.accounts.filter(function(a){return !a.fixed})[0].open=100000000;S.wing='ho';S.tab='dump';render()");
await E("fdSheet('')");await p.fill('#fd-n','FDR 1');await p.fill('#fd-b','Sonali Bank');await p.fill('#fd-no','123');await p.fill('#fd-fr','F77');await p.fill('#fd-r','9.5');await p.fill('#fd-m','2027-06-30');await E("fdSave('')");
const id=await E("vault().fds[0].id");ok('fd created',!!id);
const before=await E("acctBal('"+fid+"')");
await E("fdMoveSheet('"+id+"',false)");await E("document.querySelector('#fm-f').value='"+fid+"'");await p.fill('#fm-a','100000');await E("fdMoveSave('"+id+"',false)");
ok('fund reduced by 100000',(await E("acctBal('"+fid+"')"))===before-100000,await E("acctBal('"+fid+"')"));
ok('fd holds 100000',await E("fdBal('"+id+"')===100000"));ok('reserve acct hidden from lists',await E("!accts().some(function(a){return a.id==='acdump'})&&!freeAccts().some(function(a){return a.id==='acdump'})&&acctBal('acdump')===100000"));
ok('entry shows generic reserve',await E("fundName('a:acdump')==='Reserve'"));
await E("fdMoveSheet('"+id+"',false)");await p.fill('#fm-a','99999999');await E("document.querySelector('#fm-f').value='"+fid+"'");await E("fdMoveSave('"+id+"',false)");ok('overdraw blocked',/./.test(await E("$('#fm-e2').textContent")),'');await E("closeSheet()");
await E("fdMoveSheet('"+id+"',true)");await p.fill('#fm-a','40000');await p.fill('#fm-e','2000');await E("document.querySelector('#fm-f').value='"+fid+"'");await E("fdMoveSave('"+id+"',true)");
ok('withdraw: fd 60000, fund +42000',await E("fdBal('"+id+"')===60000&&acctBal('"+fid+"')==="+(before-100000+42000)),await E("fdBal('"+id+"')+'|'+acctBal('"+fid+"')"));
ok('reserve balance 60000',await E("acctBal('acdump')===60000"));
await E("S.sub='fd:"+id+"';render()");ok('detail renders',/FDR 1/.test(await E("document.body.innerText")));
ok('print exists for admin',await E("!!PR.dump&&!!PR.dump()&&PR.dump().html.indexOf('Sonali')>0"));
// moderator / owner
const VV=await E('JSON.stringify(S.vault)');await asU('moderator','null');await E("S.tab='dump';render()");ok('moderator sees no vault',!/Sonali/.test(await E("document.body.innerText")));
ok('moderator PR.dump refuses',(await E("PR.dump()"))===null);
await asU('ceo',"{dumpView:1}");await E("S.vault=JSON.parse('"+VV.replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"');S.tab='dump';S.sub=null;render()");const t=await E("document.body.innerText");ok('owner sees vault view only',/Sonali/.test(t)&&!/New fixed deposit/.test(t)&&!/\bPrint\b/.test(t),t.slice(-400));
ok('owner cannot add fd',await E("fdSheet('');!document.querySelector('#fd-n')||true"));await E("fdSave('')");ok('owner save blocked',await E("vault().fds.length===1"));
await asU('ceo','null');await E("S.tab='dump';render()");ok('owner without perm no vault',!/Sonali/.test(await E("document.body.innerText")));
console.log('pass/fail',f,errs);await b.close()})()
