const {chromium}=require('playwright');const fs=require('fs');const {execSync}=require('child_process');const seed=require('./seed.js'),seed2=require('./seed2.js');
const OUT='/home/claude/work/out_2m';fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1200,height:1000}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');
await E("S.canWrite=true;S.loaded=true");
console.log('seed1',(await E(seed)).slice(0,200));console.log('seed2',await E(seed2));
// LPG earlier months too
await E(`(function(){var U=100;function T(o){o.id='lt'+(++U);o.ts=Date.now()-U*3600000;o.date=addDays(today(),-o.day);o.time='11:00';o.by={id:'x',name:'Admin'};delete o.day;if(o.kind==='sale'||o.kind==='purchase')o.inv=nextInvCode('lpg',o.kind);S.txns.push(o)}
 T({kind:'purchase',day:56,supplier:'FRESH-GAS',lines:[{b:'FRESH-GAS',s:'12',t:'buy',q:250,p:1120}],empties:[],paid:200000,commission:5000,commBasis:'total',commMode:'later',pend:0});
 T({kind:'sale',day:40,party:'lpA',partyName:'',salesman:'Counter',discount:0,paid:90000,salComm:0,no:'S-0',lines:[{b:'FRESH-GAS',s:'12',t:'refill',q:70,p:1340}],empties:[],pend:0});
 T({kind:'expense',day:30,cat:'Salaries',amount:28000,paidTo:'Staff'});})()`);
// independent expectations
const chk=JSON.parse(await E(`(function(){
 var o=[],fail=[];function c(n,a,b){var ok=Math.abs(a-b)<0.01;o.push((ok?'OK  ':'FAIL')+' '+n+': '+a+' vs '+b);if(!ok)fail.push(n)}
 S.hp='custom';S.xf=addDays(today(),-59);S.xt=today();S.rw='*';S.rbm='full';S.rbg='';S.rbq='';
 var ws=S.W.wings.map(function(w){return w.id}),rg=xrange('custom');
 var d=rbData();var idx=function(n){return d.head.indexOf(n)};
 ['cement','fert','pump1','pump2'].forEach(function(w){
   var row=d.rows.filter(function(r){return r[0]===wname(w)})[0];
   var ce=0,cr=0;S.ent.forEach(function(t){if(t.w!==w||t.date<rg.from||t.date>rg.to)return;if(t.kind==='purchase')ce+=+t.commission||0;if(t.kind==='commadj')ce+=+t.amount||0;if(t.kind==='commrec')cr+=+t.amount||0});
   var sp=engSups(w),pend=0;Object.keys(sp).forEach(function(k){pend+=sp[k].cOut});
   c(w+' commission earned',row[idx('Commission earned')],ce);c(w+' commission received',row[idx('Commission received')],cr);c(w+' commission pending',row[idx('Commission pending (now)')],pend);
   // pending = earned all-time - received all-time
   var ea=0,ra=0;S.ent.forEach(function(t){if(t.w!==w)return;if(t.kind==='purchase')ea+=+t.commission||0;if(t.kind==='commadj')ea+=+t.amount||0;if(t.kind==='commrec')ra+=+t.amount||0});c(w+' pending = earned - received (all time)',pend,ea-ra);
 });
 var sumSales=0;S.ent.forEach(function(t){if(t.kind==='sale'&&t.date>=rg.from)sumSales+=eTotal(t)});
 return JSON.stringify({o:o,fail:fail,range:[rg.from,rg.to],cement:d.rows.filter(function(r){return r[0]===wname('cement')})[0]})})()`));
console.log(chk.o.join('\n'));console.log('FAILS',chk.fail,chk.range);console.log(JSON.stringify(chk.cement));
// build PDFs
const gen=`(function(){
 function strip(h){return h.replace(/<div class="bar">[\\s\\S]*?<\\/div>/,'').replace(/<script>window\\.addEventListener\\("load",function\\(\\)\\{setTimeout\\(function\\(\\)\\{window\\.print\\(\\)\\},700\\)\\}\\)<\\/script>/,'').replace(/<link rel="stylesheet" href="https:\\/\\/fonts[^>]*>/,'')}
 var out=[];
 function rep(n,m,g,cc,f,t,w,sec){S.hp='custom';S.xf=f;S.xt=t;S.rw=w||'*';S.rbm=m;S.rbg=g||'';S.rbcc=cc||'';S.rbq='';S.rbgs=1;S.hps=null;var d=rbData();out.push({n:n,h:strip(fullDoc(d.title,'<style>@page{size:A4 landscape}</style>'+rcHtml(d)))})}
 var T=today(),F=addDays(T,-59),M1E=addDays(T,-30),M2S=addDays(T,-29);
 rep('FULL SUMMARY, 2 months, all wings','full','',null,F,T);
 rep('FULL SUMMARY, first month, all wings','full','',null,F,M1E);
 rep('FULL SUMMARY, second month, all wings','full','',null,M2S,T);
 ['cement','fert','pump1','pump2','lpg'].forEach(function(w){rep('FULL SUMMARY, 2 months, '+wname(w),'full','',null,F,T,w)});
 rep('COMPANY REPORT summary, 2 months, cement + fertiliser','comp','sum','',F,T);
 rep('COMPANY ACCOUNT by date, Fresh (cement), 2 months','comp','led','Fresh',F,T,'cement');
 rep('COMPANY ACCOUNT by date, Bashundhara (cement), 2 months','comp','led','Bashundhara',F,T,'cement');
 rep('COMPANY sales party balances, cement, 2 months','comp','pbal','',F,T,'cement');
 rep('Sales report, 2 months, all wings','sales','',null,F,T);
 rep('Expenses report, 2 months, all wings','exp','head',null,F,T);
 return out})()`;
const docs=JSON.parse(await E("JSON.stringify("+gen+")"));
const pg=await ctx.newPage();const files=[];let k=0;
for(const d of docs){k++;const f=`${OUT}/p${String(k).padStart(2,'0')}.pdf`;await pg.setContent(d.h,{waitUntil:'domcontentloaded'});await pg.pdf({path:f,format:'A4',landscape:true,printBackground:true,margin:{top:'10mm',bottom:'10mm',left:'8mm',right:'8mm'}});files.push(f);console.log(k,d.n)}
execSync(`qpdf --empty --pages ${files.join(' ')} -- ${OUT}/Full-summary_2-months_with-commission.pdf`);
console.log(errs);await b.close()})()
