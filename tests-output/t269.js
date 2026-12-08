const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
const html=fs.readFileSync('ledger_t.html','utf8');
async function boot(b){const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+html+'</body></html>');await p.waitForTimeout(300);p.E=x=>p.evaluate(y=>window.__E(y),x);
 await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await p.E("S.canWrite=true;S.loaded=true");return p}
(async()=>{const b=await chromium.launch();let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,300));if(!c)f++};
const p=await boot(b);const E=p.E;await E(seed);await E(seed2);await E("closeSheet();S.user={id:'u9',name:'Admin',role:'admin',perm:null}");
const n0=JSON.parse(await E("JSON.stringify([S.ent.length,S.txns.length])"));
await E(`(function(){var shift=function(d,k){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()-k);return x.toISOString().slice(0,10)};
 var E0=S.ent.slice(),T0=S.txns.slice();
 for(var m=1;m<=11;m++){E0.forEach(function(t,i){var c=JSON.parse(JSON.stringify(t));delete c.history;c.id='y'+m+'_'+i;c.date=shift(t.date,30*m);if(c.inv)c.inv=c.inv+'-Y'+m;if(c.no&&typeof c.no==='string')c.no=c.no;S.ent.push(c)});
  T0.forEach(function(t,i){var c=JSON.parse(JSON.stringify(t));delete c.history;c.id='yt'+m+'_'+i;c.date=shift(t.date,30*m);S.txns.push(c)})}
 try{syncMirrors()}catch(e){}})()`);
const n1=JSON.parse(await E("JSON.stringify([S.ent.length,S.txns.length])"));console.log('entries',n0,'->',n1);
// time key views
const wings=JSON.parse(await E("JSON.stringify(S.W.wings.map(function(w){return w.id}))"));
let worst=0,worstN='';
for(const tabs of [['ho','home'],['ho','rep'],['ho','cash'],['ho','alerts']]){}
const t0=Date.now();let cnt=0;
for(const w of wings.concat(['ho'])){for(const tab of ['home','log','rep','parties','stock']){const s=Date.now();try{await E("S.wing='"+w+"';S.tab='"+tab+"';render()")}catch(e){}const d=Date.now()-s;cnt++;if(d>worst){worst=d;worstN=w+'/'+tab}}}
console.log('renders',cnt,'total ms',Date.now()-t0,'worst',worst,worstN);ok('worst render < 4s',worst<4000,worst);
// reports across the year
const rr=await E("(function(){var out=[];try{var R=tdAllR('2026-01-01','2026-12-31','all');out.push(typeof R)}catch(e){out.push('ERR '+e.message)}return out.join()})()");console.log('tdAllR',rr);
// accounting invariant: sum of account balances
const bal=await E("JSON.stringify(rawAccts().map(function(a){return [a.id,Math.round(acctBal(a.id)*100)]}))");
await E("saveFile=async function(n,c){window.__bk=c}");const s=Date.now();await E("doBackup()");await p.waitForTimeout(1500);console.log('backup ms',Date.now()-s);
const bk=JSON.parse(await E("window.__bk"));ok('backup counts',bk.ent.length===n1[0]&&bk.txns.length===n1[1],bk.ent.length+' '+bk.txns.length);
const q=await boot(b);await q.E("S.user={id:'u9',name:'Admin',role:'admin',perm:null};render()");await q.E("S.restore="+JSON.stringify(bk));await q.E("doRestore()");await q.waitForTimeout(1500);
const bal2=await q.E("JSON.stringify(rawAccts().map(function(a){return [a.id,Math.round(acctBal(a.id)*100)]}))");
ok('restored balances identical',bal===bal2,bal.slice(0,200)+' vs '+bal2.slice(0,200));
const c2=JSON.parse(await q.E("JSON.stringify([S.ent.length,S.txns.length])"));ok('restored counts',c2[0]===n1[0]&&c2[1]===n1[1],c2);
// neg-stock / dup id check
const dup=await E("(function(){var m={},d=0;S.ent.forEach(function(t){if(m[t.id])d++;m[t.id]=1});return d})()");ok('no duplicate ids',dup===0,dup);
console.log('errs',p.errs.slice(0,3),q.errs.slice(0,3),'fail',f);await b.close()})()
