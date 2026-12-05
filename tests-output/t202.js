const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');
await E("S.canWrite=true;S.loaded=true");await E(seed);
const res=JSON.parse(await E(`(function(){
 var o=[],ws=S.W.wings.map(function(w){return w.id}),fail=[];
 S.hp='all';S.rbq='';S.rbgs=1;S.rbcr='all';
 function chk(n,a,b){var ok=Math.abs(a-b)<0.01;o.push((ok?'OK  ':'FAIL')+' '+n+' : '+a+' vs '+b);if(!ok)fail.push(n)}
 var rg=xrange('all');var sumS=0,sumP=0,sumE=0,sumBalC=0,sumBalS=0;
 ws.forEach(function(w){
   S.rw=w;
   var rs=sum(rbTx('sale'),function(r){return r.net}),rp=sum(rbTx('purchase'),function(r){return r.net});
   var re=sum(expRows().filter(function(x){return x.w===w}),function(x){return x.amt});
   var es,list;
   if(w==='lpg'){var s=summarize(S.txns);es={sales:s.sales,purchases:s.bought+s.emptyBought,exp:s.exp}}
   else{list=entsOf(w);es=engSummary(w,list,rg.from,rg.to)}
   chk(w+' sales',rs,es.sales);
   if(w!=='lpg')chk(w+' purchases',rp,es.purchases);
   chk(w+' expenses',re,es.exp);
   sumS+=rs;sumP+=rp;sumE+=re;
   // credit list vs party balance report
   S.rbm='bal';S.rbg='cust';S.rbq='';var bd=rbData();var bt=sum(rbCreditList(w),function(x){return x.bal});if(bd&&bd.foot)chk(w+' party bal report total',bd.foot[6],bt);
   // inventory vs engStock
   if(w!=='lpg'){S.rbm='inv';S.rbg='now';var inv=rbData();var tot=0;var st=engStock(w);wdat(w).items.forEach(function(i){tot+=(st[i.id]||{tot:0}).tot});var rt=sum(inv.rows,function(r){return q(String(r[3]).replace(/,/g,''))});chk(w+' stock total',rt,tot);
     S.rbg='sum';var iv=rbData();var cl=sum(iv.rows,function(r){return q(String(r[6]).replace(/,/g,''))});chk(w+' stock closing(in-out)',cl,tot)}
 });
 S.rw='*';
 chk('ALL sales',sum(rbTx('sale'),function(r){return r.net}),sumS);
 chk('ALL purchases',sum(rbTx('purchase'),function(r){return r.net}),sumP);
 S.rbm='exp';S.rbg='list';var ea=rbData();chk('ALL expenses report',ea.foot[5],sumE);
 // full summary all wings row
 S.rbm='full';S.rbg='';var fs=rbData();var ps=function(x){return q(String(x).replace(/[^0-9.-]/g,''))};
 chk('FULL total sales',ps(fs.foot[1]),sumS);chk('FULL purchases',ps(fs.foot[4]),sumP);chk('FULL expenses',ps(fs.foot[6]),sumE);
 chk('FULL rows = wings',fs.rows.length,ws.length);o.push('FULL inventory rows: '+fs.more[0].rows.length);
 // shifting net zero
 S.rbm='shift';S.rbg='sum';var sh=rbData();chk('shift net zero',sh.foot[5],0);chk('shift in=out',sh.foot[3],sh.foot[4]);
 // consolidated report
 try{var c=consol('all');o.push('consol keys: '+Object.keys(c).join(','))}catch(e){o.push('consol err '+e.message)}
 // ho cash vs update page
 try{var R=tdAll(today(),'*');o.push('tdAll ok '+!!R)}catch(e){o.push('tdAll err '+e.message)}
 return JSON.stringify({o:o,fail:fail});
})()`));
console.log(res.o.join('\n'));console.log('FAILS',res.fail);console.log(errs);await b.close()})()
