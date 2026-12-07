const {chromium}=require('playwright');const fs=require('fs');const seed=require('./seed.js'),seed2=require('./seed2.js');
const html=fs.readFileSync('ledger_t.html','utf8');
async function boot(b){const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.setContent('<!doctype html><html><head><meta charset=utf8></head><body>'+html+'</body></html>');await p.waitForTimeout(300);p.E=x=>p.evaluate(y=>window.__E(y),x);
 await p.fill('#su-n','Admin');await p.fill('#su-p','secret1');await p.fill('#su-p2','secret1');await p.click('#setupform button[type=submit]');await p.waitForTimeout(200);await p.click('.sheet [data-act=close]');await p.E("S.canWrite=true;S.loaded=true");return p}
(async()=>{const b=await chromium.launch();let f=0;const ok=(n,c,x)=>{console.log(c?'ok  ':'FAIL',n,c?'':String(x).slice(0,400));if(!c)f++};
const p=await boot(b);const E=p.E;await E(seed);await E(seed2);await E("closeSheet()");
// add rich extras: retail mirror, vault, proposals, deleted entries
await E("S.user={id:'u9',name:'Admin',role:'admin',perm:null};render()");
await E("S.W.ho.accounts.filter(function(a){return !a.fixed})[0].open=100000000");
await E("fdSheet('');$('#fd-n').value='FDR Z';$('#fd-b').value='Sonali';fdSave('')");const fd=await E("vault().fds[0].id");const fid=await E("freeAccts()[0].id");
await E("fdMoveSheet('"+fd+"',false);$('#fm-a').value='5000';$('#fm-f').value='"+fid+"';$('#fm-m').value='exp';$('#fm-h').value='Fazle Rabbi';fdMoveSave('"+fd+"',false)");
await E("S.props=[{id:'pr1',kind:'order',no:'SO-1',status:'pending',hist:[{ts:1,by:'x',act:'created'}],lines:[],rep:{id:'r',name:'SR-01'}},{id:'pr2',kind:'pay',no:'PR-1',status:'rejected',cause:'wrong',hist:[]}]");
await E("var t=S.ent.filter(function(x){return x.kind==='sale'})[0];softDelete('ent',t.id,'test reason delete')");
await E("var t2=S.txns[0];if(t2)softDelete('txns',t2.id,'test reason delete')");
const live=JSON.parse(await E("JSON.stringify({ent:S.ent,txns:S.txns,trash:S.trash.map(function(x){return x.id}),props:S.props,vault:S.vault,wings:S.W,cfg:S.cfg})"));
console.log('live: ent',live.ent.length,'txns',live.txns.length,'trash',live.trash.length,'props',live.props.length,'fds',live.vault&&live.vault.fds.length);
await E("saveFile=async function(n,c){window.__bk=c}");await E("doBackup()");await p.waitForTimeout(500);
const bk=JSON.parse(await E("window.__bk"));
ok('backup has ent all',bk.ent.length===live.ent.length&&bk.ent.every(x=>live.ent.some(y=>y.id===x.id&&JSON.stringify(y)===JSON.stringify(x))));
ok('backup has txns all',bk.txns.length===live.txns.length);
ok('backup has deleted all',bk.deleted.length===live.trash.length);
ok('backup has wings/config',!!bk.wings&&!!bk.config&&JSON.stringify(bk.wings)===JSON.stringify(live.wings));
ok('backup has proposals',Array.isArray(bk.props)&&bk.props.length===2,JSON.stringify(Object.keys(bk)));
ok('backup has vault (FD register)',!!bk.vault&&bk.vault.fds&&bk.vault.fds.length===1,JSON.stringify(Object.keys(bk)));
ok('backup has users',Array.isArray(bk.users));
// restore into fresh app
const q=await boot(b);await q.E("S.user={id:'u9',name:'Admin',role:'admin',perm:null};render()");
await q.E("S.restore="+JSON.stringify(bk));await q.E("doRestore()");await q.waitForTimeout(800);
const rs=JSON.parse(await q.E("JSON.stringify({ent:S.ent,txns:S.txns,trash:S.trash.map(function(x){return x.id}),props:S.props,vault:S.vault,wings:S.W})"));
ok('restore: ent identical',rs.ent.length===live.ent.length&&live.ent.every(x=>rs.ent.some(y=>y.id===x.id&&JSON.stringify(y)===JSON.stringify(x))));
ok('restore: txns',rs.txns.length===live.txns.length);ok('restore: trash',rs.trash.length===live.trash.length);
ok('restore: wings',JSON.stringify(rs.wings)===JSON.stringify(live.wings));
ok('restore: proposals',rs.props.length===2,rs.props&&rs.props.length);
ok('restore: vault',!!rs.vault&&rs.vault.fds&&rs.vault.fds.length===1,JSON.stringify(rs.vault));
console.log('pass/fail',f,p.errs,q.errs);await b.close()})()
