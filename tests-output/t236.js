const {chromium}=require('playwright');const fs=require('fs');const {execSync}=require('child_process');const seed=require('./seed.js'),seed2=require('./seed2.js');
const OUT='/home/claude/work/out_cr';fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1200,height:1000}});const p=await ctx.newPage();
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");await E(seed);await E(seed2);await E("closeSheet()");
const gen=`(function(){function strip(h){return h.replace(/<div class="bar">[\\s\\S]*?<\\/div>/,'').replace(/<script>window\\.addEventListener[\\s\\S]*?<\\/script>/,'')}
 var out=[];function rep(n,g,qq,cc){S.hp='custom';S.xf=addDays(today(),-59);S.xt=today();S.rw='cement';S.rbm='comp';S.rbg=g;S.rbq=qq||'';S.rbcc=cc||'';S.rbgs=1;var d=rbData();out.push({n:n,h:strip(fullDoc(d.title,'<style>@page{size:A4 landscape}</style>'+rcHtml(d)))})}
 rep('sum','sum');rep('sup','sup','fresh');rep('cpb','cpb','fresh');rep('pdue','pdue','Hakim');return out})()`;
const docs=JSON.parse(await E("JSON.stringify("+gen+")"));const pg=await ctx.newPage();const fl=[];let k=0;
for(const d of docs){k++;const f=`${OUT}/c${k}.pdf`;await pg.setContent(d.h,{waitUntil:'domcontentloaded'});await pg.pdf({path:f,format:'A4',landscape:true,printBackground:true,margin:{top:'10mm',bottom:'10mm',left:'8mm',right:'8mm'}});fl.push(f)}
execSync(`qpdf --empty --pages ${fl.join(' ')} -- ${OUT}/Cement-company-reports.pdf`);await b.close()})()
