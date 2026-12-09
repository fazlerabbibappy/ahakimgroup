module.exports=`(function(){
var log=[];var D=function(n){return addDays(today(),-n)};readE=function(){};
function mk(kind,w,f,day,tm){try{openE(kind,w,{})}catch(e){log.push('OPEN FAIL '+w+' '+kind);return}readE=function(){};E.later='0';E.fromWay='';E.date=D(day);E.time=tm||'10:00';Object.keys(f).forEach(function(k){E[k]=f[k]});if(E.kind==='purchase'&&+E.commission>0){if(E.commBasis==='unit'){(E.lines||[]).forEach(function(l){l.cr=E.commission})}else{E.commLegacy=E.commission}}saveE();var er=E&&E.err;if(er){log.push('ERR '+w+' '+kind+' d'+day+': '+er);E=null;var r=document.querySelector('#sheetroot');if(r)r.innerHTML=''}}
function it(w,n,co){var a=wdat(w).items.filter(function(i){return i.n.toLowerCase().indexOf(n.toLowerCase())===0&&(!co||i.co===co)})[0];return a?a.id:''}
function ln(w,n,q,p,co){return [{it:it(w,n,co),q:q,p:p,loc:''}]}
var cp=wdat('cement').parties[0].id,cp2=wdat('cement').parties[1]?wdat('cement').parties[1].id:cp,fp=wdat('fert').parties[0].id;
// ---- cement: 2 months of trade with commission
mk('purchase','cement',{sup:'Fresh',lines:ln('cement','Cement',800,470,'Fresh'),paid:'200000',paidTouched:true,commBasis:'unit',commission:'6'},58);
mk('purchase','cement',{sup:'Bashundhara',lines:ln('cement','Cement',600,478,'Bashundhara'),paid:'100000',paidTouched:true,commBasis:'amt',commission:'3000'},50);
mk('sale','cement',{co:'Fresh',party:cp,lines:ln('cement','Cement',200,515,'Fresh'),paid:'60000',paidTouched:true},45);
mk('sale','cement',{co:'Bashundhara',party:cp2,lines:ln('cement','Cement',150,520,'Bashundhara'),paid:'30000',paidTouched:true},41);
mk('payment','cement',{sup:'Fresh',amount:'100000'},40);
mk('commrec','cement',{sup:'Fresh',amount:'2500',method:'cash'},38);
mk('commrec','cement',{sup:'Fresh',amount:'1000',method:'offset'},36);
mk('purchase','cement',{sup:'Fresh',lines:ln('cement','Cement',400,475,'Fresh'),paid:'50000',paidTouched:true,commBasis:'unit',commission:'6'},34);
mk('commadj','cement',{sup:'Bashundhara',amount:'1500'},33);
mk('commadj','cement',{sup:'Bashundhara',amount:'-500'},32);
mk('sale','cement',{co:'Fresh',party:cp,lines:ln('cement','Cement',250,518,'Fresh'),paid:'100000',paidTouched:true},30);
mk('receipt','cement',{party:cp2,co:'Bashundhara',amount:'20000'},27);
mk('payment','cement',{sup:'Bashundhara',amount:'150000'},26);
mk('commrec','cement',{sup:'Bashundhara',amount:'2000',method:'cash'},24);
mk('expense','cement',{cat:'Salaries',amount:'15000',paidTo:'Staff'},35);
mk('expense','cement',{cat:'Salaries',amount:'15000',paidTo:'Staff'},5);
mk('expense','cement',{cat:'Transport',amount:'6500',paidTo:'Van'},20);
// ---- fertiliser
mk('purchase','fert',{sup:'Padma Fert',lines:ln('fert','Urea',500,1450,'Padma Fert'),paid:'400000',paidTouched:true},55);
mk('sale','fert',{co:'Padma Fert',party:fp,lines:ln('fert','Urea',120,1680,'Padma Fert'),paid:'100000',paidTouched:true},42);
mk('payment','fert',{sup:'Padma Fert',amount:'150000'},31);
mk('receipt','fert',{party:fp,co:'Padma Fert',amount:'40000'},22);
mk('expense','fert',{cat:'Transport',amount:'9000',paidTo:'Truck'},28);
// ---- pumps with commission
['pump1','pump2'].forEach(function(w,i){
 mk('purchase',w,{sup:'Padma Oil',lines:ln(w,'Diesel',6000,98+i,null),paid:'400000',paidTouched:true,commBasis:'unit',commission:'1.5'},57);
 mk('sale',w,{co:'',party:wdat(w).parties[0].id,lines:ln(w,'Diesel',900,104,null),paid:'50000',paidTouched:true},44);
 mk('sale',w,{co:'',party:'',lines:ln(w,'Octane',120,124,null),paid:''},14);
 mk('payment',w,{sup:'Padma Oil',amount:'120000'},29);
 mk('expense',w,{cat:'Salaries',amount:'12000',paidTo:'Staff'},36);
 mk('expense',w,{cat:'Salaries',amount:'12000',paidTo:'Staff'},6);
 mk('commrec',w,{sup:'Padma Oil',amount:'3000',method:'cash'},25);
});
mk('commadj','pump1',{sup:'Padma Oil',amount:'800'},21);
mk('shift','pump2',{toW:'pump1',lines:ln('pump2','Diesel',500,0,null),note:'Balance stock'},19);
// ---- stock + rice
mk('purchase','stock',{sup:'__new',supNew:'Farmer Rashid',lines:ln('stock','Maize',3000,28,null).map(function(l){l.loc=wdat('stock').locs[0].id;return l}),paid:'50000',paidTouched:true},52);
mk('sale','stock',{co:'',party:wdat('stock').parties[0].id,lines:ln('stock','Maize',1000,36,null),paid:'20000',paidTouched:true},37);
mk('purchase','rice',{sup:'Paddy Farmer Ruhul',lines:ln('rice','Paddy',700,1350,null),paid:'300000',paidTouched:true},53);
mk('sale','rice',{co:'',party:wdat('rice').parties[0].id,lines:ln('rice','Rice',100,3100,null),paid:'150000',paidTouched:true},9);
return JSON.stringify({errors:log,ents:S.ent.length});
})()`;
