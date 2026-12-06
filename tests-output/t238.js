const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x||'').slice(0,300));if(!c)f++};
const J=async c=>JSON.parse(await E("JSON.stringify("+c+")"));
const snap=()=>J("(function(){var s=engSups('cement'),o={};Object.keys(s).forEach(function(k){o[k]=[s[k].due,s[k].cOut,s[k].bought]});var ps=engParties('cement').map(function(x){return [x.p.n,x.total]});return {s:o,ps:ps,sales:entsOf('cement').filter(function(t){return t.kind==='sale'}).reduce(function(a,t){return a+eTotal(t)},0),n:S.ent.length}})()");
const a=await snap();
await E("S.wing='cement';S.tab='wset';S.sub=null;S.wsec='cos';render()");
// find the settings section for companies
const found=await p.evaluate(()=>[...document.querySelectorAll('[data-ecfg=co][data-k=n]')].map(i=>i.value+(i.disabled?' (disabled)':'')));console.log(found);
ok('name boxes editable even with entries',found.length>=2&&found.every(x=>!/disabled/.test(x)),found);
const fi=await J("wdat('cement').cos.map(function(c){return c.n}).indexOf('Fresh')");await p.fill('[data-ecfg=co][data-k=n][data-i="'+fi+'"]','Fresh Cement Ltd');await p.press('[data-ecfg=co][data-k=n][data-i="'+fi+'"]','Tab');await p.waitForTimeout(300);
const names=await J("wdat('cement').cos.map(function(c){return c.n})");ok('company renamed',names[fi]==='Fresh Cement Ltd',names);
const bnew=await snap();
ok('no old name left in entries',await J("S.ent.filter(function(t){return t.w==='cement'&&(t.co==='Fresh'||t.sup==='Fresh')}).length")===0);
ok('entries moved to new name',await J("S.ent.filter(function(t){return t.w==='cement'&&(t.co==='Fresh Cement Ltd'||t.sup==='Fresh Cement Ltd')}).length")>5);
ok('items moved',await J("wdat('cement').items.filter(function(i){return i.co==='Fresh Cement Ltd'}).length")>=1&&await J("wdat('cement').items.filter(function(i){return i.co==='Fresh'}).length")===0);
ok('supplier balances identical',JSON.stringify(a.s.Fresh)===JSON.stringify(bnew.s['Fresh Cement Ltd'])&&!bnew.s.Fresh,[a.s,bnew.s]);
ok('party balances identical',JSON.stringify(a.ps)===JSON.stringify(bnew.ps),[a.ps,bnew.ps]);ok('sales total identical',a.sales===bnew.sales);
ok('audit logged',await J("S.audit.some(function(e){return /Company renamed: Fresh/.test(e.detail)})"));
// new purchase picks new name & report works
const d=await J("(function(){S.hp='custom';S.xf=addDays(today(),-59);S.xt=today();S.rw='cement';S.rbm='comp';S.rbg='sup';S.rbq='fresh cement';S.rbcc='';S.rbgs=1;var d=rbData();return {rows:d.rows.map(function(r){return r[1]}),pur:d.more[0].rows.length}})()");ok('report finds renamed company',d.rows.length===1&&d.rows[0]==='Fresh Cement Ltd'&&d.pur>0,d);
// duplicate name blocked
await E("S.wing='cement';S.tab='wset';S.wsec='cos';render()");await p.fill('[data-ecfg=co][data-k=n][data-i="0"]','fresh cement ltd');await p.press('[data-ecfg=co][data-k=n][data-i="0"]','Tab');await p.waitForTimeout(250);
ok('duplicate blocked',await J("wdat('cement').cos[0].n")!=='fresh cement ltd');
// non-admin cannot
await E("var u=S.user;S.user={id:'z',name:'Staff',role:'staff'};S.wing='cement';S.tab='wset';S.wsec='cos';render()");
const dis=await p.evaluate(()=>[...document.querySelectorAll('[data-ecfg=co][data-k=n]')].every(i=>i.disabled));console.log('staff sees settings?',dis);
console.log('pass/fail',f,errs);await b.close()})()
