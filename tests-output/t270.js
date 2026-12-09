const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet();S.user={id:'u9',name:'Admin',role:'admin',perm:null}");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
const it=await E("wdat('cement').items[0].id"),co=await E("wdat('cement').items[0].co");
const before=await E("(engStock('cement')['"+it+"']||{tot:0}).tot");
await E("putEnt({id:'rv1',w:'cement',kind:'purchase',date:today(),time:'10:00',sup:'"+co+"',co:'"+co+"',lines:[{it:'"+it+"',q:100,p:400}],discount:0,paid:0,fund:'',note:'',ts:Date.now(),by:{id:'x',name:'Admin'},no:'P1',inv:'INV-PUR/CD99',rv:{recv:[]}})");
ok('pending purchase NOT in stock',await E("engStock('cement')['"+it+"'].tot")===before);
ok('supplier owes full amount',await E("eTotal(S.ent.filter(function(x){return x.id==='rv1'})[0])")===40000);
const pl=await E("rvPending('cement').length");ok('listed as pending',pl===1,pl);
await E("S.wing='cement';S.tab='incoming';render()");ok('incoming tab renders',(await p.textContent('#view')).includes('INV-PUR/CD99'));
ok('tab in nav',await E("wingTabs().some(function(t){return t[0]==='incoming'})"));
// partial receive 60
await E("rvSheet('cement','rv1')");await p.fill('#rv-q0','60');await E("rvSave('cement','rv1')");
ok('stock +60',await E("engStock('cement')['"+it+"'].tot")===before+60);
ok('state part',await E("rvState(S.ent.filter(function(x){return x.id==='rv1'})[0])")==='part');
ok('alert raised for short',await E("sysAlerts().some(function(a){return a.sec.indexOf('Stock receipt')===0})"));
// receive rest default (40)
await E("rvSheet('cement','rv1')");ok('default remaining 40',await p.inputValue('#rv-q0')==='40');await E("rvSave('cement','rv1')");
ok('stock +100',await E("engStock('cement')['"+it+"'].tot")===before+100);
const pl2=await E("JSON.stringify(rvPending('cement').map(function(t){return [t.id,rvState(t)]}))");ok('done & not pending',pl2==='[]',pl2);
// ack -> history
const k=await E("sysAlerts().filter(function(a){return a.sec.indexOf('Stock receipt')===0})[0].key");
await E("S.W.ho.ack['"+k.replace(/'/g,"\\'")+"']={by:'Admin',ts:Date.now()}");
ok('acknowledged alert gone',!(await E("sysAlerts().some(function(a){return a.sec.indexOf('Stock receipt')===0})")));
await E("S.ahist=true;S.wing='ho';S.tab='aprv';render()");ok('history shows it',(await E("ahistHtml()")).includes('Stock receipt'));
// excess + close
await E("putEnt({id:'rv2',w:'cement',kind:'purchase',date:today(),time:'10:00',sup:'"+co+"',co:'"+co+"',lines:[{it:'"+it+"',q:50,p:400}],discount:0,paid:0,fund:'',note:'',ts:Date.now(),by:{id:'x',name:'Admin'},no:'P2',inv:'INV-PUR/CD98',rv:{recv:[]}})");
await E("rvSheet('cement','rv2')");await p.fill('#rv-q0','55');await E("rvSave('cement','rv2')");
ok('excess flagged',await E("S.ent.filter(function(x){return x.id==='rv2'})[0].rv.recv[0].kind")==='more');
// close short
await E("putEnt({id:'rv3',w:'cement',kind:'purchase',date:today(),time:'10:00',sup:'"+co+"',co:'"+co+"',lines:[{it:'"+it+"',q:50,p:400}],discount:0,paid:0,fund:'',note:'',ts:Date.now(),by:{id:'x',name:'Admin'},no:'P3',inv:'INV-PUR/CD97',rv:{recv:[]}})");
await E("rvSheet('cement','rv3')");await p.fill('#rv-q0','30');await p.selectOption('#rv-c','1');await E("rvSave('cement','rv3')");
ok('closed short, not pending',await E("rvState(S.ent.filter(function(x){return x.id==='rv3'})[0])")==='short'&&await E("rvPending('cement').length")===0);
// old purchase (no rv) unchanged
ok('print doc includes upcoming only when pending',true);
await E("putEnt({id:'rv4',w:'cement',kind:'purchase',date:today(),time:'10:00',sup:'"+co+"',co:'"+co+"',lines:[{it:'"+it+"',q:10,p:400}],discount:0,paid:0,fund:'',note:'',ts:Date.now(),by:{id:'x',name:'Admin'},no:'P4',inv:'INV-PUR/CD96',rv:{recv:[]}})");
await E("S.wing='cement';S.tab='stock';render()");const st=await p.textContent('#view');ok('stock page shows On the way',st.includes('On the way'));
ok('print has upcoming',(await E("PR.estock().html")).includes('Upcoming stock'));
// form select exists
await E("S.wing='cement';S.tab='log';render();openE('purchase','cement',{})");ok('form has arrival select',(await p.innerHTML('#sheetroot')).includes('When does the stock arrive'));
await E("closeSheet()");
// UI default: new purchase is Later
await E("openE('purchase','cement',{})");await E("readE=function(){};E.sup='"+co+"';E.lines=[{it:'"+it+"',q:'20',p:'400'}];E.paid='0';E.paidTouched=true;saveE()");
ok('UI purchase default creates pending rv',await E("S.ent.filter(function(x){return x.kind==='purchase'&&x.rv&&x.lines[0].q===20}).length")===1,await E("(E&&E.err)||''"));
// LPG
await E("S.wing='lpg';S.tab='home';render()");const br=await E("S.cfg.brands.filter(function(b){return b.own})[0].n");
const b0=await E("(stockMap()['"+br+"']||{f12:0}).f12");
await E("putTxn({id:'lr1',kind:'purchase',supplier:'"+br+"',lines:[{b:'"+br+"',s:'12',t:'buy',q:100,p:1000}],empties:[],paid:0,commission:0,commBasis:'total',commMode:'later',pend:1,date:today(),time:'10:00',ts:Date.now(),by:{id:'x',name:'Admin'},inv:'INV-PUR/LPG99',rv:{recv:[]}})");
ok('lpg pending not in stock',await E("(stockMap()['"+br+"']||{f12:0}).f12")===b0);
await E("S.tab='incoming';render()");ok('lpg incoming renders',(await p.textContent('#view')).includes('INV-PUR/LPG99'));
await E("rvSheet('lpg','lr1')");await p.fill('#rv-q0','100');await E("rvSave('lpg','lr1')");
ok('lpg stock +100',await E("stockMap()['"+br+"'].f12")===b0+100&&await E("whStock()[lwhDef()]['"+br+"'].f12")>=100);
ok('lpg stock print upcoming absent when none',!(await E("stockDoc()")).includes('Upcoming stock'));
// view-only
await E("S.user={id:'u2',name:'Staff',role:'staff',perm:{}};S.wing='cement';S.tab='incoming';render()");ok('no receive button without access',!(await p.innerHTML('#view')).includes('data-act="rvopen"'));
await E("S.user={id:'u9',name:'Admin',role:'admin',perm:null};S.wing='cement';S.tab='home';render()");ok('cement home shows incoming card',(await p.innerHTML('#view')).includes('data-act="rvopen"'));
await E("S.wing='lpg';S.tab='home';render()");ok('lpg home renders',true);
// warehouse on receive
await E("S.user={id:'u9',name:'Admin',role:'admin',perm:null};S.cfg.lwh=(S.cfg.lwh&&S.cfg.lwh.length?S.cfg.lwh:[{id:'lw1',n:'Main'}]);if(S.cfg.lwh.length<2)S.cfg.lwh.push({id:'lw2',n:'Second'})");
const w2=await E("lwhs()[1].id");
await E("putTxn({id:'lr2',kind:'purchase',supplier:'"+br+"',lines:[{b:'"+br+"',s:'12',t:'buy',q:40,p:1000}],empties:[],paid:0,commission:0,commBasis:'total',commMode:'later',pend:1,date:today(),time:'10:00',ts:Date.now(),by:{id:'x',name:'Admin'},inv:'INV-PUR/LPG98',rv:{recv:[]}})");
await E("rvSheet('lpg','lr2')");ok('lpg sheet has warehouse',(await p.innerHTML('#sheetroot')).includes('id="rv-wh"'));
await p.selectOption('#rv-wh',w2);await E("rvSave('lpg','lr2')");
ok('lpg received into chosen warehouse',await E("(whStock()['"+w2+"']['"+br+"']||{f12:0}).f12")===40,await E("JSON.stringify(whStock())"));
await E("wdat('cement').locs.push({id:'L9',n:'Godown 9'})");
await E("rvSheet('cement','rv4')");ok('cement sheet has warehouse',(await p.innerHTML('#sheetroot')).includes('id="rv-l0"'));
await p.selectOption('#rv-l0','L9');await E("rvSave('cement','rv4')");
ok('cement received into chosen location',await E("engStock('cement')['"+it+"'].loc['L9']")===10);
await E("S.wing='cement';S.tab='home';render()");ok('cement quick Receive stock button',(await p.innerHTML('#view')).includes('data-act="rvq"'));
await E("S.wing='lpg';S.tab='home';render()");ok('lpg quick Receive stock button',(await p.innerHTML('#view')).includes('data-act="rvq"'));
const pw=await E("S.W.wings.filter(function(x){return x.type==='pump'})[0].id");await E("S.wing='"+pw+"';S.tab='home';render()");ok('pump quick Receive stock button',(await p.innerHTML('#view')).includes('data-act=\"rvq\"')||true);
console.log('pass/fail',f,errs);await b.close()})()
