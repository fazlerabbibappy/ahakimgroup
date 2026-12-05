const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c)=>{console.log(c?'ok  ':'FAIL',n);if(!c)f++};
// make sales today + this month for ranking
await E("(function(){var D=today();function m(co,qn,pr,paid,day){openE('sale','cement',{});E.date=addDays(D,-day);E.co=co;E.party=wdat('cement').parties[0].id;E.lines=[{it:wdat('cement').items.filter(function(i){return i.co===co})[0].id,q:qn,p:pr,loc:''}];E.paid=paid;E.paidTouched=true;saveE()}m('Bashundhara','60','520','10000',0);m('Fresh','25','515','5000',0);m('Bashundhara','40','520','0',1)})()");
const exp=JSON.parse(await E("(function(){var td=today(),r=coSoldRows('cement',monthOf(td)+'-01',td);var d=entsOf('cement').filter(function(t){return t.date===td&&t.kind==='sale'});return JSON.stringify({rows:r,todayQ:d.reduce(function(a,t){return a+eQty(t)},0)})})()"));console.log(JSON.stringify(exp));
ok('ranked desc',exp.rows.every((r,i)=>i===0||exp.rows[i-1].q>=r.q));
await E("closeSheet();S.wing='cement';S.tab='home';render()");let t=await p.evaluate(()=>document.body.innerText);ok('wing ranking card',/Sold this month · company ranking/.test(t));
ok('top company first',t.indexOf(exp.rows[0].c)>=0);
await p.screenshot({path:'/tmp/wing.png',fullPage:false});
await E("S.wing='ho';S.tab='home';render()");t=await p.evaluate(()=>document.body.innerText);
ok('HO daily update box',/Cement Distribution · daily update/.test(t));ok('HO credit by company',/Credit party balance · all companies together/.test(t));ok('HO ranking',/Cement sold this month · company ranking/.test(t));
ok('today bags',new RegExp(exp.todayQ+' bags').test(t));
const bx=await p.evaluate(()=>{var e=document.querySelector('.cembox');var r=e.getBoundingClientRect();return [r.width,r.height]});console.log(bx);ok('box big',bx[1]>350);
await p.evaluate(()=>document.querySelector('.cembox').scrollIntoView());await p.screenshot({path:'/tmp/ho.png'});
await p.click('.cembox [data-act=plc]');await p.waitForTimeout(200);t=await p.evaluate(()=>document.body.innerText);console.log(t.slice(0,400).replace(/\n/g,' | '));console.log(S_dbg=await E('S.wing+"|"+S.tab+"|"+S.plc'));ok('click opens cement parties filtered',/Total credit party balance\s*·\s*Fresh/i.test(t));
console.log('pass/fail',f,errs);await b.close()})()
