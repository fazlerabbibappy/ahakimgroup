// in-page seeding code (string evaluated via window.__E)
module.exports=`(function(){
var log=[];var D=function(n){return addDays(today(),-n)};
S.W.ho.accounts[0].open=500000000;readE=function(){};
function mk(kind,w,f,day,tm){
  try{openE(kind,w,{});}catch(e){log.push('OPEN FAIL '+w+' '+kind+' '+e.message);return}
  readE=function(){};E.later='0';E.fromWay='';
  E.date=D(day||0);E.time=tm||'10:00';
  Object.keys(f).forEach(function(k){E[k]=f[k]});if(E.kind==='purchase'&&+E.commission>0){if(E.commBasis==='unit'){(E.lines||[]).forEach(function(l){l.cr=E.commission})}else{E.commLegacy=E.commission}}
  saveE();
  var er=E&&E.err;
  if(er){log.push('ERR '+w+' '+kind+': '+er);E=null;var r=document.querySelector('#sheetroot');if(r)r.innerHTML='';return}
}
function it(w,n,co){var a=wdat(w).items.filter(function(i){return i.n.toLowerCase().indexOf(n.toLowerCase())===0&&(!co||i.co===co)})[0];return a?a.id:''}
function ln(w,n,q,p,co){return [{it:it(w,n,co),q:q,p:p,loc:''}]}
// ---- add items where wings have none
var fert=wdat('fert');fert.cos=[{n:'Padma Fert'},{n:'Jamuna Fert'}];fert.items=[{id:'fi1',n:'Urea 50 kg',u:'bag',co:'Padma Fert',kind:'fin',open:0},{id:'fi2',n:'TSP 50 kg',u:'bag',co:'Jamuna Fert',kind:'fin',open:0}];
['stk1','stk2','stk3'].forEach(function(w,i){wdat(w).items=[{id:'x'+w,n:['Wheat','Lentil','Onion'][i]+' 2026',u:'kg',kind:'fin',open:0}]});
// ---- cement
mk('purchase','cement',{sup:'Fresh',lines:ln('cement','Cement',500,480,'Fresh'),paid:'100000',paidTouched:true,commBasis:'unit',commission:'5'},18);
mk('purchase','cement',{sup:'Bashundhara',lines:ln('cement','Cement',300,485,'Bashundhara'),paid:'145500',paidTouched:true},15);
mk('sale','cement',{co:'Fresh',party:'__new',partyNew:'Hakim Builders',partyPhone:'01712000001',partyAddr:'Lalmonirhat Sadar',lines:ln('cement','Cement',100,520,'Fresh'),paid:'30000',paidTouched:true},12);
mk('sale','cement',{co:'Bashundhara',party:'__new',partyNew:'Rahman Traders',partyPhone:'01712000002',partyAddr:'Hatibandha',lines:ln('cement','Cement',50,525,'Bashundhara'),discount:'500',paid:'',},9);
mk('receipt','cement',{party:wdat('cement').parties[0].id,co:'Fresh',amount:'10000'},7);
mk('payment','cement',{sup:'Fresh',amount:'50000'},6);
mk('expense','cement',{cat:'Salaries',amount:'15000',paidTo:'Staff'},5);
mk('expense','cement',{cat:'__new',catNew:'Godown rent',amount:'8000',paidTo:'Mr Karim'},4);
mk('commrec','cement',{sup:'Fresh',amount:'2000',method:'cash'},3);
mk('commadj','cement',{sup:'Fresh',amount:'-500'},3);
mk('adjust','cement',{lines:[{it:it('cement','Cement',null),q:-3,loc:''}],note:'Damaged bags'},2);
mk('badj','cement',{who:'party',party:wdat('cement').parties[0].id,co:'Fresh',amount:'4000',dir:'inc',note:'Due from 2025'},2);
// ---- fert
mk('purchase','fert',{sup:'Padma Fert',lines:ln('fert','Urea',400,1500,'Padma Fert'),paid:'300000',paidTouched:true},16);
mk('purchase','fert',{sup:'Jamuna Fert',lines:ln('fert','TSP',200,2200,'Jamuna Fert'),paid:'',},14);
mk('sale','fert',{co:'Padma Fert',party:'__new',partyNew:'Kishan Samity',partyPhone:'01712000003',partyAddr:'Aditmari',lines:ln('fert','Urea',80,1700,'Padma Fert'),paid:'50000',paidTouched:true},10);
mk('sale','fert',{co:'Jamuna Fert',party:'',lines:ln('fert','TSP',10,2400,'Jamuna Fert'),paid:''},8);
mk('receipt','fert',{party:wdat('fert').parties[0].id,co:'Padma Fert',amount:'20000'},6);
mk('payment','fert',{sup:'Jamuna Fert',amount:'100000'},5);
mk('expense','fert',{cat:'Transport',amount:'6000',paidTo:'Truck'},4);
// ---- stock businesses
[['stock','Maize','Farmer Aziz','Mill Owner Jamal'],['stk_chilli','Red Chilli','Farmer Bashir','Trader Kabir'],['stk_nuts','Nuts','Farmer Salam','Trader Lutfur'],['stk_betel','Botel Nut','Farmer Nasir','Trader Mizan'],['stk1','Wheat','Farmer Ali','Mill A'],['stk2','Lentil','Farmer Ban','Mill B'],['stk3','Onion','Farmer Chan','Mill C']].forEach(function(a,i){
  var w=a[0];
  mk('purchase',w,{sup:'__new',supNew:a[2],lines:ln(w,a[1],2000,30+i,null).map(function(l){l.loc=wdat(w).locs[0].id;return l}),paid:'40000',paidTouched:true},17);
  mk('sale',w,{co:'',party:'__new',partyNew:a[3],partyPhone:'0171300000'+i,partyAddr:'Lalmonirhat',lines:ln(w,a[1],800,38+i,null),paid:'20000',paidTouched:true},11);
  mk('receipt',w,{party:wdat(w).parties[0]?wdat(w).parties[0].id:'',amount:'5000'},8);
  mk('payment',w,{sup:a[2],amount:'10000'},7);
  mk('expense',w,{cat:'Labour',amount:'3000',paidTo:'Labour'},6);
  mk('income',w,{cat:'Sack sale',amount:'1200'},5);
  mk('adjust',w,{lines:[{it:it(w,a[1],null),q:-20,loc:''}],note:'Drying loss'},4);
});
mk('xfer','stock',{lines:[{it:it('stock','Maize',null),q:100,loc:wdat('stock').locs[0].id,loc2:'__new',ln2:'Godown B'}]},3);
// ---- pumps
['pump1','pump2'].forEach(function(w,i){
  mk('purchase',w,{sup:'__new',supNew:'Padma Oil',lines:ln(w,'Diesel',5000,100+i,null).concat(ln(w,'Octane',2000,120,null)),paid:'300000',paidTouched:true},18);
  mk('sale',w,{co:'',party:'__new',partyNew:'Bus Owner '+(i+1),partyPhone:'0171400000'+i,partyAddr:'Highway',lines:ln(w,'Diesel',500,105,null),paid:'20000',paidTouched:true},12);
  mk('sale',w,{co:'',party:'',lines:ln(w,'Octane',50,125,null),paid:''},11);
  mk('receipt',w,{party:wdat(w).parties[0].id,amount:'10000'},8);
  mk('payment',w,{sup:'Padma Oil',amount:'60000'},7);
  mk('expense',w,{cat:'Salaries',amount:'12000',paidTo:'Staff'},6);
  mk('income',w,{cat:'Other income',amount:'900'},5);
  mk('adjust',w,{lines:[{it:it(w,'Diesel',null),q:-15,loc:''}],note:'Tank dip difference'},4);
});
mk('commrec','pump1',{sup:'Padma Oil',amount:'1500',method:'cash'},3);
mk('commadj','pump1',{sup:'Padma Oil',amount:'200'},3);
mk('badj','pump1',{who:'party',party:wdat('pump1').parties[0].id,amount:'1000',dir:'inc',note:'Due from 2025'},2);
mk('shift','pump1',{toW:'pump2',lines:ln('pump1','Diesel',700,0,null),note:'Pump 2 ran short'},2);
mk('shift','pump2',{toW:'pump1',lines:ln('pump2','Octane',100,0,null),note:'Return'},1);
// ---- rice mill
mk('purchase','rice',{sup:'__new',supNew:'Paddy Farmer Ruhul',lines:ln('rice','Paddy',600,1400,null),paid:'400000',paidTouched:true},17);
mk('prod','rice',{lines:[{it:it('rice','Rice',null),q:300,loc:''},{it:it('rice','Bran',null),q:40,loc:''},{it:it('rice','Husk',null),q:60,loc:''}],use:[{it:it('rice','Paddy',null),q:500,loc:''}]},14);
mk('sale','rice',{co:'',party:'__new',partyNew:'Wholesaler Anwar',partyPhone:'01715000001',partyAddr:'Rangpur',lines:ln('rice','Rice',120,3200,null),paid:'200000',paidTouched:true},10);
mk('receipt','rice',{party:wdat('rice').parties[0].id,amount:'50000'},7);
mk('payment','rice',{sup:'Paddy Farmer Ruhul',amount:'100000'},6);
mk('expense','rice',{cat:'Electricity',amount:'18000',paidTo:'PBS'},5);
mk('adjust','rice',{lines:[{it:it('rice','Paddy',null),q:-5,loc:''}],note:'Spoilage'},4);
// ---- brick
mk('prod','brick',{lines:[{it:it('brick','Bricks (1st',null),q:50000,loc:''},{it:it('brick','Bricks (2nd',null),q:12000,loc:''}]},15);
mk('sale','brick',{co:'',party:'__new',partyNew:'Contractor Jahangir',partyPhone:'01716000001',partyAddr:'Kaliganj',lines:ln('brick','Bricks (1st',10000,12,null),paid:'60000',paidTouched:true},9);
mk('receipt','brick',{party:wdat('brick').parties[0].id,amount:'15000'},6);
mk('expense','brick',{cat:'Coal',amount:'45000',paidTo:'Coal supplier'},5);
mk('income','brick',{cat:'Ash sale',amount:'2500'},4);
// ---- logistics
var lg=wdat('logi'),tk=lg.trucks[0].id;
mk('trip','logi',{party:'__new',partyNew:'Mill Owner Rafiq',partyPhone:'01717000001',partyAddr:'Dhaka',truck:tk,rt:'Lalmonirhat - Dhaka',ld:'Cement 10 ton',amount:'28000',paid:'10000',paidTouched:true},12);
mk('trip','logi',{party:'',truck:lg.trucks[1]?lg.trucks[1].id:tk,rt:'Rangpur - Bogura',ld:'Rice 8 ton',amount:'15000',paid:'',},9);
mk('receipt','logi',{party:lg.parties[0].id,amount:'8000'},6);
mk('expense','logi',{cat:'Fuel (diesel)',truck:tk,amount:'9000',paidTo:'Pump'},5);
mk('expense','logi',{cat:'Driver & helper pay',truck:tk,amount:'4000',paidTo:'Driver'},5);
mk('income','logi',{truck:tk,cat:'Other income',amount:'1000'},4);
// ---- cold storage
var cd=wdat('cold'),cs=cdat('cold');
cd.parties.push({id:'cp1',n:'Potato Trader Karim',phone:'01718000001',addr:'Hat Bazar',open:{}},{id:'cp2',n:'Farmer Ibrahim',phone:'01718000002',addr:'Village A',open:{}});
cs.agents.push({id:'ag1',code:'A-01',name:'Agent Rahim',phone:'01719000001',addr:'Bazar',rate:5},{id:'ag2',code:'A-02',name:'Agent Salim',phone:'01719000002',addr:'Bazar 2',rate:4});
mk('cin','cold',{party:'cp1',lines:[{it:it('cold','Potato',null),q:400,loc:''}],agentCode:'A-01',rate:'400',emptyOn:'1',empty:'400'},16);
mk('cin','cold',{party:'cp2',lines:[{it:it('cold','Potato',null),q:250,loc:''}],agentCode:'A-02',rate:'380',transUs:true,transFee:'1500'},13);
var codes=S.ent.filter(function(x){return x.w==='cold'&&x.kind==='cin'}).map(function(x){return x.no});
codes.forEach(function(c,i){cs.lotin[c]={done:true,date:D(12-i),time:'11:00',bagFee:0,rate:400-i*20}});
S.ent.push({id:'ln1',kind:'loan',w:'cold',date:D(10),time:'10:05',party:'cp1',lot:codes[0],qty:100,rate:10,amount:1000,paid:0,ts:Date.now()-5000,by:{id:'x',name:'Admin'}});
mk('cout','cold',{party:'cp1',lot:codes[0],lines:[{it:it('cold','Potato',null),q:150,loc:''}],paid:'20000',paidTouched:true},8);
mk('cout','cold',{party:'cp2',lot:codes[1],lines:[{it:it('cold','Potato',null),q:100,loc:''}],charges:[{n:'Transport fare',a:'1500',auto:'trans'}],paid:'',},7);
mk('receipt','cold',{party:'cp2',amount:'5000'},6);
mk('expense','cold',{cat:'Electricity',amount:'60000',paidTo:'PBS'},5);
mk('income','cold',{cat:'Other income',amount:'3000'},4);
mk('badj','cold',{who:'party',party:'cp2',amount:'2000',dir:'inc',note:'Due from 2025'},2);

// ---- LPG (direct)
var U=0;function T(o){o.id='lt'+(++U);o.ts=Date.now()-(40-U)*3600000;o.date=D(o.day);o.time=o.time||'11:00';o.by={id:'x',name:'Admin'};delete o.day;if(o.kind==='sale'||o.kind==='purchase'||o.kind==='empties'){o.inv=nextInvCode('lpg',o.kind)}S.txns.push(o)}
S.cfg.parties.push({id:'lpA',n:'Dealer Shamim',phone:'01720000001',addr:'Lalmonirhat Bazar',opening:0},{id:'lpB',n:'Hotel Padma',phone:'01720000002',addr:'Hatibandha',opening:5000});
T({kind:'purchase',day:19,supplier:'FRESH-GAS',lines:[{b:'FRESH-GAS',s:'12',t:'buy',q:300,p:1150},{b:'FRESH-GAS',s:'20',t:'buy',q:100,p:1900}],empties:[{b:'FRESH-GAS',s:'12',q:200}],paid:400000,commission:0,commBasis:'total',commMode:'later',ref:'INV-77',pend:0});
T({kind:'purchase',day:16,supplier:'BM-GAS',lines:[{b:'BM-GAS',s:'12',t:'buy',q:150,p:1180}],empties:[],paid:100000,commission:0,commBasis:'total',commMode:'later',pend:0});
T({kind:'sale',day:12,party:'lpA',partyName:'',salesman:'Counter',discount:0,paid:150000,salComm:0,no:'S-1',lines:[{b:'FRESH-GAS',s:'12',t:'refill',q:100,p:1350}],empties:[{b:'FRESH-GAS',s:'12',q:100}],pend:0});
T({kind:'sale',day:10,party:'lpB',partyName:'',salesman:'Salesman 1',discount:300,paid:20000,salComm:200,no:'S-2',lines:[{b:'FRESH-GAS',s:'20',t:'refill',q:20,p:2300},{b:'BM-GAS',s:'12',t:'package',q:10,p:3900}],empties:[{b:'FRESH-GAS',s:'20',q:20}],pend:0});
T({kind:'sale',day:8,party:'',partyName:'Walk-in Rina',salesman:'Counter',discount:0,paid:3900,salComm:0,no:'S-3',lines:[{b:'BM-GAS',s:'12',t:'package',q:1,p:3900}],empties:[],pend:0});
T({kind:'empties',day:9,party:'lpA',empties:[{b:'FRESH-GAS',s:'12',q:30,p:0}],outs:[],paid:0,exch:0,exchDir:'give'});
T({kind:'receipt',day:7,party:'lpA',amount:50000,method:'cash'});
T({kind:'payment',day:6,supplier:'FRESH-GAS',amount:120000});
T({kind:'expense',day:5,cat:'Salaries',amount:30000,paidTo:'Staff'});
T({kind:'expense',day:4,cat:'Transport',amount:7000,paidTo:'Truck'});
T({kind:'commrec',day:3,supplier:'FRESH-GAS',amount:6000,method:'cash'});
// ---- Head Office
mk('expense','ho',{cat:'Office',amount:'12000',paidTo:'Landlord'},6);
mk('income','ho',{cat:'Bank profit',amount:'7000'},5);

return JSON.stringify({errors:log,ents:S.ent.length});
})()`;
