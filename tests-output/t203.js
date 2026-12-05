const {chromium}=require('playwright');const fs=require('fs');const {execSync}=require('child_process');const seed=require('./seed.js');
const OUT='/home/claude/work/out';fs.mkdirSync(OUT+'/var',{recursive:true});
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1200,height:1000}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');
await E("S.canWrite=true;S.loaded=true");await E(seed);
const pdfPage=await ctx.newPage();
const variants=[
 ['default','S.lang="en"'],
 ['brand hidden','layOf("cement").showBrand=0;layOf("cold").showBrand=0;layOf("pump1").showBrand=0;layOf("lpg").showBrand=0;layOf("logi").showBrand=0'],
 ['custom brand + slogan + footer note','["cement","cold","pump1","lpg","logi"].forEach(function(w){var L=layOf(w);L.showBrand=1;L.brand="A. Hakim Group";L.slogan="Quality you can trust";L.foot="Thank you for your business"})'],
 ['payment details + terms + note','["cement","pump1","lpg","logi"].forEach(function(w){var L=layOf(w);L.invPay="bKash 01700-000000 (Personal)\\nBank: Sonali Bank A/C 1234";L.invTerms=["Goods once sold are not returnable.","Payment within 15 days."];L.invNote="Computer generated invoice."})'],
 ['no logo','["cement","cold","pump1","lpg","logi"].forEach(function(w){layOf(w).logo=0})'],
 ['cold: contact bottom + hide agent','layOf("cold").contactPos="bottom";'],
 ['cold: contact hidden','layOf("cold").contactPos="none";layOf("cold").showContact=0'],
 ['credit line hidden','S.cfg.credit=S.cfg.credit||{};S.cfg.credit.mode="hide"'],
 ['credit line shown','S.cfg.credit.mode="show"'],
 ['Bangla','S.lang="bn"'],
 ['Bangla + English','S.lang="both"'],
 ['English again','S.lang="en"'],
 ['discount cap 1%, credit cap 10%','["cement","cold","pump1"].forEach(function(w){wing(w).discOn=1;wing(w).discMax=1;wing(w).credMax=10})'],
];
const docsPlan=`(function(){
 function strip(h){return h.replace(/<div class="bar">[\\s\\S]*?<\\/div>/,'').replace(/<script>window\\.addEventListener\\("load",function\\(\\)\\{setTimeout\\(function\\(\\)\\{window\\.print\\(\\)\\},700\\)\\}\\)<\\/script>/,'').replace(/<link rel="stylesheet" href="https:\\/\\/fonts[^>]*>/,'')}
 var o=[];function add(n,title,inner){try{o.push({n:n,h:strip(fullDoc(title,inner))})}catch(e){o.push({n:n,err:e.message})}}
 function first(w,k){return S.ent.filter(function(t){return t.w===w&&t.kind===k})[0]}
 add('Cement sale invoice','Invoice',eInvDoc(first('cement','sale')));
 add('Pump sale invoice','Invoice',eInvDoc(first('pump1','sale')));
 add('Pump voucher (expense)','V',eInvDoc(first('pump1','expense')));
 add('Pump fuel shift voucher','V',eInvDoc(first('pump1','shift')));
 add('Trip bill','Trip',eInvDoc(first('logi','trip')));
 add('Cold SR creation','SR',eInvDoc(first('cold','cin')));
 add('Cold store-out bill','Out',eInvDoc(first('cold','cout')));
 var ls=S.txns.filter(function(t){return t.kind==='sale'})[0];add('LPG invoice','LPG',docInvoice(ls));
 add('LPG receipt entry','LPG',docTxn(S.txns.filter(function(t){return t.kind==='receipt'})[0]));
 S.rw='cement';S.hp='all';S.rbm='full';S.rbg='';S.rbq='';var d=rbData();add('Cement full summary report','R','<style>@page{size:A4 landscape}</style>'+rcHtml(d));
 S.rbm='bal';S.rbg='cust';d=rbData();add('Cement party balances report','R','<style>@page{size:A4 landscape}</style>'+rcHtml(d));
 return o})()`;
const all=[];let report=[];
for(const [name,code] of variants){
  await E(code);
  const docs=JSON.parse(await E("JSON.stringify("+docsPlan+")"));
  for(const d of docs){
    if(d.err){report.push(name+' | '+d.n+' ERR '+d.err);continue}
    const tag=`<div style="font:bold 11px Arial;background:#fff3cd;border:1px solid #e0c36a;padding:3px 8px;margin-bottom:6px">VARIANT: ${name} &nbsp;|&nbsp; ${d.n}</div>`;
    const html=d.h.replace('<div class="doc">','<div class="doc">'+tag);
    const f=`${OUT}/var/v${String(all.length+1).padStart(3,'0')}.pdf`;
    await pdfPage.setContent(html,{waitUntil:'domcontentloaded'});await pdfPage.pdf({path:f,format:'A4',printBackground:true,margin:{top:'12mm',bottom:'12mm',left:'10mm',right:'10mm'}});all.push(f);
    // simple assertions
    const txt=await pdfPage.evaluate(()=>document.body.innerText);
    report.push(`${name} | ${d.n} | chars ${txt.length}`+(name==='brand hidden'&&/A\. Hakim Group/.test(txt)?' FAIL brand still shown':'')+(name==='credit line hidden'&&/Software created by/.test(txt)?' FAIL credit shown':'')+(name==='credit line shown'&&!/Software created by/.test(txt)?' (credit line not on this doc)':'')+(name==='custom brand + slogan + footer note'&&!/Quality you can trust/.test(txt)?' (slogan not on this doc)':'')+(name==='payment details + terms + note'&&/Invoice|Bill/.test(d.n)&&!/bKash/.test(txt)?' (pay details not on this doc)':''));
  }
}
execSync(`qpdf --empty --pages ${all.map(f=>"'"+f+"'").join(' ')} -- '${OUT}/SETTINGS-VARIANTS.pdf'`);
fs.writeFileSync(OUT+'/variants.txt',report.join('\n'));console.log(report.join('\n'));console.log('PAGE ERRORS',errs.slice(0,5));await b.close()})()
