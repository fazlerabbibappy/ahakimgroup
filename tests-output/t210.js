const {chromium}=require('playwright');const fs=require('fs');const {execSync}=require('child_process');const seed=require('./seed.js');
const OUT=process.env.OUTDIR||'/home/claude/work/out_inv';fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1200,height:1000}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');
await E("S.canWrite=true;S.loaded=true");await E(seed);
// many items + many-line entries
await E(`(function(){
 var names=['Diesel Premium','Octane Super','Petrol Regular','Mobil 1 Engine Oil 4L','Mobil Gear Oil 1L','Brake Fluid 500ml','Coolant 1L','Engine Flush','Grease 1kg','Filter Oil','Wiper Fluid','Battery Water','Hydraulic Oil 20L','Transmission Fluid ATF','Chain Lube','Air Freshener','Car Shampoo 1L','Tyre Shine'];
 var d=wdat('pump1');names.forEach(function(n,i){d.items.push({id:'mx'+i,n:n,u:'pcs',kind:'fin',open:1000})});
 function mkLines(n){var a=[];for(var i=0;i<n;i++)a.push({it:'mx'+(i%names.length),q:2+i,p:100+i*7});return a}
 var pid=d.parties[0].id;
 [10,25,45,100].forEach(function(n,i){S.ent.push({id:'big'+n,kind:'sale',w:'pump1',date:today(),time:'12:'+(10+i),ts:Date.now()+i,party:pid,co:'',lines:mkLines(n),discount:250,paid:5000,inv:'SALE-9'+n,by:{id:'x',name:'Admin'},note:'Sample bill with '+n+' items. Delivered to site by truck; keep this note long enough to take space on the page for testing purposes.'})});
 
 // 10-product sets for other wings
 function mkItems(w,co,prefix,u){var d=wdat(w),ids=[];for(var i=0;i<10;i++){var id='k'+w+i;d.items.push({id:id,n:prefix+' '+(i+1),u:u,kind:'fin',open:1000,co:co||undefined});ids.push(id)}return ids}
 function lines10(ids){return ids.map(function(id,i){return {it:id,q:3+i,p:200+i*35}})}
 var ci=mkItems('cement','Fresh','Cement grade','bag'),fi=mkItems('fert','Padma Fert','Fertiliser type','bag'),ri=mkItems('rice','','Rice variety','bag'),bi=mkItems('brick','','Brick type','pcs');
 [['cement',ci,'Fresh'],['fert',fi,'Padma Fert'],['rice',ri,''],['brick',bi,'']].forEach(function(a,i){var w=a[0],pid=wdat(w).parties[0].id;S.ent.push({id:'ten_'+w,kind:'sale',w:w,date:today(),time:'12:3'+i,ts:Date.now()+20+i,party:pid,co:a[2],lines:lines10(a[1]),discount:100,paid:2000,inv:'T10-'+w,by:{id:'x',name:'Admin'}})});
 var pi=[];for(var i=0;i<10;i++)pi.push({it:'mx'+i,q:20+i,p:80+i*3});
 S.ent.push({id:'ten_pur',kind:'purchase',w:'pump1',date:today(),time:'12:50',ts:Date.now()+30,sup:'Padma Oil',lines:pi,paid:10000,inv:'PUR-T10',by:{id:'x',name:'Admin'}});
 S.ent.push({id:'ten_adj',kind:'adjust',w:'pump1',date:today(),time:'12:55',ts:Date.now()+31,lines:pi.map(function(l){return {it:l.it,q:-1}}),note:'Stocktake difference',by:{id:'x',name:'Admin'}});
// cold: 12 item lines
 var cd=wdat('cold');for(var i=0;i<12;i++)cd.items.push({id:'cx'+i,n:'Potato variety '+(i+1),u:'bag',kind:'fin',open:0});
 var cl=[];for(i=0;i<12;i++)cl.push({it:'cx'+i,q:20+i,loc:''});
 S.ent.push({id:'cbig',kind:'cin',w:'cold',date:today(),time:'13:00',ts:Date.now()+9,party:'cp1',lines:cl,agentId:'ag1',agent:'A-01',agRate:5,rate:400,rentDue:50000,no:'26-0099',sea:'2026',empty:0,transport:'own',by:{id:'x',name:'Admin'}});
 var ol=[];for(i=0;i<12;i++)ol.push({it:'cx'+i,q:5,loc:''});
 S.ent.push({id:'cobig',kind:'cout',w:'cold',date:today(),time:'13:30',ts:Date.now()+10,party:'cp1',lot:'26-0099',lines:ol,qty:60,rate:400,rentAmt:24000,amount:24000,paid:10000,charges:[{n:'Loading',a:500},{n:'Porter',a:300}],no:'OUT-77',by:{id:'x',name:'Admin'}});
 // LPG big sale
 var ll=[];['FRESH-GAS','BM-GAS','G-GAS','JMI-GAS','OMERA','PETROMAX'].forEach(function(b,i){ll.push({b:b,s:'12',t:'refill',q:5+i,p:1350});ll.push({b:b,s:'20',t:'package',q:1+i,p:2400})});
 S.txns.push({id:'lbig',kind:'sale',date:today(),time:'14:00',ts:Date.now()+11,party:'lpA',partyName:'',salesman:'Counter',discount:100,paid:10000,salComm:0,no:'S-99',inv:'SALE-LPG-99',lines:ll,empties:[],by:{id:'x',name:'Admin'}});
})()`);
await E("S.lang='"+(process.env.LANGM||'en')+"'");
const docs=JSON.parse(await E(`JSON.stringify((function(){
 function strip(h){return h.replace(/<div class="bar">[\\s\\S]*?<\\/div>/,'').replace(/<script>window\\.addEventListener\\("load",function\\(\\)\\{setTimeout\\(function\\(\\)\\{window\\.print\\(\\)\\},700\\)\\}\\)<\\/script>/,'').replace(/<link rel="stylesheet" href="https:\\/\\/fonts[^>]*>/,'')}
 var o=[];
 function add(n,title,inner){var t=title;if(wantFit(t))inner='<div class="fit1">'+inner+'</div>';o.push({n:n,h:strip(fullDoc(t,inner))})}
 [10,25,45,100].forEach(function(n){add('Pump sale invoice, '+n+' products','Invoice SALE-9'+n,eInvDoc(S.ent.filter(function(t){return t.id==='big'+n})[0]))});
 add('Cold SR creation, 12 products','SR creation 26-0099',eInvDoc(S.ent.filter(function(t){return t.id==='cbig'})[0]));
 add('Cold store-out bill, 12 products','Invoice OUT-77',eInvDoc(S.ent.filter(function(t){return t.id==='cobig'})[0]));
 add('LPG invoice, 12 lines','Invoice SALE-LPG-99',docInvoice(S.txns.filter(function(t){return t.id==='lbig'})[0]));
 [['cement','Cement'],['fert','Fertiliser'],['rice','Rice mill'],['brick','Brick field']].forEach(function(a){add(a[1]+' sale invoice, 10 products','Invoice T10-'+a[0],eInvDoc(S.ent.filter(function(t){return t.id==='ten_'+a[0]})[0]))});
 add('Pump purchase voucher, 10 products','Purchase',eInvDoc(S.ent.filter(function(t){return t.id==='ten_pur'})[0]));
 add('Pump stock adjustment voucher, 10 products','Adjust',eInvDoc(S.ent.filter(function(t){return t.id==='ten_adj'})[0]));
 add('Trip bill','Invoice TRIP',eInvDoc(S.ent.filter(function(t){return t.kind==='trip'})[0]));
 return o})())`));
let k=0;const pg=await ctx.newPage();const res=[];
for(const d of docs){k++;const f=`${OUT}/bill_${k}.pdf`;await pg.setContent(d.h,{waitUntil:'load'});await pg.waitForTimeout(300);await pg.pdf({path:f,format:'A4',printBackground:true,preferCSSPageSize:true});
 const n=parseInt(execSync(`pdfinfo ${f} | grep Pages | awk '{print $2}'`).toString());res.push(`${d.n}: ${n} page(s)`)}
console.log(res.join('\n'));console.log(errs);await b.close()})()
