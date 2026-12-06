const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1200,height:1500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+fs.readFileSync('ledger_t.html','utf8')+'</body></html>');await p.waitForTimeout(300);const E=x=>p.evaluate(y=>window.__E(y),x);
await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await E("S.canWrite=true;S.loaded=true");
await E(seed);await E(seed2);await E("closeSheet()");let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x||'').slice(0,300));if(!c)f++};
const J=async c=>JSON.parse(await E("JSON.stringify("+c+")"));
await E(`(function(){var D=today();var l={id:'lnT1',n:'Sonali Bank term loan',type:'bank',lender:'Sonali Bank',ref:'TL-77',rate:12,start:addDays(D,-100),due:addDays(D,200),inst:10,instAmt:11000,terms:'',status:'open',open:0};loans().push(l);
 var u=0;function E1(k,day,a,i,d){S.ent.push({id:'lt'+(++u),kind:k,w:'ho',loan:'lnT1',date:addDays(D,-day),time:'10:00',amount:a,interest:i||0,discount:d||0,ts:Date.now()-u,by:{id:'x',name:'Admin'}})}
 E1('lnin',100,100000);E1('lnpay',70,10000,1000);E1('lnpay',40,10000,800);
 // second loan, no rate
 loans().push({id:'lnT2',n:'Cousin loan',type:'person',lender:'Cousin',rate:'',start:addDays(D,-50),due:'',status:'open',open:50000});})()`);
const c=await J("loanCalc(loanOf('lnT1'))");console.log(JSON.stringify(c));
const A=100000*.12/365*30+90000*.12/365*30+80000*.12/365*40;
const near=(a,b)=>Math.abs(a-b)<0.02;
ok('accrued service charge',near(c.scAcc,A),[c.scAcc,A]);ok('paid',c.scPaid===1800);ok('due now',near(c.scDue,A-1800),c.scDue);ok('principal',c.out===80000&&c.repaid===20000&&c.drawn===100000);
ok('remaining with service charge',near(c.remain,80000+A-1800),c.remain);ok('installments',c.nPay===2&&c.instLeft===8&&c.instLeftAmt===88000);
ok('projection to due date',near(c.proj,80000*.12/365*200),c.proj);
const c2=await J("loanCalc(loanOf('lnT2'))");ok('no rate = no service charge',c2.scAcc===0&&c2.remain===50000,c2);
// as-of in the past
const c3=await J("loanCalc(loanOf('lnT1'),addDays(today(),-60))");ok('as-of earlier date',near(c3.scAcc,100000*.12/365*30+90000*.12/365*10)&&c3.nPay===1,c3);
// wording
await E("S.wing='ho';S.tab='funds';S.sub=null;render()");
let t=await p.evaluate(()=>document.body.innerText);console.log(t.slice(0,60).replace(/\n/g,'|'));
ok('no word interest in UI',!/interest/i.test(await E("(function(){var h=document.body.innerText;S.sub='loan';return h})()")));
// report builder
const R=async(m,g,q,rw)=>JSON.parse(await E("(function(){S.hp='custom';S.xf=addDays(today(),-110);S.xt=today();S.rw='"+(rw||'*')+"';S.rbm='"+m+"';S.rbg='"+g+"';S.rbq='"+(q||'')+"';S.rbcc='';S.rbgs=1;return JSON.stringify(rbData())})()"));
let d=await R('loans','sum');ok('loans sum report rows',d.rows.length===2&&d.rows[0][0]==='Sonali Bank term loan'&&near(d.rows[0][9],A),d.rows);
ok('loans sum remaining',near(d.rows[0][12],80000+A-1800)&&d.rows[0][6]==='2 of 10',d.rows[0]);
d=await R('loans','stm','sonali');ok('statement search',d.rows.some(r=>/^§§Sonali/.test(r[0]))&&!d.rows.some(r=>/Cousin/.test(r[0])),d.rows.map(r=>r[0]));
ok('statement installment numbering',d.rows.some(r=>r[1]==='No. 1 of 10')&&d.rows.some(r=>r[1]==='No. 2 of 10'));
const lastTot=d.rows.find(r=>/^Total for Sonali/.test(r[0]));ok('statement totals',lastTot&&lastTot[3]===20000&&lastTot[4]===1800&&lastTot[7]===80000,lastTot);
ok('position table',d.more[0].rows.length===1&&near(d.more[0].rows[0][8],80000+A-1800),d.more[0].rows);
// profit
d=await R('profit','wing');const names=d.rows.map(r=>r[0]);console.log(names);
const cons=await J("(function(){var rg={from:addDays(today(),-110),to:today()};var rows=rptWings().filter(function(w){return w.id!=='ho'}).map(function(w){return [w.name,wingSum(w.id,rg.from,rg.to).net]});var hoE=S.ent.filter(function(t){return t.w==='ho'&&t.date>=rg.from&&t.date<=rg.to});var hx=hoE.filter(function(t){return t.kind==='expense'}).reduce(function(a,t){return a+q(t.amount)},0)+hoE.filter(function(t){return t.kind==='lnpay'}).reduce(function(a,t){return a+q(t.interest)},0);var hi=hoE.filter(function(t){return t.kind==='income'}).reduce(function(a,t){return a+q(t.amount)},0);return {rows:rows,hx:hx,hi:hi,net:rows.reduce(function(a,r){return a+r[1]},0)-hx+hi}})()");
cons.rows.forEach(r=>{const row=d.rows.find(x=>x[0]===r[0]);ok('wing net '+r[0],row&&near(row[10],r[1]),[row&&row[10],r[1]])});
ok('total net = consolidated',near(d.foot[10],cons.net),[d.foot[10],cons.net]);
ok('service charge row present',d.rows.some(r=>/loan service charge/.test(r[0])&&near(r[9],1800)),d.rows.map(r=>r[0]+':'+r[9]));
ok('gross = income - cogs',d.rows.every(r=>near(r[8],r[4]-r[7])&&near(r[10],r[8]-r[9])));
ok('monthly totals equal',Math.abs(d.more[0].foot[7]-d.foot[10])<0.1,[d.more[0].foot,d.foot[10]]);
d=await R('profit','wing','','cement');ok('single wing no HO rows',d.rows.length===1&&!/Head Office/.test(d.rows[0][0]),d.rows.map(r=>r[0]));
d=await R('profit','month');ok('month report',d.rows.length>=3,d.rows.length);
// UI render of both reports
await E("S.wing='cement';S.tab='rep';S.hp='custom';S.rw='*';S.rbm='profit';S.rbg='wing';S.rbgs=1;render()");
t=await p.evaluate(()=>document.body.innerText);ok('UI profit shows',/Profit and loss/i.test(t)&&/Net profit/i.test(t));
console.log('pass/fail',f,errs);await b.close()})()
