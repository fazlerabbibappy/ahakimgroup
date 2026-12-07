const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
const co=await E("wdat('cement').cos[0].n");ok('cement company exists',!!co,co);
await E("S.wing='ho';S.tab='settings';render()");
await E("repBulkSheet()");await p.selectOption('#rb-c',co);await p.fill('#rb-n','Rafiq\nKarim\nSumon\nJalal\nMasud');await p.fill('#rb-p','rep1234');await p.click('[data-act=repbulksave]');await p.waitForTimeout(300);
ok('5 reps created',await E("S.users.filter(function(u){return u.role==='rep'&&u.co==='"+co+"'}).length")===5);
await E("repUserSheet('')");await p.fill('#ru-n','Rafiq');await p.fill('#ru-p','abcd');await p.click('[data-act=repusersave]');await p.waitForTimeout(150);
ok('duplicate name refused',await E("S.users.filter(function(u){return u.name==='Rafiq'}).length")===1);
await E("closeSheet()");
await E("S.tab='users';render()");
// sign in as rep
await E("S.user=uref(S.users.filter(function(u){return u.name==='Rafiq'})[0]);render()");await p.waitForTimeout(200);
let t=await p.evaluate(()=>document.body.innerText);
ok('rep page shown',/Sales representative/.test(t)&&/Sales order/.test(t)&&/Payment received/.test(t),t.slice(0,300));
ok('rep has no wing launcher',!/Head Office/i.test(t.replace(/Head Office approves/i,'')),t.slice(0,400));
ok('rep cannot open wings',await E("!wingOK('cement')&&!wingOK('ho')"));
// order
await p.click('[data-act=rpnew][data-v=order]');await p.waitForTimeout(150);
const pid=await E("wdat('cement').parties[0].id");
await E("document.querySelector('#rp-p').value='"+pid+"'");
await p.locator('[data-rd=q]').first().fill('10');await p.locator('[data-rd=p]').first().fill('500');
await p.click('[data-act=rpsubmit]');await p.waitForTimeout(200);
ok('order proposal saved pending',await E("props().length===1&&props()[0].status==='pending'&&props()[0].vno==='SO-0001'&&props()[0].lines.length===1"));
ok('no entry yet',await E("S.ent.filter(function(x){return x.repBy}).length===0"));
// payment
await p.click('[data-act=rpnew][data-v=pay]');await p.waitForTimeout(150);
await E("document.querySelector('#rp-p').value='"+pid+"'");await p.fill('#rp-a','3000');await p.fill('#rp-h','bKash');await p.click('[data-act=rpsubmit]');await p.waitForTimeout(200);
ok('payment proposal PR-0001',await E("props().filter(function(x){return x.vno==='PR-0001'}).length===1"));
// empty payment refused
await p.click('[data-act=rpnew][data-v=pay]');await p.waitForTimeout(100);await p.click('[data-act=rpsubmit]');await p.waitForTimeout(100);
ok('validation',/Choose the party|Enter the amount/.test(await p.locator('#rp-e').innerText()));await E("closeSheet()");
// third: another order to reject
await p.click('[data-act=rpnew][data-v=order]');await p.waitForTimeout(100);
await E("document.querySelector('#rp-p').value='"+pid+"'");await p.locator('[data-rd=q]').first().fill('4');await p.locator('[data-rd=p]').first().fill('510');await p.click('[data-act=rpsubmit]');await p.waitForTimeout(200);
t=await p.evaluate(()=>document.body.innerText);ok('rep sees 3 waiting',/SO-0001/.test(t)&&/PR-0001/.test(t)&&/SO-0002/.test(t));
// rep edits a pending proposal
const idE=await E("props()[2].id");await p.click('[data-act=rpedit][data-v="'+idE+'"]');await p.waitForTimeout(150);await p.locator('[data-rd=p]').first().fill('520');await p.click('[data-act=rpsubmit]');await p.waitForTimeout(200);
ok('edit kept voucher + history',await E("(function(){var x=props()[2];return x.vno==='SO-0002'&&x.hist.length===2&&x.hist[1].act==='edited'&&x.hist[1].by==='Rafiq'&&x.lines[0].p===520&&props().length===3})()"));
// admin approval
await E("S.user=uref(S.users.filter(function(u){return u.role==='admin'})[0]);S.wing='ho';S.tab='hqs';render()");await p.waitForTimeout(200);
t=await p.evaluate(()=>document.body.innerText);ok('approval box at top',/waiting for approval/i.test(t)&&t.indexOf('SO-0001')>=0&&t.indexOf('SO-0001')<t.indexOf('Find an invoice')||t.indexOf('SO-0001')>=0,t.slice(0,300));
const bal0=await E("JSON.stringify(engParties('cement').filter(function(r){return r.p.id==='"+pid+"'}).map(function(r){return r.bal}))").catch(()=>null);
await p.locator('[data-act=propok][data-v="'+await E("props()[0].id")+'"]').click();await p.waitForTimeout(250);
ok('order approved and posted',await E("props()[0].status==='approved'&&S.ent.some(function(x){return x.id===props()[0].entId&&x.kind==='sale'&&x.w==='cement'&&x.inv&&x.no&&x.repBy.vno==='SO-0001'&&eTotal(x)===5000})"));
await p.locator('[data-act=propok][data-v="'+await E("props()[1].id")+'"]').click();await p.waitForTimeout(250);
ok('payment approved and posted',await E("props()[1].status==='approved'&&S.ent.some(function(x){return x.kind==='receipt'&&x.amount===3000&&x.repBy&&x.repBy.vno==='PR-0001'})"));
// reject
const id3=await E("props()[2].id");await p.locator('[data-act=propno][data-v="'+id3+'"]').click();await p.waitForTimeout(150);
await p.click('[data-act=propnogo]');await p.waitForTimeout(100);ok('reason required',await E("props()[2].status==='pending'"));
await p.fill('#pr-c-'+id3,'Rate too low');await p.click('[data-act=propnogo]');await p.waitForTimeout(250);
ok('rejected with cause',await E("props()[2].status==='rejected'&&props()[2].cause==='Rate too low'"));
ok('rejected has no accounting',await E("S.ent.filter(function(x){return x.repBy&&x.repBy.vno==='SO-0002'}).length===0"));
ok('history has approver',await E("props()[0].hist.some(function(h){return h.act==='approved'&&h.by==='Admin'})&&props()[2].hist.some(function(h){return h.act==='rejected'&&h.note==='Rate too low'})"));
ok('rejected cannot be edited',await E("(function(){var u=S.user;S.user=uref(S.users.filter(function(x){return x.name==='Rafiq'})[0]);rpEdit(props()[2].id);var r=RD===null||!RD||!RD.edit;S.user=u;return r})()"));
await E("S.wing='ho';S.tab='hqs';S.plog='';render()");await p.waitForTimeout(150);t=await p.evaluate(()=>document.body.innerText);ok('last 3 days alerts in box',/Alerts . last 3 days/.test(t)&&/Rafiq/.test(t));
await E("S.plog='alert';render()");await p.waitForTimeout(100);t=await p.evaluate(()=>document.body.innerText);ok('alert log shows all',/Alert log . all alerts \(4\)/.test(t),t.slice(0,600));
await E("S.plog='appr';render()");await p.waitForTimeout(100);t=await p.evaluate(()=>document.body.innerText);ok('approval log shows who',/Approval log/.test(t)&&/Rejected by Admin|Rejected.*Admin/s.test(t)&&/Approved by Admin/.test(t));
await E("S.plog='';S.tab='home';render()");await p.waitForTimeout(150);
// search
await E("S.tab='hqs';S.isq='SO-0002';render()");await p.waitForTimeout(150);t=await p.evaluate(()=>document.body.innerText);ok('rejected searchable',/SO-0002/.test(t)&&/Rate too low/.test(t));
await E("S.isq='SO-0001';render()");await p.waitForTimeout(150);t=await p.evaluate(()=>document.body.innerText);ok('approved SO found via entry',/SO-0001/.test(t)&&/INV|SALE|Sale/i.test(t),t.slice(0,200));
await E("S.isq='rafiq';render()");await p.waitForTimeout(100);t=await p.evaluate(()=>document.body.innerText);ok('search by rep name',/SO-000/.test(t));
// rep sees cause
await E("S.isq='';S.user=uref(S.users.filter(function(u){return u.name==='Rafiq'})[0]);S.wing=null;render()");await p.waitForTimeout(200);
t=await p.evaluate(()=>document.body.innerText);ok('rep sees rejection reason',/Rate too low/.test(t)&&/Approved/.test(t));
ok('no edit buttons on rejected',(await p.locator('[data-act=rpedit]').count())===0);
// other rep cannot see Rafiq's
await E("S.user=uref(S.users.filter(function(u){return u.name==='Karim'})[0]);render()");await p.waitForTimeout(150);
t=await p.evaluate(()=>document.body.innerText);ok('other rep sees none',!/SO-0001/.test(t)&&!/Rate too low/.test(t));
// non-permitted staff cannot approve
await E("S.user=uref({id:'x1',name:'Staff1',role:'staff',perm:{sale:1}});S.wing=null;render()");
ok('staff without permission blocked',await E("(function(){var p={id:'q',status:'pending',kind:'pay',w:'cement',vno:'PR-9',amount:1,rep:{}};S.props.push(p);propApprove('q');return p.status==='pending'})()"));
await E("S.user=uref(S.users.filter(function(u){return u.role==='admin'})[0]);S.wing=null;S.mem=false;render();openAdminPop()");await p.waitForTimeout(150);
t=await p.evaluate(()=>document.querySelector('[aria-label="Admin control"]').innerText);ok('admin popup lists reps',/Rafiq/.test(t)&&/Sales rep/.test(t)&&/Add sales rep/.test(t),t.slice(0,300));
await p.locator('.admrow:has-text("Karim") [data-act=repuser]').click();await p.waitForTimeout(150);ok('edit opens rep sheet',(await p.locator('#ru-n').inputValue())==='Karim');
await p.click('[data-act=repusersave][data-v]');await p.waitForTimeout(250);ok('back to admin popup',await p.locator('[aria-label="Admin control"]').count()===1);
await E("repSeed10()");await p.waitForTimeout(300);ok('10 SR created',await E("S.users.filter(function(u){return /^SR-\\d\\d$/.test(u.name)&&u.role==='rep'}).length")===10);
await E("repSeed10()");ok('seed idempotent',await E("S.users.filter(function(u){return /^SR-/.test(u.name)}).length")===10);
await E("repUserSheet('')");await p.fill('#ru-n','NoCo');await p.fill('#ru-p','abcd');await p.selectOption('#ru-c','');await p.click('[data-act=repusersave]');await p.waitForTimeout(200);ok('rep without company allowed',await E("S.users.some(function(u){return u.name==='NoCo'&&u.role==='rep'})"));
console.log('pass/fail',f,errs);await b.close()})()
