const {chromium}=require('playwright');const fs=require('fs');const {execSync}=require('child_process');const seed=require('./seed.js');const gen=require('./gen.js');
const OUT=process.env.OUTDIR||'/home/claude/work/out';fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT+'/pdf',{recursive:true});
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1200,height:1000}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');
await E("S.canWrite=true;S.loaded=true");
console.log('seed',await E(seed));
const wings=JSON.parse(await E("JSON.stringify(S.W.wings.map(function(w){return w.id}))")).concat(['*']);
const pdfPage=await ctx.newPage();
const report=[];const lang=process.env.LANG_MODE||'en';await E("S.lang='"+lang+"'");
for(const w of wings){
  const red=['stk_chilli','stk_nuts','stk_betel','stk1','stk2','stk3'].includes(w);
  let docs;try{docs=JSON.parse(await E("JSON.stringify(("+gen.toString()+")('"+w+"',"+red+"))"))}catch(e){console.log('GEN FAIL',w,e.message.slice(0,200));report.push({w,fail:e.message.slice(0,200)});continue}
  const errsD=docs.filter(d=>d.err),empt=docs.filter(d=>d.empty),good=docs.filter(d=>d.h);
  const files=[];let i=0;
  for(const d of good){
    i++;const f=`${OUT}/pdf/${w.replace('*','ALL')}_${String(i).padStart(3,'0')}.pdf`;
    await pdfPage.setContent(d.h,{waitUntil:'domcontentloaded'});
    await pdfPage.pdf({path:f,format:'A4',landscape:!!d.land,printBackground:true,margin:{top:'12mm',bottom:'12mm',left:'10mm',right:'10mm'}});files.push(f);
  }
  const merged=`${OUT}/${w.replace('*','ALL-WINGS')}.pdf`;
  if(files.length){const tmp=`${OUT}/_l.txt`;fs.writeFileSync(tmp,files.join('\n'));execSync(`qpdf --empty --pages ${files.map(f=>"'"+f+"'").join(' ')} -- '${merged}'`)}
  report.push({w,docs:docs.length,pdfs:good.length,errors:errsD.map(d=>d.sec+': '+d.n+' → '+d.err),empty:empty=empt.map(d=>d.n)});
  console.log(w,'docs',docs.length,'pdf',good.length,'err',errsD.length,'empty',empt.length);
  errsD.slice(0,8).forEach(d=>console.log('   ERR',d.sec,d.n,d.err));
  fs.writeFileSync(`${OUT}/${w.replace('*','ALL')}.index.json`,JSON.stringify(docs.map(d=>({sec:d.sec,n:d.n,t:d.t,rows:d.rows,err:d.err,empty:d.empty})),null,1));
}
fs.writeFileSync(OUT+'/report.json',JSON.stringify(report,null,1));
console.log('PAGE ERRORS',errs.slice(0,10));
await b.close()})()
